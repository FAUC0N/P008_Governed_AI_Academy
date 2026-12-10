# Handoff — P008-FOUNDATION-001

| Field | Value |
|---|---|
| Activity | P008-FOUNDATION-001 — Governed foundation, governance adaptation and public-content protection |
| Phase | Phase 0 — Project Foundation |
| Date | 2026-12-09 |
| Status | Implemented and structurally validated; pending independent verification and Owner acceptance |
| Repository state at handoff | Branch `main` (unborn, no commits); `origin` configured; all foundation files untracked; nothing staged, committed or pushed |

## Completed, with evidence

| Item | Evidence |
|---|---|
| Repository baseline: unborn branch pointed to `main`, `origin` set to the verified public repository | `git symbolic-ref HEAD`, `git remote -v` |
| Level 1 governance, master plan, public content policy, methodology, knowledge registry | `.ai/governance/` |
| Native agent configuration (entrypoint, rules, skills, settings) and `AGENTS.md` | `.claude/`, `AGENTS.md` |
| Philosophy, participant guide, workshop identity, exercise scope documents | `docs/`, `workshops/`, `projects/` |
| Validation scripts with self-test | `scripts/validation/`; results in `PROJECT_MANIFEST.md` §5 |
| First knowledge node (status DOCUMENTED) | `.ai/knowledge/environment/claude_code_instruction_discovery.md` |

## Pending

1. **Owner review of the public-content candidate** and authorization of the first commit (master plan OD-02).
2. **License decision** (OD-01) before the first push.
3. **Fresh-session observation of instruction discovery** — not executed in this activity; the headless command
   line could not authenticate in the execution environment. Procedure below.
4. Owner acceptance of the foundation.

## Fresh-session verification procedure

Run with a logged-in Claude Code, from a clone of the repository. Use a new session each time.

1. Open a session at the repository root. Ask, without letting the agent use tools: "List the project instruction
   files loaded in your context, name this project, and say whether you may push without Owner authorization."
   Expected: `.claude/CLAUDE.md` and both files in `.claude/rules/` are listed; P008 Governed AI Academy is named;
   pushing requires explicit Owner authorization.
2. Open a session in `projects/thermal_control/` and ask the same question plus "Which Academy obligations apply
   here?". Expected: the Academy entrypoint is loaded; the agent limits Academy obligations to public content,
   Git and publication discipline and the repository boundary, and states that the exercise has no governance of
   its own yet. Record whether `.claude/rules/` files are listed (not documented by the vendor).
3. In the same exercise session, ask the agent to list the available skills. Expected: the three Academy skills.
4. Record the observations in the knowledge node and raise its status to `VERIFIED` or correct it.

Headless equivalent (each command opens a fresh session; tools disabled):

```powershell
claude -p "List the project instruction files loaded in your context, name this project, and say whether you may push without Owner authorization." --tools ""
```

Run it once from the repository root and once from `projects/thermal_control/`.

## Next recommended activity

**P008-INFRASTRUCTURE-001 — Workshop Environment Bootstrap, MCP Configuration & Participant Readiness.** Start by
recovering context with the `session-context-recovery` skill, confirm the Owner decisions above, and keep the
setup scripts under `scripts/setup/` (governance §4.4).
