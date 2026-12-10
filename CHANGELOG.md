# Changelog — P008 Governed AI Academy

Records the actual development activities of this repository, newest first. Current state lives in
`PROJECT_MANIFEST.md`.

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
