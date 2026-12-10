# Handoff — P008-BASELINE-001

| Field | Value |
|---|---|
| Activity | P008-BASELINE-001 — Owner acceptance, workshop baseline publication and comparison readiness |
| Date | 2026-12-10 |
| Status | Owner acceptance recorded; initial publication executed, verified and accepted by the Owner; licensing completed (OD-01, OD-01a). Application not implemented |
| Repository state | Published; see *Publication record*. This handoff was first committed in the initial publication commit and updated by the follow-up closeout commit |

## Owner decisions recorded

| Decision | Recorded in |
|---|---|
| Acceptance of P008-FINANCE-001, specification 0.2, corrected knowledge records, synthetic case 1.0.0, mockup v0.1, design reference v0.1, bounded workshop scope | Specification header and §8, knowledge records, documentary index, exercise README, manifest |
| Provisional fictional company identity retained; workbook not regenerated or renamed | Manifest; workbook SHA-256 unchanged |
| OD-C1 fixtures withheld from both arms during implementation; OD-C2 design reference for Arm B; OD-C3 independently staged workspaces, isolated host preferred; OD-C4 tools publishable, excluded from workspaces | `projects/financial_accounting/docs/comparison_protocol.md` §6 |
| OD-01 licensing: MIT for original code, CC BY 4.0 for original documentation, copyright holder INVENTSE CORPORATION (project organization in the manifest and README) | `LICENSE`, `LICENSE-DOCS.md`, master plan, README |
| OD-01a: licensing of the synthetic dataset and conceptual design artifacts — opened at the initial publication (then unlicensed), decided in the closeout: HTML source code and JSON schemas MIT; visual design content and synthetic workbooks CC BY 4.0. `LICENSE` restored to the standard MIT text; scope only in `LICENSE-DOCS.md` | `LICENSE`, `LICENSE-DOCS.md`, master plan, READMEs |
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

## Publication record

| Item | Value |
|---|---|
| Initial publication | 2026-12-10, commit `0634f88f57fb7bf7e4db17975f6cc957d91eb7f8`, *Initialize governed AI academy workshop baseline*, author FAUC0N |
| Inventory | 65 files; committed tree identical to the reviewed allow-listed inventory |
| Destination | https://github.com/FAUC0N/P008_Governed_AI_Academy (public), branch `main`; remote was empty before the push; normal push, no force |
| Verification | `git ls-remote origin` → remote branch `main` = local HEAD; upstream tracking set to `main` on `origin`; working tree clean; unauthenticated GitHub API: repository public, `main` commit = `0634f88f…` |
| Gates | All PASS (table above). Newly executed: identities, structure, public content, self-test, restricted-term scans (repository list, workbook list, V25b on workbook and fixtures), validator, design-reference check, staged-index scan. Reused: reproducibility (V24) and private statement-level reconciliation (unchanged workbook hash) |
| License detection after the initial push | `NOASSERTION` (scope note appended to the MIT text); corrected by the follow-up commit |
| Owner | Publication outcome accepted (P008-BASELINE-001 closeout) |
| Follow-up commit | *Finalize workshop publication and licensing records*: these records, final licensing, workspace allow-list. Its SHA is reported in the final execution report |

## Comparison readiness

Arm B is staged after the push with
`python tools/stage_comparison_workspaces.py stage --arm governed --target <folder> --no-negative-fixtures` and
verified; the path is reported in the closeout. Isolation status per boundary: protocol §4 (content isolation and
instruction discovery verified; filesystem and remote access isolation not demonstrated).

## Pending (holder)

| # | Item | Holder |
|---|---|---|
| 1 | Arm A metadata (model, effort, tools, environment, time) for the protocol | Owner |
| 2 | Enforced filesystem and network isolation for Arm B (isolated host or account, connectors off, service-only network allow-list) | Owner / operator |
| 3 | Authorization of the governed implementation (Arm B) | Owner |
| 4 | Acceptance of Level 1 Academy governance (still pending since P008-FOUNDATION-001); separate decision, not a prerequisite for this publication or the comparison | Owner |

## Next action

The Owner sets up the Arm B execution environment per protocol §4 and, when implementation is authorized, opens a
fresh Claude Code session in the staged workspace's `projects/financial_accounting/` folder with the common prompt.
