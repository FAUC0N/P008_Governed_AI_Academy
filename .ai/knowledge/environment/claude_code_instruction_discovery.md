# Claude Code instruction and configuration discovery from a subdirectory

## Finding

When a Claude Code session is opened in a subdirectory of this repository (for example `projects/<exercise>/`),
the vendor documentation states the following behavior:

| Asset at the repository root | Applies in a session opened in the subdirectory? | Documented statement (paraphrased) |
|---|---|---|
| `.claude/CLAUDE.md` | **Yes** | Instruction files are loaded from the working directory and every directory above it; `.claude/CLAUDE.md` is an accepted project location |
| `.claude/rules/*.md` (no `paths:` front matter) | Not documented for ancestor directories | Rules load at launch with the priority of `.claude/CLAUDE.md`; loading from an ancestor's `.claude/rules/` is not stated |
| `.claude/skills/` | **Yes** | Project skills load from the start directory and every parent up to the repository root |
| `.claude/settings.json` | **No** | Shared settings are read from the session's primary working directory, not from the repository root |
| `AGENTS.md` | Only without any `CLAUDE.md` | Read by default only when no `CLAUDE.md` exists in the working directory or above it |

Additional documented points:

- `CLAUDE.md` files in directories *below* the working directory load lazily, when the agent works on files there.
- A `claudeMdExcludes` setting can exclude specific instruction files by absolute-path glob.
- In permission rules, `./path` is relative to the session's working directory.

## Consequences for P008

1. The Academy entrypoint reaches exercise sessions, so it must declare its own scope
   (`.ai/governance/project_architecture_governance.md` §3.4). It does.
2. The Academy's `.claude/settings.json` protections do **not** reach exercise sessions. Each exercise package
   needs its own `.claude/settings.json` (Level 2, Phase 2).
3. Academy skills are visible in exercise sessions; they must stay level-aware (the `session-context-recovery` skill
   checks the working directory first).
4. `claudeMdExcludes` uses absolute paths, so it is not suitable for portable, committed configuration.

## Observation (2026-12-10, P008-FINANCE-002)

A fresh Claude Code session (Claude Desktop, Code tab, default permission mode) opened in
`projects/financial_accounting/` reported at startup:

| Asset | Observed |
|---|---|
| `projects/financial_accounting/CLAUDE.md` | Loaded |
| Root `.claude/CLAUDE.md` | Loaded |
| Root `.claude/rules/*.md` (no `paths:` front matter) | Loaded — resolves the row above that was "not documented" |
| Root `.claude/skills/` | Visible (three skills) |
| `AGENTS.md` | Not loaded (a `CLAUDE.md` exists) |
| `projects/financial_accounting/.claude/settings.json` deny rule for `projects/financial_accounting/tools/` | Enforced: Read of `projects/financial_accounting/tools/generate_business_case.py` refused by permission settings; Read of the specification allowed |

Not observed: whether root `.claude/settings.json` is applied in the subdirectory session, and deny-rule behavior for
shell commands. User-level instructions also load in every session.

## Status

| Field | Value |
|---|---|
| Category | environment |
| Evidence | Official Claude Code documentation (memory, settings, permissions and skills pages at code.claude.com/docs), consulted 2026-12-09 |
| Verification status | **VERIFIED** for instruction, rule and skill loading and the exercise-settings Read deny in `projects/financial_accounting/` (2026-12-10); root-settings non-inheritance still **DOCUMENTED** only |
| Pending observation | Root-level fresh session; root settings non-inheritance; `projects/thermal_control/` once it has its own entrypoint |
| Applicability | Claude Code as documented on the consultation date; re-verify after major Claude Code updates |
| Related authorities | `.ai/governance/project_architecture_governance.md` §3.4, §14 |
| Maintainer | Agent executing the next activity that touches native configuration |
| Update when | Fresh-session observation is executed; Claude Code changes discovery behavior; exercise packages are created |
