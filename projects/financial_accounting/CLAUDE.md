# CLAUDE.md — Financial Intelligence Studio (exercise `financial_accounting`)

Level 2 entrypoint of the P008 financial exercise. It routes into the exercise's governing documents and never
restates them. If this file and a governed document disagree, the governed document wins.

## Scope

- A session opened in this folder does **exercise work**. From the Academy only three obligations apply: the Public
  Content Policy, the Git and publication discipline and the repository boundary
  (`../../.ai/governance/project_architecture_governance.md` §3.2, §12). Academy phase plans, workshop logistics and
  Academy documentation duties do not apply here.
- Product: Financial Intelligence Studio, a read-only, local, offline, Spanish-language analysis application for the
  synthetic case (five fiscal years 2022–2026, 60 months, MXN). Its bounded scope is the specification's FC-01 and §8.
- Implementing the application requires an explicit Owner assignment. Without one, do not write application code.

## Context to recover, in this order

1. Academy obligations: `../../.ai/governance/public_content_policy.md` and
   `../../.ai/governance/project_architecture_governance.md` §3.2 and §12.
2. `README.md` — exercise scope, contents and limits.
3. `docs/P008-FIN-SPEC-001_functional_specification.md` — the single canonical product specification: functional
   (FC), data (DC), calculation applicability (CC), architecture (AC), UI/UX (UI) and validation (VC) contracts.
4. `docs/conceptual/P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html` — the design reference for
   implementation: the accepted mockup's markup, styles and interactions with every case figure removed.
5. `knowledge/` — formulas and conventions; each record is the single authority for its subject.
6. `data/business_case_schema.json` (structure and constraints) and `docs/business_case_data_dictionary.md` (meaning).
7. `data/Financial_Business_Case.xlsx` — the only financial input. Read values, never formulas.
8. Validation obligations: specification §7 (V01–V08) and DC-04 failure behavior. The negative fixtures
   (`data/negative_fixtures/`) are evaluation inputs: in a comparison workspace they are withheld and the evaluator
   applies them after delivery, so implement DC-04 from the schema and dictionary, not from the fixtures.

## Authority per responsibility

| Responsibility | Authority |
|---|---|
| Formulas and calculation conventions | `knowledge/` records |
| Input structure and field constraints | `data/business_case_schema.json` |
| Input meaning | `docs/business_case_data_dictionary.md` |
| Application behavior, architecture, integration, acceptance | the specification |
| Conceptual visual representation | the accepted mockup, used through the design reference |
| Forecasting method and candidate contract — **candidate, not in force; deferred to P008-FINANCE-003** | `knowledge/arima_forecasting.md`, `docs/forecasting_contract.md` |
| Candidate UI/UX for the Dashboard revision and F10 forecasting — **candidate, not in force; deferred to P008-FINANCE-003** | `docs/conceptual/P008_Financial_Intelligence_Studio_Dashboard_F10_Mockup_v0.2.html` |

A conflict between them is reported to the Owner; it is never resolved by silently changing a method or the scope.

## Rules

- **Forecasting is out of scope** (specification FC-01). The forecasting knowledge record and candidate contract are
  proposals; do not implement forecasting unless an Owner assignment adopts them through a specification revision.
- Derive every figure from the workbook. Figures found in documents, mockups or earlier outputs are never results,
  defaults or test oracles.
- **Protected resources.** Do not open `tools/` (dataset generator with the financial simulation, maintenance
  tooling), the accepted original mockup `docs/conceptual/P008_Financial_Intelligence_Studio_Mockup_v0.1.html`
  (embeds case figures), `docs/comparison_protocol.md`, the workshop presentation and evidence under
  `../../workshops/` (they embed earlier implementations and comparison results), expected results, or another
  implementation's work. In a staged comparison workspace they are absent by design; do not search for them
  elsewhere on the machine. The boundary is enforced by staging and permissions, not by this instruction alone
  (`docs/comparison_protocol.md`, available in the repository).
- Stay inside this folder. No new dependency, framework or network access without a demonstrated need recorded for
  Owner review (specification AC-01, AC-04). Do not retrieve this repository or its history from any remote
  source.
- Synthetic data only; write every file as if it were public.
- Report each validation obligation as PASS, FAIL, BLOCKED, NOT EXECUTED or NOT APPLICABLE with its evidence. File
  presence and screenshots are not runtime evidence.
- Never push, publish or force-push. A commit, if authorized, is not acceptance.

## State

Repository state: `../../PROJECT_MANIFEST.md`. Continuity: the latest `P008-FINANCE-*` handoff in
`../../.ai/handoffs/` (not present in staged comparison workspaces). Dataset maintenance (`tools/`) is preparation
work run from the repository root, not from an exercise session.
