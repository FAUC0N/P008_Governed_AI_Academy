# Handoff — P008-FINANCE-001

| Field | Value |
|---|---|
| Activity | P008-FINANCE-001 — Documentary contextualization and synthetic business case (Financial Intelligence Studio) |
| Phase | Phase 2 — Educational Projects, financial exercise foundation only (exercise deferral lifted by the Owner for this scope) |
| Date | 2026-12-09 |
| Status | Implemented and validated; pending Owner acceptance. Application, dashboard, UI/UX and forecasting not implemented (excluded) |
| Repository state | Branch `main`, no commits (unborn HEAD); every file untracked; nothing staged, committed or pushed |

## Done, with evidence

| Deliverable | Location | Evidence |
|---|---|---|
| Documentary index (seven references, rights handling) | `projects/financial_accounting/docs/documentary_index.md` | Private collection verified against the discovery manifest (SHA-256 and size match for all seven); three course workbooks copied privately, four published works indexed in place; Owner-held report |
| Knowledge records | `projects/financial_accounting/knowledge/` | Five records, each the single authority for its domain |
| Synthetic workbook | `projects/financial_accounting/data/Financial_Business_Case.xlsx` | Dataset 1.0.0, SHA-256 `046e441ea080fb49d040032fcc82bbf6467b126abd0627fed0654e37b548ea27` |
| Schema and data dictionary | `projects/financial_accounting/data/business_case_schema.json`, `projects/financial_accounting/docs/business_case_data_dictionary.md` | Dictionary generated from the schema by the generator |
| Generator | `projects/financial_accounting/tools/generate_business_case.py` | Byte-identical regeneration (V24 PASS) |
| Input validator and negative fixtures | `projects/financial_accounting/tools/validate_business_case.py`, `projects/financial_accounting/data/negative_fixtures/` | See validation below |
| Independent reference results | Owner-held, outside the repository and outside both comparison contexts | 17 statement-level reconciliation checks PASS; 12 result files with SHA-256 recorded privately |

### Synthetic case

- **Company.** A fictional metal-furniture manufacturer, named provisionally "P008 Manufacturing — Educational Case". The name is a parameter: `Company.company_name`.
- **Products.** 3 categories and 7 products; one product launches in 2023-04.
- **Horizon.** 60 months, 2022-01 to 2026-12. The opening position is derived from 15 start-up events (2021-10 to 2021-12).
- **Opening position.** Cash 1,480,000.00; total assets 6,840,000.00; loan 3,000,000.00; capital 4,000,000.00; pre-operating loss 360,000.00.
- **Record counts:**

  | Sheet | Records |
  |---|---|
  | Sales | 405 |
  | Expenses | 780 (13 accounts × 60) |
  | Working_Capital | 60 |
  | Bank_Control | 60 |
  | Fixed_Assets | 9 (6 opening, 3 acquisitions) |
  | Debt | 2 |
  | Equity_Events | 15 |
  | Startup_Expenses | 15 |
  | Opening_Balance | 14 |
  | Tax, Market_Assumptions, TREMA_Assumptions | 5 each |

- **Behaviour.**
  - Net sales grow every year; net margin improves after early start-up losses. (Figures withheld in
    P008-FINANCE-002: they are derived results reserved for independent evaluation.)
  - Costs rise faster than prices in 2023.
  - Events: a capacity expansion financed by debt and equity (2024-06), a demand dip (2025-05 to 2025-07) and one declining product (2026).

### Methods adopted (Owner direction; pending acceptance)

- **TREMA.** (1 + real required return)(1 + expected inflation) − 1. See `projects/financial_accounting/knowledge/trema.md`.
- **WACC.** CAPM cost of equity; after-tax cost of debt using the ISR rate only as the tax shield; target weights that sum to 100 %. See `projects/financial_accounting/knowledge/wacc.md`.
- **Statements.** Indirect cash flow. Year-to-date educational ISR with loss carryforward. Dividends capped at prior year-end accumulated results. See `projects/financial_accounting/knowledge/financial_statements_and_periods.md`.
- **Ratios.** 360-day year with 30-day months, average balances, and monthly return and turnover ratios annualized × 12. Invalid denominators give N/A. See `projects/financial_accounting/knowledge/financial_ratios.md`.

## Validation

All commands were run on 2026-12-09, on the uncommitted working tree.

| Check | Command | Result |
|---|---|---|
| Input contract (V01–V07, V10–V12, V15a, V18a, V20, V23, V25a) | `python tools/validate_business_case.py` (from `projects/financial_accounting/`) | PASS (exit 0) |
| Reproducibility (V24) | same, with `--check-reproducibility` | PASS: identical SHA-256 |
| Restricted terms in the workbook and the eight fixtures (V25b) | same, with a private `--restricted-terms` list kept outside the repository | PASS: 0 of 33 terms found. Negative control (planted term): FAIL, as expected |
| Negative fixtures | validator on each `NF-*.xlsx` | NF-01..05, 07, 08 rejected on the intended checks; NF-06 accepted by design |
| Statement-level reconciliation (assignment obligations 6, 8–22) | Owner-held reference model | PASS: A = L + E for 60 of 60 months; derived cash = bank control for 60 of 60 months with zero difference; direct-method receipts and payments = bank totals |
| Reference model on the fixtures | same | NF-04, 05, 06 and 07 fail their reconciliation; NF-01, 02, 03 and 08 rejected as malformed |
| Repository structure | `scripts/validation/check_repository_structure.ps1` | FAIL (exit 1): only three pre-existing empty directories not created by this activity (see Pending) |
| Public content, all scopes, with a private restricted-term list | `scripts/validation/check_public_content.ps1 -Scope All -RestrictedTermsFile <private list>` | PASS (exit 0; REVIEW: intended public URLs and generated workbooks) |
| Public-content scanner self-test | `scripts/validation/check_public_content.ps1 -SelfTest` | PASS |
| Semantic review of every new file | manual | PASS after correction: statements attributing findings to private sources were rewritten as generic guidance (policy §3.2) |

**Limitation.** The generator and the reference model were written by the same author. They are independent in code and method, not in authorship, so reconciliation proves arithmetic consistency, not conceptual correctness. Each input category's treatment was reviewed separately; see `projects/financial_accounting/knowledge/reconciliation_and_integrity.md` §3.

## Pending (holder)

| # | Item | Holder |
|---|---|---|
| 1 | Acceptance of the financial foundation and the adopted conventions: TREMA, WACC, ratio semantics (360 days, × 12 annualization), interest paid in operating cash flow, educational ISR | Owner |
| 2 | OD-N1: final fictional company name. Change `COMPANY` in the generator and regenerate; the figures do not change | Owner |
| 3 | OD-E2: whether the governed implementation may read `projects/financial_accounting/tools/`, since the generator contains an income and cash simulation. Record the decision in the comparison protocol | Owner |
| 4 | OD-E3: when to establish the exercise entrypoint and settings (governance §3.3); still deferred | Owner |
| 5 | OD-R1, OD-R2: private copying of the two in-place references once their rights are known; how specifically course materials may be identified in the public index | Owner |
| 6 | Three empty directories present before this activity: projects/financial_accounting/examples, projects/financial_accounting/docs/conceptual, projects/thermal_control/docs. They make the structure check fail; remove them or give them content. *Resolved in P008-FINANCE-002: `projects/financial_accounting/docs/conceptual/` now holds the accepted mockup; the other two were removed.* | Owner or the activity that created them |
| 7 | Functional specification, architecture contract, UI/UX contract and mockups | Owner and GPT (next activity) |

Simplifications to disclose to participants:

- no VAT;
- no PTU and no legal reserve;
- taxable base equals accounting base;
- expenses and interest paid in the month incurred;
- no bad debts and no asset disposals;
- plant depreciation presented as an operating line.

## Next action

The Owner reviews the knowledge records and the workbook, decides items 1–3, and starts the Owner/GPT functional-specification and UI/UX activity. The workbook and the knowledge records are its inputs. The application is not implemented until the Owner authorizes it.
