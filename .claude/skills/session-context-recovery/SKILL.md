---
name: session-context-recovery
description: Recover the real state of the P008 repository from its canonical sources (governance, manifest, latest handoff, master plan, knowledge registry, git) before meaningful work. Use when a session starts, when earlier context may be stale, or when someone asks where the project stands.
---

# Session context recovery

Authoritative order: `.ai/governance/project_architecture_governance.md` §5. This skill is the procedure; it does
not add rules.

## Procedure

1. Determine the working directory. If it is inside `projects/<exercise>/`, this is exercise work: apply only the
   inherited Academy obligations (governance §3.2) and look for the exercise's own instructions. If the exercise
   has none yet, say so.
2. Run `git status --short --branch` and `git log --oneline -5` (the log may be empty in a new repository). Note
   uncommitted or unexpected content before doing anything else.
3. Read `PROJECT_MANIFEST.md`: current phase, verified state, pending decisions, next activity.
4. Read the newest file in `.ai/handoffs/`.
5. Read `.ai/governance/P008_MASTER_PLAN.md` only if the task concerns scope, phases or open decisions.
6. Read `.ai/governance/knowledge_registry.md`, then only the nodes relevant to the task.
7. Read the real files the task will touch.
8. Report briefly, classifying each finding as **verified** (source cited), **pending** (what is missing),
   **deferred** (why) or **contradicted** (which sources disagree). If the request conflicts with the current phase
   or an open Owner decision, say so before acting.

## Anti-pattern

Answering from memory of an earlier conversation when a file can be read in one step.
