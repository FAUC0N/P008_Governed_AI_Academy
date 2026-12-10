# Project Manifest — P008 Governed AI Academy

Canonical record of the current, verified state. Updated at every closeout. Plans live in
`.ai/governance/P008_MASTER_PLAN.md`; history in `CHANGELOG.md`.

## 1. Identity

| Field | Value |
|---|---|
| Organization | INVENTSE CORPORATION |
| Project | P008 — Governed AI Academy |
| Repository | `P008_Governed_AI_Academy` |
| Remote | `https://github.com/FAUC0N/P008_Governed_AI_Academy.git` — public at https://github.com/FAUC0N/P008_Governed_AI_Academy since 2026-12-10 |
| Primary branch | `main` |
| Project Owner | Jorge Varela |
| Description | Formación en desarrollo de proyectos gobernados y asistidos por inteligencia artificial |

## 2. Current phase

**Phase 0 — Project Foundation.** Activity P008-FOUNDATION-001: implemented and structurally validated; pending
independent verification of instruction discovery; pending Owner acceptance; publication not authorized.

**Phase 1 — Workshop Infrastructure.** Activity P008-INFRASTRUCTURE-001: discovery, assessment and implementation
plan delivered (`.ai/handoffs/P008-INFRASTRUCTURE-001_assessment.md`); pending Owner decisions (assessment §19).
Stage A standalone setup prototype implemented outside the repository and fixture-validated; physical-machine
validation (acceptance gate) pending, Owner-executed (`.ai/handoffs/P008-INFRASTRUCTURE-001_handoff.md`, Stage A).

**Phase 2 — Educational Projects (financial exercise foundation only).** Activity P008-FINANCE-001: knowledge
records, documentary index, synthetic input workbook, generator, input validator and negative fixtures implemented
and validated; pending Owner acceptance. Activity P008-FINANCE-002: specification P008-FIN-SPEC-001 integrated
(revision 0.2), accepted mockup registered, design reference derived, knowledge corrections resolved, exercise
entrypoint and settings established, comparison staging defined and verified. Activity P008-BASELINE-001: the
Owner accepted the financial baseline (P008-FINANCE-001, specification 0.2, corrected knowledge, case 1.0.0,
mockup v0.1, design reference v0.1), decided licensing (OD-01) and authorized the initial commit and push (OD-02,
OD-03) subject to the publication gates. The application is not implemented
(`.ai/handoffs/P008-BASELINE-001_handoff.md`).

**Phase 2 — financial forecasting extension (knowledge foundation only).** Activity P008-FORECAST-001: the original
common implementation prompt registered byte for byte under `.ai/prompts/`; ARIMA forecasting knowledge record,
documentary references and candidate forecasting contract materialized and structurally validated; **proposed,
pending Owner acceptance**, not in force. Forecasting remains outside the accepted specification 0.2. No
implementation (`.ai/handoffs/P008-FORECAST-001_handoff.md`).

**Release readiness.** Activity P008-RELEASE-001 (2026-12-10): by Owner direction the thermal-control exercise is
withdrawn from the active scope and removed from the distributable tree (governance §4.5); the workshop presentation
v1.14, the comparative study v1.0 and the candidate Dashboard/F10 mockup v0.2 are registered; comparison staging
protects all workshop material. No P008-FINANCE-003 record exists in the repository: the specification remains
revision 0.2 (F01–F09) and F10 forecasting remains proposed. The Owner resolved the three release blockers: explicit
clearance of the two tool screenshots embedded in presentation v1.14 (OD-R1), forecasting consolidation deliberately
deferred to P008-FINANCE-003 after publication (OD-R2), and the license scope of the workshop HTML artifacts (OD-01b).
Publication of this baseline to `main` authorized by the Owner (`.ai/handoffs/P008-RELEASE-001_handoff.md`).

**Accepted functional baseline:** specification P008-FIN-SPEC-001 revision 0.2, views F01–F09, the accepted financial
knowledge records, mockup v0.1 and design reference v0.1, synthetic case 1.0.0, and the first comparative experiment
with its preserved evidence. **Candidate resources (non-normative, deferred to P008-FINANCE-003, after this publication):** ARIMA knowledge
record, forecasting contract 0.1, FORECAST-001 assessment and Dashboard/F10 mockup v0.2. F10 is not an implemented,
validated or accepted capability.

## 3. Repository architecture

Defined in `.ai/governance/project_architecture_governance.md` §4. Materialized:

```text
.ai/governance/      governance, master plan, public content policy, methodology, knowledge registry
.ai/knowledge/       1 node (environment)
.ai/handoffs/        activity handoffs and assessments
.ai/prompts/         registered prompts (P008-FIN-PROMPT-001, historical)
.claude/             CLAUDE.md, rules/ (2), skills/ (3), settings.json
docs/philosophy/     governing philosophy
docs/guides/         opening an exercise in Claude Code
workshops/beyond_the_prompt/      README, presentation v1.14, evidence/ (comparative study v1.0)
projects/financial_accounting/   CLAUDE.md, .claude/settings.json, README, knowledge/ (incl. proposed ARIMA forecasting), docs/
                                 (specification, candidate forecasting contract, conceptual/ accepted mockup v0.1, design
                                 reference v0.1 and candidate Dashboard/F10 mockup v0.2, comparison protocol),
                                 data/ (workbook, schema, negative fixtures), tools/
scripts/validation/  structure and public-content checks
```

Deferred structures are listed in governance §4.4 and are intentionally absent; retired structures (the former
thermal-control exercise) are listed in §4.5.

## 4. Implemented foundation

| Deliverable | State |
|---|---|
| Level 1 governance and authority model | Implemented; structurally validated; pending Owner acceptance |
| Master plan, phases, open decisions | Implemented; pending Owner acceptance |
| Public content policy and publication-review procedure | Implemented; procedure not yet exercised on a real publication |
| Educational methodology (introductory) | Implemented; pending Owner acceptance |
| Native agent configuration | Implemented; structurally validated; discovery documented, **pending independent observation** |
| Validation scripts | Implemented; operationally validated (executed, self-test passing) |
| Workshop and exercise identity | Implemented (documentation); financial exercise only since P008-RELEASE-001 |
| Workshop presentation v1.14 (`workshops/beyond_the_prompt/`) | Owner-produced; registered; unchanged; embedded product screenshots cleared by the Owner (OD-R1); self-contained; resource actions, QR payloads and embedded-artifact identities verified (P008-RELEASE-001); external-computer test of v1.14 **not executed** (earlier version transferred by the Owner) |
| Comparative study v1.0 of the first experiment (`workshops/beyond_the_prompt/evidence/`) | Owner-produced historical evidence; registered; unchanged |
| Candidate Dashboard/F10 mockup v0.2 | Owner-placed; registered as a **candidate**, non-normative, deferred to P008-FINANCE-003, after this publication; F10 views verified; Dashboard filters, period selection and reset not represented (FINANCE-003 scope) |
| Financial exercise foundation (knowledge, documentary index, synthetic workbook, tooling) | Implemented; input and statement-level validation PASS; **Owner-accepted** (P008-BASELINE-001) |
| Financial specification, accepted mockup, design reference, exercise entrypoint and comparison staging | Implemented; structurally validated; discovery observed in a fresh session; specification, mockup and design reference **Owner-accepted** (P008-BASELINE-001) |
| Exercise implementations (applications) | **Not implemented** (Phase 2) |
| Original common implementation prompt P008-FIN-PROMPT-001 | Registered (P008-FORECAST-001); SHA-256 verified; byte preservation enforced by `.gitattributes` |
| ARIMA forecasting knowledge record and candidate forecasting contract | Implemented (documentation); structurally validated; **candidate, not in force**, deferred to P008-FINANCE-003, after this publication |
| Participant setup, dependency checks, MCP configuration | Stage A prototype implemented **outside the repository**; automated fixture validation PASS; physical validation **pending**; nothing materialized in the repository |
| License | **Decided** (OD-01, OD-01a, OD-01b): MIT for software, tools, JSON schemas, configuration and HTML source (including the workshop artifacts and the embedded first-experiment applications); CC BY 4.0 for documentation, educational presentation content, visual design and the synthetic workbooks; speaker photograph, logos and the product screenshots excluded (`LICENSE`, `LICENSE-DOCS.md`) |

## 5. Validation status

Last run: 2026-12-09, P008-FOUNDATION-001, Windows PowerShell 5.1 and PowerShell 7, on the uncommitted working tree.

| Check | Command | Result |
|---|---|---|
| Repository structure | `scripts/validation/check_repository_structure.ps1` | PASS (exit 0) |
| Public content, all scopes | `scripts/validation/check_public_content.ps1 -Scope All` | PASS (exit 0; REVIEW items: intended public URLs only) |
| Public-content scanner self-test | `scripts/validation/check_public_content.ps1 -SelfTest` | PASS (exit 0) |
| Public content with a private restricted-term list | same, with `-RestrictedTermsFile` (list kept outside the repository) | PASS (exit 0) |
| Negative controls | planted synthetic token (exit 1), empty directory (exit 1), throwaway fixture repository for index and history scopes (exit 1, deleted secret found in history) | PASS — checks report real failures |
| Semantic public-content review | manual, every candidate file | PASS — automated results are supporting evidence only |
| Instruction discovery in a fresh session | procedure in `.ai/handoffs/P008-FOUNDATION-001_handoff.md` | BLOCKED — headless session could not authenticate; pending Owner-run procedure |
| History scan | `-Scope History` | NOT APPLICABLE — no commits |
| Financial input workbook (P008-FINANCE-001) | `python tools/validate_business_case.py --check-reproducibility` in `projects/financial_accounting/` | PASS (exit 0), byte-identical regeneration |
| Financial statement-level reconciliation | Owner-held reference model, outside the repository | PASS (17 checks) |
| Repository structure, rerun at P008-FINANCE-001 closeout | `scripts/validation/check_repository_structure.ps1` | FAIL — three pre-existing empty directories, not created by that activity (handoff, Pending 6) |
| Public content, rerun at P008-FINANCE-001 closeout | `-Scope All` with a private restricted-term list | PASS (exit 0) |
| P008-FINANCE-002 (2026-12-10): input validator and reproducibility | `python tools/validate_business_case.py --check-reproducibility` | PASS (16 PASS; workbook SHA-256 unchanged) |
| P008-FINANCE-002: negative fixtures | validator on each `NF-*.xlsx` | PASS — NF-01..05, 07, 08 rejected on their intended checks; NF-06 accepted by the input stage by design |
| P008-FINANCE-002: design reference and comparison staging | `tools/make_design_reference.py --check`; `tools/stage_comparison_workspaces.py stage/verify` both arms; planted-content negative controls | PASS |
| P008-FINANCE-002: fresh-session discovery in `projects/financial_accounting/` | Claude Desktop session, default permission mode | PASS — exercise and Academy instructions and rules loaded; Read of `projects/financial_accounting/tools/` denied |
| P008-FINANCE-002: repository structure and public content | both checks, see handoff | See `.ai/handoffs/P008-FINANCE-002_handoff.md` |
| P008-FORECAST-001 (2026-12-10): structure, public content, self-test, restricted terms, artifact identities, workbook validator, formula verification | see handoff | See `.ai/handoffs/P008-FORECAST-001_handoff.md` |
| P008-RELEASE-001 (2026-12-10): structure (PS 5.1 and 7), public content with restricted terms, self-test, workbook validator with V24 and V25b, design reference, staging of both arms with negative control, presentation resources and QR decoding | see handoff | Structure and public content PASS; see `.ai/handoffs/P008-RELEASE-001_handoff.md` |

## 6. Pending decisions

See `.ai/governance/P008_MASTER_PLAN.md` §9 (OD-01 license, OD-02 first commit, OD-03 first push, OD-04 to OD-06
for later phases). Proposed OD-07 to OD-20 for the workshop infrastructure are listed in
`.ai/handoffs/P008-INFRASTRUCTURE-001_assessment.md` §19, pending Owner review before registration in the master
plan. Financial exercise decisions (acceptance, final fictional company name, comparison access to the generator,
exercise entrypoint timing) are listed in `.ai/handoffs/P008-FINANCE-001_handoff.md`; their current state, the
comparison decisions OD-C1 to OD-C4 (decided in P008-BASELINE-001) are in
`projects/financial_accounting/docs/comparison_protocol.md`. Forecasting extension decisions OD-F (OD-F1 to OD-F9) are
in `projects/financial_accounting/docs/forecasting_contract.md` §15 and are deferred with P008-FINANCE-003. OD-01, OD-01a, OD-01b,
OD-02, OD-03, OD-R1 and OD-R2 are decided. Acceptance of the
Level 1 Academy governance documents remains a separate, open Owner decision.

## 7. Repository state

P008-RELEASE-001 publication (Owner-authorized, 2026-12-10): one commit, *Consolidate financial-only workshop release and
retire thermal exercise*, on top of `3d70d3cb3712dc17f483ac9261ba0954b1d3b355`, pushed normally to `main` on `origin`; it
carries the P008-FORECAST-001 and P008-RELEASE-001 changes (inventory in the P008-RELEASE-001 handoff). A commit cannot
contain its own SHA: the SHA and the remote verification are reported in the activity's final execution report.
Initial publication 2026-12-10: commit `0634f88f57fb7bf7e4db17975f6cc957d91eb7f8` (*Initialize governed
AI academy workshop baseline*, 65 files), verified equal to `main` on `origin` with `git ls-remote` and the public GitHub
API. A follow-up commit (*Finalize workshop publication and licensing records*) records this evidence and the final
licensing; its SHA is reported in the activity's final execution report, not inside itself.

## 8. Next recommended activity

Owner runs the Stage A physical validation checklist on a separate computer and returns the evidence; Owner
decides the Stage A escalations (launcher mechanism, Windows warnings, npm audit findings). Then: review of the foundation and of the P008-INFRASTRUCTURE-001 assessment; decisions OD-02, OD-07 and OD-08
(ideally OD-01 and OD-03); then an implementation assignment for the workshop bootstrap, starting with phase I-0
(publication review and repository bundle). See `.ai/handoffs/P008-INFRASTRUCTURE-001_handoff.md`.

Release: external clone verification of the published baseline on a separate computer (P008-RELEASE-001 handoff).

Then P008-FINANCE-003, forecasting consolidation (deferred by the Owner): OD-F1 to OD-F9, the specification revision
that would admit F10, the Dashboard/F10 UI/UX, the governed-arm allow-list for the forecasting documents, and the
evaluator reference outside the workspaces; first for internal validation, then as a workshop exercise
(`.ai/handoffs/P008-FORECAST-001_handoff.md`).

First comparison experiment: both arms delivered; evaluated in the comparative study v1.0 (protocol §1).
