<#
.SYNOPSIS
    Structural validation of the P008 repository.

.DESCRIPTION
    Deterministic, read-only checks of the repository foundation:
      1. Required foundation files exist.
      2. No nested Git repositories.
      3. No empty directories (no placeholders).
      4. Deferred structures (governance section 4.4) are not silently materialized; retired structures
         (section 4.5) are absent.
      5. Native configuration: .claude/settings.json parses as JSON; every skill has valid front matter.
      6. Internal references in Markdown files resolve (relative links and backticked repository paths).
         Retired structures are accepted only in historical records (.ai/handoffs/, CHANGELOG.md) and in the
         governance table that declares them.
      7. Knowledge registry consistency: every node under .ai/knowledge/ is registered.

    Exit codes: 0 = all checks passed, 1 = at least one check failed, 2 = the script could not run.

    Limitations: it checks structure and references, not meaning. It does not prove that instructions are
    discovered or followed by an agent, and it does not replace human review.

.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_repository_structure.ps1
#>
[CmdletBinding()]
param(
    [string]$Root
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

if (-not $Root) { $Root = Join-Path $PSScriptRoot '..\..' }
try {
    $Root = (Resolve-Path -LiteralPath $Root).ProviderPath.TrimEnd('\', '/')
} catch {
    Write-Output "[ERROR] Repository root not found: $Root"
    exit 2
}

$script:Failures = 0
$script:Passes = 0
function Write-Pass([string]$Message) { $script:Passes++; Write-Output "[PASS] $Message" }
function Write-Fail([string]$Message) { $script:Failures++; Write-Output "[FAIL] $Message" }
function Write-Info([string]$Message) { Write-Output "[INFO] $Message" }

function Get-RelativePath([string]$FullPath) {
    $rel = $FullPath.Substring($Root.Length).TrimStart('\', '/')
    return ($rel -replace '\\', '/')
}

function Test-RepoPath([string]$RelativePath) {
    if (-not $RelativePath) { return $false }
    return Test-Path -LiteralPath (Join-Path $Root ($RelativePath -replace '/', '\'))
}

$gitAvailable = $null -ne (Get-Command git -ErrorAction SilentlyContinue)

# Candidate files: tracked plus untracked-but-not-ignored (what could be committed). Tracked files deleted from the
# working tree are not candidates: they will not be in the next commit, so they must not satisfy a reference.
function Get-CandidateFiles {
    if ($gitAvailable) {
        $out = & git -C $Root -c core.quotepath=off ls-files --cached --others --exclude-standard 2>$null
        if ($LASTEXITCODE -eq 0) {
            return @($out | Where-Object { $_ -and (Test-Path -LiteralPath (Join-Path $Root ($_ -replace '/', '\')) -PathType Leaf) } |
                Sort-Object -Unique)
        }
    }
    return @(Get-ChildItem -LiteralPath $Root -Recurse -File -Force |
        Where-Object { $_.FullName -notmatch '[\\/]\.git([\\/]|$)' } |
        ForEach-Object { Get-RelativePath $_.FullName } | Sort-Object -Unique)
}

function Test-Ignored([string]$RelativePath) {
    if (-not $gitAvailable) { return $false }
    & git -C $Root check-ignore -q --no-index -- $RelativePath 2>$null
    return ($LASTEXITCODE -eq 0)
}

Write-Output "P008 repository structure check"
Write-Output "Root: ."
Write-Output ""

# ---------------------------------------------------------------- 1. Required files
$required = @(
    'README.md', 'AGENTS.md', 'PROJECT_MANIFEST.md', 'CHANGELOG.md', 'CLOSEOUT_CHECKLIST.md',
    '.gitignore', '.gitattributes',
    '.claude/CLAUDE.md', '.claude/settings.json',
    '.claude/rules/public_content_by_design.md', '.claude/rules/owner_authority_and_publication.md',
    '.claude/skills/session-context-recovery/SKILL.md', '.claude/skills/publication-review/SKILL.md',
    '.claude/skills/governed-closeout/SKILL.md',
    '.ai/governance/project_architecture_governance.md', '.ai/governance/P008_MASTER_PLAN.md',
    '.ai/governance/public_content_policy.md', '.ai/governance/educational_development_methodology.md',
    '.ai/governance/knowledge_registry.md',
    'docs/philosophy/governing_philosophy.md', 'docs/guides/opening_an_exercise_in_claude_code.md',
    'workshops/beyond_the_prompt/README.md',
    'projects/financial_accounting/README.md',
    'projects/financial_accounting/CLAUDE.md', 'projects/financial_accounting/.claude/settings.json',
    'scripts/README.md',
    'scripts/validation/check_repository_structure.ps1', 'scripts/validation/check_public_content.ps1'
)
$missing = @($required | Where-Object { -not (Test-RepoPath $_) })
if ($missing.Count -eq 0) { Write-Pass "Required foundation files present ($($required.Count))" }
else { foreach ($m in $missing) { Write-Fail "Required file missing: $m" } }

# ---------------------------------------------------------------- 2. Nested Git repositories
$nested = @(Get-ChildItem -LiteralPath $Root -Recurse -Force -Filter '.git' -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -ne (Join-Path $Root '.git') -and $_.FullName -notmatch '[\\/]\.git[\\/]' })
if ($nested.Count -eq 0) { Write-Pass 'No nested Git repositories' }
else { foreach ($n in $nested) { Write-Fail "Nested Git repository: $(Get-RelativePath $n.FullName)" } }

# ---------------------------------------------------------------- 3. Empty directories
$dirs = @(Get-ChildItem -LiteralPath $Root -Recurse -Directory -Force |
    Where-Object { $_.FullName -notmatch '[\\/]\.git([\\/]|$)' -and -not (Test-Ignored (Get-RelativePath $_.FullName)) })
$empty = @($dirs | Where-Object { @(Get-ChildItem -LiteralPath $_.FullName -Force).Count -eq 0 })
if ($empty.Count -eq 0) { Write-Pass 'No empty placeholder directories' }
else { foreach ($e in $empty) { Write-Fail "Empty directory: $(Get-RelativePath $e.FullName)" } }

# ---------------------------------------------------------------- 4. Deferred structures
$governancePath = Join-Path $Root '.ai\governance\project_architecture_governance.md'
$deferred = @()
if (Test-Path -LiteralPath $governancePath) {
    $inSection = $false
    foreach ($line in (Get-Content -LiteralPath $governancePath -Encoding UTF8)) {
        if ($line -match '^###\s+4\.4\s') { $inSection = $true; continue }
        if ($inSection -and $line -match '^#{2,3}\s') { break }
        if ($inSection -and $line -match '^\|\s*`([^`]+)`\s*\|') { $deferred += $Matches[1] }
    }
}
$retired = @()
if (Test-Path -LiteralPath $governancePath) {
    $inSection = $false
    foreach ($line in (Get-Content -LiteralPath $governancePath -Encoding UTF8)) {
        if ($line -match '^###\s+4\.5\s') { $inSection = $true; continue }
        if ($inSection -and $line -match '^#{2,3}\s') { break }
        if ($inSection -and $line -match '^\|\s*`([^`]+)`\s*\|') { $retired += $Matches[1] }
    }
}
if ($retired.Count -gt 0) {
    $present = @($retired | Where-Object { Test-RepoPath $_ })
    if ($present.Count -eq 0) { Write-Pass "Retired structures absent ($($retired.Count))" }
    else { foreach ($p in $present) { Write-Fail "Retired structure present again: $p" } }
}
if ($deferred.Count -gt 0) {
    $materialized = @($deferred | Where-Object { Test-RepoPath $_ })
    if ($materialized.Count -eq 0) { Write-Pass "Deferred structures declared and not materialized ($($deferred.Count))" }
    else { foreach ($d in $materialized) { Write-Fail "Deferred structure exists; update governance section 4.4: $d" } }
} else {
    Write-Fail 'Deferred-structures table (governance section 4.4) not found'
}

# ---------------------------------------------------------------- 5. Native configuration
foreach ($settingsRel in @('.claude/settings.json', 'projects/financial_accounting/.claude/settings.json')) {
    $settingsPath = Join-Path $Root ($settingsRel -replace '/', '\')
    if (-not (Test-Path -LiteralPath $settingsPath)) { continue }
    try {
        $null = Get-Content -LiteralPath $settingsPath -Raw -Encoding UTF8 | ConvertFrom-Json
        Write-Pass "$settingsRel is valid JSON"
    } catch {
        Write-Fail "$settingsRel is not valid JSON: $($_.Exception.Message)"
    }
}

$skillsDir = Join-Path $Root '.claude\skills'
if (Test-Path -LiteralPath $skillsDir) {
    foreach ($skill in (Get-ChildItem -LiteralPath $skillsDir -Directory)) {
        $skillFile = Join-Path $skill.FullName 'SKILL.md'
        if (-not (Test-Path -LiteralPath $skillFile)) { Write-Fail "Skill without SKILL.md: $($skill.Name)"; continue }
        $lines = @(Get-Content -LiteralPath $skillFile -Encoding UTF8)
        $end = -1
        if ($lines.Count -gt 0 -and $lines[0] -eq '---') {
            for ($i = 1; $i -lt $lines.Count; $i++) { if ($lines[$i] -eq '---') { $end = $i; break } }
        }
        if ($end -lt 0) { Write-Fail "Skill $($skill.Name): missing YAML front matter"; continue }
        $front = $lines[1..($end - 1)]
        $name = ($front | Where-Object { $_ -match '^name:\s*(.+)$' } | ForEach-Object { $Matches[1].Trim() }) | Select-Object -First 1
        $desc = ($front | Where-Object { $_ -match '^description:\s*(.+)$' } | ForEach-Object { $Matches[1].Trim() }) | Select-Object -First 1
        if ($name -ne $skill.Name) { Write-Fail "Skill $($skill.Name): front matter name '$name' does not match folder" }
        elseif (-not $desc) { Write-Fail "Skill $($skill.Name): empty description" }
        else { Write-Pass "Skill $($skill.Name): front matter valid" }
    }
}

# ---------------------------------------------------------------- 6. Internal references
$candidates = Get-CandidateFiles
$markdown = @($candidates | Where-Object { $_ -like '*.md' })
$broken = 0
$checked = 0
foreach ($rel in $markdown) {
    $full = Join-Path $Root ($rel -replace '/', '\')
    if (-not (Test-Path -LiteralPath $full)) { continue }
    $fileDir = Split-Path -Parent $rel
    $text = Get-Content -LiteralPath $full -Raw -Encoding UTF8
    if (-not $text) { continue }
    # Drop fenced code blocks: commands there are not references.
    $text = [regex]::Replace($text, '(?ms)^```.*?^```', '')

    $refs = New-Object System.Collections.Generic.List[string]
    foreach ($m in [regex]::Matches($text, '\]\(([^)\s]+)\)')) {
        $target = $m.Groups[1].Value
        if ($target -match '^(https?:|mailto:|#)') { continue }
        $refs.Add(($target -split '#')[0])
    }
    foreach ($m in [regex]::Matches($text, '`([A-Za-z0-9_./-]+)`')) {
        $token = $m.Groups[1].Value
        if ($token -notmatch '/' -and $token -notmatch '\.(md|ps1|json)$') { continue }
        if ($token -match '^\.?/' -or $token -match '^-') { continue }
        $refs.Add($token)
    }
    foreach ($ref in $refs) {
        $checked++
        $clean = $ref.TrimEnd('/')
        $candidatesForRef = @($clean)
        if ($fileDir) { $candidatesForRef += (($fileDir -replace '\\', '/') + '/' + $clean) }
        $found = $false
        foreach ($c in $candidatesForRef) {
            $resolved = [System.IO.Path]::GetFullPath((Join-Path $Root ($c -replace '/', '\')))
            if ($resolved.StartsWith($Root) -and (Test-Path -LiteralPath $resolved)) { $found = $true; break }
        }
        if ($found) { continue }
        # A bare file name (no folder) names a kind of file; accept it if such a file exists anywhere.
        if ($clean -notmatch '/' -and @($candidates | Where-Object { ($_ -split '/')[-1] -eq $clean }).Count -gt 0) { continue }
        $isDeferred = $false
        foreach ($d in $deferred) { if ($clean.StartsWith($d.TrimEnd('/'))) { $isDeferred = $true } }
        if ($isDeferred) { continue }
        # Historical records, and the governance table that declares the retirement, may cite retired paths.
        $isHistorical = ($rel -like '.ai/handoffs/*') -or ($rel -eq 'CHANGELOG.md') -or
            ($rel -eq '.ai/governance/project_architecture_governance.md')
        $isRetired = $false
        foreach ($r in $retired) { if (($clean + '/').StartsWith($r.TrimEnd('/') + '/')) { $isRetired = $true } }
        if ($isHistorical -and $isRetired) { continue }
        if ((Test-Ignored $clean) -or (Test-Ignored ($clean + '/'))) { continue }
        $broken++
        Write-Fail "Unresolved reference in ${rel}: $ref"
    }
}
if ($broken -eq 0) { Write-Pass "Internal references resolve ($checked checked in $($markdown.Count) Markdown files)" }

# ---------------------------------------------------------------- 7. Knowledge registry consistency
$registryPath = Join-Path $Root '.ai\governance\knowledge_registry.md'
$knowledgeDir = Join-Path $Root '.ai\knowledge'
if ((Test-Path -LiteralPath $registryPath) -and (Test-Path -LiteralPath $knowledgeDir)) {
    $registry = Get-Content -LiteralPath $registryPath -Raw -Encoding UTF8
    $orphans = @(Get-ChildItem -LiteralPath $knowledgeDir -Recurse -File -Filter '*.md' |
        ForEach-Object { Get-RelativePath $_.FullName } |
        Where-Object { $registry -notmatch [regex]::Escape($_) })
    if ($orphans.Count -eq 0) { Write-Pass 'Every knowledge node is registered' }
    else { foreach ($o in $orphans) { Write-Fail "Unregistered knowledge node: $o" } }
} elseif (Test-Path -LiteralPath $registryPath) {
    Write-Info 'No knowledge nodes yet'
}

Write-Output ""
Write-Output "Summary: $($script:Passes) passed, $($script:Failures) failed"
if ($script:Failures -gt 0) { exit 1 }
exit 0
