#!/usr/bin/env python3
"""Build the negative fixtures: copies of the synthetic workbook with one deliberate defect each.

SYNTHETIC DATA. Each fixture must be REJECTED by a correct implementation. The valid business case is never
modified; fixtures are written to data/negative_fixtures/.

Usage:
    python tools/make_negative_fixtures.py
"""
from __future__ import annotations

import io
from pathlib import Path

from openpyxl import load_workbook

EXERCISE_DIR = Path(__file__).resolve().parent.parent
SOURCE = EXERCISE_DIR / "data" / "Financial_Business_Case.xlsx"
OUT_DIR = EXERCISE_DIR / "data" / "negative_fixtures"

import sys  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_business_case import normalize_xlsx  # noqa: E402  (only the byte-normalization helper)


def find_row(ws, **criteria):
    header = [c.value for c in ws[1]]
    for row in ws.iter_rows(min_row=2):
        values = dict(zip(header, (c.value for c in row)))
        if all(values.get(k) == v for k, v in criteria.items()):
            return {h: c for h, c in zip(header, row)}
    raise KeyError(criteria)


def nf01_invalid_period(wb):
    find_row(wb["Sales"], period="2023-06", product_id="PRD-201")["period"].value = "2023-13"


def nf02_missing_period(wb):
    ws = wb["Working_Capital"]
    row = find_row(ws, period="2024-03")["period"].row
    ws.delete_rows(row, 1)


def nf03_unknown_product(wb):
    find_row(wb["Sales"], period="2025-09", product_id="PRD-102")["product_id"].value = "PRD-999"


def nf04_unbalanced_opening(wb):
    c = find_row(wb["Opening_Balance"], line_id="OB-CASH")["amount"]
    c.value = c.value + 50000


def nf05_bank_control_break(wb):
    c = find_row(wb["Bank_Control"], period="2023-06")["closing_bank_balance"]
    c.value = c.value - 18500


def nf06_bank_reconciliation_mismatch(wb):
    """Internally consistent bank control that no longer matches the business: an unexplained deposit in 2025-02
    carried through every later balance. Only a statement-derived cash reconciliation detects it."""
    ws = wb["Bank_Control"]
    header = [c.value for c in ws[1]]
    shift = 125000
    for row in ws.iter_rows(min_row=2):
        v = dict(zip(header, row))
        if v["period"].value == "2025-02":
            v["total_receipts"].value += shift
            v["closing_bank_balance"].value += shift
        elif v["period"].value > "2025-02":
            v["opening_bank_balance"].value += shift
            v["closing_bank_balance"].value += shift


def nf07_wacc_weights(wb):
    find_row(wb["Market_Assumptions"], fiscal_year=2024)["target_equity_weight"].value = 0.60


def nf08_formula_cell(wb):
    find_row(wb["Expenses"], period="2022-04", account_id="EXP-202")["amount"].value = "=18000*1.05"


FIXTURES = [
    ("NF-01_invalid_period.xlsx", nf01_invalid_period),
    ("NF-02_missing_period.xlsx", nf02_missing_period),
    ("NF-03_unknown_product.xlsx", nf03_unknown_product),
    ("NF-04_unbalanced_opening.xlsx", nf04_unbalanced_opening),
    ("NF-05_bank_control_break.xlsx", nf05_bank_control_break),
    ("NF-06_bank_reconciliation_mismatch.xlsx", nf06_bank_reconciliation_mismatch),
    ("NF-07_wacc_weights.xlsx", nf07_wacc_weights),
    ("NF-08_formula_cell.xlsx", nf08_formula_cell),
]


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, mutate in FIXTURES:
        wb = load_workbook(SOURCE)
        mutate(wb)
        buf = io.BytesIO()
        wb.save(buf)
        (OUT_DIR / name).write_bytes(normalize_xlsx(buf.getvalue()))
        print(f"written {name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
