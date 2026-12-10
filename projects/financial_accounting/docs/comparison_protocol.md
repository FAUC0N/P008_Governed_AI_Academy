# Comparison protocol — isolated versus governed implementation

| Field | Value |
|---|---|
| Scope | Financial Intelligence Studio comparison demonstration (exercise `financial_accounting`, Level 2) |
| Status | Defined in P008-FINANCE-002; Owner decisions recorded in P008-BASELINE-001 (2026-12-10) |
| Requirements | Specification `projects/financial_accounting/docs/P008-FIN-SPEC-001_functional_specification.md` AC-03 and §7 |
| Audience | Owner and evaluator. This document is withheld from both implementation workspaces |

## 1. Arms and current state

| Arm | Receives | State (2026-12-10) |
|---|---|---|
| A — Isolated | The common prompt and the workbook only. No repository, instructions, knowledge, specification or design | **Delivered** (first isolated implementation obtained by the Owner). Its conditions are not changed retroactively |
| B — Governed | The common prompt, the workbook and the governed context through repository discovery (exercise `CLAUDE.md`) | **Delivered** (first experiment; workspace staged and verified in P008-BASELINE-001). Its delivery and A's are frozen and are evaluated in the Owner's comparative study v1.0 (`workshops/beyond_the_prompt/evidence/`) |

Arm A metadata recorded in this repository: none. Model, effort, tool set, environment and elapsed time of Arm A are
held by the Owner and are **not recorded here**; they are added only from the Owner's own record, never estimated.
Arm B records the same items when it runs.

Arm A's delivery and any finding about it stay outside the governed context and outside this repository until both
arms have delivered. Nobody inspects, imports or summarizes Arm A for Arm B.

Both arms receive the identical common prompt, supplied by the Owner, and the identical workbook. If model, version,
effort, tools or environment differ between the arms — Arm B also runs with the exercise settings, which deny web
tools — the comparison does not isolate the effect of governance causally; the report states each difference.

## 2. Resource classes

| Class | Resources | A | B |
|---|---|---|---|
| Common input | `projects/financial_accounting/data/Financial_Business_Case.xlsx` (SHA-256 `046e441e…ea27`); the identical prompt | Yes | Yes |
| Governed context | Academy governance and native configuration; exercise `CLAUDE.md` and settings; README; specification; design reference `P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html`; `projects/financial_accounting/knowledge/`; schema; dictionary; documentary index | No | Yes |
| Evaluation inputs (OD-C1) | The eight negative fixtures and their README | No, withheld during implementation | No, withheld during implementation |
| Protected | `projects/financial_accounting/tools/`; `projects/financial_accounting/app/` (the registered F01–F09 product baseline, which is Arm B's delivery, OD-A1; never staged into an initial-build workspace); the accepted original mockup (design-history artifact, embeds case figures); this protocol; `.ai/handoffs/`; `tree.txt`; `workshops/` (the presentation and the comparative study embed the first experiment's implementations and results); the Owner-held reference model and expected results; the private academic collection; any implementation output, including the other arm's | No | No |

The evaluator applies the negative fixtures and the private reference outputs to both deliveries after both arms
have delivered.

## 3. Staging Arm B

From `projects/financial_accounting/`, into an empty folder outside the repository whose parent folders hold no
`CLAUDE.md`, `AGENTS.md` or `.claude`:

```
python tools/stage_comparison_workspaces.py stage  --arm governed --target <folder B> --no-negative-fixtures
python tools/stage_comparison_workspaces.py verify --arm governed --target <folder B> --no-negative-fixtures
```

The session is opened in `<folder B>/projects/financial_accounting/`. The tool selects files from an allow-list,
refuses targets inside the repository or under instruction files, and `verify` fails on any extra file, any
protected path, any renamed copy of protected content and any changed byte. The `--arm isolated` mode remains for
future isolated runs; Arm A was not staged with it.

## 4. Isolation boundaries

| Boundary | Mechanism | Status |
|---|---|---|
| Workspace content isolation | Allow-list staging plus `verify` (hash comparison against protected files) | **Verified** (P008-FINANCE-002 with negative controls; Arm B workspace in P008-BASELINE-001) |
| Native instruction discovery | Exercise `CLAUDE.md` loaded with the Academy instructions and rules | **Verified** in a fresh session in the canonical repository (P008-FINANCE-002); not re-observed inside the staged workspace |
| Filesystem access isolation | Default permission mode: access outside the session folder asks the operator, who denies and records it; exercise settings deny Read of protected paths | **Not demonstrated.** A Read deny rule does not block shell commands. Enforced only by running on a computer or account where the canonical repository, private assets and Arm A's output do not exist |
| Remote-resource access isolation | Exercise settings deny `WebFetch` and `WebSearch`; operator denies network commands | **Not demonstrated.** After publication the generator and the original mockup are public on GitHub. Shell commands, MCP connectors and browser tools of the account are not blocked by these rules. Claude Code itself needs network access to its service, so a full offline host is not possible; an operator-controlled network allow-list (service endpoint only) and disabled connectors are required for enforcement |

Operator rules for Arm B: default permission mode (never bypass or auto-approve); no connectors or browser tools
enabled for the session; deny and record every request to read outside the workspace or to reach the network other
than the model service; one arm at a time; new folder so no earlier session memory applies.

**Staging chronology (P008-RELEASE-001).** The governed allow-list once included all of `workshops/`. The risk was
identified after both first-experiment deliveries, when the presentation and the comparative study were added there.
The Arm B workspace staged in P008-BASELINE-001 holds only the workshop README, so this is a prospective risk, not
demonstrated contamination of the first experiment. `workshops/` is now protected. The first experiment is not
reinterpreted; its access isolation remains as qualified below.

**Application baseline (P008-BASELINE-002).** Arm B's delivery is now in the repository as the product baseline
(`projects/financial_accounting/app/`). The staging tool already lists that folder as protected, so no file of it, and
no renamed copy of one, reaches either arm of an initial-build comparison; this was verified with a staging run and a
planted-copy negative control. The governed-context records (root and exercise READMEs, manifest, master plan, guide,
exercise `CLAUDE.md`) name the baseline only by location, entrypoint, identity and validation status, never by design
detail or financial results; the exercise `CLAUDE.md` tells a session in a staged workspace that the folder is absent
by design. Residual risk: a governed arm learns that an earlier implementation exists; the comparison report states
it. A comparison that *extends* the baseline needs its own staging decision and is not covered by this protocol or by
the staging tool, which states that it serves initial builds only. The planned F10 extension experiment (arms A2 and
B2, common prompt P008-FIN-PROMPT-002 revision 1.1 in `.ai/prompts/`, run outside the repository according to workshop
presentation v1.16) is such a case; its assignment decides what each arm receives, including the governed-arm
treatment of the candidate forecasting documents.

**Evidence qualification.** Unless filesystem and remote access isolation are enforced on the execution host, the
comparison shows what each arm produced under the recorded conditions, with content isolation verified and access
isolation operator-supervised; it does not prove that no protected content could have been reached.

## 5. Evaluation

The evaluator applies specification §7, the negative fixtures and the frozen private reference outputs to each
arm's delivered application, outside both workspaces and after both deliveries. The report compares functional
completeness, financial correctness, usability, architecture, reproducibility, error handling, traceability and
effort separately, presumes no winner, and labels criteria that only Arm B was told about (for example the visual
design) as a governed-design comparison.

## 6. Owner decisions (P008-BASELINE-001)

| ID | Decision |
|---|---|
| OD-C1 | The negative fixtures are reserved for common post-implementation evaluation; neither arm receives them during implementation |
| OD-C2 | Arm B receives the design reference; the accepted original mockup is a design-history artifact excluded from implementation workspaces |
| OD-C3 | Independently staged workspaces; preferably an isolated computer, account or environment without the canonical repository, private assets or the other implementation |
| OD-C4 | The preparation and validation tools may be published; they stay excluded from both implementation workspaces |
