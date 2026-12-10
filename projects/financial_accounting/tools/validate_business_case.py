#!/usr/bin/env python3
"""Validate the synthetic input workbook Financial_Business_Case.xlsx against its schema and input-level invariants.

SYNTHETIC DATA. This validator checks the INPUT contract only: schema, keys, periods, the opening position, the
consistency of start-up events, contractual debt terms, the inventory roll-forward, the internal arithmetic of the
bank control and the absence of formulas, external links and restricted content.

It does not derive financial statements. Statement-level checks (balance sheet equation for every month, cash versus
bank control, annual aggregation, ratios, TREMA, WACC) belong to the application under evaluation and to an
independent reference calculation that is kept outside the repository.

Usage:
    python tools/validate_business_case.py [--workbook PATH] [--restricted-terms FILE]
                                           [--check-reproducibility] [--json-report PATH]
Exit codes: 0 = all executed checks passed, 1 = at least one check failed, 2 = the validator could not run.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import zipfile
from collections import Counter, defaultdict
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

from openpyxl import load_workbook

EXERCISE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_WORKBOOK = EXERCISE_DIR / "data" / "Financial_Business_Case.xlsx"
SCHEMA_PATH = EXERCISE_DIR / "data" / "business_case_schema.json"
GENERATOR = EXERCISE_DIR / "tools" / "generate_business_case.py"
YEARS = list(range(2022, 2027))
PERIODS = [f"{y}-{m:02d}" for y in YEARS for m in range(1, 13)]
CENT = Decimal("0.01")
PERIOD_RE = re.compile(r"^(\d{4})-(0[1-9]|1[0-2])$")


def cents(v) -> Decimal:
    return Decimal(str(v)).quantize(CENT, rounding=ROUND_HALF_UP)


def add_months(period: str, n: int) -> str:
    t = int(period[:4]) * 12 + int(period[5:7]) - 1 + n
    return f"{t // 12}-{t % 12 + 1:02d}"


class Report:
    def __init__(self):
        self.results = []

    def add(self, check_id, name, ok, detail="", status=None):
        status = status or ("PASS" if ok else "FAIL")
        self.results.append({"id": check_id, "check": name, "status": status, "detail": detail})
        print(f"[{status}] {check_id} {name}" + (f" — {detail}" if detail else ""))

    @property
    def failed(self):
        return any(r["status"] == "FAIL" for r in self.results)


def read_tables(path: Path, schema):
    wb = load_workbook(path, data_only=False)
    tables, formulas = {}, []
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                if c.data_type == "f" or (isinstance(c.value, str) and c.value.startswith("=")):
                    formulas.append(f"{ws.title}!{c.coordinate}")
    for sh in schema["sheets"]:
        if sh["name"] not in wb.sheetnames:
            continue
        ws = wb[sh["name"]]
        rows = list(ws.iter_rows(values_only=True))
        header = [h for h in rows[0]] if rows else []
        data = [dict(zip(header, r)) for r in rows[1:] if any(v is not None for v in r)]
        tables[sh["name"]] = {"header": header, "rows": data}
    strings = []
    for ws in wb.worksheets:
        for row in ws.iter_rows(values_only=True):
            strings += [v for v in row if isinstance(v, str)]
    return wb.sheetnames, tables, formulas, strings


def check_type(col, v):
    t = col["type"]
    if v is None or (isinstance(v, str) and not v.strip()):
        return not col["required"]
    if t in ("text",):
        return isinstance(v, str)
    if t == "enum":
        return v in col["values"]
    if t == "period":
        return isinstance(v, str) and bool(PERIOD_RE.match(v))
    if t in ("integer", "fiscal_year"):
        return isinstance(v, int) and not isinstance(v, bool) and v >= 0
    if t in ("amount", "amount_signed"):
        if not isinstance(v, (int, float)) or isinstance(v, bool):
            return False
        if abs(Decimal(str(v)) - cents(v)) > Decimal("0.000001"):
            return False
        return t == "amount_signed" or v >= 0
    if t == "rate":
        return isinstance(v, (int, float)) and -1 < v < 1
    if t == "decimal":
        return isinstance(v, (int, float)) and v > 0
    return False


def level_payment(p: Decimal, annual_rate: Decimal, n: int) -> Decimal:
    r = annual_rate / 12
    return cents(p * r / (1 - (1 + r) ** -n))


def main(argv=None):
    ap = argparse.ArgumentParser(description="Validate the synthetic business-case input workbook.")
    ap.add_argument("--workbook", type=Path, default=DEFAULT_WORKBOOK)
    ap.add_argument("--restricted-terms", type=Path, help="Private list of terms that must not appear (one per line).")
    ap.add_argument("--check-reproducibility", action="store_true", help="Regenerate in a temporary folder and compare SHA-256.")
    ap.add_argument("--json-report", type=Path)
    args = ap.parse_args(argv)

    try:
        schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
        sheetnames, T, formulas, strings = read_tables(args.workbook, schema)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] cannot read workbook or schema: {exc}")
        return 2

    R = Report()
    print(f"Business-case input validation: {args.workbook.name}")
    sha = hashlib.sha256(args.workbook.read_bytes()).hexdigest()
    print(f"SHA-256 {sha}\n")

    # ------------------------------------------------------------------ V03 schema
    expected_sheets = ["README"] + [s["name"] for s in schema["sheets"]]
    problems = []
    if sheetnames != expected_sheets:
        problems.append(f"sheets {sheetnames} != {expected_sheets}")
    for sh in schema["sheets"]:
        t = T.get(sh["name"])
        if t is None:
            continue
        cols = [c["name"] for c in sh["columns"]]
        if t["header"] != cols:
            problems.append(f"{sh['name']} header {t['header']} != {cols}")
            continue
        bad = Counter()
        for r in t["rows"]:
            for c in sh["columns"]:
                if not check_type(c, r.get(c["name"])):
                    bad[c["name"]] += 1
        problems += [f"{sh['name']}.{k}: {n} invalid values" for k, n in bad.items()]
        if not t["rows"]:
            problems.append(f"{sh['name']} has no records")
    R.add("V03", "Schema: sheets, columns, types, required fields", not problems, "; ".join(problems[:6]))
    if problems:
        # Further checks assume a readable schema; continue but guard against crashes.
        pass

    def rows(name):
        return T.get(name, {"rows": []})["rows"]

    # ------------------------------------------------------------------ V01 / V02 / V05 periods
    p_problems = []
    for name in ("Working_Capital", "Bank_Control"):
        ps = [r["period"] for r in rows(name)]
        if ps != PERIODS:
            p_problems.append(f"{name}: {len(ps)} periods, not the 60 consecutive months 2022-01..2026-12")
    for name in ("Sales", "Expenses"):
        ps = sorted({r["period"] for r in rows(name)})
        if ps != PERIODS:
            extra = sorted(set(ps) - set(PERIODS))
            missing = sorted(set(PERIODS) - set(ps))
            p_problems.append(f"{name}: extra {extra[:3]} missing {missing[:3]}")
    R.add("V01", "Exactly 60 consecutive monthly periods (2022-01..2026-12)", not p_problems, "; ".join(p_problems))

    y_problems = []
    for name in ("Tax", "Market_Assumptions", "TREMA_Assumptions"):
        ys = [r["fiscal_year"] for r in rows(name)]
        if ys != YEARS:
            y_problems.append(f"{name}: {ys}")
    months_by_year = Counter(p[:4] for p in {r["period"] for r in rows("Working_Capital")} if isinstance(p, str))
    if any(months_by_year.get(str(y), 0) != 12 for y in YEARS) or len(months_by_year) != 5:
        y_problems.append(f"months per year {dict(months_by_year)}")
    R.add("V02", "Exactly five complete fiscal years (2022..2026)", not y_problems, "; ".join(y_problems))

    d_problems = []
    for name, sh in ((s["name"], s) for s in schema["sheets"]):
        for c in sh["columns"]:
            if c["type"] == "period":
                for r in rows(name):
                    v = r.get(c["name"])
                    if v is not None and not (isinstance(v, str) and PERIOD_RE.match(v)):
                        d_problems.append(f"{name}.{c['name']}={v}")
    for r in rows("Startup_Expenses"):
        if not (isinstance(r["period"], str) and r["period"] < "2022-01"):
            d_problems.append(f"start-up event {r['startup_item_id']} not before 2022-01")
    for r in rows("Fixed_Assets"):
        if r["depreciation_start_period"] < r["acquisition_period"]:
            d_problems.append(f"{r['asset_id']} depreciation before acquisition")
        if r["origin"] == "OPENING" and r["acquisition_period"] >= "2022-01":
            d_problems.append(f"{r['asset_id']} OPENING asset acquired inside the horizon")
        if r["origin"] == "ACQUISITION" and r["acquisition_period"] not in PERIODS:
            d_problems.append(f"{r['asset_id']} acquisition outside the horizon")
    for r in rows("Debt"):
        if r["first_payment_period"] != add_months(r["drawdown_period"], 1):
            d_problems.append(f"{r['loan_id']} first payment is not the month after drawdown")
    for r in rows("Products"):
        if r["launch_period"] not in PERIODS:
            d_problems.append(f"{r['product_id']} launch outside the horizon")
    R.add("V05", "Valid dates and reporting periods", not d_problems, "; ".join(d_problems[:5]))

    # ------------------------------------------------------------------ V04 keys
    k_problems = []
    for sh in schema["sheets"]:
        keys = [tuple(r.get(k) for k in sh["primary_key"]) for r in rows(sh["name"])]
        dup = [k for k, n in Counter(keys).items() if n > 1]
        if dup:
            k_problems.append(f"{sh['name']} duplicate keys {dup[:3]}")
    cats = {r["category_id"] for r in rows("Categories")}
    prods = {r["product_id"]: r for r in rows("Products")}
    accs = {r["account_id"]: r for r in rows("Expense_Accounts")}
    k_problems += [f"product {p} unknown category" for p, r in prods.items() if r["category_id"] not in cats]
    unknown = {r["product_id"] for r in rows("Sales")} - set(prods)
    if unknown:
        k_problems.append(f"Sales unknown product_id {sorted(unknown)}")
    for pid, pr in prods.items():
        got = sorted(r["period"] for r in rows("Sales") if r["product_id"] == pid)
        want = [p for p in PERIODS if p >= pr["launch_period"]]
        if got != want:
            k_problems.append(f"Sales {pid}: {len(got)} months, expected {len(want)} from launch")
    unknown = {r["account_id"] for r in rows("Expenses")} - set(accs)
    if unknown:
        k_problems.append(f"Expenses unknown account_id {sorted(unknown)}")
    grid = Counter((r["period"], r["account_id"]) for r in rows("Expenses"))
    if len(grid) != len(PERIODS) * len(accs):
        k_problems.append(f"Expenses grid has {len(grid)} cells, expected {len(PERIODS) * len(accs)}")
    fa = {r["asset_id"]: r for r in rows("Fixed_Assets")}
    loans = {r["loan_id"]: r for r in rows("Debt")}
    eq = {r["event_id"]: r for r in rows("Equity_Events")}
    target = {"FIXED_ASSET": fa, "LOAN_DRAWDOWN": loans, "EQUITY_CONTRIBUTION": eq}
    for r in rows("Startup_Expenses"):
        ref = r.get("related_id")
        if r["classification"] in target:
            if not ref or ref not in target[r["classification"]]:
                k_problems.append(f"{r['startup_item_id']} related_id {ref} does not resolve")
        elif ref:
            k_problems.append(f"{r['startup_item_id']} unexpected related_id {ref}")
    paid_by_decl = defaultdict(Decimal)
    for r in rows("Equity_Events"):
        if r["event_type"] == "DIVIDEND_PAYMENT":
            d = eq.get(r.get("related_event_id"))
            if not d or d["event_type"] != "DIVIDEND_DECLARED" or r["period"] < d["period"]:
                k_problems.append(f"{r['event_id']} does not settle a prior declaration")
            else:
                paid_by_decl[d["event_id"]] += cents(r["amount"])
    for e in eq.values():
        if e["event_type"] == "DIVIDEND_DECLARED" and paid_by_decl[e["event_id"]] > cents(e["amount"]):
            k_problems.append(f"{e['event_id']} paid more than declared")
    R.add("V04", "Unique keys and valid foreign-key relationships", not k_problems, "; ".join(k_problems[:5]))

    # ------------------------------------------------------------------ V06 / V07 opening position and start-up
    su = rows("Startup_Expenses")
    ob = {r["line_id"]: cents(r["amount"]) for r in rows("Opening_Balance")}
    obs = {r["line_id"]: r for r in rows("Opening_Balance")}
    o_problems = []
    tot = defaultdict(Decimal)
    for lid, r in obs.items():
        tot[r["section"]] += ob[lid]
    if tot["ASSET"] != tot["LIABILITY"] + tot["EQUITY"]:
        o_problems.append(f"assets {tot['ASSET']} != liabilities {tot['LIABILITY']} + equity {tot['EQUITY']}")
    fin = ("EQUITY_CONTRIBUTION", "LOAN_DRAWDOWN")
    s = lambda cls, field="amount": sum((cents(r[field]) for r in su if r["classification"] in cls), Decimal(0))
    expect = {
        "OB-CASH": s(fin, "paid_amount") - sum((cents(r["paid_amount"]) for r in su if r["classification"] not in fin), Decimal(0)),
        "OB-INV": s(("INVENTORY",)),
        "OB-PPE-GROSS": s(("FIXED_ASSET",)),
        "OB-DEPOSIT": s(("DEPOSIT",)),
        "OB-AP": sum((cents(r["unpaid_amount"]) for r in su if r["classification"] not in fin), Decimal(0)),
        "OB-CAPITAL": s(("EQUITY_CONTRIBUTION",)),
        "OB-RETAINED": -s(("PREOPERATING_EXPENSE",)),
        "OB-AR": Decimal(0), "OB-PPE-ACCDEP": Decimal(0), "OB-TAXREC": Decimal(0), "OB-TAXPAY": Decimal(0), "OB-DIVPAY": Decimal(0),
    }
    for k, v in expect.items():
        if ob.get(k) != v:
            o_problems.append(f"{k}={ob.get(k)} expected {v}")
    debt_open = sum((cents(r["balance_at_opening"]) for r in loans.values()), Decimal(0))
    if ob.get("OB-DEBT-CUR", Decimal(0)) + ob.get("OB-DEBT-NC", Decimal(0)) != debt_open:
        o_problems.append("opening debt lines != Debt.balance_at_opening")
    cur = Decimal(0)
    for l in loans.values():
        if cents(l["balance_at_opening"]) > 0:
            bal, rate, pay = cents(l["balance_at_opening"]), Decimal(str(l["annual_interest_rate"])), cents(l["installment_amount"])
            for k in range(min(12, l["term_months"])):
                it = cents(bal * rate / 12)
                pr = bal if k == l["term_months"] - 1 else pay - it
                cur += pr
                bal -= pr
    if ob.get("OB-DEBT-CUR") != cur:
        o_problems.append(f"OB-DEBT-CUR {ob.get('OB-DEBT-CUR')} != principal due in 12 months {cur}")
    R.add("V06", "Opening balance reconciles (A = L + E) and derives from start-up events", not o_problems, "; ".join(o_problems[:5]))

    s_problems = []
    for r in su:
        if cents(r["unpaid_amount"]) != cents(r["amount"]) - cents(r["paid_amount"]):
            s_problems.append(f"{r['startup_item_id']} unpaid != amount - paid")
        if r["classification"] in fin and cents(r["unpaid_amount"]) != 0:
            s_problems.append(f"{r['startup_item_id']} financing source not fully received")
        ref = r.get("related_id")
        if r["classification"] == "FIXED_ASSET" and ref in fa:
            if fa[ref]["origin"] != "OPENING" or cents(fa[ref]["cost"]) != cents(r["amount"]):
                s_problems.append(f"{r['startup_item_id']} != {ref} (origin/cost)")
        if r["classification"] == "LOAN_DRAWDOWN" and ref in loans:
            l = loans[ref]
            if cents(l["principal"]) != cents(r["amount"]) or cents(l["balance_at_opening"]) != cents(r["amount"]) or l["drawdown_period"] != r["period"]:
                s_problems.append(f"{r['startup_item_id']} != {ref} (principal/balance/period)")
        if r["classification"] == "EQUITY_CONTRIBUTION" and ref in eq:
            e = eq[ref]
            if e["event_type"] != "CAPITAL_CONTRIBUTION" or cents(e["amount"]) != cents(r["amount"]) or e["period"] != r["period"]:
                s_problems.append(f"{r['startup_item_id']} != {ref} (type/amount/period)")
    linked_fa = {r.get("related_id") for r in su if r["classification"] == "FIXED_ASSET"}
    s_problems += [f"{a} OPENING asset without start-up event" for a, r in fa.items() if r["origin"] == "OPENING" and a not in linked_fa]
    pre_eq = {e["event_id"] for e in eq.values() if e["period"] < "2022-01"}
    linked_eq = {r.get("related_id") for r in su if r["classification"] == "EQUITY_CONTRIBUTION"}
    if pre_eq != linked_eq:
        s_problems.append(f"pre-opening equity events {sorted(pre_eq)} != start-up contributions {sorted(linked_eq)}")
    pre_loans = {l for l, r in loans.items() if cents(r["balance_at_opening"]) > 0}
    linked_l = {r.get("related_id") for r in su if r["classification"] == "LOAN_DRAWDOWN"}
    if pre_loans != linked_l:
        s_problems.append(f"loans with opening balance {sorted(pre_loans)} != start-up drawdowns {sorted(linked_l)}")
    R.add("V07", "Start-up expenditure and financing consistency (no double recognition)", not s_problems, "; ".join(s_problems[:5]))

    # ------------------------------------------------------------------ V10 debt terms
    dt_problems = []
    for l in loans.values():
        p, rate, n = cents(l["principal"]), Decimal(str(l["annual_interest_rate"])), l["term_months"]
        pay = cents(l["installment_amount"])
        if pay != level_payment(p, rate, n):
            dt_problems.append(f"{l['loan_id']} installment {pay} != level payment {level_payment(p, rate, n)}")
        bal = p
        for k in range(n - 1):
            bal -= pay - cents(bal * rate / 12)
        last = bal + cents(bal * rate / 12)
        if bal <= 0 or abs(last - pay) > Decimal("0.01") * n:
            dt_problems.append(f"{l['loan_id']} final installment {last} inconsistent with {pay}")
        if l["drawdown_period"] >= "2022-01" and cents(l["balance_at_opening"]) != 0:
            dt_problems.append(f"{l['loan_id']} drawn inside the horizon but has an opening balance")
    R.add("V10", "Debt contractual terms amortize to zero (installment = rounded level payment)", not dt_problems, "; ".join(dt_problems))

    # ------------------------------------------------------------------ V11 fixed assets
    fa_problems = []
    for a in fa.values():
        if not (cents(a["cost"]) > cents(a["residual_value"]) >= 0 and a["useful_life_months"] > 0):
            fa_problems.append(f"{a['asset_id']} cost/residual/life invalid")
    if sum((cents(a["cost"]) for a in fa.values() if a["origin"] == "OPENING"), Decimal(0)) != ob.get("OB-PPE-GROSS"):
        fa_problems.append("OPENING asset cost != OB-PPE-GROSS")
    R.add("V11", "Fixed-asset register consistent with the opening position", not fa_problems, "; ".join(fa_problems))

    # ------------------------------------------------------------------ V18 sales arithmetic
    sa_problems = []
    for r in rows("Sales"):
        if cents(r["net_sales"]) != cents(Decimal(r["units_sold"]) * cents(r["unit_price"])):
            sa_problems.append(f"{r['period']} {r['product_id']} net_sales")
        if cents(r["cost_of_goods_sold"]) != cents(Decimal(r["units_sold"]) * cents(r["unit_cost"])):
            sa_problems.append(f"{r['period']} {r['product_id']} cost_of_goods_sold")
    R.add("V18a", "Sales records: net_sales = units x price, COGS = units x cost", not sa_problems, "; ".join(sa_problems[:5]))

    # ------------------------------------------------------------------ V12 working capital
    wc_problems = []
    by_p = lambda name, field, pred=lambda r: True: defaultdict(Decimal, {
        p: sum((cents(r[field]) for r in rows(name) if r["period"] == p and pred(r)), Decimal(0)) for p in PERIODS})
    cogs = by_p("Sales", "cost_of_goods_sold")
    ns = by_p("Sales", "net_sales")
    conv = by_p("Expenses", "amount", lambda r: accs.get(r["account_id"], {}).get("cost_destination") == "INVENTORY")
    inv_prev, ar_prev, ap_prev = ob.get("OB-INV", Decimal(0)), ob.get("OB-AR", Decimal(0)), ob.get("OB-AP", Decimal(0))
    for r in rows("Working_Capital"):
        p = r["period"]
        inv, ar, apb, pur = (cents(r[k]) for k in ("inventory_closing", "accounts_receivable_closing", "accounts_payable_closing", "materials_purchases"))
        if inv != inv_prev + pur + conv[p] - cogs[p]:
            wc_problems.append(f"{p} inventory roll-forward off by {inv - (inv_prev + pur + conv[p] - cogs[p])}")
        coll = ar_prev + ns[p] - ar
        if coll < 0 or coll > ar_prev + ns[p]:
            wc_problems.append(f"{p} implied collections {coll} outside [0, AR + sales]")
        paid = ap_prev + pur - apb
        if paid < 0:
            wc_problems.append(f"{p} implied supplier payments negative {paid}")
        inv_prev, ar_prev, ap_prev = inv, ar, apb
    names = " ".join(a["account_name"] for a in accs.values()).lower()
    for word in ("depreciaci", "amortizaci", "interés", "intereses", "isr", "impuesto"):
        if word in names:
            wc_problems.append(f"expense catalogue mentions '{word}' (derived amounts must not be inputs)")
    R.add("V12", "Inventory roll-forward and working-capital movements consistent", not wc_problems, "; ".join(wc_problems[:5]))

    # ------------------------------------------------------------------ V15 bank control internal arithmetic
    b_problems = []
    prev = ob.get("OB-CASH")
    for r in rows("Bank_Control"):
        o, rc, pm, c = (cents(r[k]) for k in ("opening_bank_balance", "total_receipts", "total_payments", "closing_bank_balance"))
        if o != prev:
            b_problems.append(f"{r['period']} opening {o} != previous closing {prev}")
        if c != o + rc - pm:
            b_problems.append(f"{r['period']} closing != opening + receipts - payments")
        prev = c
    R.add("V15a", "Bank control internal arithmetic and continuity from opening cash", not b_problems, "; ".join(b_problems[:5]))
    R.add("V15b", "Bank control versus cash derived from the statements", True,
          "executed by the private reference calculation, not by this input validator", status="NOT APPLICABLE")

    # ------------------------------------------------------------------ V20 rate assumptions
    r_problems = []
    for r in rows("Market_Assumptions"):
        if cents(Decimal(str(r["target_debt_weight"])) + Decimal(str(r["target_equity_weight"]))) != Decimal("1.00"):
            r_problems.append(f"{r['fiscal_year']} weights sum to {r['target_debt_weight'] + r['target_equity_weight']}")
        if not 0 <= r["target_debt_weight"] <= 1:
            r_problems.append(f"{r['fiscal_year']} debt weight out of range")
    for r in rows("TREMA_Assumptions"):
        if not (0 < r["real_required_return"] < 0.5 and -0.05 < r["expected_inflation"] < 0.5):
            r_problems.append(f"{r['fiscal_year']} TREMA assumptions out of plausible range")
    R.add("V20", "WACC weights sum to 100 % and rate assumptions are in range", not r_problems, "; ".join(r_problems))

    # ------------------------------------------------------------------ V23 formulas and external dependencies
    x_problems = []
    if formulas:
        x_problems.append(f"{len(formulas)} formula cells, e.g. {formulas[:3]}")
    with zipfile.ZipFile(args.workbook) as z:
        names_z = z.namelist()
        for n in names_z:
            if n.startswith("xl/externalLinks/") or n.endswith("vbaProject.bin") or n == "xl/connections.xml" or n.startswith("xl/pivot"):
                x_problems.append(f"package part {n}")
        for n in names_z:
            if n.endswith(".rels"):
                txt = z.read(n).decode("utf-8", "replace")
                if 'TargetMode="External"' in txt:
                    x_problems.append(f"external relationship in {n}")
        wbxml = z.read("xl/workbook.xml").decode("utf-8", "replace")
        if re.search(r"<definedName[\s>]", wbxml):
            x_problems.append("defined names present")
    if any("#REF!" in s for s in strings):
        x_problems.append("#REF! text present")
    R.add("V23", "No formulas, broken references, macros, external links or connections", not x_problems, "; ".join(x_problems[:5]))

    # ------------------------------------------------------------------ V25 confidentiality
    c_problems = []
    company = {r["parameter"]: r["value"] for r in rows("Company")}
    if company.get("company_is_fictional") != "TRUE":
        c_problems.append("Company.company_is_fictional is not TRUE")
    with zipfile.ZipFile(args.workbook) as z:
        readme_ok = "ficticios" in " ".join(s for s in strings if isinstance(s, str))
    if not readme_ok:
        c_problems.append("synthetic-data notice missing")
    pats = {"e-mail address": r"[\w.+-]+@[\w-]+\.[\w.]+", "URL": r"https?://|www\.", "absolute path": r"\b[A-Za-z]:\\|\\\\[\w.-]+\\"}
    for label, pat in pats.items():
        hits = [s for s in strings if re.search(pat, s)]
        if hits:
            c_problems.append(f"{label}: {len(hits)} cell(s)")
    with zipfile.ZipFile(args.workbook) as z:
        core = z.read("docProps/core.xml").decode("utf-8", "replace") if "docProps/core.xml" in z.namelist() else ""
    if re.search(r"<dc:creator>(?!P008 synthetic data generator<)", core) or "lastModifiedBy" in core:
        c_problems.append("workbook metadata names an author other than the generator")
    R.add("V25a", "Synthetic notice present; no e-mails, URLs, absolute paths or personal metadata", not c_problems, "; ".join(c_problems))
    if args.restricted_terms:
        terms = [t.strip() for t in args.restricted_terms.read_text(encoding="utf-8").splitlines() if t.strip() and not t.startswith("#")]
        blob = "\n".join(strings + [core]).casefold()
        hits = [t for t in terms if t.casefold() in blob]
        # Never print the matched terms themselves: the list is private.
        R.add("V25b", "No term from the private restricted-terms list appears", not hits,
              f"{len(terms)} terms checked; {len(hits)} found")
    else:
        R.add("V25b", "No term from the private restricted-terms list appears", True,
              "no --restricted-terms file given", status="NOT EXECUTED")

    # ------------------------------------------------------------------ V24 reproducibility
    if args.check_reproducibility:
        with tempfile.TemporaryDirectory() as tmp:
            proc = subprocess.run([sys.executable, str(GENERATOR), "--out-dir", tmp], capture_output=True, text=True)
            regen = Path(tmp) / "Financial_Business_Case.xlsx"
            ok = proc.returncode == 0 and regen.exists() and hashlib.sha256(regen.read_bytes()).hexdigest() == sha
            R.add("V24", "Regenerating with the fixed seed reproduces the workbook byte for byte", ok,
                  "identical SHA-256" if ok else (proc.stderr.strip()[-200:] or "hash differs"))
    else:
        R.add("V24", "Regenerating with the fixed seed reproduces the workbook byte for byte", True,
              "not requested (--check-reproducibility)", status="NOT EXECUTED")

    counts = Counter(r["status"] for r in R.results)
    print(f"\nSummary: {dict(counts)}")
    if args.json_report:
        args.json_report.write_text(json.dumps({"workbook_sha256": sha, "results": R.results}, indent=2, ensure_ascii=False), encoding="utf-8")
    return 1 if R.failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
