# P008 Master Plan — Governed AI Academy

| Field | Value |
|---|---|
| Organization | INVENTSE CORPORATION |
| Project | P008 — Governed AI Academy |
| Repository | `P008_Governed_AI_Academy` (public visibility intended) |
| Project Owner | Jorge Varela |
| Status | Established by P008-FOUNDATION-001 — pending Owner acceptance |

This plan is the canonical source for scope, phases, deliverables and open decisions. Current progress is recorded
in `PROJECT_MANIFEST.md`, not here.

---

## 1. Identity and mission

P008 is an independent educational project. It provides learning materials, methodology, practical exercises,
templates and supporting infrastructure for **governed, AI-assisted project development**: how to conceptualize,
contextualize, structure, govern, develop, validate and maintain projects with the assistance of artificial
intelligence.

P008 is not a public distribution of any proprietary INVENTSE product. Its methodology is informed by professional
engineering experience and is expressed here in original, general-purpose form.

## 2. Educational purpose

Participants learn to treat an AI agent as a governed collaborator rather than a prompt-response tool: human
direction and authority, persistent context, explicit contracts, validation with evidence and continuity of
knowledge across sessions. The methodology is described in `.ai/governance/educational_development_methodology.md`.

## 3. Initial workshop scope (Owner direction)

| Field | Value |
|---|---|
| Workshop | *Más allá del prompt* |
| Theme | Inteligencia artificial con gobernanza: contexto, contratos, agentes, validación y continuidad del conocimiento |
| Date | December 10, 2026 |
| Duration | Four hours |
| Location | IA Center, Ciudad Juárez, Mexico |
| Exercises | Thermal Control System (simulated PID temperature control); Financial Accounting System (financial statements from synthetic transactions) |

The exercises are vehicles for teaching governed development; they are not the primary purpose of the Academy.
Workshop details: `workshops/beyond_the_prompt/README.md`.

## 4. Boundaries

In scope: original educational materials, methodology, exercise projects built on synthetic data, participant
setup and validation infrastructure, and the repository's own governance.

Out of scope: any proprietary product content, real financial or customer data, production-grade capabilities
(control of real equipment, fiscal or regulatory compliance), and unvalidated platform support claims.

All content is subject to `.ai/governance/public_content_policy.md`.

## 5. Development phases

| Phase | Name | Objective | Main deliverables | Depends on |
|---|---|---|---|---|
| 0 | Project Foundation | Governed, public-safe repository foundation | Governance, agent configuration, validation checks, workshop and exercise identity | — |
| 1 | Workshop Infrastructure | Portable participant environment and readiness verification | Setup and dependency checks, future MCP configuration, readiness procedure | 0 |
| 2 | Educational Projects | Both exercises implemented with their own Level 2 governance | Exercise packages, contracts, implementations, deterministic tests | 0, 1 |
| 3 | Educational Content | Workshop narrative and participant material | Agenda, guides, exercises, templates | 0, 2 |
| 4 | Integration and Validation | End-to-end rehearsal on a participant-equivalent environment | Rehearsal evidence, corrected defects, readiness report | 1, 2, 3 |
| 5 | Publication | Owner-authorized public release | License, publication review, release record | 4 and Owner authorization |

Phases may overlap where dependencies allow; the workshop date constrains the order, not the quality gates.

## 6. Technology decisions

None beyond the Owner-established participant platform (Windows 10/11, Claude Desktop with Claude Code, Git for
Windows; see `README.md`). Implementation technologies, simulation models, PID parameters and accounting semantics
are decided in Phase 2 assignments.

## 7. Validation strategy

- Every phase closes with executed, reproducible validation reported per obligation as PASS / FAIL / BLOCKED /
  NOT EXECUTED / NOT APPLICABLE (`.ai/governance/project_architecture_governance.md` §9).
- Repository checks (`scripts/validation/`) run at every closeout.
- Instruction discovery and agent behavior are verified in fresh, independent sessions, not inferred from file
  presence.
- Exercises use deterministic tests on synthetic data.
- Phase 4 rehearses the workshop on an environment equivalent to a participant's.

## 8. Acceptance and publication responsibilities

| Responsibility | Holder |
|---|---|
| Technical execution and validation inside an assignment | Development agent |
| Acceptance of deliverables | Project Owner |
| Licensing decision | Project Owner |
| Authorization to push, release or publish | Project Owner, after the publication review |

A commit, a passing check or a published branch is never acceptance.

## 9. Open decisions

| ID | Decision | Holder | Needed by |
|---|---|---|---|
| OD-01 | Educational license for content and code (possibly different licenses for each) | Owner | **Decided (P008-BASELINE-001):** MIT for original software and code, CC BY 4.0 for original documentation (`LICENSE`, `LICENSE-DOCS.md`); dataset and design artifacts under OD-01a |
| OD-02 | Clearance of the initial public-content candidate and authorization of the first commit | Owner | **Decided (P008-BASELINE-001):** authorized, conditional on the publication gates |
| OD-03 | Authorization of the first push to `origin` | Owner | **Decided and executed (P008-BASELINE-001):** initial publication 2026-12-10, commit `0634f88f57fb7bf7e4db17975f6cc957d91eb7f8` |
| OD-01a | Licensing of the synthetic dataset and the conceptual design artifacts | Owner | **Decided (P008-BASELINE-001 closeout):** HTML source code and JSON schemas MIT; visual design content and synthetic workbooks (case and negative fixtures) CC BY 4.0 (`LICENSE-DOCS.md`) |
| OD-04 | Exercise implementation technologies | Owner with agent recommendation | Phase 2 |
| OD-05 | Whether the exercises remain in this repository or become separate repositories later | Owner | Phase 2 |
| OD-06 | Supported participant platforms beyond Windows 10/11 | Owner, after validation | Phase 4 |
