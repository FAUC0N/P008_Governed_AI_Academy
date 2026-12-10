# Project Architecture Governance — P008 Governed AI Academy

| Field | Value |
|---|---|
| Document | P008 project architecture governance (Level 1 — Academy governance) |
| Status | Established by P008-FOUNDATION-001 — pending Owner acceptance |
| Owner | Project Owner (Jorge Varela) |
| Scope | The whole repository; exercise-specific matters are delegated to Level 2 (§3) |

This document holds the operating rules of the repository: authority, architecture, placement, context discovery,
agent responsibilities, validation, knowledge, continuity, Git discipline and closeout. Other documents point here;
they do not restate it.

---

## 1. Purpose and governing intent

P008 is an educational repository that teaches governed, AI-assisted project development. The repository is itself a
worked example of what it teaches, so its own governance must be visible, proportional and verifiable.

Governing intent:

- evidence before assertion;
- structure before accumulation;
- honest partial progress before claimed completion;
- the smallest coherent solution that fully meets the objective;
- public content by design, from the first draft (see `.ai/governance/public_content_policy.md`).

Every activity should leave the repository more coherent, better validated and easier to resume than it found it.

## 2. Authority hierarchy and precedence

| Rank | Authority | Location |
|---|---|---|
| 1 | Explicit, recorded Owner decisions | Assignment text, `PROJECT_MANIFEST.md` decisions, handoffs |
| 2 | Academy governance (Level 1) | `.ai/governance/` |
| 3 | Exercise governance (Level 2), within Level 1 constraints | `projects/<exercise>/` (to be established, §3.3) |
| 4 | Native agent entrypoints — routing only, never a source of rules | `AGENTS.md`, `.claude/` |
| 5 | Verified knowledge — evidence, not rules | `.ai/knowledge/` via `.ai/governance/knowledge_registry.md` |
| 6 | Local preference | — |

Rules of precedence:

1. On confidentiality, intellectual property, licensing and publication, `public_content_policy.md` prevails over
   every other document at ranks 2–6, including exercise governance.
2. Within Level 1, each subject has exactly one canonical document (§4.2). If two documents disagree, the canonical
   one wins and the other is corrected in the same activity.
3. A native entrypoint that disagrees with a governed document is wrong and is corrected; it never wins.
4. Conflicts that cannot be resolved by these rules are escalated to the Owner (§6.3).

## 3. Governance levels and scope model

### 3.1 Level 1 — Academy governance

Governs the educational project identity, repository organization, development and maintenance of learning
materials, public-content protection, agent operating rules, workshop infrastructure, project lifecycle, evidence,
closeout, publication and Owner acceptance.

### 3.2 Level 2 — Educational exercise governance

Will govern each exercise under `projects/<exercise>/`: its context, functional objectives, architectural
constraints, domain contracts, implementation responsibilities, validation and acceptance, reusable exercise
knowledge and session continuity.

Each exercise is logically independent of the others and of the Academy's internal materials. It inherits from
Level 1 only:

- the Public Content Policy (non-negotiable, cannot be relaxed by an exercise);
- the Git and publication discipline (§12);
- the repository boundary (work stays inside the repository).

It does **not** inherit the Academy's phase plan, workshop logistics or Academy-level documentation duties.

### 3.3 Exercise packages (deferred)

The complete exercise governance packages are reserved for a later assignment. The proposed shape, not yet
established, is one self-contained package per exercise:

- an exercise entrypoint (`projects/<exercise>/CLAUDE.md`) that states the exercise scope and routes to its own
  governance;
- an exercise `.claude/settings.json`, because root settings do not apply to a session opened in the exercise;
- exercise governance and contracts inside the exercise directory;
- exercise knowledge and handoffs inside the exercise directory.

Until then, each exercise directory holds only a scope README, except where an Owner assignment materializes an
exercise foundation. `projects/financial_accounting/` holds its financial knowledge records, documentary index,
synthetic input dataset and dataset tooling (P008-FINANCE-001), and, by Owner direction in P008-FINANCE-002, its
product specification, accepted conceptual mockup with its design reference, comparison protocol, entrypoint
(`projects/financial_accounting/CLAUDE.md`) and settings (`projects/financial_accounting/.claude/settings.json`).
Its exercise contracts live in the specification and knowledge records; no separate exercise governance tree is
created. P008-FORECAST-001 added a proposed forecasting knowledge record and a candidate forecasting contract; both
are not in force until the Owner adopts them through a specification revision.

### 3.4 Instruction discovery and authority inheritance

Claude Code loads project instructions from the directory in which the session is opened and from its parent
directories. A participant who opens `projects/<exercise>/` therefore also receives the Academy entrypoint. To prevent
unintended authority inheritance, the Academy entrypoint (`.claude/CLAUDE.md`) declares its own scope: when the
session's working directory is inside `projects/<exercise>/`, it contributes only the inherited items of §3.2 and
defers everything else to the exercise's own governance.

According to the vendor documentation, root skills are also discovered from an exercise session, while the root
`.claude/settings.json` is **not** applied there. Each exercise package therefore needs its own conservative
settings file (§3.3), and root skills must stay level-aware.

The discovery behavior, and its verification status, is recorded in
`.ai/knowledge/environment/claude_code_instruction_discovery.md`. Do not assume any discovery behavior that is not
recorded there as verified.

Participant guidance: `docs/guides/opening_an_exercise_in_claude_code.md`.

## 4. Repository architecture

### 4.1 Responsibilities

| Path | Responsibility | Language |
|---|---|---|
| `.ai/governance/` | Normative Level 1 documents, plans and registries | English (methodology: Spanish) |
| `.ai/knowledge/` | Verified, reusable findings (registered nodes) | English |
| `.ai/handoffs/` | Session continuity records | English |
| `.ai/prompts/` | Registered prompts: reusable prompts and historical prompts kept byte for byte as evidence, indexed in `.ai/prompts/README.md` | English index; prompts in their original language |
| `.claude/` | Native Claude Code configuration: entrypoint, rules, skills, settings — routing only | English |
| `AGENTS.md` | Entrypoint for agents that do not read `.claude/` — routing only | English |
| `docs/philosophy/` | Governing philosophy and its interpretation | Spanish |
| `docs/guides/` | Participant how-to guides | Spanish |
| `workshops/<workshop>/` | Workshop identity, agenda and materials | Spanish |
| `projects/<exercise>/` | Self-contained educational exercises (Level 2) | Spanish materials, English identifiers |
| `scripts/validation/` | Deterministic, dependency-free repository checks | English code, Spanish usage notes |
| Root files | `README.md` (public entry, Spanish), `PROJECT_MANIFEST.md` (state), `CHANGELOG.md` (history), `CLOSEOUT_CHECKLIST.md` (closeout) | — |

Filenames, identifiers and technical conventions are in English. Participant-facing material is primarily in
Spanish.

### 4.2 Canonical document per subject

| Subject | Canonical document |
|---|---|
| Operating rules, authority, architecture | this document |
| Scope, phases, deliverables, open decisions | `.ai/governance/P008_MASTER_PLAN.md` |
| Confidentiality, IP, licensing, publication | `.ai/governance/public_content_policy.md` |
| Educational methodology | `.ai/governance/educational_development_methodology.md` |
| Knowledge nodes and their conventions | `.ai/governance/knowledge_registry.md` |
| Current state and validation status | `PROJECT_MANIFEST.md` |
| History of activities | `CHANGELOG.md` |
| Closeout obligations | `CLOSEOUT_CHECKLIST.md` |
| Governing philosophy | `docs/philosophy/governing_philosophy.md` |
| Participant prerequisites | `README.md` |

### 4.3 Placement rules

1. Create a directory only when a concrete artifact with a clear responsibility needs it. No empty placeholders.
2. Planned but unmaterialized structures are documented in §4.4, not created.
3. AI-governance artifacts live under `.ai/`; native agent configuration lives under `.claude/`; neither holds the
   other's content.
4. Exercises never depend on each other or on Academy-internal files other than those of §3.2.
5. No nested Git repositories inside the repository without Owner authorization.
6. References inside the repository are project-relative. No absolute workstation paths.

### 4.4 Deferred structures

These structures are planned; they are intentionally not materialized yet. The structural check reads the paths in
this table and accepts references to them.

| Path | Intended responsibility | Materialize when |
|---|---|---|
| `.ai/skills/` | Procedures for agents that cannot load native skills | A procedure cannot live as a native skill |
| `templates/` | Participant templates (assignment, contract, handoff) | Phase 3 content defines a first template |
| `scripts/setup/` | Participant environment setup and dependency verification | P008-INFRASTRUCTURE-001 |
| `docs/assets/` | Images and diagrams for documentation | A first asset is needed |

Native skills are the single home for agent procedures (`.claude/skills/`); `.ai/skills/` is not a second registry.

### 4.5 Retired structures

Structures and superseded artifact revisions removed from the distributable tree by Owner decision. They stay in Git
history and are not re-created without a new Owner assignment. Historical records (`.ai/handoffs/`, `CHANGELOG.md`)
may keep citing them; active documents other than this table may not. The structural check reads the paths in this
table, accepts them only in historical records and here, and fails if they reappear.

| Path | Former responsibility | Retired by |
|---|---|---|
| `projects/thermal_control/` | Thermal Control System exercise (scope README only, never implemented) | Owner direction, P008-RELEASE-001 (2026-12-10); master plan §3 |
| `workshops/beyond_the_prompt/P008_Governed_AI_Academy_Presentation_v1.14.html` | Workshop presentation v1.14, published in P008-RELEASE-001 | Superseded by the Owner's presentation v1.16 (P008-BASELINE-002, 2026-12-10); recoverable with `git show 1c1b533:<path>` |

## 5. Context discovery (startup)

Before meaningful work, recover context in this order and stop at the level that answers the task:

1. The applicable entrypoint (`.claude/CLAUDE.md` or `AGENTS.md`) and its scope statement.
2. This document.
3. `PROJECT_MANIFEST.md` — current phase, verified state, pending decisions.
4. The latest handoff under `.ai/handoffs/`.
5. `.ai/governance/P008_MASTER_PLAN.md` for scope and phase questions.
6. `.ai/governance/knowledge_registry.md` and only the relevant knowledge nodes.
7. The real files the task touches, and `git status`.
8. `CHANGELOG.md` when history matters.

Never act on chat momentum when a file can answer. The procedure is the `session-context-recovery` skill.

## 6. Agent responsibilities

### 6.1 Initiative inside the assignment

Within an Owner-authorized assignment the agent owns technical execution: assessment, alternatives, design,
implementation, validation, defect correction, documentation and knowledge updates. Routine technical decisions do
not need intermediate approval.

### 6.2 Owner-reserved decisions

The Owner alone decides: scope changes, project identity, licensing, publication, acceptance, adoption of new
normative statements or philosophy, and any destructive or irreversible operation.

### 6.3 Escalation criteria

Escalate, with a recommendation, only for: confidentiality or publication eligibility; uncertain intellectual
property; changes to approved scope; conflicting normative authority; destructive operations; material security
risks; unresolved blocking failures; decisions reserved in §6.2. Continue all independent authorized work while the
decision is open.

### 6.4 Distinguishing direction from interpretation

Documents distinguish three kinds of statement: **Owner direction** (established, quoted or attributed),
**explanatory interpretation** (marked as such) and **proposals** (marked as proposed, not in force). An agent never
presents its own interpretation or proposal as Owner direction.

## 7. Engineering principles

Applied in proportion to the real educational and technical need:

- Single Responsibility and Separation of Concerns — each file and directory has one reason to change.
- Single Source of Truth — one canonical document per subject (§4.2).
- High cohesion, low coupling — exercises are independent; the Academy does not depend on exercise internals.
- DRY — point to the canonical source instead of restating it.
- KISS and YAGNI — no speculative infrastructure, no empty scaffolding.
- Explicit authority and ownership (§2).
- Architecture First — decide placement and responsibility before writing content or code.
- Evidence-based validation (§9).
- Controlled evolution (§8).
- Proportional governance — the depth of process follows the risk of the change.

## 8. Controlled evolution

- Work stays inside the current assignment's scope. Better ideas found mid-activity are recorded as proposals, not
  silently implemented.
- Future phases are not implemented ahead of their assignment.
- Changes to this document, the Public Content Policy or the Master Plan's scope require Owner authorization in the
  assignment that makes them.
- When a structure changes, the same activity updates this document, `PROJECT_MANIFEST.md`, `CHANGELOG.md` and the
  structural check.

## 9. Validation discipline

- Validate every artifact in proportion to its risk, with executed commands whose results are reported.
- Each validation obligation is reported as **PASS**, **FAIL**, **BLOCKED**, **NOT EXECUTED** or
  **NOT APPLICABLE**, with evidence and limitations.
- A failed check is never reworded into a pass, and criteria are never weakened to obtain one.
- State vocabulary for deliverables: *planned*, *implemented*, *structurally validated*, *operationally validated*,
  *pending independent verification*, *pending Owner acceptance*, *Owner-accepted*, *pending publication
  authorization*, *published*. Do not blur them; file presence is not effective behavior.
- Repository checks live in `scripts/validation/` (see `scripts/README.md`). Automated public-content scanning
  supports, and never replaces, human semantic review.

## 10. Knowledge management

Verified, reusable findings become knowledge nodes under `.ai/knowledge/<category>/`, registered in
`.ai/governance/knowledge_registry.md`, which defines admission criteria, node format and maintenance. Rules go to
governance, procedures to skills, continuation state to handoffs and narrative to `CHANGELOG.md`.

## 11. Session continuity

- Each activity that leaves work for a later session ends with a handoff under `.ai/handoffs/`, named
  `<ACTIVITY-ID>_handoff.md`, stating what was done with evidence, what is pending and why, and the next action.
- Handoffs are public content: no private provenance, workstation details or restricted material.
- Current state lives in `PROJECT_MANIFEST.md`, never in native entrypoints.

## 12. Git and publication discipline

- The primary branch is `main`. Activities may use their own branches.
- Staging and committing follow the assignment's authorization. A commit is not acceptance.
- Pushing, releasing or otherwise publishing requires explicit Owner authorization **and** a completed publication
  review (`.ai/governance/public_content_policy.md` §10, skill `publication-review`).
- Never force-push, rewrite published history, or overwrite a remote without explicit Owner authorization.

## 13. Closeout

Close only from verified state, using `CLOSEOUT_CHECKLIST.md` and the `governed-closeout` skill: re-read changed
files, run the repository checks, reconcile documentation with the real state, update `CHANGELOG.md` and
`PROJECT_MANIFEST.md`, record knowledge, write the handoff and state what remains open.

## 14. Native agent configuration

| Asset | Responsibility |
|---|---|
| `.claude/CLAUDE.md` | Claude Code entrypoint: identity, scope statement, routing |
| `.claude/rules/` | Short always-on rules that point to their canonical source |
| `.claude/skills/<name>/SKILL.md` | Operational procedures (context recovery, publication review, closeout) |
| `.claude/settings.json` | Conservative project permissions; no permission bypass, no hooks |
| `AGENTS.md` | Routing for other agents; points to the same sources |

No custom agents, agent teams, hooks or MCP servers are configured. Adding any of them requires a justified need
and Owner authorization in the assignment.
