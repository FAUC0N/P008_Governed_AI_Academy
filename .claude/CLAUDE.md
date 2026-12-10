# CLAUDE.md — P008 Governed AI Academy

Native Claude Code entrypoint for the P008 repository. It routes into the governed `.ai/` layer and never restates
it. If this file and a governed document disagree, the governed document wins.

## Identity

P008 Governed AI Academy: a public educational repository that teaches governed, AI-assisted project development.
Owner: Jorge Varela. It is not a distribution of any proprietary product.

## Scope of these instructions

- **Session opened at the repository root (or outside `projects/`)** — Academy work. Everything below applies.
- **Session opened inside `projects/<exercise>/`** — exercise work. From this file only three obligations apply:
  the Public Content Policy, the Git and publication discipline, and the repository boundary
  (`.ai/governance/project_architecture_governance.md` §3.2). Everything else is governed by the exercise's own
  instructions. If the exercise has none yet, say so and do not apply Academy phase plans to it.

## Before meaningful work

Recover context in the order of `.ai/governance/project_architecture_governance.md` §5 (skill
`session-context-recovery`): governance → `PROJECT_MANIFEST.md` → latest `.ai/handoffs/` → master plan → knowledge
registry → real files and `git status`. Never reason from chat momentum when a file can answer.

## Where the rules live

| Concern | Authority |
|---|---|
| Authority, architecture, placement, agent responsibilities, validation, Git | `.ai/governance/project_architecture_governance.md` |
| Scope, phases, open decisions | `.ai/governance/P008_MASTER_PLAN.md` |
| Confidentiality, IP, licensing, publication | `.ai/governance/public_content_policy.md` |
| Educational methodology | `.ai/governance/educational_development_methodology.md` |
| Knowledge nodes | `.ai/governance/knowledge_registry.md` |
| Current state | `PROJECT_MANIFEST.md` (never this file) |
| Closeout | `CLOSEOUT_CHECKLIST.md`, skill `governed-closeout` |

## Always on

- **Public Content by Design** — `rules/public_content_by_design.md`.
- **Owner authority and publication** — `rules/owner_authority_and_publication.md`.
- Act with technical initiative inside the authorized assignment; escalate only the criteria of governance §6.3.
- Validate proportionally with executed commands; report PASS / FAIL / BLOCKED / NOT EXECUTED / NOT APPLICABLE.

## Native assets

- `rules/` — the two always-on rules above.
- `skills/session-context-recovery/`, `skills/publication-review/`, `skills/governed-closeout/`.
- `settings.json` — conservative permissions: denies reading local secret files and force pushes; asks before
  `git push`. No hooks, no permission bypass.
