---
name: governed-closeout
description: Close a P008 session or activity from verified state - re-read changes, run the repository checks, reconcile documentation, record knowledge and write the handoff and closeout report. Use when an activity that changed the repository is ending, or when work must be handed to a later session.
---

# Governed closeout

Canonical obligations: `CLOSEOUT_CHECKLIST.md` and `.ai/governance/project_architecture_governance.md` §9–§13.
This skill is the procedure.

## Procedure

1. Re-read every file created or modified in the activity.
2. Run `git status --short --branch`; the listed changes must match what the activity claims.
3. Run the repository checks from the repository root and record the exit codes:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_repository_structure.ps1
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_public_content.ps1
   ```

4. Reconcile `README.md`, `PROJECT_MANIFEST.md` and the real repository: nothing planned is presented as
   implemented or verified.
5. Knowledge: for each verified, reusable finding apply the admission criteria of
   `.ai/governance/knowledge_registry.md`; create and register the node, or state why not.
6. Add the activity to `CHANGELOG.md`.
7. Write `.ai/handoffs/<ACTIVITY-ID>_handoff.md` when anything remains for a later session.
8. Report in this structure (one line "none" for an empty section):
   1. Status — per deliverable, using the state vocabulary of governance §9; Owner acceptance is never claimed.
   2. Repository — branch, HEAD, remote, staged / committed / pushed status.
   3. Changes — files created and modified.
   4. Validation — each obligation PASS / FAIL / BLOCKED / NOT EXECUTED / NOT APPLICABLE, with command and evidence.
   5. Decisions — significant decisions with rationale.
   6. Knowledge and documentation — updates made or explicitly deferred.
   7. Open items — Owner decisions, risks, pending verifications.
   8. Next recommended activity.
