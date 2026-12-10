# Knowledge Registry — P008 Governed AI Academy

| Field | Value |
|---|---|
| Status | Established by P008-FOUNDATION-001 — pending Owner acceptance |
| Scope | Academy-level knowledge (Level 1). Exercise knowledge lives inside each exercise package (Level 2). |

This registry is the single index of knowledge nodes under `.ai/knowledge/`. A node that is not listed here is an
orphan and is either registered or removed by the next activity that notices it. The structural check fails on
unregistered nodes.

---

## 1. What a knowledge node is

A **verified or documented, reusable finding** that is likely to matter again. It is not:

| If the content is mainly… | It belongs in |
|---|---|
| a rule or principle | `.ai/governance/` |
| an operational procedure | `.claude/skills/` |
| continuation of unfinished work | `.ai/handoffs/` |
| a narrative of what was done | `CHANGELOG.md` |
| participant documentation | `docs/` or a README |
| an unverified hypothesis | a handoff, with the evidence still needed |

## 2. Admission criteria (all must hold)

1. **Evidence.** Observed in this repository (command output, file state, tool behavior) or stated by an
   authoritative public source (vendor documentation, a standard). Memory and general impressions do not qualify.
2. **Reuse.** It will plausibly matter in a later session.
3. **Not duplicated.** No existing node or governance rule already states it.
4. **Public-safe.** It complies with `.ai/governance/public_content_policy.md`.

## 3. Node conventions

- Location: `.ai/knowledge/<category>/<slug>.md`, `snake_case` slug describing the subject, not the date or phase.
- Categories are created on first use: `environment` (tools, platforms, agent behavior), `methodology` (verified
  lessons about the teaching method), `validation` (reusable validation outcomes).
- Each node contains: **Finding**, **Consequences** (for this repository), and a **Status** table with:

| Field | Meaning |
|---|---|
| Category | Must match the folder |
| Evidence | Where the finding comes from, with date |
| Verification status | `VERIFIED` (observed here), `DOCUMENTED` (authoritative source, not yet observed here), `SUPERSEDED` |
| Pending observation | What would raise the status, or "none" |
| Applicability | Conditions and versions under which it holds |
| Related authorities | Governance sections that depend on it |
| Maintainer | Who keeps it current |
| Update when | Conditions that require revisiting it |

## 4. Maintenance

- The activity that creates or changes a node updates this registry in the same activity.
- A node whose evidence no longer holds is marked `SUPERSEDED` with the replacing node, not deleted silently.
- `DOCUMENTED` nodes are promoted to `VERIFIED` only with observation evidence recorded in the node.

## 5. Active nodes

| Node | Category | Subject | Verification status | Path |
|---|---|---|---|---|
| claude_code_instruction_discovery | environment | Which root instructions, skills and settings apply when Claude Code is opened in a subdirectory | VERIFIED (partial; see node) | `.ai/knowledge/environment/claude_code_instruction_discovery.md` |

### Exercise knowledge (Level 2, indexed here for discovery only)

Exercise knowledge is not registered as Academy nodes; each exercise indexes its own records.

| Exercise | Index | Records |
|---|---|---|
| Financial Accounting System | `projects/financial_accounting/README.md`, entrypoint `projects/financial_accounting/CLAUDE.md` | `projects/financial_accounting/knowledge/` (statements and periods, TREMA, WACC, ratios, reconciliation; ARIMA forecasting — candidate, not in force, deferred to P008-FINANCE-003) |

## 6. Superseded nodes

None.
