# Handoff — P008-INFRASTRUCTURE-001

| Field | Value |
|---|---|
| Activity | P008-INFRASTRUCTURE-001 — Workshop Environment Bootstrap, MCP Configuration & Participant Readiness |
| Phase | Phase 1 — Workshop Infrastructure (discovery, assessment and planning only) |
| Date | 2026-12-09 |
| Status | Assessment and implementation plan delivered for Owner and GPT review; pending Owner decisions; nothing implemented |
| Repository state at handoff | Branch `main` unborn (no commits, no HEAD); `origin` public and empty; foundation files and the two files of this activity untracked; nothing staged, committed or pushed |
| Full document | `.ai/handoffs/P008-INFRASTRUCTURE-001_assessment.md` |

## Done, with evidence

| Item | Evidence |
|---|---|
| Governed context recovered; repository state verified (unborn `main`, empty remote) | `git status`, `git ls-remote` (assessment §2) |
| Read-only inventory of the reference environment, sanitized | Assessment §2, commands in §20.2 |
| Claude Desktop detection model and configuration-location rule | Assessment §4 |
| Effective-permission analysis of both MCP servers, from installed source and upstream documentation | Assessment §5 |
| Template, resolution contract, acquisition strategy, architecture, UI, distribution, integrity design | Assessment §6–§15 |
| Phased plan, validation matrix, risks, Owner decisions | Assessment §16–§19 |

No install, no registration, no change to the Owner's environment, no commit, no push.

## Key findings for the next session

1. Claude Desktop's *claude_desktop_config.json* servers reach local Code-tab sessions (verified and documented).
   No second registration is needed.
2. The live Desktop config on the reference MSIX build is at an undocumented, relocated path. Resolve it by
   evidence and confirm it through the logs (assessment §4.4). This must be tested on a clean machine.
3. Desktop Commander settings:
   - `ALLOWED_COMMANDS` has no effect.
   - The runtime `PUPPETEER_SKIP_DOWNLOAD` has no effect.
   - An empty `allowedDirectories` means unrestricted access.
   - Terminal commands are never path-restricted.

   This is escalated as OD-09.
4. `@modelcontextprotocol/server-filesystem@2026.1.14` is deprecated upstream (latest 2.4.2). It works and stays
   pinned for the workshop (OD-11).
5. Claude Desktop installation needs UAC and sign-in with an eligible plan. Make it a pre-workshop prerequisite.
6. The repository cannot be distributed until OD-02 (first commit). Then any distribution needs a publication
   review and Owner authorization; GitHub cloning also needs OD-03.

## Pending (holder)

| # | Item | Holder |
|---|---|---|
| 1 | Decisions OD-01, OD-02, OD-03 and proposed OD-07 to OD-20 (assessment §19) | Owner |
| 2 | Pre-workshop message to participants (OD-16) | Owner |
| 3 | A clean, disposable Windows machine for scenarios 1, 32 and 33 | Owner |
| 4 | Promotion of the four knowledge-node candidates (assessment §20.3, OD-19) | Agent, after authorization |
| 5 | Registration of the proposed decisions in the master plan §9 | Agent, after Owner review |
| 6 | Fresh-session instruction-discovery check carried over from P008-FOUNDATION-001 | Owner-run procedure |

## Validation of this activity

| Check | Result |
|---|---|
| Reference observations (read-only) | PASS — assessment §2 |
| Repository structure check | Recorded in `PROJECT_MANIFEST.md` §5 |
| Public-content check | Recorded in `PROJECT_MANIFEST.md` §5 |
| Bootstrap behaviour scenarios (assessment §17.2) | NOT EXECUTED — this phase forbids mutation |

## Next recommended action

1. The Owner takes OD-02, OD-07 and OD-08 (and ideally OD-01 and OD-03) and authorizes the implementation
   assignment.
2. Start with phase I-0, the publication review and repository bundle.
3. Then implement I-1 → I-2 → I-3 against fixtures, with I-4 and I-5 in parallel.
4. Run scenarios 1, 32 and 33 on a clean machine the same day.

---

## Stage A — standalone setup prototype (2026-12-09)

Owner-authorized, bounded prototype that validates the install and configuration mechanism before any
repository materialization or distribution. It lives in a dedicated local development folder **outside this
repository** (sibling folder *P008_Academy_MCP_Setup_Prototype*); nothing from it was copied into the
repository.

| Field | Value |
|---|---|
| Status | Implemented; automated fixture validation PASS; **physical-machine validation NOT EXECUTED** (acceptance gate) |
| Entry point | *Preparar-Claude-MCP.cmd* (ASCII batch → Node.js application → Spanish local web UI on the loopback address) |
| Packages | *Academy-MCP-Setup-0.1.0.zip* (SHA-256 `9360a6fe…82bf40`) and *Academy-MCP-Setup-0.1.0-con-node.zip* (SHA-256 `ca4ce3ed…4b4c81`), full values in the prototype's *SHA256SUMS.txt* |
| Pins | server-filesystem 2026.1.14, desktop-commander 0.2.38 (lockfile, `npm ci --ignore-scripts`); portable Node.js 24.24.0 with SHA-256 from nodejs.org |
| Reports in the prototype | *docs/TECHNICAL_REPORT.md*, *docs/PHYSICAL_VALIDATION_CHECKLIST.md*, participant guide *LEEME.md* |

### Automated validation (isolated; not physical evidence)

| Check | Result |
|---|---|
| Unit tests (template, merge, file safety, discovery, detection, workspace, logs, installer checks) | PASS 28/28 |
| Workflow scenarios on simulated profiles (full run, rerun, rollback, conflicts, ambiguity, malformed, missing Claude, policy block, partial failures) | PASS 15/15 |
| Real `npm ci`, real probes of both servers, Desktop Commander settings apply/rollback, all with a redirected profile | PASS (system Node.js 24.14 and portable 24.24) |
| Launcher paths (system Node.js, portable from local zip, consented download, declined, corrupted zip) | PASS |
| Package extraction, integrity verification, tamper refusal, offline variant | PASS |
| Sandbox end-to-end through the Spanish UI | PASS (simulation) |

The Owner's active Claude Desktop configuration, Desktop Commander settings, Node.js, PATH, registry and
processes were not modified; every run used temporary folders and synthetic data.

### Escalations to the Owner

1. The launcher deviates from the assessed PowerShell/WinForms GUI: PowerShell script files (.ps1) cannot run under the default
   Restricted policy without Bypass. Compliant replacement: `.cmd` + Node.js + local web UI; dialogs and system
   queries use short inline Windows PowerShell commands, which every execution policy permits.
2. Windows may warn about the `.cmd` from an internet-zone ZIP; the physical test must record which warning
   appears. Code signing or another channel is a Stage B decision.
3. npm audit of the approved pins: 13 findings (5 high, 8 moderate) plus GHSA-r87g-78mx-3wg4 (low, fixed in
   desktop-commander 0.2.39). Newer pins still show 13. Pins kept unchanged pending Owner decision.
4. The official Claude installer URL is behind a browser challenge: installation is browser-assisted with
   Authenticode verification (valid, Anthropic, PBC); no bypass.
5. Filesystem roots replacement and the effective config location must be confirmed physically.
6. Desktop Commander, additionally confirmed from source: remote feature-flag fetch at startup and every
   30 minutes regardless of telemetry, and a local log of every tool call with arguments. Both are disclosed
   to participants in Spanish, with the earlier limitations.

### Next action

The Owner copies the package to a separate physical Windows computer, executes the 12-item checklist and
returns the evidence. Stage A is accepted only on that evidence. Repository materialization, distribution
server, portal, QR and exercise deployment remain unauthorized.
