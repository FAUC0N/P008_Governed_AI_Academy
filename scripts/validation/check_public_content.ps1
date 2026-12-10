<#
.SYNOPSIS
    Automated public-content check for the P008 repository.

.DESCRIPTION
    Read-only scan that supports, and never replaces, the human publication review
    (.ai/governance/public_content_policy.md section 10).

    Scopes:
      WorkingTree  candidate files: tracked plus untracked-but-not-ignored (default)
      Index        content currently staged in the Git index
      History      every blob and commit message reachable from any reference
      All          all of the above

    Checks:
      - credential and secret patterns (matched values are never printed)
      - absolute workstation paths, UNC paths, credentials embedded in URLs
      - forbidden file types (local settings, key material, environment files)
      - unsafe Claude Code configuration (permission bypass, broad allow rules, hooks, MCP auto-enable)
      - optional private list of restricted terms (-RestrictedTermsFile); terms are reported by number, not text
      - review inventory: e-mail addresses, URLs, SSH remotes, private network addresses, binary files

    Severity: FAIL findings make the script exit 1. REVIEW findings are listed for human review and do not fail.
    Exit codes: 0 = no FAIL findings, 1 = FAIL findings, 2 = the script could not run.

    Limitations: pattern matching cannot recognize proprietary or confidential meaning. A clean result is not
    proof that restricted information is absent.

.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_public_content.ps1
.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_public_content.ps1 -Scope All -RestrictedTermsFile .local/restricted_terms.txt
.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_public_content.ps1 -SelfTest
#>
[CmdletBinding()]
param(
    [ValidateSet('WorkingTree', 'Index', 'History', 'All')]
    [string]$Scope = 'WorkingTree',
    [string]$RestrictedTermsFile,
    [switch]$SelfTest,
    [string]$Root
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

# ------------------------------------------------------------------ rules
# Patterns are written so that this file does not match its own rules.
$Rules = @(
    @{ Id = 'PRIVATE_KEY';          Sev = 'FAIL';   Secret = $true;  Re = '-----BEGIN ([A-Z]+ )*PRIVATE KEY-----' },
    @{ Id = 'AWS_ACCESS_KEY';       Sev = 'FAIL';   Secret = $true;  Re = '\b(AKIA|ASIA)[0-9A-Z]{16}\b' },
    @{ Id = 'GITHUB_TOKEN';         Sev = 'FAIL';   Secret = $true;  Re = '\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})' },
    @{ Id = 'ANTHROPIC_KEY';        Sev = 'FAIL';   Secret = $true;  Re = '\bsk-ant-[A-Za-z0-9_-]{20,}' },
    @{ Id = 'OPENAI_KEY';           Sev = 'FAIL';   Secret = $true;  Re = '\bsk-(proj-)?[A-Za-z0-9]{32,}' },
    @{ Id = 'SLACK_TOKEN';          Sev = 'FAIL';   Secret = $true;  Re = '\bxox[abprs]-[A-Za-z0-9-]{10,}' },
    @{ Id = 'GOOGLE_API_KEY';       Sev = 'FAIL';   Secret = $true;  Re = '\bAIza[0-9A-Za-z_-]{35}' },
    @{ Id = 'ASSIGNED_SECRET';      Sev = 'FAIL';   Secret = $true;  Re = '(?i)\b(password|passwd|pwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret)\b\s*[:=]\s*[''"][^''"\s]{6,}[''"]' },
    @{ Id = 'URL_CREDENTIALS';      Sev = 'FAIL';   Secret = $true;  Re = '(?i)\b[a-z][a-z0-9+.-]*://[^/\s:@]+:[^/\s@]+@' },
    @{ Id = 'WINDOWS_ABS_PATH';     Sev = 'FAIL';   Secret = $false; Re = '(?<![\p{L}\p{N}])[A-Za-z]:[\\/][A-Za-z0-9_.-]' },
    @{ Id = 'UNIX_HOME_PATH';       Sev = 'FAIL';   Secret = $false; Re = '(/Users/|/home/)[A-Za-z0-9._-]+' },
    @{ Id = 'UNC_PATH';             Sev = 'FAIL';   Secret = $false; Re = '(?<![A-Za-z0-9\\])\\\\[A-Za-z0-9._-]+\\[A-Za-z0-9$._-]+' },
    @{ Id = 'SSH_REMOTE';           Sev = 'REVIEW'; Secret = $false; Re = '\bgit@[A-Za-z0-9.-]+:[A-Za-z0-9._/-]+' },
    @{ Id = 'EMAIL_ADDRESS';        Sev = 'REVIEW'; Secret = $false; Re = '\b[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b' },
    @{ Id = 'PRIVATE_NETWORK_ADDR'; Sev = 'REVIEW'; Secret = $false; Re = '\b(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b' },
    @{ Id = 'URL';                  Sev = 'REVIEW'; Secret = $false; Re = 'https?://[^\s)>''"`]+' }
)

$ForbiddenNamePatterns = @('.env', '.env.*', '*.pem', '*.key', '*.pfx', '*.p12', 'id_rsa*', 'id_ed25519*',
    'settings.local.json', 'CLAUDE.local.md', '*.kdbx')
$AllowedNames = @('.env.example')

# ------------------------------------------------------------------ helpers
$script:Findings = New-Object System.Collections.Generic.List[object]

function Add-Finding([string]$Sev, [string]$Id, [string]$Where, [string]$Detail) {
    $script:Findings.Add([pscustomobject]@{ Sev = $Sev; Id = $Id; Where = $Where; Detail = $Detail })
}

function Get-Excerpt([string]$Value, [bool]$Secret) {
    if ($Secret) { return '(value withheld)' }
    $Value = $Value -replace '://[^/\s:@]+:[^/\s@]+@', '://(credentials withheld)@'
    if ($Value.Length -gt 80) { return $Value.Substring(0, 77) + '...' }
    return $Value
}

function Test-Text([string]$Where, [string]$Text, [object[]]$Terms) {
    if (-not $Text) { return }
    $lines = $Text -split "`r?`n"
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $line = $lines[$i]
        # Non-secret rules see the line with URL credentials masked, so no excerpt can expose them.
        $masked = $line -replace '://[^/\s:@]+:[^/\s@]+@', '://(credentials withheld)@'
        foreach ($rule in $Rules) {
            $subject = $masked
            if ($rule.Secret) { $subject = $line }
            foreach ($m in [regex]::Matches($subject, $rule.Re)) {
                Add-Finding $rule.Sev $rule.Id "${Where}:$($i + 1)" (Get-Excerpt $m.Value $rule.Secret)
            }
        }
        for ($t = 0; $t -lt $Terms.Count; $t++) {
            if ($line.IndexOf($Terms[$t], [StringComparison]::OrdinalIgnoreCase) -ge 0) {
                Add-Finding 'FAIL' 'RESTRICTED_TERM' "${Where}:$($i + 1)" "restricted term #$($t + 1)"
            }
        }
    }
}

function Test-FileName([string]$RelativePath) {
    $leaf = Split-Path -Leaf $RelativePath
    if ($AllowedNames -contains $leaf) { return }
    foreach ($p in $ForbiddenNamePatterns) {
        if ($leaf -like $p) { Add-Finding 'FAIL' 'FORBIDDEN_FILE' $RelativePath "matches '$p'"; return }
    }
    if ($leaf -eq '.mcp.json') { Add-Finding 'REVIEW' 'MCP_CONFIG' $RelativePath 'MCP server configuration' }
}

function Find-Property($Node, [string]$Name) {
    # Depth-first search of a parsed JSON tree for a property name.
    if ($null -eq $Node) { return $false }
    if ($Node -is [System.Management.Automation.PSCustomObject]) {
        foreach ($p in $Node.PSObject.Properties) {
            if ($p.Name -eq $Name) { return $true }
            if (Find-Property $p.Value $Name) { return $true }
        }
    } elseif ($Node -is [System.Collections.IEnumerable] -and $Node -isnot [string]) {
        foreach ($item in $Node) { if (Find-Property $item $Name) { return $true } }
    }
    return $false
}

function Test-ClaudeSettings([string]$Where, [string]$Json) {
    try { $s = $Json | ConvertFrom-Json } catch { Add-Finding 'FAIL' 'SETTINGS_INVALID_JSON' $Where $_.Exception.Message; return }
    $perm = $null
    if ($s.PSObject.Properties['permissions']) { $perm = $s.permissions }
    if ($perm -and $perm.PSObject.Properties['defaultMode'] -and $perm.defaultMode -eq 'bypassPermissions') {
        Add-Finding 'FAIL' 'SETTINGS_BYPASS' $Where 'permissions.defaultMode is bypassPermissions'
    }
    if ($perm -and $perm.PSObject.Properties['allow']) {
        foreach ($rule in @($perm.allow)) {
            if ($rule -match '^(Bash|PowerShell|Write|Edit|MultiEdit|WebFetch)(\((\*|:\*|\*\*)?\))?$') {
                Add-Finding 'FAIL' 'SETTINGS_BROAD_ALLOW' $Where "unrestricted allow rule '$rule'"
            }
        }
    }
    if (Find-Property $s 'hooks') { Add-Finding 'FAIL' 'SETTINGS_HOOKS' $Where 'hooks execute code; require Owner authorization' }
    if ($s.PSObject.Properties['enableAllProjectMcpServers'] -and $s.enableAllProjectMcpServers) {
        Add-Finding 'FAIL' 'SETTINGS_MCP_AUTO' $Where 'enableAllProjectMcpServers is true'
    }
    if ($Json -match 'dangerously') { Add-Finding 'FAIL' 'SETTINGS_DANGEROUS' $Where 'contains a dangerous-mode setting' }
}

function Test-IsBinary([byte[]]$Bytes) {
    $n = [Math]::Min($Bytes.Length, 8000)
    for ($i = 0; $i -lt $n; $i++) { if ($Bytes[$i] -eq 0) { return $true } }
    return $false
}

function Test-Content([string]$Where, [byte[]]$Bytes, [object[]]$Terms) {
    if (Test-IsBinary $Bytes) { Add-Finding 'REVIEW' 'BINARY_FILE' $Where "$($Bytes.Length) bytes; review as generated or third-party artifact"; return }
    $text = [System.Text.Encoding]::UTF8.GetString($Bytes)
    Test-Text $Where $text $Terms
    if ($Where -match '(^|[/:])\.claude/settings[^/]*\.json([@:]|$)') { Test-ClaudeSettings $Where $text }
}

function Invoke-Git([string[]]$GitArgs) {
    $out = & git -C $Root -c core.quotepath=off @GitArgs 2>$null
    if ($LASTEXITCODE -ne 0) { return $null }
    return @($out)
}

function Get-GitBlobBytes([string]$Spec) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'git'
    $psi.Arguments = "-C `"$Root`" cat-file -p $Spec"
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $proc = [System.Diagnostics.Process]::Start($psi)
    $ms = New-Object System.IO.MemoryStream
    $proc.StandardOutput.BaseStream.CopyTo($ms)
    $null = $proc.StandardError.ReadToEnd()
    $proc.WaitForExit()
    return $ms.ToArray()
}

# ------------------------------------------------------------------ self-test
if ($SelfTest) {
    # Synthetic values are assembled at run time so that this file never contains them literally.
    $cases = @(
        @{ Expect = 'PRIVATE_KEY';      Text = ('-----BEGIN ' + 'RSA PRIVATE KEY-----') },
        @{ Expect = 'AWS_ACCESS_KEY';   Text = ('id = ' + 'AKIA' + ('Q' * 16)) },
        @{ Expect = 'GITHUB_TOKEN';     Text = ('gh' + 'p_' + ('a1' * 18)) },
        @{ Expect = 'ANTHROPIC_KEY';    Text = ('sk-' + 'ant-' + ('b2' * 12)) },
        @{ Expect = 'OPENAI_KEY';       Text = ('sk-' + ('c3' * 20)) },
        @{ Expect = 'SLACK_TOKEN';      Text = ('xox' + 'b-' + '1234567890-abc') },
        @{ Expect = 'GOOGLE_API_KEY';   Text = ('AI' + 'za' + ('d' * 35)) },
        @{ Expect = 'ASSIGNED_SECRET';  Text = ('api_key' + ' = "' + 'synthetic99' + '"') },
        @{ Expect = 'URL_CREDENTIALS';  Text = ('https' + '://user' + ':synthetic99' + '@' + 'host.invalid/x') },
        @{ Expect = 'WINDOWS_ABS_PATH'; Text = ('see C' + ':' + '\' + 'Temp\file.txt') },
        @{ Expect = 'UNIX_HOME_PATH';   Text = ('/ho' + 'me/' + 'someone/project') },
        @{ Expect = 'UNC_PATH';         Text = ('\\' + 'server\' + 'share') },
        @{ Expect = 'SSH_REMOTE';       Text = ('git' + '@' + 'example.invalid:org/repo.git') },
        @{ Expect = 'EMAIL_ADDRESS';    Text = ('person' + '@' + 'example.invalid') },
        @{ Expect = 'RESTRICTED_TERM';  Text = 'mentions Zyxwvut product' }
    )
    $failed = 0
    foreach ($c in $cases) {
        $script:Findings.Clear()
        Test-Text 'selftest' $c.Text @('zyxwvut')
        $hit = @($script:Findings | Where-Object { $_.Id -eq $c.Expect })
        $leaked = @($script:Findings | Where-Object { $_.Detail -match 'synthetic99|zyxwvut' })
        if ($hit.Count -gt 0 -and $leaked.Count -eq 0) { Write-Output "[PASS] detects $($c.Expect)" }
        else { $failed++; Write-Output "[FAIL] did not detect $($c.Expect) (or leaked the value)" }
    }
    $script:Findings.Clear()
    Test-Text 'selftest' "Texto educativo con datos sinteticos, una hora 10:30 y la ruta docs/guides/." @('zyxwvut')
    if (@($script:Findings | Where-Object { $_.Sev -eq 'FAIL' }).Count -eq 0) { Write-Output '[PASS] clean text has no FAIL findings' }
    else { $failed++; Write-Output '[FAIL] clean text produced FAIL findings' }

    # A drive letter is never the last letter of a word: an escaped newline after an accented word ending in a
    # letter is not a path, while a drive path after punctuation still is.
    $script:Findings.Clear()
    Test-Text 'selftest' ('Validaci' + [char]0x00F3 + 'n:' + '\' + 'n- Evaluaci' + [char]0x00F3 + 'n') @('zyxwvut')
    $escapeOk = @($script:Findings | Where-Object { $_.Id -eq 'WINDOWS_ABS_PATH' }).Count -eq 0
    $script:Findings.Clear()
    Test-Text 'selftest' ('ruta (D' + ':' + '\' + 'datos\x)') @('zyxwvut')
    $pathOk = @($script:Findings | Where-Object { $_.Id -eq 'WINDOWS_ABS_PATH' }).Count -eq 1
    if ($escapeOk -and $pathOk) { Write-Output '[PASS] drive paths detected after punctuation, not inside words' }
    else { $failed++; Write-Output '[FAIL] drive-path word boundary' }

    $script:Findings.Clear()
    Test-FileName 'config/.env'; Test-FileName 'keys/server.pem'; Test-FileName '.claude/settings.local.json'
    Test-FileName '.env.example'; Test-FileName 'README.md'
    if (@($script:Findings | Where-Object { $_.Id -eq 'FORBIDDEN_FILE' }).Count -eq 3) { Write-Output '[PASS] forbidden file names detected, allowed names accepted' }
    else { $failed++; Write-Output '[FAIL] forbidden file name detection' }

    $script:Findings.Clear()
    Test-ClaudeSettings 'selftest' '{"permissions":{"defaultMode":"bypassPermissions","allow":["Bash"]},"hooks":{"PreToolUse":[]}}'
    $ids = @($script:Findings | ForEach-Object { $_.Id })
    if (($ids -contains 'SETTINGS_BYPASS') -and ($ids -contains 'SETTINGS_BROAD_ALLOW') -and ($ids -contains 'SETTINGS_HOOKS')) {
        Write-Output '[PASS] unsafe Claude Code settings detected'
    } else { $failed++; Write-Output '[FAIL] unsafe Claude Code settings detection' }
    $script:Findings.Clear()
    Test-ClaudeSettings 'selftest' '{"permissions":{"deny":["Bash(git push --force:*)"],"ask":["Bash(git push:*)"]}}'
    if ($script:Findings.Count -eq 0) { Write-Output '[PASS] conservative settings accepted' }
    else { $failed++; Write-Output '[FAIL] conservative settings were flagged' }

    Write-Output ''
    Write-Output "Self-test: $failed failed"
    if ($failed -gt 0) { exit 1 }
    exit 0
}

# ------------------------------------------------------------------ scan
if (-not $Root) { $Root = Join-Path $PSScriptRoot '..\..' }
try { $Root = (Resolve-Path -LiteralPath $Root).ProviderPath.TrimEnd('\', '/') }
catch { Write-Output "[ERROR] Repository root not found"; exit 2 }
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Write-Output '[ERROR] git is required'; exit 2 }
if ($null -eq (Invoke-Git @('rev-parse', '--git-dir'))) { Write-Output '[ERROR] not a Git repository'; exit 2 }

$terms = @()
if ($RestrictedTermsFile) {
    if (-not (Test-Path -LiteralPath $RestrictedTermsFile)) { Write-Output '[ERROR] restricted terms file not found'; exit 2 }
    $terms = @(Get-Content -LiteralPath $RestrictedTermsFile -Encoding UTF8 |
        ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not $_.StartsWith('#') })
}

Write-Output "P008 public-content check (scope: $Scope)"
Write-Output "Restricted terms loaded: $($terms.Count)"
$scanned = 0

if ($Scope -in @('WorkingTree', 'All')) {
    $files = Invoke-Git @('ls-files', '--cached', '--others', '--exclude-standard')
    foreach ($rel in @($files | Where-Object { $_ } | Sort-Object -Unique)) {
        $full = Join-Path $Root ($rel -replace '/', '\')
        Test-FileName $rel
        if (-not (Test-Path -LiteralPath $full)) { continue }
        Test-Content $rel ([System.IO.File]::ReadAllBytes($full)) $terms
        $scanned++
    }
    Write-Output "Working tree candidate files scanned: $scanned"
}

if ($Scope -in @('Index', 'All')) {
    $staged = Invoke-Git @('diff', '--cached', '--name-only', '--diff-filter=ACMR')
    $n = 0
    foreach ($rel in @($staged | Where-Object { $_ })) {
        Test-FileName "index:$rel"
        Test-Content "index:$rel" (Get-GitBlobBytes ":`"$rel`"") $terms
        $n++
    }
    Write-Output "Staged files scanned: $n"
}

if ($Scope -in @('History', 'All')) {
    $refs = Invoke-Git @('rev-list', '--all')
    if (-not $refs -or @($refs).Count -eq 0) {
        Write-Output 'History: no commits (not applicable)'
    } else {
        $objects = Invoke-Git @('rev-list', '--objects', '--all')
        $blobs = 0
        foreach ($line in $objects) {
            $parts = $line -split ' ', 2
            if ($parts.Count -lt 2) { continue }
            $type = (Invoke-Git @('cat-file', '-t', $parts[0]))
            if ($type -ne 'blob') { continue }
            Test-FileName "history:$($parts[1])"
            Test-Content "history:$($parts[1])@$($parts[0].Substring(0,8))" (Get-GitBlobBytes $parts[0]) $terms
            $blobs++
        }
        foreach ($c in $refs) {
            $msg = (Invoke-Git @('log', '-1', '--format=%an <%ae>%n%cn <%ce>%n%B', $c)) -join "`n"
            Test-Text "commit:$($c.Substring(0,8))" $msg $terms
        }
        Write-Output "History scanned: $(@($refs).Count) commits, $blobs blobs"
    }
}

# Remote URLs live in local Git configuration (not published), but embedded credentials there leak through logs.
foreach ($u in @(Invoke-Git @('config', '--get-regexp', '^remote\..*\.url$'))) {
    if ($u -and $u -match '://[^/\s:@]+:[^/\s@]+@') { Add-Finding 'FAIL' 'REMOTE_CREDENTIALS' 'git-config' 'remote URL embeds credentials' }
}

Write-Output ''
$fails = @($script:Findings | Where-Object { $_.Sev -eq 'FAIL' })
$reviews = @($script:Findings | Where-Object { $_.Sev -eq 'REVIEW' })
foreach ($f in $fails) { Write-Output ("[FAIL]   {0,-20} {1}  {2}" -f $f.Id, $f.Where, $f.Detail) }
foreach ($f in $reviews) { Write-Output ("[REVIEW] {0,-20} {1}  {2}" -f $f.Id, $f.Where, $f.Detail) }
Write-Output ''
Write-Output "Summary: $($fails.Count) FAIL, $($reviews.Count) REVIEW"
Write-Output 'Automated scanning supports, and does not replace, the semantic publication review.'
if ($fails.Count -gt 0) { exit 1 }
exit 0
