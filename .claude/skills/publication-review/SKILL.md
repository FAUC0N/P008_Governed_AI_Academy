---
name: publication-review
description: Run the mandatory P008 publication review before any commit intended for publication, push, release or other public distribution. Covers candidate files, the Git index, reachable history, hidden configuration, generated artifacts, secret scanning, semantic review, licensing, external references and Owner authorization. Use before asking the Owner to authorize publication.
---

# Publication review

Canonical requirements: `.ai/governance/public_content_policy.md` §10–§12. This skill is the procedure.

The review produces a report; it never publishes. Publication happens only after the Owner authorizes it in
writing for the exact commits and destination reviewed.

## Procedure

1. **Scope.** Record the branch, the commit range that would be published (`git log --oneline <remote>/<branch>..HEAD`,
   or all commits if the remote is empty) and the destination remote URL (`git remote -v`).
2. **Candidate files.** List them: `git ls-files --cached --others --exclude-standard`. Include hidden files. Confirm
   every file is expected; list anything ignored that could be mistaken for content (`git status --ignored --short`).
3. **Automated scan.** Run from the repository root:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_public_content.ps1 -Scope All
   ```

   Pass `-RestrictedTermsFile <path>` with the Owner's private list of restricted terms when available (kept outside
   the repository or in the ignored `.local/` directory). Record the exit code and every finding.
4. **Index.** `git diff --cached --stat`: staged content must equal the reviewed candidate.
5. **History.** For every commit to be published, review messages and author identities
   (`git log --format="%h %an <%ae> %s"`). The `-Scope All` scan covers file content in reachable history.
6. **Hidden configuration.** Read `.claude/settings.json`, `.claude/rules/`, `.claude/skills/`, `.gitignore` and
   `.gitattributes` in full: no secrets, no absolute paths, no permission bypass, no hooks that execute code.
7. **Generated artifacts.** None should be tracked unless the activity requires them; justify each one.
8. **Semantic review.** Read every candidate file as an outside reader: no private provenance, product details,
   personal data or claims of capability that are not implemented.
9. **Licensing.** Third-party material has a recorded compatible license. Confirm the status of the repository
   license decision (master plan OD-01) and state it in the report.
10. **External references.** Every URL is public and intended.
11. **Report.** For each item: PASS / FAIL / BLOCKED / NOT EXECUTED / NOT APPLICABLE with evidence. A clean
    automated scan is stated as supporting evidence only.
12. **Authorization.** Ask the Owner for explicit authorization naming the commits and destination. Record the
    decision in the activity's closeout. Without it, do not push.
