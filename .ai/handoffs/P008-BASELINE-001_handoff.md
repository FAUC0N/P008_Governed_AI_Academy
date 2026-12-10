# Handoff — P008-BASELINE-001

| Field | Value |
|---|---|
| Activity | P008-BASELINE-001 — Owner acceptance, workshop baseline publication and comparison readiness |
| Date | 2026-12-10 |
| Status | Owner acceptance recorded; licensing materialized; publication gates PASS; initial commit and push authorized (OD-02, OD-03). Application not implemented |
| Repository state at the time of writing | Branch `main`, unborn HEAD, nothing staged; remote `origin` = `https://github.com/FAUC0N/P008_Governed_AI_Academy.git`, empty. This handoff is part of the initial commit; the commit SHA and the verified remote state are reported in the activity closeout |

## Owner decisions recorded

| Decision | Recorded in |
|---|---|
| Acceptance of P008-FINANCE-001, specification 0.2, corrected knowledge records, synthetic case 1.0.0, mockup v0.1, design reference v0.1, bounded workshop scope | Specification header and §8, knowledge records, documentary index, exercise README, manifest |
| Provisional fictional company identity retained; workbook not regenerated or renamed | Manifest; workbook SHA-256 unchanged |
| OD-C1 fixtures withheld from both arms during implementation; OD-C2 design reference for Arm B; OD-C3 independently staged workspaces, isolated host preferred; OD-C4 tools publishable, excluded from workspaces | `projects/financial_accounting/docs/comparison_protocol.md` §6 |
| OD-01 licensing: MIT for original code, CC BY 4.0 for original documentation, copyright holder INVENTSE CORPORATION (project organization in the manifest and README) | `LICENSE`, `LICENSE-DOCS.md`, master plan, README |
| OD-01a (new, open): licensing of the synthetic dataset and of the conceptual design artifacts — not covered by the Owner's direction, so left unlicensed | `LICENSE-DOCS.md`, master plan |
| OD-02, OD-03 initial commit and push, conditional on the gates | Master plan |

## Publication gates (2026-12-10)

| Gate | Command / method | Result |
|---|---|---|
| Artifact identities | `sha256sum` | PASS — dataset `046e441e…ea27`, schema `3a35b5d1…7fda`, mockup `3c53dfc4…4526`, design reference `b23c40ec…e681` all unchanged |
| Repository structure | `scripts/validation/check_repository_structure.ps1` | PASS (exit 0) |
| Public content | `check_public_content.ps1 -Scope All` | PASS (0 FAIL; REVIEW: intended URLs, generated workbooks) |
| Scanner self-test | `check_public_content.ps1 -SelfTest` | PASS |
| Restricted terms, repository | same with the private repository list (31 terms, kept outside the repository) | PASS (0 FAIL) |
| Restricted terms, workbook list on the repository | same with the private workbook list (33 terms) | 13 hits, all at the authorized Owner and organization attribution (the workbook list adds those two names, which must not appear in the synthetic workbook). Not a finding |
| V25b workbook and fixtures | `validate_business_case.py --restricted-terms <private workbook list>` on the workbook and the eight fixtures | PASS (9 of 9) — previously NOT EXECUTED |
| Scanner positive control | throwaway list with a known phrase | FAIL as expected (13 hits); list deleted |
| Workbook integrity | `validate_business_case.py` | PASS (15 PASS) |
| Reproducibility and statement-level reconciliation | — | Reused, not rerun: V24 (P008-FINANCE-002) and the private reconciliation (P008-FINANCE-001) apply because the workbook hash is unchanged |
| Design reference | `make_design_reference.py --check` | PASS |
| Links and references | structure check §6 | PASS |
| License scope | manual | PASS — no grant beyond the Owner's direction; third-party works and trademarks excluded |
| Semantic review of the full candidate | manual, every file | PASS — no secrets, absolute paths, machine configuration, proprietary or customer data, restricted documents, private provenance, expected evaluation outputs or implementation outputs; Owner and organization attribution intended |

Ignored and untracked review: no ignored file is present; `tree.txt` is no longer on disk (removed outside this
activity) and stays ignored. The private discovery folder, the reference model, its results, the term lists and
the Arm A delivery are outside the repository.

## Publication inventory

65 files: the 62 of P008-FINANCE-002 plus `LICENSE`, `LICENSE-DOCS.md` and this handoff. Staged by explicit path from
`git ls-files --others --exclude-standard`; never `git add .`.

## Comparison readiness

Arm B is staged after the push with
`python tools/stage_comparison_workspaces.py stage --arm governed --target <folder> --no-negative-fixtures` and
verified; the path is reported in the closeout. Isolation status per boundary: protocol §4 (content isolation and
instruction discovery verified; filesystem and remote access isolation not demonstrated).

## Pending (holder)

| # | Item | Holder |
|---|---|---|
| 1 | OD-01a licensing of the synthetic dataset and conceptual design artifacts | Owner |
| 2 | Arm A metadata (model, effort, tools, environment, time) for the protocol | Owner |
| 3 | Enforced filesystem and network isolation for Arm B (isolated host or account, connectors off, service-only network allow-list) | Owner / operator |
| 4 | Authorization of the governed implementation (Arm B) | Owner |
| 5 | Recording the publication outcome (commit SHA, remote verification) in a committed record needs a follow-up documentation commit, not authorized by this assignment | Owner |
| 6 | Acceptance of Level 1 Academy governance (still pending since P008-FOUNDATION-001) | Owner |

## Next action

The Owner sets up the Arm B execution environment per protocol §4 and, when implementation is authorized, opens a
fresh Claude Code session in the staged workspace's `projects/financial_accounting/` folder with the common prompt.
