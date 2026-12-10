# Handoff — P008-RELEASE-001

| Field | Value |
|---|---|
| Activity | P008-RELEASE-001 — Final repository integrity, financial scope cleanup and workshop release readiness |
| Date | 2026-12-10 |
| Status | Blockers B1 to B3 resolved by the Owner (see *Owner decisions*); final validation PASS; publication to `main` authorized and executed by the commit *Consolidate financial-only workshop release and retire thermal exercise* (its SHA and remote verification are in the final execution report: a commit cannot contain its own SHA) |
| Repository state | Parent commit `3d70d3cb3712dc17f483ac9261ba0954b1d3b355` (published baseline, equal to the remote `main` branch before the push); remote `https://github.com/FAUC0N/P008_Governed_AI_Academy.git`; normal push, no force |
| Execution | Claude Code (desktop), model Claude Opus 5.5; clock readings 12:33 to 12:45 local time for the validation and closeout part, after context recovery (no other timing recorded) |

## Owner decisions (continuation, 2026-12-10)

| Blocker | Decision | Recorded in |
|---|---|---|
| B1 | **OD-R1:** the Owner explicitly clears the two product screenshots embedded in presentation v1.14 for public distribution, including the internal project information visible in them. Presentation left unchanged (no watermark added). The clearance covers only these two images; no other public-content control is waived; no separate reuse right is granted | Master plan §9, `LICENSE-DOCS.md`, manifest |
| B2 | **OD-R2:** P008-FINANCE-003 is deliberately deferred until after this publication. Accepted baseline: specification 0.2, F01–F09, accepted knowledge and conceptual references, first experiment and evidence. Forecasting knowledge, assessment, candidate contract and mockup v0.2 are published as non-normative candidates. Not executed: FINANCE-003, F10 adoption, specification upgrade, Dashboard slicers, ARIMA, any comparative implementation | Master plan §9 (OD-F, OD-R2), manifest, root and exercise READMEs, exercise `CLAUDE.md`, knowledge registry, forecasting contract status |
| B3 | **OD-01b:** MIT for the workshop HTML software and the embedded first-experiment application source; CC BY 4.0 for educational presentation and study content, diagrams and visual design; speaker photograph and likeness, trademarks and logos, product screenshots and third-party material excluded. `LICENSE` unchanged | `LICENSE-DOCS.md`, master plan §9, root and workshop READMEs |
| Chronology | The `workshops/` allow-list issue was identified after both first-experiment deliveries. The frozen Arm B workspace holds only the workshop README (staged 01:40, before the presentation and study existed), so this was a prospective risk, not demonstrated contamination. Correction kept; experiment not reinterpreted; access isolation still not demonstrated | Comparison protocol §4 |

Embedded-application provenance: Arm A (a single HTML file) and the 17 Arm B application files contain no third-party
code, library, CDN reference or font. Both read the workbook with the browser's own `DecompressionStream` and their
own parsers, and Arm B's `decimal.js` is its own helper. Both were produced under the Owner's direction, and the Owner
asserts redistribution authority. No license notice is owed; no third-party redistribution blocker.

## Release blockers as reported before the decisions

| # | Blocker | Evidence | Options |
|---|---|---|---|
| B1 | **Confidentiality.** Presentation v1.14 embeds two screenshots of an internal INVENTSE tool (slides *Pathway · Organización y seguimiento* and *Pathway · Diagramación del proyecto*). They show an internal development plan with activity codes, an internal data-source name, the Owner's administrator account, and a diagram that names another internal project and its project identifier. The presentation's own speaker note says the capture is internal and must be reviewed before distribution. The automated scans cannot see text inside images | Images decoded from the `pathwayPhotos` map and reviewed visually; they were not copied anywhere in the repository | (a) the Owner produces a revision without these captures, or with neutral ones, and it replaces v1.14 in the candidate; (b) the presentation is left out of the public candidate and distributed separately; (c) the Owner clears them explicitly, noting that public content policy excludes proprietary product content and private provenance |
| B2 | **P008-FINANCE-003 is not in the repository.** There is no handoff, changelog or manifest record for it. The specification is still revision 0.2 (F01–F09, forecasting excluded by FC-01), and the forecasting contract is still the 0.1 candidate (*proposed, not in force*). The Owner-placed mockup v0.2 shows F10 correctly but has **no** Dashboard fiscal-year slicers, monthly or annual selection, commercial filter or reset. Its banner says filters belong to the final application | `grep` for `FINANCE-003` and `F10` (no hit outside an ignored export); browser check of the mockup at 1440×900 | Either the Owner supplies the FINANCE-003 deliverables (specification revision, contract revision, revised mockup), or the release scope is declared as the F01–F09 accepted baseline plus the F10 extension as a **proposal** (the current records already say so) |
| B3 | **License scope gap.** `LICENSE-DOCS.md` has no row for `workshops/**/*.html` (presentation and comparative study), for the first experiment's implementations embedded in them, or for the speaker photograph. Logos and marks are already excluded | Manual review | Owner decides (proposed OD-01b) before publication. Not changed here, because licensing is an Owner decision |

## Done, with evidence

| Item | Result |
|---|---|
| Context recovery | Governance, manifest, latest handoffs, master plan, registry and real files read. No session was running or modifying the repository (session list: all idle) |
| Thermal dependency inventory | A (exclusive): `projects/thermal_control/README.md`. B (shared, reconciled): root README, workshop README, participant guide, master plan §3/§5/§6, manifest, structure check, staging allow-list, discovery knowledge node. C (historical, preserved): FOUNDATION-001, FINANCE-001 and FINANCE-002 handoffs, earlier changelog entries. D (not touched): presentation, comparative study, frozen Arm B workspace, setup prototype, discovery folder, `tree.txt` |
| Removal | The README was byte-identical to Git blob `ae6358c6` at `3d70d3c` (recoverable with `git show 3d70d3c:projects/thermal_control/README.md`). There was no unique uncommitted work, so no external copy was needed. Removed the file and its now-empty folder. Not staged; plain `rm`/`rmdir` of the single reviewed file |
| Retired-structure rule | Governance §4.5 lists the retired path. The structure check fails if it reappears and accepts it only in historical records and that table. Two negative controls fail as intended |
| Staging defect fixed | The governed allow-list included `workshops/`. The presentation and study there embed Arm A, the Arm B ZIP and comparison results, so a new governed workspace would have received them (shown with `expected_files('governed')` before the fix). `workshops/` is now protected |
| Presentation v1.14 | Present; SHA-256 `b4241295…7378`; title, meta and footer all v1.14. No workstation paths; external URLs are only the repository, the Owner's LinkedIn and an editorial reference; `mailto:` is the Owner's contact. No thermal references |
| Embedded artifacts | Workbook `046e441e…` = canonical. Prompt `8975acb7…` = registered prompt. Study `81da7dd3…` = `workshops/beyond_the_prompt/evidence/` copy. Arm A `688c47e0…` = hash recorded in the study. Arm B ZIP: 17 app files and the workbook are byte-identical to the frozen Arm B workspace (read only). The study embeds the same four payloads |
| QR codes | Decoded offline with a scratch decoder, Reed-Solomon syndromes zero: repository QR (version 4) = `https://github.com/FAUC0N/P008_Governed_AI_Academy`; contact QR (version 12) = vCard 3.0 with the Owner's name, organization, title, work e-mail and LinkedIn URL (UTF-8 correct) |
| Resource actions | In the built-in browser: Excel download (66 691 B), open Application A (HTML), Application B ZIP download (139 709 B), open study, repository link (`window.open`, new tab), prompt dialog, clone command, startup assignment. Actions were intercepted, so nothing was saved or opened externally. Both QR images render; 0 broken images, 0 console errors, 0 network requests |
| Portability | Single file with no relative or remote dependencies (static inspection plus zero network requests). Reused: the Owner's earlier transfer of the previous presentation to another computer. **Not executed** for v1.14 on an external computer |
| Conceptual references | Mockup v0.1 `3c53dfc4…`, design reference v0.1 `b23c40ec…` unchanged (`make_design_reference.py --check` PASS). Mockup v0.2 `a0c48f1b…` registered as **candidate** (exercise README, exercise `CLAUDE.md`, forecasting contract). F10 Pronóstico, Modelo and Validación show only pending results, have independent series and horizon controls, and are labeled non-statistical. Dashboard figures are labeled illustrative and differ from the workbook totals |
| Financial and econometric records | Specification 0.2 and knowledge records unchanged; forecasting record and contract unchanged except one pointer line. Records consistently mark forecasting as proposed and separate from the F01–F09 engine. No contradiction found inside the repository; the gap is B2 |
| Distribution | The repository carries clone instructions and the public URL. The Stage A setup prototype stays outside the repository (P008-INFRASTRUCTURE-001), physical validation still pending; nothing installed or configured here. `scripts/setup/` remains deferred |
| Context discovery | Exercise `CLAUDE.md` routes to the specification, design reference, knowledge (including the proposed ARIMA record), candidate contract and candidate mockup, all marked proposed. The headless fresh session was **BLOCKED** (CLI OAuth session expired). Reused: the P008-FINANCE-002 fresh-session observation; the loading mechanism and settings are unchanged |
| Comparison staging | Both arms staged into new empty scratch folders: governed 42 files, isolated 1 file, 7/7 PASS each, workbook identical, no fixtures, tools, mockup v0.1, protocol, handoffs or workshop material. Negative control: the study planted under another name fails `verify` (2 FAIL). Scratch folders are not comparison workspaces |

## Files

Removed: `projects/thermal_control/README.md` (and the folder).
Created: this handoff.
Modified by this activity: `README.md`, `PROJECT_MANIFEST.md`, `CHANGELOG.md`, `workshops/beyond_the_prompt/README.md`,
`docs/guides/opening_an_exercise_in_claude_code.md`, `.ai/governance/P008_MASTER_PLAN.md`,
`.ai/governance/project_architecture_governance.md` (§4.5), `.ai/knowledge/environment/claude_code_instruction_discovery.md`,
`scripts/validation/check_repository_structure.ps1`, `projects/financial_accounting/tools/stage_comparison_workspaces.py`,
`projects/financial_accounting/CLAUDE.md`, `projects/financial_accounting/README.md`,
`projects/financial_accounting/docs/comparison_protocol.md`, `projects/financial_accounting/docs/forecasting_contract.md`.
Registered, unchanged: presentation v1.14, comparative study v1.0, mockup v0.2.
Not touched: workbook, schema, fixtures, specification, knowledge records, mockup v0.1, design reference, registered
prompt, frozen implementation workspaces, external prototype and discovery folders.

## Validation (2026-12-10, uncommitted working tree)

| # | Obligation | Command / method | Result |
|---|---|---|---|
| 1 | Repository structure | `check_repository_structure.ps1` (Windows PowerShell 5.1 and PowerShell 7) | PASS, 12/12, exit 0; negative controls FAIL as intended |
| 2 | Public content | `check_public_content.ps1 -Scope All -RestrictedTermsFile <private list>` | PASS, 0 FAIL, 133 REVIEW (URLs, generated workbooks, Owner contact e-mail in the presentation, commit e-mail) |
| 3 | Restricted terms | Same run, private repository list (31 terms, outside the repository); decoded embedded payloads scanned separately | PASS — but images are not scannable (B1) |
| 4 | Scanner self-test | `-SelfTest` | PASS |
| 5 | Workbook integrity | `validate_business_case.py --check-reproducibility --restricted-terms <private workbook list>` | PASS (17 PASS, 1 NOT APPLICABLE; V24 byte-identical; V25b 0 of 33) |
| 6 | Artifact identities | `sha256sum` | PASS — workbook, schema `3a35b5d1…`, mockup v0.1, design reference, prompt unchanged |
| 7 | Financial-contract consistency | Reading against FORECAST-001 records | PASS for the repository content; B2 open |
| 8 | Forecasting-contract consistency | Reading | PASS (proposed status consistent everywhere) |
| 9 | Documentation and paths | Structure check §6 (615 references) | PASS |
| 10 | Conceptual references | `make_design_reference.py --check`; browser check of v0.2 | PASS v0.1; v0.2 F10 PASS, Dashboard requirements not represented (B2) |
| 11 | Presentation integrity | Payload hashes, QR decoding, browser actions | PASS functionally; B1 confidentiality FAIL pending Owner |
| 12 | Distribution entrypoints | Reading README and guide | PASS for the clone path; setup not in the repository (deferred) |
| 13 | Context discovery | Headless fresh session | BLOCKED (authentication); previous evidence reused |
| 14 | Comparison workspace content | Staging both arms plus a negative control | PASS |
| 15 | Financial-only scope | `grep` for thermal and PID terms in active files | PASS — hits only in historical handoffs, changelog history, §4.5 and the scope-change note |
| 16 | Licensing consistency | Reading `LICENSE`, `LICENSE-DOCS.md` | FAIL — B3 |
| — | Final runtime of either application | — | NOT APPLICABLE (no application in scope) |

## Candidate publication inventory (relative to `3d70d3c`)

74 files (65 published − 1 removed + 9 previously untracked + this handoff); about 3.6 MB on disk. Final candidate
after the Owner decisions: 28 paths changed (10 added, 17 modified, 1 removed).

- Added (10): `.ai/handoffs/P008-FORECAST-001_assessment.md`, `.ai/handoffs/P008-FORECAST-001_handoff.md`,
  `.ai/handoffs/P008-RELEASE-001_handoff.md`, `.ai/prompts/README.md`,
  `.ai/prompts/P008-FIN-PROMPT-001_initial_implementation.md`,
  `projects/financial_accounting/docs/conceptual/P008_Financial_Intelligence_Studio_Dashboard_F10_Mockup_v0.2.html`,
  `projects/financial_accounting/docs/forecasting_contract.md`, `projects/financial_accounting/knowledge/arima_forecasting.md`,
  `workshops/beyond_the_prompt/P008_Governed_AI_Academy_Presentation_v1.14.html` (subject to B1),
  `workshops/beyond_the_prompt/evidence/P008_Financial_Intelligence_Studio_Comparative_Study_v1.0.html`.
- Modified (17): `LICENSE-DOCS.md`, `.ai/governance/P008_MASTER_PLAN.md`, `.ai/governance/knowledge_registry.md`,
  `.ai/governance/project_architecture_governance.md`, `.ai/knowledge/environment/claude_code_instruction_discovery.md`,
  `.gitattributes`, `CHANGELOG.md`, `PROJECT_MANIFEST.md`, `README.md`, `docs/guides/opening_an_exercise_in_claude_code.md`,
  `projects/financial_accounting/CLAUDE.md`, `projects/financial_accounting/README.md`,
  `projects/financial_accounting/docs/comparison_protocol.md`, `projects/financial_accounting/docs/documentary_index.md`,
  `projects/financial_accounting/tools/stage_comparison_workspaces.py`, `scripts/validation/check_repository_structure.ps1`,
  `workshops/beyond_the_prompt/README.md`.
- Removed (1): `projects/thermal_control/README.md`.
- Excluded (ignored, correctly): `tree.txt` (local diagnostic export with workstation paths, created by the Owner);
  `projects/financial_accounting/tools/__pycache__/` (generated bytecode). No required resource is excluded by ignore rules.
- Outside the repository by design: Stage A prototype, private discovery collection and term lists, reference model,
  frozen Arm B workspace, Arm A original delivery.

Authorized commit message:
`Consolidate financial-only workshop release and retire thermal exercise`

Normal procedure once the Owner accepts it and authorizes publication: run the `publication-review` skill on the
final candidate. Stage by explicit path, listing additions from `git ls-files --others --exclude-standard`, never
`git add .`, and use `git rm` for the retired README. Confirm the staged index equals this inventory, then commit
with the existing identity. Rerun the checks with `-Scope Index` and `-Scope History`, then use a normal `git push origin main`
(no force). Verify with `git ls-remote origin`.

## Other open items

- Governed-arm allow-list and forecasting: the `projects/financial_accounting/knowledge/` prefix already includes `arima_forecasting.md`, but not
  `forecasting_contract.md` or mockup v0.2. This is the existing FORECAST-001 Owner decision and must be settled
  before a second experiment is staged.
- Filesystem and remote-access isolation for any future arm: still not demonstrated (protocol §4).
- Pending from earlier activities: OD-F1 to OD-F9, Arm A metadata, Level 1 governance acceptance, Stage A physical validation.
- Owner-run fresh-session discovery check (the headless one could not authenticate).
- Knowledge: no new Academy node. The staging finding is recorded in the protocol and tool; the QR check was a one-off
  verification, not a reusable repository finding.

## Final validation (continuation, before the commit)

| Obligation | Result |
|---|---|
| Structure (PowerShell 5.1 and 7) | PASS 12/12 (692 references, retired structure absent) |
| Public content `-Scope All` with the private repository list; self-test | PASS (0 FAIL, 135 REVIEW: intended URLs, generated workbooks, Owner contact, commit identity); self-test PASS |
| Artifact identities | PASS — presentation `b4241295…`, study `81da7dd3…`, mockups v0.1 and v0.2, design reference, workbook, schema, prompt, `LICENSE` unchanged |
| Screenshot clearance recorded | PASS (OD-R1; presentation unchanged) |
| Accepted versus candidate scope | PASS (OD-R2 recorded; candidate status in every routing record) |
| Licensing declarations and embedded-application provenance | PASS (OD-01b; no third-party code or fonts; no notices owed) |
| Financial-only active scope; historical evidence | PASS (thermal terms only in historical records, governance §4.5 and scope-change notes; earlier handoffs unchanged) |
| Publication review (skill) | PASS — commit identity unchanged; hidden configuration change limited to the reviewed `.gitattributes` rule; no private paths or names in the diff; URLs public and intended; index checked after explicit staging |
| Reused, unchanged identities | Workbook validator (V24, V25b), design-reference check, staging dry runs and negative controls, presentation actions and QR decoding (earlier in this activity) |
| Fresh-session discovery | Still BLOCKED (headless authentication); P008-FINANCE-002 observation reused; no new success claimed |
| External clone verification | NOT EXECUTED (next action) |

## Next action

1. External clone verification of the published `main` on a separate computer: clone or download the ZIP, run the
   structure check, open presentation v1.14 and use its resource actions.
2. Then P008-FINANCE-003 (deferred forecasting consolidation), first for internal validation.

No implementation, comparative exercise or FINANCE-003 work is authorized by this activity.
