# Changelog — P008 Governed AI Academy

Records the actual development activities of this repository, newest first. Current state lives in
`PROJECT_MANIFEST.md`.

## P008-BASELINE-002 — Financial application baseline and workshop presentation update

Status: Owner-authorized registration and publication to `main`. No application code changed; no forecasting, F10,
`index_forecasting.html` or P008-FINANCE-003 work executed.

### Added

- `projects/financial_accounting/app/` (21 files), copied unchanged by the Owner from the first experiment's governed
  arm; Owner-accepted as the product baseline for subsequent evolution (OD-A1); MIT (OD-01c). Byte identity with the
  original verified file by file; existing suites rerun: Node 32/32 PASS, real-browser check 16/16 PASS (startup,
  canonical workbook loading, F01–F09).
- Workshop presentation `workshops/beyond_the_prompt/P008_Governed_AI_Academy_Presentation_v1.16.html` (Owner-produced,
  unchanged), the active presentation; it adds the forecasting-extension prompt resource.
- `.ai/prompts/P008-FIN-PROMPT-002_r1.1_forecasting_extension.md` (Owner-placed, unchanged), registered as the authorized
  assignment for the subsequent experimental F10 extension; identical to the text embedded in v1.16 except for the
  file's final newline.
- `.ai/handoffs/P008-BASELINE-002_handoff.md`.

### Removed

- Presentation v1.14, superseded by v1.16 by the Owner; retired in governance §4.5 and recoverable from commit
  `1c1b533`. Its entries below remain as history.

### Changed

- `LICENSE-DOCS.md`: application source row (OD-01c). Master plan: OD-A1 and OD-01c decided, OD-F and OD-R1 notes
  (prompt 002 registered; the two cleared images are byte-identical in v1.16). Prompt index, manifest, root, workshop
  and exercise READMEs, participant guide and exercise `CLAUDE.md` reconciled (application baseline, active
  presentation, experimental F10 authorization distinct from the candidate resources).
- Comparison protocol: `projects/financial_accounting/app/` protected for initial builds; extension experiments need their own staging decision.
- `projects/financial_accounting/tools/stage_comparison_workspaces.py`: tracked files deleted from the working tree are no longer candidates (the tool
  stopped with `FileNotFoundError` after the presentation replacement); scope stated as initial builds only.
- `scripts/validation/check_repository_structure.ps1`: the same candidate rule, so a deleted file no longer satisfies a
  bare-name reference (the stale v1.14 links had been accepted).
- `scripts/validation/check_public_content.ps1`: a drive letter preceded by any Unicode letter or digit is not a drive
  path (an escaped newline after an accented word had been reported as one); new self-test for both cases.

## P008-RELEASE-001 — Repository integrity, financial-only scope and workshop release readiness

Status: the Owner resolved blockers B1 to B3 (OD-R1, OD-R2, OD-01b) and authorized publication of this baseline to
`main`. No application functionality implemented; no comparison exercise started; P008-FINANCE-003 deferred.

### Removed

- `projects/thermal_control/README.md` and its folder: the Thermal Control System exercise (scope README only, never
  implemented) is withdrawn from the active workshop scope by Owner direction. The file stays in Git history
  (blob `ae6358c6`, commit `3d70d3c`). Its earlier entries below remain as history.

### Added

- Registered the Owner-placed workshop presentation
  `workshops/beyond_the_prompt/P008_Governed_AI_Academy_Presentation_v1.14.html` and the comparative study
  `workshops/beyond_the_prompt/evidence/P008_Financial_Intelligence_Studio_Comparative_Study_v1.0.html` (both
  unchanged).
- Registered the Owner-placed conceptual mockup
  `projects/financial_accounting/docs/conceptual/P008_Financial_Intelligence_Studio_Dashboard_F10_Mockup_v0.2.html`
  as a **candidate** UI/UX reference (proposed, not accepted; unchanged).
- Governance §4.5 *Retired structures*; `.ai/handoffs/P008-RELEASE-001_handoff.md`.

### Changed

- Financial-only scope reconciled: root README, workshop README, participant guide, master plan §3, §5 and §6,
  manifest, instruction-discovery knowledge node.
- `projects/financial_accounting/tools/stage_comparison_workspaces.py`: `workshops/` moved from the governed
  allow-list to the protected list (the presentation and study embed the first experiment's implementations and
  results); retired thermal path removed from the allow-list.
- `scripts/validation/check_repository_structure.ps1`: no longer requires the thermal README; reads governance §4.5,
  fails if a retired structure reappears and accepts retired paths only in historical records.
- Comparison protocol (Arm B delivered; workshop material protected; staging chronology: prospective risk, not
  demonstrated contamination), exercise `CLAUDE.md` (candidate mockup routed as candidate; workshop material
  protected), exercise README, forecasting contract (candidate UI/UX pointer; deferred status).
- Owner decisions recorded in the master plan: OD-R1 (screenshot clearance), OD-R2 (release scope; forecasting
  consolidation deferred to P008-FINANCE-003), OD-01b (workshop artifact licensing).
- `LICENSE-DOCS.md`: scope for `workshops/**/*.html` (MIT software and embedded first-experiment applications, CC BY 4.0
  educational content) and exclusions (speaker photograph, logos, product screenshots). `LICENSE` unchanged.
- Accepted baseline versus candidate forecasting resources distinguished in the manifest, master plan, root README,
  knowledge registry, exercise README and exercise `CLAUDE.md`.

## P008-FORECAST-001 — ARIMA financial forecasting knowledge foundation

Status: knowledge, candidate contract and assessment materialized and validated; **proposed, pending Owner
acceptance**. No implementation; frozen implementations, workbook and accepted specification unchanged. Nothing
committed or published.

### Added

- `.ai/prompts/P008-FIN-PROMPT-001_initial_implementation.md` (placed by the Owner; registered, SHA-256 verified,
  unchanged) and `.ai/prompts/README.md` (prompt index).
- `projects/financial_accounting/knowledge/arima_forecasting.md`: time-series foundations, ARIMA methodology,
  validation and forecasting, with source-supported and proposed statements distinguished.
- `projects/financial_accounting/docs/forecasting_contract.md`: candidate forecasting contract P008-FIN-FCST-001
  (proposed, not in force) with decisions OD-F1 to OD-F9.
- `.ai/handoffs/P008-FORECAST-001_assessment.md` and `.ai/handoffs/P008-FORECAST-001_handoff.md`.

### Changed

- Governance §4.1 lists `.ai/prompts/`, removed from the deferred structures (§4.4); §3.3 notes the proposed
  forecasting records.
- `.gitattributes`: registered prompts are stored without line-ending conversion (byte-for-byte identity).
- Documentary index (§3, new §4: M14, M17, M18, M26 and public references W01–W03), exercise README, exercise
  `CLAUDE.md` (forecasting routed as proposed and out of scope), knowledge registry, master plan (OD-F), manifest.

## P008-BASELINE-001 — Owner acceptance, workshop baseline publication and comparison readiness

Status: Owner acceptance recorded; publication gates executed; initial commit and push authorized (OD-02, OD-03).
No application implemented.

### Added

- `LICENSE` (MIT, original software and code) and `LICENSE-DOCS.md` (CC BY 4.0 for original documentation, with the
  scope per path; synthetic dataset and design artifacts not licensed, OD-01a).
- `.ai/handoffs/P008-BASELINE-001_handoff.md`.

### Changed

- Acceptance status: specification 0.2, knowledge records, documentary index, exercise README, master plan (OD-01,
  OD-02, OD-03 decided; OD-01a added), manifest, root README license section.
- `projects/financial_accounting/docs/comparison_protocol.md`: Arm A delivered, Arm B staged, OD-C1 to OD-C4,
  fixtures withheld during implementation, four isolation boundaries reported separately.
- `projects/financial_accounting/CLAUDE.md`: fixtures routed as evaluation inputs; no remote retrieval of the
  repository. `projects/financial_accounting/.claude/settings.json`: denies `WebFetch` and `WebSearch`.

### Final publication closeout (follow-up commit)

- Initial publication recorded: 2026-12-10, commit `0634f88f57fb7bf7e4db17975f6cc957d91eb7f8`, 65 files, public at
  https://github.com/FAUC0N/P008_Governed_AI_Academy.
- `LICENSE` restored to the standard MIT text; `LICENSE-DOCS.md` holds the full scope; OD-01a decided (HTML source
  and JSON schemas MIT; visual design and synthetic workbooks CC BY 4.0).
- `projects/financial_accounting/tools/stage_comparison_workspaces.py`: governed allow-list includes `LICENSE` and
  `LICENSE-DOCS.md`.
- Master plan, manifest, READMEs and the P008-BASELINE-001 handoff updated.

## P008-FINANCE-002 — Financial context integration and workshop baseline readiness

Phase 2 — Educational Projects (financial exercise baseline only). Status: implemented and validated; pending Owner
acceptance and publication authorization. No application implemented; nothing staged, committed or pushed.

### Added

- `projects/financial_accounting/CLAUDE.md` and `projects/financial_accounting/.claude/settings.json`: exercise
  entrypoint and conservative settings (deny Read of preparation tools, the original mockup and the protocol).
- `projects/financial_accounting/docs/conceptual/P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html` and
  `projects/financial_accounting/tools/make_design_reference.py`: design-only derivative of the accepted mockup.
- `projects/financial_accounting/docs/comparison_protocol.md` and
  `projects/financial_accounting/tools/stage_comparison_workspaces.py`: resource classes, staging and verification.
- `.ai/handoffs/P008-FINANCE-002_handoff.md`.

### Changed

- `projects/financial_accounting/docs/P008-FIN-SPEC-001_functional_specification.md`: integrated as revision 0.2
  (canonical path, verified identities, CC-06 resolved, private identifiers removed, design reference and protocol).
- Knowledge records `trema.md`, `financial_ratios.md`, `financial_statements_and_periods.md`,
  `reconciliation_and_integrity.md`, `wacc.md`: clarifications only; no formula, assumption or figure changed.
- `projects/financial_accounting/tools/generate_business_case.py` and the regenerated
  `projects/financial_accounting/docs/business_case_data_dictionary.md`: derived results removed from the
  dictionary (available with `--diagnostics`); workbook byte-identical.
- `.ai/handoffs/P008-FINANCE-001_handoff.md`: derived figures withheld; empty-directory item marked resolved.
- `.gitignore`: ignores the local diagnostic export `tree.txt`.
- Structure check: exercise entrypoint and settings required; exercise settings JSON validated.
- Governance §3.3, knowledge registry, discovery knowledge node (partially VERIFIED), participant guide, exercise
  README and `PROJECT_MANIFEST.md`.

### Removed

- Two empty placeholder directories under `projects/` (no content; governance §4.3).

## P008-FINANCE-001 — Financial exercise foundation and synthetic business case

Phase 2 — Educational Projects (financial exercise foundation only). Status: implemented and validated; pending
Owner acceptance. No application, dashboard or forecasting implemented; nothing committed or pushed.

### Added

- `projects/financial_accounting/knowledge/`: five original knowledge records (statements and periods with
  derivation rules, TREMA, WACC, essential ratios, reconciliation and integrity).
- `projects/financial_accounting/docs/documentary_index.md`: the seven selected financial references, rights
  handling and citation map (no private paths, no reproduced content).
- `projects/financial_accounting/data/Financial_Business_Case.xlsx`: synthetic input workbook for a fictional
  manufacturer, 60 months (2022-01 to 2026-12), 16 data sheets plus README; no formulas, no external links.
- `projects/financial_accounting/data/business_case_schema.json` and the generated
  `projects/financial_accounting/docs/business_case_data_dictionary.md`.
- `projects/financial_accounting/data/negative_fixtures/`: eight single-defect workbooks with expected detection.
- `projects/financial_accounting/tools/`: reproducible generator, input validator and fixture builder.
- `.ai/handoffs/P008-FINANCE-001_handoff.md`.

### Changed

- `projects/financial_accounting/README.md`: status, input approach (Owner direction: structured monthly records,
  not a general double-entry system), contents and limits.
- `.ai/governance/project_architecture_governance.md` §3.3: records the financial exercise foundation.
- `.ai/governance/knowledge_registry.md`: index pointer to the exercise knowledge records.
- `PROJECT_MANIFEST.md`: phase, architecture, implementation-status, validation and next-activity entries.

## P008-INFRASTRUCTURE-001 Stage A — Standalone Claude Desktop and MCP setup prototype

Phase 1 — Workshop Infrastructure. Status: prototype implemented in a dedicated local folder outside the
repository; automated fixture validation PASS; physical-machine validation pending (acceptance gate). Nothing
installed on or changed in the Owner's active environment; nothing committed or pushed.

### Changed

- `.ai/handoffs/P008-INFRASTRUCTURE-001_handoff.md`: Stage A section (artifacts, package hashes, automated
  validation, escalations, next action).
- `PROJECT_MANIFEST.md`: phase, implementation-status and next-activity entries.

## P008-INFRASTRUCTURE-001 — Workshop environment bootstrap: assessment and implementation plan

Phase 1 — Workshop Infrastructure. Status: discovery, assessment and planning delivered; nothing implemented,
installed, registered, committed or pushed.

### Added

- `.ai/handoffs/P008-INFRASTRUCTURE-001_assessment.md`: sanitized reference-environment inventory, dependency graph,
  Claude Desktop detection model, MCP effective-permission assessment, configuration template and resolution
  contract, bootstrap architecture, distribution design, integrity and recovery design, phased plan, validation
  matrix, risks and proposed Owner decisions OD-07 to OD-20.
- `.ai/handoffs/P008-INFRASTRUCTURE-001_handoff.md`.

### Changed

- `PROJECT_MANIFEST.md`: phase, implemented-foundation, pending-decisions and next-activity entries.

## P008-FOUNDATION-001 — Governed foundation, governance adaptation and public-content protection

Phase 0 — Project Foundation. Status: implemented and structurally validated; pending Owner acceptance; nothing
committed or published.

### Repository baseline

- Initial state: empty local repository with no commits, unborn branch `master`, no remote.
- Unborn branch pointed to `main` (no commit was created to materialize it; no history rewritten).
- `origin` configured to the public repository `https://github.com/FAUC0N/P008_Governed_AI_Academy.git`, verified
  read-only (public, empty, default branch `main`).

### Added

- Academy governance (`.ai/governance/`): project architecture governance, master plan, public content policy,
  educational development methodology, knowledge registry.
- Native agent configuration: `.claude/CLAUDE.md`, two always-on rules, three skills (`session-context-recovery`,
  `publication-review`, `governed-closeout`), conservative `.claude/settings.json`; `AGENTS.md`.
- Governing philosophy (`docs/philosophy/`), participant guide for opening an exercise in Claude Code
  (`docs/guides/`).
- Workshop identity (`workshops/beyond_the_prompt/`) and scope documents for the two exercises (`projects/`).
- Dependency-free validation scripts (`scripts/validation/`): repository structure and public content, with a
  self-test.
- `README.md`, `PROJECT_MANIFEST.md`, `CLOSEOUT_CHECKLIST.md`, `.gitignore`, `.gitattributes`, the first knowledge
  node and the activity handoff.

### Not done (by design)

- No exercise implementation, setup script, MCP configuration, license, commit or push.
