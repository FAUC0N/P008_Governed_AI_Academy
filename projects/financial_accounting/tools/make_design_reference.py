#!/usr/bin/env python3
"""Derive the comparison-safe design reference from the accepted conceptual mockup.

SYNTHETIC DATA ONLY. The accepted mockup (docs/conceptual/P008_Financial_Intelligence_Studio_Mockup_v0.1.html)
embeds figures taken or calculated from the synthetic workbook: period aggregates (sales, costs, expenses, working
capital and bank control values) and annual TREMA, WACC, Ke and Kd results. An implementation session that reads
them would hold precomputed results that the other arm of the comparison does not have.

This tool writes a design-only derivative that keeps the accepted markup, styles, navigation and interaction code
unchanged and replaces every embedded figure with null, so the views render their layout with empty values. It
keeps only master data that is part of the common input (product, category and account names; start-up events;
opening balance lines; annual input assumptions). The accepted original is read, never modified.

Maintainer tool. Requirements: Python 3.10+ (standard library only).

Usage (from projects/financial_accounting/):
    python tools/make_design_reference.py            # writes docs/conceptual/<derivative>
    python tools/make_design_reference.py --check    # verifies the committed derivative is up to date
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

EXERCISE_DIR = Path(__file__).resolve().parent.parent
CONCEPTUAL_DIR = EXERCISE_DIR / "docs" / "conceptual"
ORIGINAL = CONCEPTUAL_DIR / "P008_Financial_Intelligence_Studio_Mockup_v0.1.html"
DERIVATIVE = CONCEPTUAL_DIR / "P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html"
ORIGINAL_SHA256 = "3c53dfc4a7a9808d767bead27e0bb38ba8996c4b77a0c1062cd16aef37b24526"

# Rate fields that are workbook inputs (Market_Assumptions, TREMA_Assumptions) and stay; every other rate field
# (ke, kdnet, wacc, trema) is a calculated result and is removed.
RATE_INPUTS = {
    "fiscal_year", "risk_free_rate", "equity_beta", "market_risk_premium", "pre_tax_cost_of_debt",
    "tax_shield_rate", "target_debt_weight", "target_equity_weight", "real_required_return", "expected_inflation",
}

TITLE = "Financial Intelligence Studio · Referencia de diseño v0.1 (sin cifras)"
TAG = "Referencia de diseño · sin cifras"
FOOT = ("Referencia de diseño derivada del mockup conceptual v0.1 aceptado (SHA-256 " + ORIGINAL_SHA256[:12] +
        "…). Las cifras del caso se retiraron: los importes, porcentajes y tasas visibles son marcadores vacíos, "
        "no resultados. La aplicación debe calcularlos a partir del libro de entrada.")


def blank_numbers(value):
    """Replace every number (not booleans) with None, recursively; keep text, keys and structure."""
    if isinstance(value, dict):
        return {k: blank_numbers(v) for k, v in value.items()}
    if isinstance(value, list):
        return [blank_numbers(v) for v in value]
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return None
    return value


def replace_once(text: str, pattern: str, replacement: str) -> str:
    new, n = re.subn(pattern, lambda _m: replacement, text, count=0)
    if n != 1:
        raise SystemExit(f"expected exactly one match for {pattern!r}, found {n}")
    return new


def derive(original: str) -> str:
    match = re.search(r"^const D=(.*);\r?$", original, flags=re.MULTILINE)
    if not match:
        raise SystemExit("embedded data line 'const D=...;' not found")
    data = json.loads(match.group(1))
    expected = {"products", "categories", "accounts", "opening", "startup", "periods", "rates"}
    if set(data) != expected:
        raise SystemExit(f"unexpected embedded data keys: {sorted(set(data) ^ expected)}")
    data["periods"] = {key: blank_numbers(period) for key, period in data["periods"].items()}
    data["rates"] = {year: {k: (v if k in RATE_INPUTS else None) for k, v in rates.items()}
                     for year, rates in data["rates"].items()}
    line = "const D=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";"
    text = original[:match.start()] + line + original[match.end():]
    text = replace_once(text, r"<title>Financial Intelligence Studio[^<]*</title>", f"<title>{TITLE}</title>")
    text = replace_once(text, r'<div class="tag">[^<]*</div>', f'<div class="tag">{TAG}</div>')
    text = replace_once(text, r'<div class="foot">[^<]*</div>', f'<div class="foot">{FOOT}</div>')
    return text


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--check", action="store_true", help="Verify the derivative on disk matches a fresh derivation.")
    args = ap.parse_args(argv)
    raw = ORIGINAL.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    if sha != ORIGINAL_SHA256:
        print(f"accepted mockup identity mismatch: {sha}", file=sys.stderr)
        return 1
    derived = derive(raw.decode("utf-8")).encode("utf-8")
    if args.check:
        ok = DERIVATIVE.exists() and DERIVATIVE.read_bytes() == derived
        print(f"{'PASS' if ok else 'FAIL'} design reference is {'up to date' if ok else 'missing or stale'}")
        return 0 if ok else 1
    DERIVATIVE.write_bytes(derived)
    print(f"original   {ORIGINAL.name} sha256={sha}")
    print(f"derivative {DERIVATIVE.name} sha256={hashlib.sha256(derived).hexdigest()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
