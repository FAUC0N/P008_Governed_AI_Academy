# Handoff — P008-FORECAST-001

| Field | Value |
|---|---|
| Activity | P008-FORECAST-001 — ARIMA financial forecasting knowledge foundation (Financial Intelligence Studio) |
| Phase | Phase 2 — financial exercise, forecasting extension knowledge only |
| Date | 2026-12-10 |
| Status | Delivered and validated; knowledge record and candidate contract **proposed, pending Owner acceptance**; no implementation |
| Repository state | Branch `main`, HEAD `3d70d3cb3712dc17f483ac9261ba0954b1d3b355` (published baseline); all changes below uncommitted; nothing staged, committed, pushed or published |
| Execution | Claude Code (desktop), model Claude Opus 5.5; elapsed about 20 minutes of wall-clock time from context recovery to validation (from file timestamps; approximate) |

## Done, with evidence

| Deliverable | Location | Evidence |
|---|---|---|
| Documentary selection report | `.ai/handoffs/P008-FORECAST-001_assessment.md` §2 | M14, M17, M18, M26 resolved via the discovery manifest; SHA-256 and size equal; read-only extraction, no macros or links executed; gaps closed with W01–W03 |
| Updated documentary index | `projects/financial_accounting/docs/documentary_index.md` §3–§4 | References, sections, rights and handling; nothing copied |
| Canonical knowledge record | `projects/financial_accounting/knowledge/arima_forecasting.md` | [F]/[P] marking; five source conflicts recorded (assessment §2.5); formula verification §8 |
| Candidate forecasting contract | `projects/financial_accounting/docs/forecasting_contract.md` | Status proposed; series, inputs, horizons, selection, evaluation, outputs, diagnostics, failures, precision, reproducibility, traceability, tolerances, regression obligations, decisions, adoption mechanism |
| Technical feasibility | Assessment §6 | Six options; documented facts separated from observations |
| Independent validation strategy | Assessment §7; contract §12 | Evaluator-only, outside workspaces; tolerances proposed |
| Evolution evaluation criteria (candidate) | Assessment §8 | For Owner integration into the comparison protocol (not modified) |
| Original prompt registration | `.ai/prompts/`, governance §4.1, `.gitattributes` | Hash `8975acb7…8260` equal to expected; filtered and raw Git blobs identical after the attribute rule |
| Context integration | Governance §3.3/§4.1/§4.4, knowledge registry, master plan OD-F, manifest, changelog, exercise README and `CLAUDE.md` | One authority per responsibility; forecasting marked proposed and out of scope everywhere |

## Files created or modified

Created: `.ai/prompts/README.md`, `.ai/handoffs/P008-FORECAST-001_assessment.md`, this handoff,
`projects/financial_accounting/knowledge/arima_forecasting.md`, `projects/financial_accounting/docs/forecasting_contract.md`.
Registered (Owner-placed, unchanged): `.ai/prompts/P008-FIN-PROMPT-001_initial_implementation.md`.
Modified: `.gitattributes`, `.ai/governance/project_architecture_governance.md`, `.ai/governance/P008_MASTER_PLAN.md`,
`.ai/governance/knowledge_registry.md`, `PROJECT_MANIFEST.md`, `CHANGELOG.md`, `projects/financial_accounting/README.md`,
`projects/financial_accounting/CLAUDE.md`, `projects/financial_accounting/docs/documentary_index.md`.
Not touched: workbook, schema, fixtures, tools, specification, mockup, design reference, comparison protocol, both
frozen implementation workspaces, course presentation, academic originals.

## Methodological recommendations (proposed)

- Series: net sales (primary), COGS and operating expenses with one common procedure; COGS with an informational
  gross-margin coherence diagnostic.
- Window 2023-01 onward (2022 start-up ramp excluded); log transform; `D = 1`, `P = Q = 0`, `d = 0` with drift;
  exact ML ARMA on `∇₁₂ ln y`; `p, q ≤ 2`, `p + q ≤ 3`; AICc selection; Ljung-Box and root gates; mandatory naive and
  seasonal-naive benchmarks; expanding rolling origin from 2025-12.
- Horizons 3 and 6 months, 6 principal; 12 months excluded (one validation origin).
- Runtime: bounded in-application JavaScript estimation (no library), benchmarks always present; fallback for Owner
  decision as in assessment §6.

## Unresolved decisions (Owner)

OD-F1 to OD-F9 (contract §15), including the source conflicts CF-F1 to CF-F5 (assessment §2.5). Also: whether the
governed arm's staging allow-list adds the two new documents; integration of the evolution criteria into the
comparison protocol; authorization of an evaluator environment with pinned statsmodels (and optionally R) outside
the repository.

## Complexity and risks

Relative complexity of the recommended extension: medium (smaller than the financial engine; concentrated in
likelihood optimization and diagnostics). Main risks: optimizer convergence and boundary solutions; mismatched
conventions between implementation and reference (mitigated by contract §5 and §12); thin validation evidence for
six-month forecasts (seven origins); structural changes in the series that ARIMA does not model; scope creep into
forecast statements.

## Validation (2026-12-10, uncommitted working tree)

| Obligation | Command / method | Result |
|---|---|---|
| Source provenance and identity | SHA-256 and size against the discovery manifest | PASS (4 of 4) |
| Documentary selection sufficiency | Coverage matrix, assessment §2 | PASS; gaps closed with W01–W03 |
| Mathematical conventions | Scratch verification script (generic algebra and M14 example 5.1) | PASS (11 of 11) |
| Knowledge and contract consistency | Manual cross-review (thresholds, `k` counting, windows, horizons, sign) | PASS after one alignment edit |
| Financial series definitions | Against `financial_statements_and_periods.md` §1.1 and the dictionary | PASS — conversion costs excluded from operating expenses |
| Workbook identity | `sha256sum` before and after | PASS (`046e441e…ea27`) |
| Other artifact identities | Schema, mockup, design reference, prompt | PASS (unchanged) |
| Workbook validator | `python tools/validate_business_case.py` | PASS (15 PASS, 1 NOT APPLICABLE, 2 NOT EXECUTED: V24 reproducibility not requested, V25b restricted terms not supplied) |
| No copyrighted or restricted content | Manual semantic review of every new and changed file; text patterns | PASS — citations only |
| No expected forecast results exposed | Manual review; numeric pattern scan of new files | PASS — no case statistic, parameter or forecast published |
| No modification of frozen implementations | No write outside the repository and the session scratch area; workspaces not opened | PASS by construction; their hashes NOT EXECUTED (not inspected by design) |
| Repository structure | `scripts/validation/check_repository_structure.ps1` | See closeout rerun below |
| Public content | `check_public_content.ps1 -Scope All`; `-SelfTest`; with the private repository term list | See closeout rerun below |
| Context discoverability in a fresh session | — | NOT EXECUTED (routing verified by reading; fresh-session check recommended when the extension is adopted) |
| Runtime feasibility experiment | — | NOT EXECUTED — not essential; would need unauthorized downloads |
| Independent reference computation | — | NOT APPLICABLE in this activity (strategy defined; evaluator task) |

Closeout rerun: recorded in the final execution report of this activity, because it runs after this file exists.

## Evidence and limitations

Assessment §9. Private working files (text extractions, series profile, verification script) stayed in the
session's temporary area outside the repository and are not deliverables.

## Readiness

The governed econometric foundation is materialized and validated. The project is **ready for the Owner and GPT to
finalize the forecasting functional and UI/UX contracts**, conditional on the OD-F decisions; before an extension
prompt is issued, the evaluator reference should be built and dry-run (assessment §7).

## Next action

Owner reviews the knowledge record, contract and assessment; decides OD-F1 to OD-F9 and the staging and protocol
items; with GPT finalizes UI/UX and architecture; then authorizes the evaluator environment and the reference dry
run. No implementation, prompt generation, commit or publication is authorized by this activity.
