# AGENTS.md — P008 Governed AI Academy

Entrypoint for AI agents that do not read `.claude/CLAUDE.md`. It routes into the governed `.ai/` layer and never
restates it. If this file and a governed document disagree, the governed document wins.

1. **Identity.** P008 Governed AI Academy: a public educational repository that teaches governed, AI-assisted
   project development. It is not a distribution of any proprietary product.
2. **Scope.** At the repository root, Academy governance applies. Inside `projects/<exercise>/`, only the Public
   Content Policy, the Git and publication discipline and the repository boundary are inherited; the exercise's own
   instructions govern the rest (`.ai/governance/project_architecture_governance.md` §3).
3. **Rules.** `.ai/governance/project_architecture_governance.md` is authoritative. Before meaningful work follow
   its §5 context-recovery order.
4. **Public content.** `.ai/governance/public_content_policy.md` prevails on confidentiality, IP, licensing and
   publication. Write everything as if it were already public.
5. **Owner authority.** Never push, release or publish without explicit Owner authorization and a current
   publication review. A commit is not acceptance.
6. **Procedures.** The procedures live as native skills; an agent that cannot load them reads the file and follows
   it: `.claude/skills/session-context-recovery/SKILL.md`, `.claude/skills/publication-review/SKILL.md`,
   `.claude/skills/governed-closeout/SKILL.md`.
7. **State.** Never held here: `PROJECT_MANIFEST.md`, the latest handoff in `.ai/handoffs/`, `CHANGELOG.md`.
