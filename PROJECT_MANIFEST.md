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

## 3. Repository architecture

Defined in `.ai/governance/project_architecture_governance.md` §4. Materialized:

```text
.ai/governance/      governance, master plan, public content policy, methodology, knowledge registry
.ai/knowledge/       1 node (environment)
.ai/handoffs/        activity handoffs
.claude/             CLAUDE.md, rules/ (2), skills/ (3), settings.json
docs/philosophy/     governing philosophy
docs/guides/         opening an exercise in Claude Code
workshops/beyond_the_prompt/
projects/thermal_control/        scope README only
projects/financial_accounting/   CLAUDE.md, .claude/settings.json, README, knowledge/, docs/ (specification, conceptual/ mockup and
                                 design reference, comparison protocol), data/ (workbook, schema, negative fixtures), tools/
scripts/validation/  structure and public-content checks
```

Deferred structures are listed in governance §4.4 and are intentionally absent.

## 4. Implemented foundation

| Deliverable | State |
|---|---|
| Level 1 governance and authority model | Implemented; structurally validated; pending Owner acceptance |
| Master plan, phases, open decisions | Implemented; pending Owner acceptance |
| Public content policy and publication-review procedure | Implemented; procedure not yet exercised on a real publication |
| Educational methodology (introductory) | Implemented; pending Owner acceptance |
| Native agent configuration | Implemented; structurally validated; discovery documented, **pending independent observation** |
| Validation scripts | Implemented; operationally validated (executed, self-test passing) |
| Workshop and exercise identity | Implemented (documentation only) |
| Financial exercise foundation (knowledge, documentary index, synthetic workbook, tooling) | Implemented; input and statement-level validation PASS; **Owner-accepted** (P008-BASELINE-001) |
| Financial specification, accepted mockup, design reference, exercise entrypoint and comparison staging | Implemented; structurally validated; discovery observed in a fresh session; specification, mockup and design reference **Owner-accepted** (P008-BASELINE-001) |
| Exercise implementations (applications) | **Not implemented** (Phase 2) |
| Participant setup, dependency checks, MCP configuration | Stage A prototype implemented **outside the repository**; automated fixture validation PASS; physical validation **pending**; nothing materialized in the repository |
| License | **Decided** (OD-01, OD-01a): MIT for software, tools, JSON schemas, configuration and HTML source; CC BY 4.0 for documentation, visual design and the synthetic workbooks (`LICENSE`, `LICENSE-DOCS.md`) |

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

## 6. Pending decisions

See `.ai/governance/P008_MASTER_PLAN.md` §9 (OD-01 license, OD-02 first commit, OD-03 first push, OD-04 to OD-06
for later phases). Proposed OD-07 to OD-20 for the workshop infrastructure are listed in
`.ai/handoffs/P008-INFRASTRUCTURE-001_assessment.md` §19, pending Owner review before registration in the master
plan. Financial exercise decisions (acceptance, final fictional company name, comparison access to the generator,
exercise entrypoint timing) are listed in `.ai/handoffs/P008-FINANCE-001_handoff.md`; their current state, the
comparison decisions OD-C1 to OD-C4 (decided in P008-BASELINE-001) are in
`projects/financial_accounting/docs/comparison_protocol.md`. OD-01, OD-01a, OD-02 and OD-03 are decided. Acceptance of the
Level 1 Academy governance documents remains a separate, open Owner decision.

## 7. Repository state

Published. Initial publication 2026-12-10: commit `0634f88f57fb7bf7e4db17975f6cc957d91eb7f8` (*Initialize governed
AI academy workshop baseline*, 65 files), verified equal to `main` on `origin` with `git ls-remote` and the public GitHub
API. A follow-up commit (*Finalize workshop publication and licensing records*) records this evidence and the final
licensing; its SHA is reported in the activity's final execution report, not inside itself.

## 8. Next recommended activity

Owner runs the Stage A physical validation checklist on a separate computer and returns the evidence; Owner
decides the Stage A escalations (launcher mechanism, Windows warnings, npm audit findings). Then: review of the foundation and of the P008-INFRASTRUCTURE-001 assessment; decisions OD-02, OD-07 and OD-08
(ideally OD-01 and OD-03); then an implementation assignment for the workshop bootstrap, starting with phase I-0
(publication review and repository bundle). See `.ai/handoffs/P008-INFRASTRUCTURE-001_handoff.md`.

In parallel, for the financial exercise: the Owner opens the governed implementation session (Arm B) in the staged
workspace under the protocol's operator rules, when implementation is authorized. See
`.ai/handoffs/P008-BASELINE-001_handoff.md`.
