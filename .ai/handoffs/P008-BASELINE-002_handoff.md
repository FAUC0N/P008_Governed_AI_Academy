# Handoff — P008-BASELINE-002

| Field | Value |
|---|---|
| Activity | P008-BASELINE-002 — Financial application baseline registration, workshop presentation update and publication |
| Date | 2026-12-10 |
| Status | Registered, reconciled, validated; publication to `main` authorized by the Owner and executed by the commit *Register financial application baseline and update workshop presentation* (its SHA and the remote verification are in the final execution report: a commit cannot contain its own SHA) |
| Repository state | Parent commit `1c1b5339a3228b970a0afbd55f58568325b24663`, equal to `main` on `origin` before the push (`git ls-remote`); normal push, no force |
| Execution | Claude Code (desktop), model Claude Opus 5.5; two parts: registration (uncommitted), then the Owner-authorized reconciliation and publication |

## Owner direction

1. The Owner copied the complete original governed-arm (Arm B) application of the first comparative experiment, by
   hand, into `projects/financial_accounting/app/`, and directed its verification and registration as the **product
   baseline**, without copying it again, refactoring, regenerating or extending it and without touching the original.
2. After reviewing the registration report, the Owner **accepted this implementation as the baseline for subsequent
   product evolution** (OD-A1), approved **MIT** for its source (OD-01c), confirmed that the presentation replacement
   seen during the first part was the Owner's own, supplied presentation v1.16 and the forecasting-extension prompt
   P008-FIN-PROMPT-002 revision 1.1, and authorized reconciliation, commit and a normal push to `main`.
3. Not authorized here: P008-FINANCE-003, ARIMA, F10, `index_forecasting.html`, Dashboard changes, adoption of the
   candidate contract or of OD-F1 to OD-F9. The acceptance covers baseline registration and publication; it does not
   record the execution of other outstanding obligations (the evaluator checks of comparison protocol §5).

## Baseline identity

| Field | Value |
|---|---|
| Location | `projects/financial_accounting/app/` |
| Entrypoint | `projects/financial_accounting/app/index.html`, opened directly in the browser over `file://` (no server, installation or network); the user then loads `projects/financial_accounting/data/Financial_Business_Case.xlsx` |
| Scope | Specification P008-FIN-SPEC-001 revision 0.2, views F01–F09; no forecasting |
| Files | 21 (17 application files, 3 test files, 1 README); 303 400 bytes; UTF-8 without BOM; LF line endings (0 CR bytes), so `.gitattributes` (`* text=auto`) stores them unchanged |
| Aggregate identity | `b8a5b9812ab04fe81917089c7679f993b0877e7e08f7f66771e28ca3fed2e3d7` = SHA-256 of the UTF-8 text made of one line `<sha256>  <path>` (two spaces, LF) per file, paths relative to the application folder, sorted |
| Source of the copy | The frozen Arm B workspace of the first experiment, outside the repository; it has no commits, so identity is by file content |
| Comparison | 21 of 21 files byte-identical (SHA-256 and size, file by file); no file missing or extra on either side; no hidden files, links or empty folders. The original was only read |

| File | Bytes | SHA-256 | Git blob |
|---|---|---|---|
| `README.md` | 12185 | `c5fa5947be9704e30dffbd2740bf661cecff6666515a9f339d14c98dfbffabf0` | `25c1f8b7be53` |
| css/styles.css | 15348 | `941a59adc151952f387efac68968c4e0bfce3bf9cfc39f63d03ba8a630f13bbc` | `69012968d3e0` |
| index.html | 2752 | `16461bc8142c063bc17a23d5bb566898928234353c7f4f8ac4b48a977ffa67b3` | `dd62a4079510` |
| js/app/main.js | 14455 | `331f5855e588fba39366d0b7925c718c7973a0321a816c5f0173fd7249019a32` | `c983140faff0` |
| js/app/pipeline.js | 1906 | `8bb75b16f0237dca3fb50887be6bfab77e5f3463fca7eca28a75a4dad3c2dcaf` | `57a91ad389d6` |
| js/app/state.js | 1410 | `0e32e90bebb36fcf0aefd4656c6e4479f048a2d504ae88a0f421b0f34b549817` | `0f2a4ef8fd4b` |
| js/domain/analysis.js | 40563 | `5aae5e1589f941979fac1b4ccae9e293aedb541a7c0a0d56ecf897a4fb1a8c6d` | `5498d51869c2` |
| js/domain/engine.js | 35930 | `1ad5d0afe03f1c3e146045b8de468f4f2e7d15ef133370db70a85639f0ce8d1d` | `f1c356706bd5` |
| js/import/schema.js | 26003 | `d4982d66ccc162d01eaf8f2604712d6a81d9c0604901dac35c1809c415ba5c2f` | `8f0013759655` |
| js/import/validator.js | 28448 | `a8681f324c3091c0f6e5088da1d52a16aa6c56696e9ed45d34f988ce53693397` | `cac28800cc56` |
| js/import/xlsx_reader.js | 15114 | `2e77847f502e6525178ed8c6a5bf0eb2601ef270a29eb5b6f4c4162249abdedd` | `60b1a8bda7ff` |
| js/lib/decimal.js | 3155 | `5098eef00ee32af3baa5026b7c3d17f7c81e45a513dfa6e44ff252c262500d2b` | `db6d2c39d66c` |
| js/lib/periods.js | 948 | `70a7be71c3e07d670ef1f08c48a30f6f65fdefc3963bb3017cf2ec0e3dbd39be` | `b763f5a284a1` |
| js/ui/components.js | 10105 | `b929a72b42868daa947980d926d9f348d791ab5b39bd598f1dd71f21fdb6e800` | `659054ff983d` |
| js/ui/format.js | 3089 | `ba13c3524bab28c93b9c91104fa6e09c0c2dd690ffbd7741bc81b962519c9ec2` | `71457b668734` |
| js/ui/views_analysis.js | 17701 | `9ef5cd6a02250cc51726d13f076a30f0c267f09904b9e56ba886ef528e91dc37` | `37bcfdabbd3e` |
| js/ui/views_business.js | 18684 | `e39430395f49b192c8028dc2e30083a63c81d8dfa2b402ba5844ffe0c622cae5` | `8c621eb81f1d` |
| js/ui/views_statements.js | 13689 | `11af66bdb790e3de7141bd33c1b97fc69811a48da65d220072cf0f4b002650ab` | `0900abd15547` |
| tests/browser_check.js | 15769 | `f7c76ac215f82780fbecb700010d5f65a7e6d994d1226b43002c61720c2cdd0e` | `9ac827a0ad14` |
| tests/run_tests.js | 19967 | `ab1a7830c37df73ed77a3b4da4083ccf7abda5ab5b8581ec22ac8eeeaad521ce` | `84221b21e523` |
| tests/xlsx_variants.js | 6179 | `6963649457dd4a812577f13f9c82bedefbcf37bfe3c66ff07ae5c4fa5aeca35f` | `7a36b3394441` |

Git blob identifiers (first 12 hex digits, `git hash-object`) are what the publication commit stores; after a commit or a
clone, `git ls-files -s projects/financial_accounting/app` must show them. A Windows clone with `core.autocrlf=true`
converts line endings on checkout; compare blob identifiers there, not working-tree SHA-256.

## Workshop presentation v1.16 and prompt P008-FIN-PROMPT-002

| Item | Result |
|---|---|
| Working tree found | v1.14 deleted and v1.16 added by the Owner; a v1.15 file seen during the first part had already been replaced by the Owner and was never committed. Nothing restored |
| Presentation v1.16 | 1 327 619 bytes, SHA-256 `23dfffbec5ca167f656936442ad8af7ca3ce940d946a5d213cd1f002454934d5`, LF, title, meta and labels v1.16. Registered unchanged as the active presentation |
| Embedded payloads | Workbook `046e441e…`, application A `688c47e0…`, application B ZIP `b2142d75…` (its 17 application files equal the baseline files in `projects/financial_accounting/app/` byte for byte), prompt 001 `8975acb7…`, study `81da7dd3…`: identical to the identities verified in P008-RELEASE-001 |
| Images | Seven, identical hashes in v1.14 and v1.16, including the two screenshots cleared by OD-R1 |
| External URLs | Unchanged: repository, Owner's LinkedIn, one editorial reference, SVG namespace |
| Changes from v1.14 | Version labels; the *forecastContext* and *exercise* case panels; two speaker notes; the resource *Consultar y copiar prompt de pronósticos* with the embedded prompt 002 text. Read in full: no private paths, names or results |
| Prompt 002 standalone | `.ai/prompts/P008-FIN-PROMPT-002_r1.1_forecasting_extension.md`, 10 281 bytes, SHA-256 `a497658568215649d93b5dd29ee7e0294948fe0e662c222fdc1d55b9c7010b4e`, UTF-8, LF; covered by the existing `-text` rule for registered prompts |
| Prompt consistency | The JavaScript string literal embedded in v1.16 decodes to 10 280 bytes, SHA-256 `a3a270da…3263`: identical to the standalone file without its final newline. No other difference |
| Prompt action in a browser | Headless Edge 158, presentation over `file://`: slide 39 *Ejercicio práctico con ambas IA* shows the button; it opens the dialog *Prompt común · extensión F10*; the dialog text and the text passed to the clipboard API by *Copiar prompt* both equal the registered text (10 280 bytes); the button reports *Copiado*. The clipboard API was replaced by a recorder, so the operating-system clipboard itself was not exercised. The first-implementation prompt dialog still opens. 0 console errors, 0 network requests, 0 broken images |

## Structure and staging correction

| Issue | Correction | Evidence |
|---|---|---|
| The staging tool stopped with `FileNotFoundError` because it hashed every tracked file, including the deleted v1.14 | `candidate_files()` returns only files present in the working tree: a deleted tracked file is not in the next commit. Docstring states the scope: initial builds only; extension experiments need their own Owner-decided allow-list | Both arms staged with the tool itself (no wrapper): governed 42 files, isolated 1, 7/7 PASS each; no application, handoff, workshop, prompt or tool file staged |
| The structure check accepted the stale v1.14 links in the workshop README, because a deleted tracked file still satisfied a bare-name reference | Same candidate rule in `Get-CandidateFiles` | The stale links were then reported (2 FAIL) and corrected in the workshop README |
| Historical citations of v1.14 (changelog, P008-RELEASE-001 handoff) became unresolved | v1.14 added to governance §4.5 *Retired structures* (now also superseded artifact revisions): accepted only in historical records, and the check fails if the file reappears | Negative control: the v1.14 bytes from commit `1c1b533` put back in place → `Retired structure present again` (exit 1); removed again |
| The public-content scanner reported an escaped newline after an accented word in v1.16 as a Windows drive path | The drive-letter look-behind now excludes any Unicode letter or digit, as it already excluded ASCII ones; a new self-test checks the escape (no finding) and a drive path after punctuation (one finding) | Self-test 0 failed (PS 5.1 and 7) |

## Validation (2026-12-10)

| # | Obligation | Command / method | Result |
|---|---|---|---|
| 1 | Branch, HEAD, remote | `git status`, `git rev-parse HEAD`, `git ls-remote origin refs/heads/main` | PASS — `main`, `1c1b533` locally and on `origin` |
| 2 | Application identity against the original | SHA-256 and size of every file on both sides (first part); aggregate recomputed before staging | PASS — 21/21 identical; aggregate `b8a5b981…e3d7` unchanged |
| 3 | Existing Node suite | `node app/tests/run_tests.js` from `projects/financial_accounting/` (Node 24.14.0), first part | PASS — 32/32; workbook unchanged. Not rerun: application and workbook identities unchanged |
| 4 | Startup, canonical workbook loading, F01–F09 | `node app/tests/browser_check.js --browser <Edge>` (Edge 158, headless, `file://`), first part | PASS — 16/16: B01 startup, B04 canonical workbook through the real file input with 31/31 controls, B05 nine views × five periods, B15 no console errors, B16 no network. Not rerun (identities unchanged) |
| 5 | Line-ending portability of the application | Python byte check; suite rerun on a copy | PASS |
| 6 | Presentation identity and payloads | Hashes, payload decoding, image hashes, text diff against v1.14 | PASS |
| 7 | Forecasting prompt consistency and presentation action | Decoding and headless browser check | PASS (operating-system clipboard not exercised) |
| 8 | Canonical workbook and other artifacts | `sha256sum`; `git diff` against `1c1b533` for data, conceptual references, knowledge, specification, forecasting contract, prompt 001, study and `LICENSE` | PASS — workbook `046e441e…`, schema `3a35b5d1…`, mockups v0.1 `3c53dfc4…` and v0.2 `a0c48f1b…`, design reference `b23c40ec…` unchanged; `make_design_reference.py --check` PASS |
| 9 | Comparison staging and negative controls | Staging tool, both arms, scratch folders outside the repository | PASS — 7/7 per arm. Controls FAIL as intended: renamed copy of `engine.js` (governed), the application entrypoint at its own path (governed), renamed copy of presentation v1.16 (governed), renamed copy of `main.js` (isolated) |
| 10 | Repository structure | `check_repository_structure.ps1`, Windows PowerShell 5.1 and PowerShell 7 | PASS — 12/12 (807 references, 2 retired paths absent); retired-file control FAIL as intended |
| 11 | Public content | `check_public_content.ps1 -Scope All`; `-SelfTest` | PASS — 0 FAIL, 165 REVIEW: intended public URLs, the Owner's contact e-mail in the presentation, loopback URLs in the application's browser test, binary workbooks; self-test 0 failed |
| 12 | Restricted terms | Same scan with `-RestrictedTermsFile` | **Partial.** The 31-term private list used in P008-RELEASE-001 was not available to this session and was not reconstructed. An older 22-term private list from P008-FOUNDATION-001, kept outside the repository, was used: it flags two terms, only in content already published and reviewed in P008-RELEASE-001 (the caption of an OD-R1-cleared screenshot and the Owner's contact e-mail domain, both identical in v1.14 and v1.16, and the commit author identity of earlier commits). No listed term occurs in any text added by this activity, and v1.16 has the same count of each term as v1.14. Full-list scan **NOT EXECUTED** |
| 13 | Licensing consistency | Reading `LICENSE`, `LICENSE-DOCS.md`, READMEs, manifest, master plan | PASS — OD-01c recorded; `LICENSE` unchanged; CC BY 4.0 classes and exclusions unchanged |
| 14 | Semantic review | Every added and modified text file, and the changed parts of v1.16 | PASS — no workstation paths, private names, credentials or private provenance; no claim of implemented forecasting |
| — | Evaluator checks (official negative fixtures, private reference outputs) | — | NOT EXECUTED — evaluator scope, not part of this activity |
| — | Firefox, Safari, 125 % zoom, screen reader; external-computer test of v1.16 | — | NOT EXECUTED |

## Publication inventory (relative to `1c1b533`)

40 paths: 24 added, 15 modified, 1 removed; 97 files after the commit.

- Added (24): the 21 files of `projects/financial_accounting/app/`;
  `.ai/prompts/P008-FIN-PROMPT-002_r1.1_forecasting_extension.md`;
  `workshops/beyond_the_prompt/P008_Governed_AI_Academy_Presentation_v1.16.html`; this handoff.
- Modified (15): `.ai/governance/P008_MASTER_PLAN.md`, `.ai/governance/project_architecture_governance.md` (§4.5),
  `.ai/prompts/README.md`, `CHANGELOG.md`, `LICENSE-DOCS.md`, `PROJECT_MANIFEST.md`, `README.md`,
  `docs/guides/opening_an_exercise_in_claude_code.md`, `projects/financial_accounting/CLAUDE.md`,
  `projects/financial_accounting/README.md`, `projects/financial_accounting/docs/comparison_protocol.md`,
  `projects/financial_accounting/tools/stage_comparison_workspaces.py`, `scripts/validation/check_public_content.ps1`,
  `scripts/validation/check_repository_structure.ps1`, `workshops/beyond_the_prompt/README.md`.
- Removed (1): presentation v1.14 (retired, governance §4.5).
- Excluded: ignored local artifacts only (`tree.txt` if present, `__pycache__/`); nothing from outside the repository.

## Findings

1. **Exercise entrypoint and experimental authority.** The exercise `CLAUDE.md` allowed forecasting only through a
   specification revision, which would have blocked the Owner's experimental assignment. It now also admits the
   registered prompt 002 when the Owner issues it, and states that this neither adopts the candidate contract nor
   decides OD-F1 to OD-F9.
2. **Extension staging is not provided.** The staging tool and protocol cover initial builds only. Presentation v1.16
   plans arms A2 and B2 outside the repository; their assignment must decide what each arm receives (including the
   candidate forecasting documents, which the governed allow-list does not include) before a comparative run.
3. **Data-dictionary observation** carried by the application README (dividend share 30 % in the dictionary, about 50 %
   in the workbook) remains open for the dataset maintainer; it does not affect calculations.
4. **Governed-context exposure.** Records available to a governed initial-build arm state that a baseline exists;
   recorded as residual risk in the comparison protocol.

## Readiness for the F10 extension

- Technically ready: the baseline matches the evaluated delivery, its suites pass, and it is documented in
  `projects/financial_accounting/app/README.md`.
- Session directory in this repository: `projects/financial_accounting/`; its `CLAUDE.md` routes to the baseline,
  its tests and the forecasting candidates. The Owner supplies prompt 002.
- For a comparative A2/B2 run outside the repository: first the staging decision of finding 2.

## Next action

1. External clone verification of the published `main` (structure check, presentation actions, application start).
2. The F10 forecasting extension in a fresh session with P008-FIN-PROMPT-002 revision 1.1.
3. P008-FINANCE-003 (OD-F1 to OD-F9, specification revision) when the Owner schedules it.

No forecasting, F10 or other application change is authorized by this activity.
