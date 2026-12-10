#!/usr/bin/env python3
"""Stage and verify the two implementation workspaces of the Financial Intelligence Studio comparison.

SYNTHETIC DATA ONLY. Preparation tool for the Owner; it is itself a protected resource and is never copied into a
workspace. Protocol: projects/financial_accounting/docs/comparison_protocol.md.

  isolated  the common input only: the workbook (and the negative fixtures when shared), no instructions.
  governed  an allow-listed copy of the repository: Academy governance, license declarations, the exercise
            entrypoint and settings, the specification, the design reference, knowledge, schema, dictionary and the
            same common input.

Neither workspace receives the generator or other tools, the accepted original mockup (it embeds case figures),
the comparison protocol, handoffs, diagnostic exports, expected results, the workshop material, the registered
application baseline (app/) or the other arm's work. Files are selected from an allow-list, so anything added to the
repository later stays out until the list is changed deliberately.

Scope: initial-build comparisons only. Staging for an experiment that extends the application baseline (for example
the F10 forecasting extension) is not provided here; it needs its own Owner-decided allow-list (protocol §4).

Requirements: Python 3.10+ (standard library) and git on PATH (to list the repository's candidate files).

Usage (from projects/financial_accounting/):
    python tools/stage_comparison_workspaces.py stage  --arm isolated --target DIR [--no-negative-fixtures]
    python tools/stage_comparison_workspaces.py stage  --arm governed --target DIR [--no-negative-fixtures]
    python tools/stage_comparison_workspaces.py verify --arm isolated --target DIR [--no-negative-fixtures]
Exit codes: 0 = done / verification PASS, 1 = verification FAIL or refused, 2 = could not run.
"""
from __future__ import annotations

import argparse
import hashlib
import shutil
import subprocess
import sys
from pathlib import Path

EXERCISE_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = EXERCISE_DIR.parent.parent
EX = "projects/financial_accounting/"
WORKBOOK = EX + "data/Financial_Business_Case.xlsx"
FIXTURES = EX + "data/negative_fixtures/"

# Governed arm: repository-relative files or folder prefixes (ending in "/") that may be copied.
GOVERNED_ALLOW = [
    "AGENTS.md", "README.md", "PROJECT_MANIFEST.md", "CHANGELOG.md", "CLOSEOUT_CHECKLIST.md",
    "LICENSE", "LICENSE-DOCS.md",
    ".gitignore", ".gitattributes",
    ".claude/", ".ai/governance/", ".ai/knowledge/",
    "docs/", "scripts/README.md", "scripts/validation/",
    EX + "CLAUDE.md", EX + ".claude/settings.json", EX + "README.md",
    EX + "docs/P008-FIN-SPEC-001_functional_specification.md",
    EX + "docs/business_case_data_dictionary.md",
    EX + "docs/documentary_index.md",
    EX + "docs/conceptual/P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html",
    EX + "knowledge/",
    EX + "data/business_case_schema.json",
    WORKBOOK,
]
# Protected: never present in either workspace, even if an allow-list entry were widened by mistake.
PROTECTED = [
    EX + "tools/",
    EX + "docs/conceptual/P008_Financial_Intelligence_Studio_Mockup_v0.1.html",
    EX + "docs/comparison_protocol.md",
    EX + "app/",
    ".ai/handoffs/", ".local/", "tree.txt",
    # Workshop material: the presentation and its evidence embed earlier implementations, comparison results
    # and the case workbook, so no workshop file reaches an implementation workspace.
    "workshops/",
]
INSTRUCTION_FILES = ("CLAUDE.md", "CLAUDE.local.md", "AGENTS.md", ".claude")


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def matches(rel: str, entries) -> bool:
    return any(rel == e or (e.endswith("/") and rel.startswith(e)) for e in entries)


def candidate_files() -> list[str]:
    """Files the repository would contain if the working tree were committed now.

    Tracked files deleted from the working tree (for example a superseded artifact revision) are not candidates:
    they cannot be staged and their content is no longer in the repository's current state.
    """
    out = subprocess.run(["git", "-C", str(REPO_ROOT), "-c", "core.quotepath=off", "ls-files", "--cached",
                          "--others", "--exclude-standard"], capture_output=True, text=True, encoding="utf-8")
    if out.returncode != 0:
        raise SystemExit(2)
    listed = {line.strip() for line in out.stdout.splitlines() if line.strip()}
    return sorted(f for f in listed if (REPO_ROOT / f).is_file())


def expected_files(arm: str, fixtures: bool) -> dict[str, str]:
    """Map workspace-relative path -> repository-relative source path."""
    files = candidate_files()
    if arm == "isolated":
        selected = {Path(WORKBOOK).name: WORKBOOK}
        if fixtures:
            selected.update({"negative_fixtures/" + Path(f).name: f for f in files
                             if f.startswith(FIXTURES) and f.endswith(".xlsx")})
        return selected
    allow = GOVERNED_ALLOW + ([FIXTURES] if fixtures else [])
    return {f: f for f in files if matches(f, allow) and not matches(f, PROTECTED)}


def outside_repository(target: Path) -> bool:
    try:
        target.resolve().relative_to(REPO_ROOT.resolve())
        return False
    except ValueError:
        return True


def instruction_ancestors(target: Path) -> list[str]:
    found = []
    for parent in target.resolve().parents:
        for name in INSTRUCTION_FILES:
            if (parent / name).exists() and parent != Path.home():
                found.append(str(parent / name))
    return found


def stage(arm: str, target: Path, fixtures: bool) -> int:
    if not outside_repository(target):
        print("refused: the target must be outside the repository", file=sys.stderr)
        return 1
    if target.exists() and any(target.iterdir()):
        print("refused: the target exists and is not empty", file=sys.stderr)
        return 1
    if instruction_ancestors(target):
        print("refused: a parent folder holds agent instructions: " + ", ".join(instruction_ancestors(target)),
              file=sys.stderr)
        return 1
    for rel, src in expected_files(arm, fixtures).items():
        dest = target / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(REPO_ROOT / src, dest)
    print(f"staged {arm} workspace with {len(expected_files(arm, fixtures))} files")
    return verify(arm, target, fixtures)


def verify(arm: str, target: Path, fixtures: bool) -> int:
    results = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append(ok)
        print(f"[{'PASS' if ok else 'FAIL'}] {name}" + (f" — {detail}" if detail else ""))

    expected = expected_files(arm, fixtures)
    actual = sorted(p.relative_to(target).as_posix() for p in target.rglob("*") if p.is_file())
    check("Workspace is outside the repository", outside_repository(target))
    anc = instruction_ancestors(target)
    check("No agent instructions in parent folders", not anc, ", ".join(anc))
    extra, missing = sorted(set(actual) - set(expected)), sorted(set(expected) - set(actual))
    check("Exactly the allow-listed files are present", not extra and not missing,
          f"extra={extra[:5]} missing={missing[:5]}" if extra or missing else f"{len(actual)} files")
    if arm == "governed":
        leaked = [f for f in actual if matches(f, PROTECTED)]
        check("No protected path present", not leaked, ", ".join(leaked))
    else:
        leaked = [f for f in actual if any(part in INSTRUCTION_FILES for part in Path(f).parts)]
        check("No instruction or configuration files present", not leaked, ", ".join(leaked))
    changed = [rel for rel, src in expected.items() if rel in actual and sha256(target / rel) != sha256(REPO_ROOT / src)]
    check("Every staged file is identical to its repository source", not changed, ", ".join(changed[:5]))
    protected_hashes = {sha256(REPO_ROOT / f) for f in candidate_files() if matches(f, PROTECTED)}
    copies = [f for f in actual if sha256(target / f) in protected_hashes]
    check("No protected content present under another name", not copies, ", ".join(copies))
    wb = target / (Path(WORKBOOK).name if arm == "isolated" else WORKBOOK)
    check("Common workbook identical to the canonical input", wb.exists() and sha256(wb) == sha256(REPO_ROOT / WORKBOOK),
          sha256(REPO_ROOT / WORKBOOK)[:16])
    print(f"Summary: {sum(results)} PASS, {len(results) - sum(results)} FAIL")
    return 0 if all(results) else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("action", choices=["stage", "verify"])
    ap.add_argument("--arm", choices=["isolated", "governed"], required=True)
    ap.add_argument("--target", type=Path, required=True, help="Workspace folder, outside the repository.")
    ap.add_argument("--no-negative-fixtures", action="store_true",
                    help="Do not share the negative fixtures (apply the same choice to both arms).")
    args = ap.parse_args(argv)
    fixtures = not args.no_negative_fixtures
    if args.action == "stage":
        return stage(args.arm, args.target, fixtures)
    return verify(args.arm, args.target, fixtures)


if __name__ == "__main__":
    raise SystemExit(main())
