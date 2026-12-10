# Closeout Checklist — P008 Governed AI Academy

Use at the end of every activity that changed the repository. Depth is proportional to the change: a typo fix needs
the repository-state and validation lines; a new structure or exercise needs all of them. Procedure: skill
`governed-closeout`. Authority: `.ai/governance/project_architecture_governance.md` §9–§13.

## 1. Scope completion

- [ ] Every obligation and deliverable of the assignment has a status with evidence, or an Owner-authorized
      disposition. Nothing mandatory was silently deferred, downgraded or dropped.
- [ ] No work beyond the authorized scope; proposals are recorded as proposals.

## 2. Architectural consistency

- [ ] New files sit where governance §4 places them; no empty placeholders, no duplicate authority.
- [ ] If the structure changed: governance §4, `PROJECT_MANIFEST.md` and the structural check were updated together.

## 3. Validation

- [ ] Every changed file was re-read after writing.
- [ ] `scripts/validation/check_repository_structure.ps1` and `scripts/validation/check_public_content.ps1` were run;
      exit codes recorded.
- [ ] Each obligation reported as PASS / FAIL / BLOCKED / NOT EXECUTED / NOT APPLICABLE with command and evidence.
- [ ] Structural validity is not reported as operational validation; file presence is not reported as effective
      behavior.

## 4. Public-content protection

- [ ] Every new or changed file was reviewed semantically against `.ai/governance/public_content_policy.md`.
- [ ] No private provenance, credentials, absolute paths, personal or real business data, or third-party material
      without a recorded license.

## 5. Documentation reconciliation

- [ ] `README.md` and `PROJECT_MANIFEST.md` describe the real state; nothing planned is presented as implemented.
- [ ] `CHANGELOG.md` records the activity.

## 6. Knowledge

- [ ] Verified, reusable findings were registered (`.ai/governance/knowledge_registry.md`) or the reason for not
      registering them is stated.

## 7. Repository state

- [ ] `git status` matches what the activity claims; staged, committed and pushed status is reported exactly.
- [ ] Nothing was staged, committed or pushed beyond the assignment's authorization.

## 8. Handoff and outstanding obligations

- [ ] A handoff exists in `.ai/handoffs/` if anything remains; it is public-safe.
- [ ] Open decisions, risks and pending verifications are listed with their holder.

## 9. Owner acceptance and publication

- [ ] Owner acceptance is reported as pending unless the Owner stated it.
- [ ] Publication only with explicit Owner authorization and a current publication review (skill
      `publication-review`); the licensing status is stated.

## Hard rules

- No success claimed from intended state.
- No phase declared complete without the evidence its scope requires.
- No documentation knowingly left out of sync with the repository.
- No Owner decision taken on the Owner's behalf.
