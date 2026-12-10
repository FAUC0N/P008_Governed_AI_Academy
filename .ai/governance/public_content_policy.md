# Public Content Policy — P008 Governed AI Academy

| Field | Value |
|---|---|
| Status | Established by P008-FOUNDATION-001 — pending Owner acceptance |
| Applies to | Every file, commit, branch, tag, release and generated artifact of this repository, at both governance levels |
| Precedence | Prevails over every other repository document on confidentiality, IP, licensing and publication |

P008 is intended for public distribution. Everything written into it is written as if it were already public.

---

## 1. Public Content by Design

1. Content is created public-safe from its first draft. Private material is never copied in and cleaned afterward.
2. Classification and review happen **before** materialization in the repository, not before publication only.
3. When in doubt, write original general-purpose material or leave the content out and escalate.

## 2. Confidentiality and intellectual property

The repository never contains:

- proprietary source code, algorithms, product contracts, designs, schematics, configurations or engineering data;
- confidential business, operational, customer or supplier information;
- corporate documents whose public distribution has not been established;
- personal information beyond what the Owner provides for the educational purpose;
- credentials of any kind (passwords, keys, tokens, certificates) or configuration that contains them;
- internal machine names, account names, workstation paths or private repository addresses;
- private logs, screenshots, runtime stores or local tool state.

The repository may say that its methodology is informed by professional engineering experience. It does not name
or describe private sources, and does not reveal provenance through comments, metadata, fixtures, generated reports
or Git history.

## 3. External references

1. Private reference material may be consulted only when an assignment authorizes it, read-only.
2. Findings from private references are recorded only in Owner-facing private reports, never in the repository.
3. Public external references (documentation, standards, articles) may be cited by URL; their content is not
   reproduced beyond short attributed quotations.

## 4. Synthetic educational data

All exercise data is synthetic, created for teaching, and recognizable as such. No real company, person, account,
transaction or measurement is used or imitated. Generators and fixtures state that their data is synthetic.

## 5. Credential protection

No credential is ever written into a tracked or untracked repository file. Participant setup that needs a secret
reads it from the participant's own secure store at run time and never prints it. Example configuration uses
obvious placeholders.

## 6. Content classification

Every resource considered for transfer into the repository is classified first:

| Class | Meaning | Action |
|---|---|---|
| A — Reuse | Generic, non-sensitive, suitable for education, authorized for reuse | May be reused after review |
| B — Adapt | Useful general concepts mixed with private context | Write an original adaptation outside the repository's history; only the adaptation enters |
| C — Exclude | Proprietary, confidential, personal, product-specific or security-sensitive | Never enters |
| D — Owner review required | Eligibility, ownership, licensing or confidentiality uncertain | Stays out; escalate without reproducing it |

Classification does not by itself grant redistribution rights. Detailed classification records belong to the
Owner-facing private report of the activity, not to the repository.

## 7. Sanitization before transfer

Adaptation means rewriting from understood concepts, not editing a private copy. Identifiers, names, paths, dates,
numbers and examples from private sources are replaced by original, generic ones.

## 8. Repository isolation

- The repository is self-contained: no submodules, links or references to private repositories or paths.
- No nested Git repositories without Owner authorization.
- `.gitignore` reduces accidental staging; it is not a confidentiality control.
- Local-only material (for example a private list of restricted terms used by the scanner) lives outside the
  repository or in the ignored `.local/` directory, and is never staged.

## 9. Third-party material and licensing

- Third-party material enters only with a license compatible with public educational redistribution, recorded next
  to the material.
- The repository's own license is an Owner decision (`.ai/governance/P008_MASTER_PLAN.md`, OD-01). Until it is
  made, public visibility grants no right of use, modification or redistribution beyond what the law allows, and
  no document may claim otherwise.

## 10. Publication review (mandatory)

Before any push, release or other publication, the publication review is executed with the `publication-review`
skill (`.claude/skills/publication-review/SKILL.md`). It covers:

1. candidate files, including hidden and generated files;
2. the Git index;
3. candidate commits and all history reachable from what will be published;
4. hidden configuration (`.claude/`, `.gitattributes`, `.gitignore`, Git configuration that would be published);
5. generated artifacts;
6. automated secret and sensitive-content detection (`scripts/validation/check_public_content.ps1`);
7. human semantic review of every candidate file;
8. third-party licensing;
9. external references and URLs;
10. explicit Owner authorization, recorded.

Automated detection is a supporting control. A clean scan is not proof that restricted information is absent.

## 11. Publication authorization

Only the Owner authorizes publication, per activity and per destination. Automatic publication (CI pushes, release
automation, scheduled sync) is not configured. A publication review that is not current for the exact commits being
published does not count.

## 12. Uncertain or restricted information

1. Stop before writing it into the repository.
2. Record the question in the Owner-facing private report without reproducing the restricted content.
3. Continue independent work; use original generic wording if it serves the purpose.
4. If restricted content is ever found in the repository or its history, stop publication, report to the Owner and
   do not rewrite history without explicit authorization.
