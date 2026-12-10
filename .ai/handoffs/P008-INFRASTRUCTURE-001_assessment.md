# P008-INFRASTRUCTURE-001 — Technical Assessment and Integrated Implementation Plan

| Field | Value |
|---|---|
| Activity | P008-INFRASTRUCTURE-001 — Workshop Environment Bootstrap, MCP Configuration & Participant Readiness |
| Phase | Phase 1 — Workshop Infrastructure: discovery, assessment and implementation planning only |
| Date | 2026-12-09 (workshop: 2026-12-10) |
| Status | Assessment and plan delivered for Owner and GPT review; nothing implemented, installed, registered, committed or pushed |
| Companion | `.ai/handoffs/P008-INFRASTRUCTURE-001_handoff.md` (concise handoff, deliverable 21) |

**How to read this document.** Statements are tagged by evidence class (governance §6.4, §9):

| Tag | Meaning |
|---|---|
| **[V]** | Verified by a read-only observation of the reference environment on 2026-12-09 (commands in §20) |
| **[S]** | Verified by reading the source code of the installed package version named |
| **[D]** | Documented by an official vendor or upstream source (URL in §20) |
| **[P]** | Proposal of this activity — not in force until the Owner accepts it |
| **[U]** | Unverified or contradicted — the evidence still needed is stated |

File names in *italics* are outside this repository (vendor or participant files) or proposed and not yet
materialized; `code` names are repository paths or deferred structures (governance §4.4).

The reference environment is the Owner's workstation. It is described here only by product versions and generic
locations (`%APPDATA%`, `%LOCALAPPDATA%`, `%USERPROFILE%`). Its user name, machine name, drive layout, workspace
names, account data and unrelated configuration are deliberately omitted.

---

## 1. Executive summary

1. **The target is feasible, but not at full scope with full validation before 2026-12-10.** The full toolkit is
   estimated at 14–16 hours of implementation and validation (§16). A minimum viable bootstrap (§16.2) fits in
   about 7–8 hours if work starts immediately and the Owner decisions of §19 are taken first.
2. **Claude Desktop registration is sufficient for the Code tab.** [V][D] The Desktop app loads
   *claude_desktop_config.json* servers into local Code sessions. In the reference environment both servers are
   available in a Code session while every Claude Code MCP scope is empty. Desktop's main process launches them.
   Claude Code's own scopes (`~/.claude.json`, *.mcp.json*) are a separate mechanism. The standalone CLI does not
   read the Desktop file. No second registration is needed.
3. **The Desktop configuration file is not where the documentation says.** [V][U] The vendor documents
   `%APPDATA%\Claude\claude_desktop_config.json`. On the reference machine (MSIX build 18.57950.1.0) that folder
   holds only a relocation marker. The live file is in `%LOCALAPPDATA%\Claude-Data\claude_pzs8sxrjxfjjc\`, which
   no official page documents. The bootstrap must therefore resolve the location by evidence (§4.4) and confirm it
   after applying (§15). This must be tested on a clean machine with the current installer **today**. It is the
   main technical uncertainty on the critical path.
4. **The reference permission model is weaker than it looks.** [S][D]
   - `ALLOWED_COMMANDS=py,python,pip` is not read by Desktop Commander 0.2.38. It has no effect.
   - Desktop Commander restricts commands by a **denylist** (`blockedCommands`) only.
   - Its `allowedDirectories` is empty, which means **all paths are allowed**. It never restricts terminal
     commands.
   - The model can change these settings itself through `set_config_value`.
   - The upstream SECURITY.md calls both lists advisory, not a security boundary.

   No supported setting gives the intended "only py/python/pip" restriction (§5.3). The Owner must accept this
   model or change it (OD-09).
5. **`PUPPETEER_SKIP_DOWNLOAD` in the server's runtime `env` has no effect.** [S][D] Puppeteer honours it only at
   install time. Desktop Commander 0.2.38 also tries to download Chrome for Testing at every startup when Google
   Chrome is absent. This is a bandwidth risk for 80 participants (R-06).
6. **The Filesystem pin `2026.1.14` is deprecated upstream.** [V][D] Upstream went back to semver; the latest is
   2.4.2. 2.4.2 needs Node ≥ 24, has a changed MCP SDK, offers `--confine-roots`, and carries a license in
   transition from MIT to Apache-2.0. The pinned version works and enforces its CLI roots on Windows [V]. Keep it
   for the workshop; evaluate 2.4.2 afterwards (OD-11).
7. **Claude Desktop cannot be a fully automated install.** [D]
   - Its installer triggers UAC (it registers a Windows service).
   - It needs sign-in with an eligible paid plan for the Code tab.
   - It is 272 MB per participant.

   Make it a **pre-workshop prerequisite**. The bootstrap detects it, verifies it, and guides the participant to the
   official installer when missing. It never automates authentication.
8. **The repository cannot be distributed yet.** [V] The local repository has no commits, and the public remote
   has no refs. Every materialization path (clone, bundle, archive) needs at least OD-02 (first commit). Each one
   is a distribution, so it also needs a publication review and Owner authorization. GitHub cloning also needs
   OD-03. **This is the first critical-path item.**
9. **The workshop does not technically depend on MCP.** [D] The Code tab has native file and shell tools, and both
   exercises are self-contained HTML/CSS/JavaScript that run in the preinstalled browser [V]. The MCP servers are
   required by Owner direction, but a participant whose MCP setup fails can still take part. This is the main
   contingency (§18).
10. **Recommended architecture.** [P] One server-generated `.cmd` launcher drives everything else:
    - It downloads a hash-verified setup package. The package is a `git archive` of `scripts/setup/` at the
      approved commit.
    - It runs a Windows PowerShell 5.1 orchestrator with a WinForms UI.
    - A dependency-free Node.js layer does the JSON merge and the MCP protocol probes.
    - The MCP packages are installed from a version-controlled lockfile into a private toolkit directory with
      `npm ci`. They are launched with `node <entry point>` — no `npx` and no runtime network access.
    - Node is reused when compatible; otherwise a private portable Node (official zip, SHA-256 verified) is
      installed with no elevation and no PATH change.

    Fallback: an instructor-led manual checklist plus the "no MCP" contingency.

## 2. Verified reference environment inventory

All [V], 2026-12-09, read-only.

| Item | Observation |
|---|---|
| Operating system | Windows 10 Home 22H2, build 19045, x64, .NET Framework 4.8 (release 533509). No Windows Sandbox or Hyper-V on this edition, so it cannot host disposable test environments |
| Shells | Windows PowerShell 5.1 and PowerShell 7.6. Execution policy: LocalMachine `RemoteSigned`, no Group Policy scopes. Full language mode. Session not elevated |
| Package tooling | winget 1.30. A user-scope package manager also provides tools earlier on PATH than the system installs |
| Claude Desktop | MSIX package `Claude`, family `Claude_pzs8sxrjxfjjc`, version 18.57950.1.0, x64, publisher `CN="Anthropic, PBC"`, SignatureKind `Developer`, Status `Ok` |
| Claude Desktop manifest | Applications `Claude` (`app\Claude.exe`), `SshAskpass`, `SshProxy`, `MakeDataFolder`. MinVersion 10.0.19041.0, MaxVersionTested 10.0.22621.0. Capabilities include `runFullTrust`, `localSystemServices`, `packagedServices`, `unvirtualizedResources` |
| Claude Desktop registrations | Start menu AppID `Claude_pzs8sxrjxfjjc!Claude`. `claude://` protocol points to the current version. **App Paths entries are stale**: they point to an older package directory that no longer exists. No entry in the Uninstall registry keys. No legacy `%LOCALAPPDATA%\AnthropicClaude` |
| Claude Desktop data | `%APPDATA%\Claude\` holds only the marker `.user-data-left.claude_pzs8sxrjxfjjc`. Live data, including *claude_desktop_config.json*, is under `%LOCALAPPDATA%\Claude-Data\claude_pzs8sxrjxfjjc\`. Current logs are in `%LOCALAPPDATA%\Claude\Logs\` |
| Third-party config | `%LOCALAPPDATA%\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Local\Claude-3p\claude_desktop_config.json` holds only `enterpriseConfig`-type keys. Not an MCP target and must not be touched |
| Claude Code (Desktop) | Bundled by Desktop at `%LOCALAPPDATA%\Claude-Data\claude_pzs8sxrjxfjjc\claude-code\2.1.337\claude.exe` |
| Claude Code (standalone CLI) | Also installed: 2.1.259 in `%USERPROFILE%\.local\bin`. The name `claude` on PATH is ambiguous: `%LOCALAPPDATA%\Microsoft\WindowsApps\Claude.exe` is the **Desktop** app execution alias, not the CLI |
| Claude Code MCP scopes | `~/.claude.json`: no user- or local-scope servers. No project *.mcp.json* in this repository. No *managed-mcp.json* or *managed-settings.json*. No `HKLM`/`HKCU\SOFTWARE\Policies\Claude` keys |
| Node.js | 24.14.0 x64. Per-machine MSI in `%ProgramFiles%\nodejs` (registry `HKLM\SOFTWARE\Node.js`). npm and npx 11.9.0. Global prefix `%APPDATA%\npm`, cache `%LOCALAPPDATA%\npm-cache`, registry `registry.npmjs.org` |
| Git | First on PATH: 2.53 (user-scope package manager). Also present: Git for Windows 2.31.1 per-machine (`HKLM\SOFTWARE\GitForWindows`) |
| Python | Several interpreters (3.11, 3.13, `py` launcher). Not needed by either MCP server |
| Browsers | Microsoft Edge present. Google Chrome not installed. Puppeteer cache directories exist but are empty |
| Filesystem MCP | Launched as `cmd.exe /c npx.cmd -y @modelcontextprotocol/server-filesystem@2026.1.14 <root1> <root2>`, a chain of 4 processes. Resolved from the npx cache (two cache entries, each recording the range `^2026.1.14`). Version 2026.1.14, MIT, 119 packages |
| Filesystem effective roots | `list_allowed_directories` returns exactly the two CLI roots. Client roots are offered but rejected (see §5.2) |
| Desktop Commander MCP | 0.2.38, MIT, installed globally (`npm -g`), 161.6 MB on disk. Launched as `node %APPDATA%\npm\node_modules\@wonderwhy-er\desktop-commander\dist\index.js` with the two env variables. Two instances run, both children of the Desktop main process |
| Desktop Commander settings | `~/.claude-server-commander/config.json`: `allowedDirectories: []`, default 33-entry `blockedCommands`, `defaultShell: cmd.exe`, `telemetryEnabled: true`, `fileWriteLineLimit: 200`. Connected client name `local-agent-mode-desktop-commander` |
| Repository | Branch `main` unborn (no commits, no HEAD). All foundation files untracked. `origin` is the public URL; `git ls-remote` returns no refs (empty repository) |
| Exercises | Two self-contained conceptual HTML pages (17 KB and 29 KB). No external script or style dependencies |

## 3. Dependency graph and compatibility matrix

### 3.1 Graph and order

```text
Windows 10 ≥ 19041 / 11, x64 or ARM64 (not S mode)
├─ Claude Desktop (MSIX, Anthropic, PBC) ── sign-in + eligible plan ── Code tab (bundled Claude Code)
│                                                                         └─ reads claude_desktop_config.json (Desktop)
├─ Git for Windows ─────────── repository materialization; Code tab Bash tool and worktree isolation (optional for Code)
├─ Node.js (system ≥ 20 reused, or private portable 24.x)
│   └─ npm (bundled with Node) ── npm ci from scripts/setup/mcp lockfile (install time only)
│       ├─ @modelcontextprotocol/server-filesystem 2026.1.14 ── node <entry> <workspace>
│       └─ @wonderwhy-er/desktop-commander 0.2.38 ── node <entry>
│           └─ (transitive) @vscode/ripgrep binary, sharp prebuilt, puppeteer → Chrome only on demand
├─ Workspace folder (participant choice) ── repository clone ── Filesystem root and DC allowedDirectories
└─ Browser (Edge preinstalled) ── opening the HTML exercises
```

Installation order:

1. Platform check.
2. Claude Desktop — a prerequisite, interactive.
3. Git.
4. Node.
5. MCP runtime.
6. Repository.
7. Configuration.
8. Restart Desktop.
9. Validation.

Git and Node are independent of each other, and so are the MCP runtime and the repository. Configuration needs the
workspace, the MCP runtime and the resolved Desktop config location.

### 3.2 Compatibility matrix

| Dependency | Purpose | Status | Reference | Constraint [P] | Official source |
|---|---|---|---|---|---|
| Windows | Host | Required | 10 22H2 x64 | Build ≥ 19041 [D]; x64, or ARM64 on Windows 11 (Windows 10 ARM64 has a separate installer) [D]; not S mode [D] | — |
| Windows PowerShell 5.1 | Bootstrap runtime | Required (inbox) | 5.1 | Present on every supported Windows; Full language mode | inbox |
| Claude Desktop | Agent host, Code tab | Required (prerequisite) | 18.57950.1.0 | MSIX from publisher Anthropic, PBC; Status Ok; never downgraded or force-updated | claude.com/download |
| Claude Code in Desktop | Code tab | Required | 2.1.337 (bundled) | Provided by Desktop; needs an eligible plan [D] | bundled |
| Claude Code CLI | Terminal use | **Not required** [D] | 2.1.259 | Never installed by the bootstrap | code.claude.com/docs/en/setup |
| Git for Windows | Repository; Bash tool | Required for the full workflow | 2.31.1 / 2.53 | ≥ 2.40 [P]; first working `git.exe` | gitforwindows.org, GitHub releases |
| Node.js | MCP runtime | Required for MCP | 24.14.0 | System Node reused if ≥ 20 and < 27 and matching the OS architecture; otherwise private 24.x LTS zip | nodejs.org/dist |
| npm | Install-time only | Required at setup | 11.9.0 | The copy bundled with the chosen Node | bundled with Node |
| npx | — | **Not required** [P] | 11.9.0 | Replaced by direct `node <entry>` launch | — |
| server-filesystem | MCP | Required (Owner) | 2026.1.14 | Exact pin via lockfile (OD-11) | registry.npmjs.org |
| desktop-commander | MCP | Required (Owner) | 0.2.38 | Exact pin via lockfile | registry.npmjs.org |
| Python / pip | — | **Not required** [P] (OD-15) | 3.11 / 3.13 | Not installed by the bootstrap | — |
| Browser | Exercises | Required (inbox Edge suffices) | Edge | Any current Chromium or Firefox | inbox |

Per-dependency detail:

| Dependency | Discovery and executable resolution | Installation mechanism | Verification | Offline | Failure and recovery |
|---|---|---|---|---|---|
| Claude Desktop | §4 | Official installer, interactive, UAC [D] | `Get-AppxPackage` publisher, family name and Status; signature of the installer (§4.5) | Installer can be pre-staged only with Owner confirmation of redistribution rights (OD-14) | BLOCKED with guidance; never replaces a working install |
| Git | `git.exe` on PATH; `HKLM`/`HKCU\SOFTWARE\GitForWindows\InstallPath`; `%ProgramFiles%\Git\cmd`, `%LOCALAPPDATA%\Programs\Git\cmd`. Use the first candidate whose `--version` succeeds and meets the floor | Official `Git-<v>-64-bit.exe` or `-arm64.exe` with the documented `/VERYSILENT /NORESTART /NOCANCEL /SP- /CLOSEAPPLICATIONS` [D]. Per-user scope must be tested (winget declares user scope, but Git for Windows does not document it) [U] | SHA-256 from the release notes table [D]; `Get-AuthenticodeSignature` = Valid (signer recorded, not hard-coded) | GPLv2: re-hosting brings a source-offer obligation, so prefer the official download (OD-14) | Installer exit code; on failure use the archive contingency for the repository and mark the Bash tool degraded |
| Node | `node.exe` on PATH; `HKLM\SOFTWARE\Node.js\InstallPath`; `%ProgramFiles%\nodejs`; the private toolkit Node. Check `node -p process.version` and `process.arch` | Private: official `node-v24.x-win-<arch>.zip` into the toolkit directory, no elevation, no PATH change. System MSI only on explicit opt-in (per-machine, UAC) [D] | SHASUMS256.txt hash; optionally a `gpgv` check of `SHASUMS256.txt.asc` (Owner tooling) [D] | MIT: may be pre-staged with its LICENSE [D] | Re-extract; incompatible system Node is never modified |
| MCP packages | `<toolkit>\mcp-runtime\<lock-id>\node_modules\<pkg>\package.json` version and the *dist/index.js* entry point | `npm ci --ignore-scripts` from the committed lockfile, then explicitly run only `@vscode/ripgrep`'s own postinstall (§9.3) | Lockfile integrity (sha512, enforced by npm [D]); then a protocol probe (§15.6) | Pre-built runtime archive or npm cache only after a license review (OD-14) | Delete the `<lock-id>` directory and reinstall; idempotent |

**Conditions the bootstrap must distinguish** [P]: `Missing`, `Compatible`, `Incompatible` (version, architecture
or edition), `InstalledNotOnPath` (found by registry or known location but not by PATH), `NeedsEnvironmentRefresh`
(installed in this run; Desktop must be restarted to inherit PATH [D]), `NeedsAppRestart` (Desktop running while
its config changed), `BlockedByPolicy` (Claude policy keys, ConstrainedLanguage mode, sideloading disabled,
installer refused), `Damaged` (Appx Status not `Ok`, or an executable that fails `--version`).

## 4. Claude Desktop detection and installation

### 4.1 Detection order (first operation of the bootstrap)

1. **Platform.**
   - Build from `HKLM\...\Windows NT\CurrentVersion` (`CurrentBuild` ≥ 19041).
   - S mode: `HKLM\SYSTEM\CurrentControlSet\Control\CI\Policy\SkuPolicyRequired` = 1; this value is [U] and must
     be verified on a device.
   - Architecture: `RuntimeInformation.OSArchitecture`, not `PROCESSOR_ARCHITECTURE`, which reports the emulated
     process on ARM64.
2. **MSIX package (primary).** Run `Get-AppxPackage -Name Claude` in **Windows PowerShell 5.1**. The Appx module
   fails to load in PowerShell 7 [V]; `Import-Module Appx -UseWindowsPowerShell` is the documented compatibility
   path [D]. Accept only `PackageFamilyName = Claude_pzs8sxrjxfjjc` [D] with a publisher containing
   `O="Anthropic, PBC"`. Record `Version`, `Architecture`, `InstallLocation` and `Status`.
3. **Legacy install.** `%LOCALAPPDATA%\AnthropicClaude\` or an HKCU Uninstall entry means the legacy `.exe`
   install [D]. Classify it as *installed, Code availability unverified*. Do not migrate it automatically.
4. **Executable resolution.** `<InstallLocation>\app\Claude.exe`, from the manifest's `Claude` application. Launch
   through `explorer.exe shell:AppsFolder\Claude_pzs8sxrjxfjjc!Claude` (the AppID [V]). Never use App Paths (stale
   [V]) or the PATH `claude` (ambiguous [V]).
5. **Code availability.**
   - Policy keys under `HKLM` or `HKCU\SOFTWARE\Policies\Claude` [D]:
     - `isClaudeCodeForDesktopEnabled = 0` → `BlockedByPolicy` (Code).
     - `isLocalDevMcpEnabled = 0` → `BlockedByPolicy` (MCP).
     - `isDesktopExtensionEnabled` → informational.
   - Presence of `claude-code\<version>\claude.exe` under the Desktop data folder is **heuristic** evidence that
     Code was provisioned [V, undocumented].
   - Final confirmation is functional: the participant signs in and opens the Code tab (§11, screen 7). Plan
     eligibility cannot be checked locally.
6. **Damage.** Appx `Status` other than `Ok`, a missing `app\Claude.exe`, or a family match with a foreign
   publisher → `Damaged`. Recovery: the participant repairs or reinstalls through Windows Settings. The bootstrap
   never uninstalls.

### 4.2 Distinguishing Desktop Code from the standalone CLI

| | Claude Code in Desktop | Standalone CLI |
|---|---|---|
| Binary | Bundled under the Desktop data folder [V] | `%USERPROFILE%\.local\bin\claude.exe` (native installer) [D][V] |
| Installed by | Desktop itself [D] | *install.ps1*/`install.cmd`, winget `Anthropic.ClaudeCode`, or npm [D] |
| MCP sources | Desktop config + `~/.claude.json` + *.mcp.json* [D] | `~/.claude.json` + *.mcp.json* only; does **not** read the Desktop file [D] |
| Needed for the workshop | Yes | No |

### 4.3 Installation when absent

- **Source.** The official download page `https://claude.com/download` (x64, ARM64) [D]. No documented "latest"
  API exists. The winget manifest `Anthropic.Claude` [V] is community-maintained: its Support URL is a third-party
  document, its version lagged the installed one, and Anthropic does not document the winget ID. It is not an
  authority [P].
- **Procedure** [P]:
  1. Open the official page in the default browser, or use an Owner-pre-staged copy of the official installer if
     OD-14 allows it.
  2. Verify the downloaded installer with `Get-AuthenticodeSignature`: Status `Valid` and signer organization
     `Anthropic, PBC`.
  3. Run it interactively. It raises UAC [D].
  4. Poll `Get-AppxPackage` until the package appears (timeout 10 minutes).
  5. Resolve and launch.
- **Unattended install.** Officially, only MSIX deployments through a management system are prompt-free:
  `Add-AppxPackage`, or `Add-AppxProvisionedPackage -Online` when elevated [D]. No silent switch is documented for
  `ClaudeSetup.exe` [D]. The bootstrap **does not** attempt unattended installation and invents no switches.
- **Interaction fallback.** If the participant is not an administrator, the result is `BLOCKED: requires
  administrator`. The participant installs before the workshop or with IT help. Sign-in and plan eligibility are
  always the participant's own step; the bootstrap never enters credentials.
- **No unnecessary replacement.** An installed MSIX with Status `Ok` is never updated or reinstalled. Desktop
  updates itself.
- **Size.** 272 MB (official URL from the winget manifest, HEAD request [V]). 80 × 272 MB ≈ 21.8 GB, which is the
  reason for the pre-workshop requirement (OD-16).

### 4.4 Desktop configuration-file resolution

[V] on the reference machine; [U] in general.

| Order | Candidate | Basis | Accept when |
|---|---|---|---|
| 1 | `%LOCALAPPDATA%\Claude-Data\<family-lowercase>\claude_desktop_config.json` | [V] reference; undocumented | Marker `%APPDATA%\Claude\.user-data-left.<family-lowercase>` exists **and** the folder exists |
| 2 | `%APPDATA%\Claude\claude_desktop_config.json` | [D] documented location | No relocation marker |
| 3 | `%LOCALAPPDATA%\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\Claude\claude_desktop_config.json` | MSIX file-system virtualization; [U] for this app | Present and candidates 1–2 absent |

If more than one candidate holds an `mcpServers` object, or none can be determined, the result is
`BLOCKED: ambiguous configuration location`. The UI then asks the participant to open **Settings → Developer →
Edit Config** in Claude Desktop (the documented UI path), which reveals the real file.

In every case, the location is confirmed only after the restart: the server log files in
`%LOCALAPPDATA%\Claude\Logs\` must be newer than the restart time and must show the Academy servers starting
(§15.6).

## 5. MCP configuration and effective-permission assessment

### 5.1 Configuration targets

| Target | Mechanism | Verified behaviour | Recommendation [P] |
|---|---|---|---|
| Claude Desktop local MCP | *claude_desktop_config.json* → `mcpServers` | Loaded into Desktop chat **and** local Code-tab sessions [D][V]. Desktop must be fully quit and restarted to reload [D] | **Workshop target** (OD-12). Verified end to end on the reference machine |
| Claude Code project scope | *.mcp.json* at the repository root | Requires the participant's interactive approval; a cloned repository cannot approve its own servers [D]. Shared and version-controlled; supports `${VAR}` and `${VAR:-default}` expansion [D] | Future candidate. Narrower (only sessions in the repository), but not observed in Desktop Code here, and the DC entry point differs per machine |
| Claude Code local / user scope | `~/.claude.json` | Written by `claude mcp add[-json]` [D]. Needs the CLI, which is not a prerequisite | Not used |
| Desktop Commander's own settings | `~/.claude-server-commander/config.json` | Read at DC start-up; also changed at runtime by the DC tool `set_config_value` [S] | Set through DC's own `set_config_value` over the protocol (§15.5), never by editing the file while DC runs |
| Managed policy | `%ProgramFiles%\ClaudeCode\managed-mcp.json`, `HKLM\SOFTWARE\Policies\Claude` | Organization-level [D] | Detected and respected, never written |

**Precedence and duplicates.**
- Claude Code connects once per server name, using the highest-precedence definition (local > project > user >
  plugin > connectors), with no field merging [D].
- How Desktop-config servers rank against those scopes when names collide is **not documented** [U].
- The Academy therefore registers in exactly one place (the Desktop config) and never adds the same names to
  *.mcp.json* or `~/.claude.json`. This repository has no *.mcp.json*, and the public-content scanner flags one for
  review if it appears [V].

**Approval.** Native per-tool approval in Desktop and the Code tab's permission modes stay in force. The bootstrap
never pre-approves tools, never changes permission modes, and writes no `enabledMcpjsonServers` or
`enableAllProjectMcpServers`.

### 5.2 Filesystem server

[S] 2026.1.14 unless noted.

- **Roots.** Allowed directories come from the positional CLI arguments.
- **Client roots.** The server implements MCP Roots: valid client roots **replace** the CLI list. The Desktop
  client sends the session folders as `file:///<drive>:/...` URIs. The 2026.1.14 parser strips `file://` and
  resolves `/<drive>:/...`, which fails on Windows, so the roots are rejected ("No valid root directories provided by client")
  and the CLI list stays in force [V log, S code].
- **Consequence.** The effective scope today is exactly the CLI roots [V]. If a future server or client version
  starts accepting the roots, the scope becomes the session folder: narrower, never broader.
- **2.4.2.** Version 2.4.2 documents `--confine-roots` (roots may only narrow the CLI list) and states that
  2026-07-28-era clients ignore roots [D]. It is the better long-term model (OD-11).
- **Runtime network.** Launching via `npx -y pkg@exact` resolves through npm on every start. The npm docs do not
  say whether a cached exact version avoids the registry [D silent]. The reference's npx cache records a caret
  range (`^2026.1.14`) [V]. Direct `node <entry>` launch from a lockfile install removes the network, the `cmd`
  shim chain and the range ambiguity [P].
- **Deprecation.** npm prints a deprecation notice for 2026.1.14 [V]. Functionally harmless; recorded in OD-11.

### 5.3 Desktop Commander

| Reference parameter | Effective behaviour (0.2.38) | Discrepancy | Supported equivalent [P] |
|---|---|---|---|
| `env.ALLOWED_COMMANDS=py,python,pip` | Not read anywhere in *dist/* or its dependencies [S]; not documented upstream [D] | **Ineffective.** Gives the appearance of an allowlist that does not exist | Remove it from the template. DC has no supported allowlist. Restriction is a denylist (`blockedCommands`) plus native tool approval. Record the residual risk (OD-09) |
| `env.PUPPETEER_SKIP_DOWNLOAD=true` | Honoured by puppeteer's **install** step only [D][S]. DC start-up calls `@puppeteer/browsers.install()` directly when no Chrome is found, which ignores the variable [S] | **Ineffective at runtime** | Set `PUPPETEER_SKIP_DOWNLOAD=true` in the **install** environment (`npm ci`), or install with `--ignore-scripts` (§9.3). Remove it from the runtime `env` |
| `allowedDirectories` (default `[]`) | Empty list = **all paths allowed** for file tools [S][D]. Never restricts terminal commands [D] | Materially broader than the intent of "the Academy workspace" | Set to `[<workspace>]` (narrows file tools only) |
| `blockedCommands` (default, 33 entries) | Exact match on the base command of each parsed sub-command [S]. Circumventable through absolute paths, alternate interpreters or substitution [D] | Not a security boundary [D] | Keep the defaults; never shrink the list |
| `set_config_value` tool | The model can rewrite `allowedDirectories` and `blockedCommands` at runtime [S] | Restrictions are self-modifiable, subject to tool approval | Native approval must stay on; teach participants to deny unexpected `set_config_value` calls |
| `telemetryEnabled` (default `true`) | Sends usage events; `postinstall` also pings analytics [S][D] | Participant privacy | Default `false` for participants (OD-10); `--ignore-scripts` avoids the install ping |
| Logs | DC keeps `claude_tool_call.log` and `tool-history.jsonl` locally [V] | Local record of commands and paths | Disclose to participants; never collect into diagnostics |

**Net effective permission of Desktop Commander.** With any settings, DC can run any command not on the denylist,
as the participant, anywhere on disk. The Owner's functional intent — Python tooling on approved workspaces — is
not expressible as an enforced control in 0.2.38. Claude Code in Desktop already provides native Bash and
PowerShell tools under its own permission system, so DC adds capability overlap but no isolation. This is a
**material security finding escalated to the Owner** (OD-09).

### 5.4 Functional intent preserved [P]

| Intent | Reference | Participant |
|---|---|---|
| Filesystem access limited to designated workspace roots | Two Owner roots | The Academy workspace (one root) |
| Desktop Commander available, Python-oriented | Ineffective allowlist | Available; file tools limited to the workspace; default denylist; telemetry off (OD-10); no ineffective variables |
| No Chrome download at install | Variable placed in the runtime `env` | Install-time control |
| Identifiers | `filesystem`, `desktop-commander` | Same identifiers, so instructor material and tool names match |

## 6. Generic parameterized configuration template (proposal)

### 6.1 Artifacts and single authority [P]

| Responsibility | Authoritative artifact (version-controlled) | Notes |
|---|---|---|
| Platform and dependency constraints, official sources, hash policy | `scripts/setup/manifests/academy_environment.json` | No MCP versions here |
| MCP package versions and integrity | `scripts/setup/mcp/package.json` + *package-lock.json* | npm is the single authority for versions; the template never repeats them |
| MCP server definitions and permission intent | `scripts/setup/mcp/mcp_servers.template.json` | Parameters, not values |
| Per-release identity (commit, artifact SHA-256) | Generated *release-manifest.json* | Generated per distribution, never authored by hand, never committed |
| Participant-resolved configuration | Generated in `%LOCALAPPDATA%\GovernedAIAcademy\state\resolved-mcp.json` | Participant machine only |
| Existing application configuration | The participant's Desktop config and DC settings | Owned by the participant and the vendors; changed only by minimal merge |
| Backups and recovery | `%LOCALAPPDATA%\GovernedAIAcademy\backups\<timestamp>\` | Participant machine only |

Separate files are recommended over one combined manifest: each has a different owner and a different reason to
change, and npm must own the lockfile.

### 6.2 Illustrative sanitized template [P]

```json
{
  "schemaVersion": 1,
  "templateId": "p008-academy-mcp",
  "parameters": {
    "workspaceRoot":   { "type": "directory", "required": true,  "source": "participant", "default": "{UserProfile}\\GovernedAIAcademy" },
    "nodeExecutable":  { "type": "file",      "required": true,  "source": "resolver:node", "constraint": ">=20.0.0 <27.0.0" },
    "mcpRuntimeDir":   { "type": "directory", "required": true,  "source": "derived", "default": "{LocalAppData}\\GovernedAIAcademy\\mcp-runtime\\{lockId}" },
    "dcTelemetry":     { "type": "boolean",   "required": true,  "source": "owner-decision:OD-10", "default": false }
  },
  "servers": {
    "filesystem": {
      "package": "@modelcontextprotocol/server-filesystem",
      "entryPoint": "dist/index.js",
      "launch": { "command": "{nodeExecutable}", "args": ["{mcpRuntimeDir}\\node_modules\\@modelcontextprotocol\\server-filesystem\\dist\\index.js", "{workspaceRoot}"], "env": {} }
    },
    "desktop-commander": {
      "package": "@wonderwhy-er/desktop-commander",
      "entryPoint": "dist/index.js",
      "launch": { "command": "{nodeExecutable}", "args": ["{mcpRuntimeDir}\\node_modules\\@wonderwhy-er\\desktop-commander\\dist\\index.js"], "env": {} },
      "serverSettings": {
        "mechanism": "mcp-tool:set_config_value",
        "set":      { "allowedDirectories": ["{workspaceRoot}"], "telemetryEnabled": "{dcTelemetry}" },
        "preserve": ["blockedCommands", "defaultShell", "fileReadLineLimit", "fileWriteLineLimit"]
      }
    }
  }
}
```

## 7. Illustrative participant-specific resolved configuration

Fictional participant `participante01`. In the real file each path starts with the machine's drive letter; here it
is shown as `%SystemDrive%` so that this public document contains no workstation path. JSON escaping as written to
disk.

The fragment the bootstrap merges into the participant's *claude_desktop_config.json* (every other key is kept
unchanged):

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "%SystemDrive%\\Program Files\\nodejs\\node.exe",
      "args": [
        "%SystemDrive%\\Users\\participante01\\AppData\\Local\\GovernedAIAcademy\\mcp-runtime\\a1b2c3d4\\node_modules\\@modelcontextprotocol\\server-filesystem\\dist\\index.js",
        "%SystemDrive%\\Users\\participante01\\GovernedAIAcademy"
      ]
    },
    "desktop-commander": {
      "command": "%SystemDrive%\\Program Files\\nodejs\\node.exe",
      "args": [
        "%SystemDrive%\\Users\\participante01\\AppData\\Local\\GovernedAIAcademy\\mcp-runtime\\a1b2c3d4\\node_modules\\@wonderwhy-er\\desktop-commander\\dist\\index.js"
      ]
    }
  }
}
```

Desktop Commander settings applied through `set_config_value`: `allowedDirectories =
["%SystemDrive%\\Users\\participante01\\GovernedAIAcademy"]` and `telemetryEnabled = false`. All other DC settings
are preserved.

## 8. Template parameter-resolution contract [P]

| Parameter | Type | Required | Resolution rule | Validation | On failure |
|---|---|---|---|---|---|
| `UserProfile`, `LocalAppData`, `AppData` | directory | yes | `[Environment]::GetFolderPath(UserProfile / LocalApplicationData / ApplicationData)`; never environment strings typed by the user | Exists; writable (except `UserProfile` root) | BLOCKED |
| `workspaceRoot` | directory | yes | Participant choice in a FolderBrowserDialog [D]; default `{UserProfile}\GovernedAIAcademy` | Absolute, local fixed drive (no UNC, no removable media); not a drive root, the profile root, a system folder, or a OneDrive / redirected Known Folder; create-or-empty or an existing Academy clone; ≥ 2 GB free; spaces and non-ASCII allowed; full path < 200 characters | Re-prompt with the reason |
| `nodeExecutable` | file | yes | §3.2: system Node in range and matching architecture, otherwise the private Node | `node -p process.version` succeeds and is in range | Install the private Node |
| `npmCli` | file | install only | `<nodeDir>\node_modules\npm\bin\npm-cli.js`, run with `nodeExecutable` | Exists | Reinstall the private Node |
| `lockId` | string | yes | First 8 hex characters of the SHA-256 of *package-lock.json* | Matches the release manifest | BLOCKED |
| `mcpRuntimeDir` | directory | yes | `{LocalAppData}\GovernedAIAcademy\mcp-runtime\{lockId}` | Both entry points exist after install | Reinstall the runtime |
| `desktopConfigPath` | file | yes | §4.4 | Parses as a JSON object, or is absent and its directory exists | BLOCKED (ambiguous) |
| `dcTelemetry` | boolean | yes | Owner decision OD-10 (default `false`) | — | — |

**Substitution rules.**
- Tokens `{Name}` are replaced only inside **string values** of the parsed template, never in keys or raw text.
- After substitution, any remaining `{` … `}` token is an error.
- Every path value must be absolute and normalized.
- Serialization uses `JSON.stringify` (Node), which produces correct escaping, so the bootstrap never builds JSON by
  string concatenation.

## 9. Dependency acquisition and installation strategy

### 9.1 Order and idempotence

Detect → classify → plan → single authorization → acquire → verify → install → re-detect.

- Each step first checks whether its goal already holds and then skips. A run can therefore be repeated safely and
  resumes from its state file (§15.7).

### 9.2 MCP package installation alternatives

| Option | Portability | Reproducibility | Security | Size | Start-up latency | Maintenance | Verdict |
|---|---|---|---|---|---|---|---|
| `npx -y` at every launch (reference) | High | Low (range, runtime resolution) | Runtime network fetch | Cache | Slower (4-process chain, registry check) | Low | Reject |
| Global `npm -g` (reference DC) | Medium | Low (global tree drifts; Owner's global dir layout) | Shared with the participant's own tools | ~160 MB | Fast | Conflicts with the participant's globals | Reject |
| **Private toolkit dir + committed lockfile + `npm ci`** | High | **High** (exact tree, sha512 integrity) | Isolated; no runtime network | ~160 MB per lock | **Fast** (`node <entry>`) | Lockfile updates through review | **Recommend** |
| Project dependency manifest inside the repository | High | High | `node_modules` inside the workspace, visible to Filesystem and DC tools and to Git | ~160 MB in the repository folder | Fast | Pollutes the exercise workspace | Reject |
| Verified offline runtime archive (pre-built per architecture) | High | High | Hash-verified | ~60 MB compressed [U] | Fast | Rebuild per lock; license obligations (LGPL libvips in sharp, GPL-free otherwise [U]) | Contingency (OD-14) |
| Reuse an existing compatible installation | — | Low (unknown provenance) | Unknown | 0 | — | — | Reject for configuration; detection only |

### 9.3 Install procedure for the recommended option [P]

1. Copy `scripts/setup/mcp/package.json` and *package-lock.json* into `mcpRuntimeDir`.
2. Run `node <npmCli> ci --ignore-scripts --no-audit --no-fund` with `PUPPETEER_SKIP_DOWNLOAD=true` set in that
   process only.
   - `--ignore-scripts` skips DC's analytics postinstall and puppeteer's Chrome download.
3. Run `node node_modules\@vscode\ripgrep\lib\postinstall.js` explicitly. DC search needs the ripgrep binary, which
   that script downloads from GitHub [U: exact script path and offline behaviour to verify].
4. Verify both entry points and versions; write a `runtime.ok` marker containing `lockId`.

Gaps for the implementation activity:
- **Dependency licenses.** Licenses of the full transitive tree must be listed with `npm ls --all` and the package
  `license` fields, and recorded before any redistribution (OD-14).
- **Chrome at runtime.** On a machine without Google Chrome, DC 0.2.38 attempts a background download of Chrome
  for Testing at every start-up until one is cached [S]. The reference logs show no such attempt, a contradiction
  that remains open [U]. Chrome for Testing must not be redistributed [D silent → treat as not permitted].
  Mitigations: R-06.

## 10. Recommended single-entry-point bootstrap architecture

### 10.1 Alternatives

| Criterion | A. PowerShell + `.cmd` launcher | B. Portable `.exe` orchestrating scripts | C. Self-contained setup application |
|---|---|---|---|
| Ease for non-technical participants | Good (WinForms wizard) | Good | Best |
| User interactions | Launch, SmartScreen "Run anyway", workspace, authorize, UAC only if installing Git per-machine, restart Desktop | Same plus a stronger SmartScreen warning without a code-signing certificate | Same |
| Dependency footprint | None (inbox Windows PowerShell 5.1, .NET 4.8, `curl.exe`) | .NET runtime or a single-file publish | Installer framework |
| Download size | < 1 MB | 5–70 MB | 5–70 MB |
| Execution policy | Needs a process-scope `-ExecutionPolicy Bypass` (default client policy is Restricted). Does not override Group Policy [D] | Not applicable | Not applicable |
| SmartScreen | `.cmd` with Mark of the Web may warn; native "Run anyway" | Unsigned `.exe` warns | Same unless signed |
| Organizational restrictions | ConstrainedLanguage or AppLocker block it → fallback | AppLocker may block | Same |
| Graphical folder selection | FolderBrowserDialog (STA) [D] | Native | Native |
| Error handling, progress, recovery | Scriptable; state file | Good | Good |
| Effort before 2026-12-10 | **Feasible** | Not feasible with validation | Not feasible |
| Reuse for future courses | Good (manifest-driven) | Good | Good |

### 10.2 Recommendation [P]

- **Primary: A.**
- **Practical fallback:** an instructor-led manual path. Official download links on the portal, the repository
  bundle, a printed checklist, and the instructor demonstrating MCP; plus the "no-MCP" contingency (§18).
- **Future productization:** B with an Owner code-signing certificate.

`-ExecutionPolicy Bypass` is the Microsoft-documented process-scope parameter. Execution policy "isn't a security
boundary" [D], and Group Policy still prevails [D], so managed restrictions are respected. Its use is nevertheless
surfaced as OD-17. No `-EncodedCommand`, no `iex` of downloaded text, no Mark-of-the-Web removal beyond the
verified setup package itself.

### 10.3 Components [P]

| Component | Responsibility | Location |
|---|---|---|
| Launcher `Preparar-Taller-P008.cmd` | Generated per release by the distribution server. Contains the base URL, release ID, expected SHA-256 of the setup package and the expected commit. Downloads with `curl.exe`, verifies the hash, extracts to `%LOCALAPPDATA%\GovernedAIAcademy\setup\<commit>\` and starts the orchestrator with Windows PowerShell 5.1 | Template in *scripts/distribution/* |
| Orchestrator *Start-AcademySetup.ps1* | Step engine, state file, logging, UI | `scripts/setup/` |
| Modules `*.psm1` | Platform, Claude Desktop, Git, Node, workspace, repository, UI | `scripts/setup/modules/` |
| Node layer `academy-config.mjs`, `mcp-probe.mjs` | Template resolution, structured merge, atomic apply and rollback, DC settings through `set_config_value`, protocol health probes. Dependency-free | `scripts/setup/node/` |
| Fixture tests | `node --test` on merge, resolve and conflict logic | `scripts/setup/node/test/` |
| Canonical data | §6.1 | `scripts/setup/manifests/`, `scripts/setup/mcp/` |

JSON work belongs in Node because Windows PowerShell 5.1's `ConvertTo-Json` (default depth 2, reformatting, Unicode
escaping, single-element array unrolling) cannot preserve a participant's unknown properties faithfully. Node is
already a mandatory dependency at that point.

## 11. Participant workflow and proposed UI [P]

Spanish UI. One window, one step per screen.

| # | Screen | Content | Participant action |
|---|---|---|---|
| 0 | (launcher) | Downloads and verifies the setup package; SmartScreen may ask | "Ejecutar de todas formas" only if the instructor's projected hash matches |
| 1 | Bienvenida | Purpose, what will change, privacy notice (no credentials collected) | Continuar |
| 2 | Diagnóstico | Live checklist: Windows, Claude Desktop, Code policy, Git, Node, MCP, repository, existing MCP config | — |
| 3 | Espacio de trabajo | Default path, Examinar… (FolderBrowserDialog), validation messages | Aceptar / Cambiar |
| 4 | Plan de cambios | Exact list: downloads (size, source), installs, files modified (with backup), Desktop restart | **Autorizar** / Cancelar |
| 5 | Progreso | Per-step progress, retry for failed downloads; UAC only for opt-in per-machine installs | Responder a UAC si aparece |
| 6 | Reinicio de Claude | Ask to quit Claude Desktop (or offer a graceful close), apply configuration, relaunch | Confirmar |
| 7 | Verificación | Automated results, then a guided manual check: sign in, open Code, open the workspace folder, paste a provided prompt that asks for the allowed directories | Confirmar resultado |
| 8 | Informe | Readiness by level (§17.1) with PASS/FAIL/BLOCKED, the report file location, "Abrir en Claude" | Cerrar |

Minimum viable workflow: screens 1, 2, 3, 4, 5, 6, 8. Screen 7 becomes a printed check.

## 12. Repository materialization strategy

| Method | Needs | Integrity | Verdict [P] |
|---|---|---|---|
| GitHub clone (`https://…/P008_Governed_AI_Academy.git`, anonymous) | OD-02, OD-03, a publication review, Internet | Commit SHA equals the release manifest | Primary when published and the Internet is good |
| **Git bundle from the LAN server** | OD-02, distribution authorization + publication review, Git | `git bundle verify`; SHA-256 of the file; `HEAD` = expected commit | **Primary for the workshop** (independent of venue Internet) |
| `git archive` zip | OD-02, authorization | SHA-256 | Explicit contingency when Git is unavailable; no history, degraded Git teaching |

Bundle procedure:
1. `git clone --branch main <bundle> <workspace>\P008_Governed_AI_Academy`.
2. Verify `git rev-parse HEAD`.
3. Set `origin` to the public URL for later read-only fetches.
4. Participants never need push rights. Their work stays local.

Destination handling:
- **Absent** → clone.
- **Existing clone with the same root commit and a clean tree** → fast-forward to the release commit or leave it
  as is (participant choice).
- **Dirty or diverged** → never touched; propose `<name>-2`.
- **Non-repository, non-empty** → refused.
- Long paths: enable nothing system-wide; enforce the §8 length bound.

**Setup logic provenance.**
- The setup package is the `git archive` of `scripts/setup/` at the approved commit.
- After cloning, the orchestrator compares its own file hashes with `git ls-tree`/`git show <commit>:<path>` and
  records the match. A mismatch is a FAIL.
- Later revalidation (`-Mode Validate`) runs from the clone at that commit only, launched by a generated
  `Validar-Entorno.cmd` in the toolkit folder. No manual script execution.

## 13. Local distribution architecture

**Server** [P]: *scripts/distribution/serve_distribution.mjs*.
- Dependency-free Node `http` static server, started explicitly from an instructor runbook and stopped with Ctrl+C.

**Interface and serving rules.**
- Binds to one instructor-selected IPv4 interface, never `0.0.0.0`.
- Serves only files listed in the generated *release-manifest.json* from a staging directory outside the
  repository. No directory listing, no path parameters, GET and HEAD only, `Range` support for resume.
- `/` is a Spanish portal page: launcher link, hashes and the official links for Claude Desktop, Git and Node.
- It logs request counts and transfer errors to the console.

**QR code.** Shown on the portal for the participant URL, using a small, license-recorded encoder. Optional; the
fallback is a large printed URL.

**Firewall.** The first listen on a LAN interface triggers a Windows Firewall prompt. The instructor must be an
administrator and choose **Private** networks, or pre-create a scoped inbound rule. A non-admin answering the
prompt creates persistent block rules [D]. Participants never listen on ports: the exercises open directly from
disk.

**Network.**
- Venue Wi-Fi often isolates clients, so instructor reachability must be tested at the venue before the session.
- Contingency 1: a dedicated travel router. The Windows Mobile Hotspot is limited in clients [U: commonly 8].
- Contingency 2: USB drives with the same staged directory, where the launcher accepts a local folder.
- Contingency 3: GitHub clone over the venue Internet, if published.

**Volume** (80 participants):

| Artifact | Size | From LAN | Total |
|---|---|---|---|
| Launcher + setup package | < 1 MB | always | < 80 MB |
| Repository bundle | ≈ 1 MB [U] | always | ≈ 80 MB |
| Node zip (only when needed) | 39 MB [V] | optional (MIT) | ≤ 3.1 GB |
| MCP runtime archive (only offline mode) | ≈ 60 MB [U] | conditional (OD-14) | ≤ 4.8 GB |
| Git installer | ≈ 65 MB [U] | not recommended (GPL source obligation) | — |
| Claude Desktop installer | 272 MB [V] | not recommended (redistribution unconfirmed) | 21.8 GB |

With realistic 100–200 Mbit/s aggregate Wi-Fi, the mandatory LAN set takes seconds. The optional set takes tens of
minutes, which is why Claude Desktop is a pre-workshop prerequisite.

## 14. Online and offline dependency strategy

Missing public hosting is not the same as missing participant Internet. The bootstrap supports two acquisition
modes per artifact, chosen automatically: online first, LAN second when the release manifest offers it.

| Artifact | Online source (verified) | LAN pre-stage | Condition |
|---|---|---|---|
| Setup package, repository bundle | — | Yes | Owner authorization + publication review |
| Node zip | nodejs.org/dist + SHASUMS256 | Yes (MIT, with LICENSE) | — |
| MCP packages | registry.npmjs.org via lockfile (sha512) | Pre-built archive or npm cache | OD-14 after the license inventory |
| ripgrep binary (via `@vscode/ripgrep`) | GitHub release download by its postinstall [U] | Inside the runtime archive | OD-14 |
| Git for Windows | GitHub releases + SHA-256 table | Not recommended | GPL source obligation |
| Claude Desktop | claude.com/download | Not recommended | Redistribution unconfirmed |
| Chrome for Testing (DC PDF feature) | Google | **No** | Not redistributable (no grant found) |

**Internet that cannot be avoided** [D]: Claude Desktop sign-in, model execution and the Code tab require Internet
and an eligible plan. The bootstrap's offline capability covers only preparation.

## 15. Configuration integrity and recovery design [P]

1. **Pre-change validation.**
   - Desktop config absent: create a minimal `{"mcpServers":{}}` only after confirming the directory belongs to the
     resolved install.
   - Present: parse strictly. Malformed → BLOCKED with the backup path; never "repair" a participant's file.
2. **Single writer.** Claude Desktop must not be running while its config is written: it rewrites the same file
   with `preferences` [V]. Detect the Desktop processes, ask the participant to quit, or offer a graceful close.
   Locked file → retry with back-off, then BLOCKED.
3. **Backup.** Copy the original byte-for-byte to `backups\<timestamp>\` with a SHA-256 and a restore record before
   any change. Keep the last 5.
4. **Minimal structured merge** (Node).
   - Load the object; touch only `mcpServers.filesystem` and `mcpServers.desktop-commander`.
   - Preserve every other key, server and unknown property, and preserve key order.
   - Identifier conflicts:

     | Existing entry | Action |
     |---|---|
     | Identical | No-op |
     | Previously written by the toolkit (hash in the state file) | Update |
     | Different, foreign | Ask: *Reemplazar (con respaldo)* / *Conservar el mío* (the readiness level then depends on a probe of the existing server) / *Cancelar* |

   - Never rename to a second identifier; that would create duplicate tool sets.
5. **Atomic apply.**
   - Write to a temp file in the same directory.
   - Re-parse and validate it.
   - `fs.renameSync` over the target (same-volume replace). On Windows, use `File.Replace` semantics with the backup.
6. **Desktop Commander settings.** Start the installed DC once over stdio from `mcp-probe.mjs`, with Desktop
   closed. Then:
   1. `initialize`.
   2. `get_config`, recording the old values.
   3. `set_config_value` for `allowedDirectories` and `telemetryEnabled` only.
   4. `get_config` again, verifying.
   5. Stop.

   The DC file is never edited directly. Rollback restores the recorded old values the same way.
7. **Post-change validation.**
   - Re-parse the Desktop config.
   - Probe both servers directly: `initialize`, *tools/list*, Filesystem `list_allowed_directories` equals
     `[workspace]`, DC `get_config` shows the intended values.
   - Relaunch Desktop and confirm in `%LOCALAPPDATA%\Claude\Logs\` that both server logs are newer than the relaunch.
   - Then the guided Code-tab check (§11, screen 7).
8. **Rollback.** Any failure after apply restores the backup (Desktop closed) and the previous DC values. The state
   file records each step, so an interrupted run resumes or rolls back on its next start.
9. **Sanitized diagnostics.**
   - The report and logs replace profile paths with `%USERPROFILE%`.
   - They include only Academy server entries, versions and statuses.
   - They never include other servers, `preferences`, tokens, account IDs, DC usage statistics or tool-call logs.
10. **Scope protection.**
    - Filesystem root and DC `allowedDirectories` are the Academy workspace only: no drives, no profile root, no
      other projects.
    - Native Claude approvals are untouched.
    - No credentials are read or stored.

## 16. Implementation phases and effort

### 16.1 Phases [P]

| Phase | Objective | Components, reuse and tasks | Validation and acceptance | Effort | Owner decisions |
|---|---|---|---|---|---|
| I-0 | Unblock distribution | Owner decides OD-01/02/03/08. Agent runs the `publication-review` skill (reuse) and `check_public_content.ps1 -Scope All` (reuse) | Review report; clean scans; recorded authorization | 1 h (Owner + agent) | OD-01, 02, 03, 08 |
| I-1 | Canonical artifacts | §6.1 files; *package-lock.json* generated once from the exact pins; governance §4.4 and the structural check updated for `scripts/setup/` and *scripts/distribution/* | `check_repository_structure.ps1` PASS; `npm ci` reproduces the tree; licenses inventoried | 1.5 h | OD-11, OD-18 |
| I-2 | Node layer | `academy-config.mjs` (resolve, merge, apply, rollback), `mcp-probe.mjs`; fixtures for malformed JSON, unknown keys, conflicts, repeated runs, interrupted apply | `node --test` PASS; probe PASS against both servers in a temporary fixture directory | 2.5 h | — |
| I-3 | PowerShell orchestrator and UI | Modules §10.3, state file, logging, readiness report | Static review; dry-run mode (`-WhatIf` plan only) on the reference machine without mutation; full run on a disposable machine | 4–5 h | OD-17, OD-20 |
| I-4 | Launcher, release build, distribution server | Release script (`git archive`, bundle, manifest, hashes), launcher generation, server, portal | Download, hash verification and resume tested from a second device on the LAN | 2 h | OD-14 |
| I-5 | Participant guide and instructor runbook | `docs/guides/` (Spanish), `workshops/beyond_the_prompt/` runbook | Semantic and public-content review | 1 h | — |
| I-6 | End-to-end validation | §17 matrix on at least one clean Windows machine plus fixtures | Readiness levels reported honestly; rehearsal | 3–4 h | Owner acceptance |

**Total ≈ 15–17 h.**

**Organization to minimize rework.**
1. Run I-0 first.
2. Build I-1 → I-2 → I-3 in that order, testing each layer against fixtures before integration.
3. Develop I-4 and I-5 in parallel with I-3.
4. Obtain one clean disposable machine (spare laptop or VM) **today**, because the reference edition (Windows 10
   Home) cannot host Windows Sandbox or Hyper-V.

### 16.2 Prioritization for 2026-12-10 [P]

| Class | Capabilities |
|---|---|
| **Mandatory** | Repository distribution (I-0 + bundle); readiness detection (Windows, Claude Desktop, Code policy, Git, Node); private Node install; MCP runtime via online `npm ci`; workspace selection; structured merge with backup and rollback; DC settings; protocol probes; readiness report; LAN server with launcher; manual fallback sheet |
| **Conditional** | Automated Git install (if a non-admin test passes); offline MCP runtime archive (OD-14); identifier-conflict dialog beyond "keep / replace" |
| **Optional** | QR code; parallel downloads; Claude Desktop installer pre-staging; ARM64 automation (detect and guide only) |
| **Future productization** | Signed executable; Filesystem 2.x with `--confine-roots`; DC 0.3.x review; project-scoped *.mcp.json* alternative; macOS; reusable course manifest |

**Minimum viable participant workflow:**
1. Claude Desktop installed and signed in before the workshop (OD-16).
2. Download the launcher from the portal.
3. Authorize.
4. Automatic Git check (guided install if missing), Node, MCP runtime, repository bundle, configuration and
   Desktop restart.
5. Readiness report.
6. Open the workspace in the Code tab.

**Critical path:** I-0 decisions → bundle → I-1 → I-2 → I-3 → clean-machine run → venue network test.

## 17. Validation and acceptance matrix

### 17.1 Readiness levels

| Level | Meaning | Evidence |
|---|---|---|
| Structural | Toolkit files, manifests and hashes consistent | Hash checks, `check_repository_structure.ps1` |
| Dependency | Desktop, Git, Node and MCP runtime compatible | Detection results |
| Configuration | Desktop config and DC settings applied and re-validated; backup present | Merge result + re-parse |
| MCP operational | Both servers answer at protocol level with the intended scope | `mcp-probe.mjs` |
| Governed session | Code tab sees both servers and the repository instructions | Guided check; instruction-discovery procedure of the foundation handoff |
| Owner acceptance | Owner accepts the toolkit | Owner statement only |

### 17.2 Scenarios

Method: **F** = automated fixture (no system change); **D** = disposable clean machine; **R** = reference machine,
read-only or dry run; **M** = manual guided check.

| # | Scenario | Method | Expected |
|---|---|---|---|
| 1 | Clean Windows 10 and 11, no Visual Studio | D | Full run reaches MCP operational |
| 2 | Claude Desktop absent | D | Guided official install; BLOCKED if not admin |
| 3 | Compatible Desktop installed | R, D | Detected, not modified |
| 4 | Desktop installed, Code unverified (not signed in, policy key) | D, F (policy) | Configuration proceeds; governed-session level pending; policy → BLOCKED |
| 5 | Standalone CLI absent | D | No effect (not required) |
| 6 | Git absent | D | Guided or silent install; archive contingency works |
| 7 | Node absent | D | Private Node installed, no PATH change, no UAC |
| 8 | npm or npx absent (system Node without npm) | F, D | Private Node used |
| 9 | MCP packages absent | D | `npm ci` from the lockfile |
| 10 | Existing compatible packages (global DC) | R | Ignored for launch; no conflict with the participant's globals |
| 11 | Incompatible Node (18, or the wrong architecture) | F, D | Private Node used; system Node untouched |
| 12 | Unsupported OS or architecture (build < 19041, S mode, 32-bit) | F | BLOCKED with reason |
| 13 | Restricted privileges (standard user) | D | Everything except Desktop install works without UAC |
| 14 | Existing unrelated MCP servers | F | Preserved byte-for-byte in value |
| 15 | Identifier conflicts | F | Dialog; no silent overwrite |
| 16 | Workspace with spaces and non-ASCII characters | F, D | Correct escaping; servers start |
| 17 | Existing destination repository (clean, dirty, foreign) | F, D | Per §12 |
| 18 | Repeated execution | F, D | Idempotent no-op |
| 19 | Interrupted dependency installation | D | Resume or clean retry from state |
| 20 | Failed installer download | F (mock server) | Retry, then BLOCKED with link |
| 21 | Corrupted distribution artifact | F | Hash FAIL; nothing executed |
| 22 | No Internet, LAN working | D | LAN modes succeed; online-only steps BLOCKED, clearly |
| 23 | No LAN | D | USB or GitHub contingency |
| 24 | Malformed Desktop config JSON | F | BLOCKED, untouched |
| 25 | Backup and rollback | F, D | Original restored exactly (hash) |
| 26 | Effective Filesystem restriction | D | Access outside the workspace denied |
| 27 | Effective DC restriction | D | File tools denied outside the workspace; terminal *not* restricted (documented residual risk) |
| 28 | MCP start-up and protocol health | F, D | `initialize` and *tools/list* succeed |
| 29 | Both servers in a fresh Code-tab session | M (D) | Tools listed; `list_allowed_directories` = workspace |
| 30 | Governed instruction discovery | M | Per the FOUNDATION-001 procedure |
| 31 | HTML exercises open and run | M | Both pages render in Edge |
| 32 | Desktop config location on a fresh current install (§4.4) | D | Resolved location confirmed by log evidence |
| 33 | DC Chrome download behaviour without Google Chrome (§9.3) | D | Observed and measured; mitigation chosen |

Validation status of this assessment: every scenario above is **NOT EXECUTED**, because this phase forbids
mutation. The reference observations of §2 are **PASS** as read-only evidence.

## 18. Workshop-readiness risks and contingency strategy

| ID | Risk | Likelihood / impact | Mitigation and contingency |
|---|---|---|---|
| R-01 | Repository not committed or authorized in time | High / Critical | I-0 first; contingency: an instructor-led walkthrough without participant clones |
| R-02 | Desktop config location differs on fresh installs | Medium / High | §4.4 resolution + log confirmation; scenario 32 today; fallback "Edit Config" guidance |
| R-03 | Implementation not finished or not validated by the workshop | High / High | MVP scope; manual fallback sheet; the "no-MCP" path (Code tab native tools) |
| R-04 | Participants without admin rights or eligible plan | Medium / High | Pre-workshop communication (OD-16); pairing |
| R-05 | Venue Wi-Fi client isolation or firewall | Medium / High | Venue test; travel router; USB; GitHub |
| R-06 | DC background Chrome download saturates bandwidth | Medium / Medium | Scenario 33. Options: accept; advise participants that already have Google Chrome; schedule setup before the venue; Owner may exclude DC (OD-09) |
| R-07 | DC denylist misunderstood as a security control | High / Medium | Disclosure in the guide; native approvals on; OD-09 |
| R-08 | SmartScreen or execution-policy blocks | Medium / Medium | Projected hash; documented "Run anyway"; manual fallback on GPO-managed devices |
| R-09 | Corporate laptops with Claude policies, AppLocker or ConstrainedLanguage | Low–Medium / High | Detect and report BLOCKED; no bypass; participant follows the manual path or pairs |
| R-10 | Upstream package changes (deprecated pin, new majors) | Low / Medium | Lockfile pins; no `latest` resolution |
| R-11 | Concurrent Desktop write clobbers the merge | Medium / Medium | Desktop closed during apply; post-check |
| R-12 | Non-ASCII or long paths | Medium / Low | Validation rule; fixtures |

## 19. Outstanding Owner decisions

Proposed IDs continue the master plan's sequence. Recommended registration in `.ai/governance/P008_MASTER_PLAN.md`
§9 on Owner review.

| ID | Decision | Recommendation |
|---|---|---|
| OD-01 / 02 / 03 | License; first commit; first push (existing) | Decide now; they gate every distribution path |
| OD-07 | Scope for 2026-12-10: MVP (§16.2) or full toolkit | MVP + manual fallback |
| OD-08 | Repository distribution channels and authorization (LAN bundle, GitHub, archive) | Bundle primary; GitHub when OD-03 is granted |
| OD-09 | Accept Desktop Commander's advisory model (denylist, terminal unrestricted, self-modifiable), or exclude or replace it | Keep (Owner requirement) with disclosure, workspace-only file tools and native approvals; remove `ALLOWED_COMMANDS` |
| OD-10 | DC telemetry default for participants | `false` |
| OD-11 | Filesystem pin: 2026.1.14 (validated, deprecated) or 2.4.2 (current, Node ≥ 24, license in transition) | 2026.1.14 for the workshop; evaluate 2.4.2 afterwards |
| OD-12 | Configuration target: Desktop config (verified) or project *.mcp.json* (narrower, unverified in Desktop) | Desktop config |
| OD-13 | Participant Filesystem roots: one Academy workspace root, or two roots mirroring the reference | One root |
| OD-14 | LAN pre-staging and redistribution of third-party binaries (Node, MCP runtime with its license inventory, Git, Claude installer) | Node only; others online |
| OD-15 | Is Python needed by the exercises? | No (HTML/CSS/JS) |
| OD-16 | Pre-workshop prerequisite message: Claude Desktop installed and signed in with an eligible plan | Send today |
| OD-17 | Process-scope `-ExecutionPolicy Bypass` in the launcher | Accept (documented, respects Group Policy) |
| OD-18 | New structure *scripts/distribution/*, materialization of `scripts/setup/`, and the placement of this assessment under `.ai/handoffs/` | Approve; governance §4 updated in I-1 |
| OD-19 | Promotion of the verified findings to knowledge nodes (§20.3) | Approve |
| OD-20 | Default workspace `%USERPROFILE%\GovernedAIAcademy` | Approve |

## 20. Official source references and reproducible evidence

### 20.1 Official sources

Consulted 2026-12-09.

- Claude Desktop download: https://claude.com/download
- Desktop quickstart (requirements, plans, bundled Code): https://code.claude.com/docs/en/desktop-quickstart
- Claude Code in Desktop, "MCP servers from the Claude Desktop chat app": https://code.claude.com/docs/en/desktop
- Claude Code MCP scopes, approval, env expansion: https://code.claude.com/docs/en/mcp
- Managed MCP: https://code.claude.com/docs/en/managed-mcp
- Claude Code setup (CLI, Windows, Git for Windows, plans): https://code.claude.com/docs/en/setup
- Deploy Claude Desktop for Windows (MSIX, per-user, UAC): https://support.claude.com/en/articles/12622703-deploy-claude-desktop-for-windows
- Enterprise configuration (policy keys): https://support.claude.com/en/articles/12622667-enterprise-configuration-for-claude-desktop
- Local MCP servers in Claude Desktop (logs path): https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop
- Desktop installation and requirements (provisioning): https://claude.com/docs/third-party/claude-desktop/installation
- Windows deployment checklist (package family, S mode, Git): https://claude.com/docs/government/deploy-desktop/windows-checklist
- MCP local server configuration (Desktop config path): https://modelcontextprotocol.io/docs/develop/connect-local-servers
- Filesystem server README: https://github.com/modelcontextprotocol/servers/blob/main/src/filesystem/README.md
- Desktop Commander README and security policy:
  https://github.com/wonderwhy-er/DesktopCommanderMCP/blob/main/README.md,
  https://raw.githubusercontent.com/wonderwhy-er/DesktopCommanderMCP/main/SECURITY.md
- npm ci, config, cache, exec: https://docs.npmjs.com/cli/v11/commands/npm-ci, https://docs.npmjs.com/cli/v11/using-npm/config,
  https://docs.npmjs.com/cli/v11/commands/npm-cache, https://docs.npmjs.com/cli/v11/commands/npm-exec
- Puppeteer configuration: https://pptr.dev/api/puppeteer.configuration
- Node.js downloads and verification: https://nodejs.org/en/download, https://nodejs.org/dist/index.json, https://github.com/nodejs/node#verifying-binaries
- Git for Windows silent install, MinGit, FAQ: https://gitforwindows.org/silent-or-unattended-installation, https://gitforwindows.org/mingit, https://gitforwindows.org/faq
- PowerShell execution policies: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
- Appx in PowerShell 7: https://learn.microsoft.com/en-us/powershell/windows/module-compatibility
- FolderBrowserDialog: https://learn.microsoft.com/en-us/dotnet/api/system.windows.forms.folderbrowserdialog
- Windows Firewall rules for non-admin prompts: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/rules

**Documentation conflict.** The Claude logs path is `%APPDATA%\Claude\logs` on modelcontextprotocol.io and
`%LOCALAPPDATA%\Claude\logs` in the support article. The reference machine matches the latter [V].

### 20.2 Reproducible evidence

Read-only commands. Run in Windows PowerShell 5.1 unless noted; outputs were sanitized before recording.

```powershell
Get-AppxPackage -Name Claude | Select Name,Version,Architecture,PackageFamilyName,SignatureKind,Publisher,Status
(Get-AppxPackageManifest (Get-AppxPackage -Name Claude)).Package.Dependencies.TargetDeviceFamily
Get-StartApps | Where-Object Name -match 'Claude'
Get-ChildItem "$env:APPDATA\Claude" -Force
Test-Path "$env:LOCALAPPDATA\Claude-Data\claude_pzs8sxrjxfjjc\claude_desktop_config.json"
Get-ChildItem "$env:LOCALAPPDATA\Claude\Logs" | Sort-Object LastWriteTime -Descending | Select-Object -First 5
Get-CimInstance Win32_Process | Where-Object CommandLine -match 'server-filesystem|desktop-commander' | Select ProcessId,ParentProcessId,Name
node --version; npm --version; npm prefix -g
git ls-remote https://github.com/FAUC0N/P008_Governed_AI_Academy.git
```

Source checks (Git Bash), in the installed Desktop Commander package directory:

```bash
grep -rn "ALLOWED_COMMANDS" dist node_modules
grep -n "allowedDirectories.length === 0" dist/tools/filesystem.js
grep -n "ensureChromeAvailable" dist/index.js
```

Filesystem: *dist/roots-utils.js* (`parseRootUri`) and *dist/index.js* (`updateAllowedDirectoriesFromRoots`).

Registry metadata:

```powershell
Invoke-RestMethod https://registry.npmjs.org/@modelcontextprotocol%2Fserver-filesystem  # dist-tags, deprecated
```

The protocol-level observations used the session's own read-only tools: Filesystem `list_allowed_directories`
and Desktop Commander `get_config`.

### 20.3 Knowledge-node candidates

Promotion requires OD-19. These findings meet the registry's admission criteria; they are not created yet.

| Proposed node | Category | Status if created |
|---|---|---|
| `claude_desktop_windows_detection_and_config_location` (MSIX identity, stale App Paths, PATH alias collision, relocated data folder, logs location) | environment | VERIFIED (reference) / location rule pending scenario 32 |
| `claude_desktop_mcp_in_code_sessions` (Desktop config feeds Code-tab sessions; CLI does not read it) | environment | VERIFIED + DOCUMENTED |
| `desktop_commander_effective_permissions` (denylist, empty allowlist = all, terminal unrestricted, `set_config_value`, ineffective env variables, Chrome start-up download) | environment | VERIFIED (source 0.2.38) + DOCUMENTED |
| `filesystem_mcp_roots_on_windows` (client roots replace args; Windows URI rejection in 2026.1.14) | environment | VERIFIED (source and log) |
