import hashlib
import json
import os
import subprocess
import zipfile
from datetime import datetime
from pathlib import Path


REPO = Path(__file__).resolve().parents[2]
OUTPUT = Path(__file__).resolve().parent / "evidence"
AUTHORING = Path(os.environ.get("LEARNING_AUTHORING_ROOT", "/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik"))
SKILL = AUTHORING / "outputs/learning-workflow"
AUDIT = AUTHORING / "audit-learning-workflow-2026-10-30"
PYTHON = AUDIT / ".venv/bin/python"


def inventory(root):
    return {str(path.relative_to(root)): {"bytes": path.stat().st_size, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}
            for path in sorted(root.rglob("*")) if path.is_file()}


def snapshot():
    consumer = {}
    for root in (REPO / "frontend/src", REPO / "frontend/scripts", REPO / "backend/modules/knowledge", REPO / "shared"):
        consumer.update({str(root.relative_to(REPO) / name): value for name, value in inventory(root).items()})
    for name in ("frontend/package.json", "package-lock.json", "frontend/tests/import-package.test.ts", "frontend/tests/markdown.test.tsx", "docs/prototype/SKILL_COMPATIBILITY_AUDIT.md"):
        path = REPO / name
        consumer[name] = {"bytes": path.stat().st_size, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}
    return {
        "skill": inventory(SKILL),
        "consumer": consumer,
        "generic_template": inventory(SKILL / "assets/templates/note-package"),
        "corrected_knn": inventory(AUDIT / "rewrite-forward-v2/package"),
        "original_forward": inventory(AUDIT / "rewrite-forward/package/knn-classification"),
        "horus_example": inventory(SKILL / "assets/examples/horus-materi"),
        "archive_sha256": hashlib.sha256((AUTHORING / "outputs/learning-workflow.zip").read_bytes()).hexdigest(),
        "checker_sha256": hashlib.sha256((AUDIT / "tools/check_contract.py").read_bytes()).hexdigest(),
        "verification_tools": {name: hashlib.sha256((OUTPUT.parent / name).read_bytes()).hexdigest()
                               for name in ("verify.py", "test_profile.py", "consumer.test.tsx", "vitest.config.ts")},
    }


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    before = snapshot()
    commands = [
        ("revision", ["git", "rev-parse", "HEAD"]),
        ("python-version", [str(PYTHON), "--version"]),
        ("profile-tests", ["python", "-m", "unittest", "discover", "-s", "docs/skill-update", "-p", "test_profile.py", "-v"]),
        ("profile-example", ["python", str(SKILL / "scripts/check_horus_profile.py"), str(SKILL / "assets/examples/horus-materi")]),
        ("skill-validator", [str(PYTHON), "/home/raulin/.codex/skills/.system/skill-creator/scripts/quick_validate.py", str(SKILL)]),
        ("consumer-tests", ["node_modules/.bin/vitest", "run", "--config", "docs/skill-update/vitest.config.ts"]),
    ]
    for name, root in (("generic", SKILL / "assets/templates/note-package"), ("knn", AUDIT / "rewrite-forward-v2/package"), ("example", SKILL / "assets/examples/horus-materi"), ("skill-tree", SKILL)):
        command = [str(PYTHON), str(AUDIT / "tools/check_contract.py"), str(root), "--output", str(OUTPUT / f"{name}-contract.json")]
        commands.append((f"{name}-contract", command + (["--tree"] if name == "skill-tree" else [])))
    results = []
    for name, command in commands:
        command = ["rtk", "proxy", *command]
        completed = subprocess.run(command, cwd=REPO, env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1"}, capture_output=True, text=True)
        (OUTPUT / f"{name}.log").write_text(completed.stdout + completed.stderr)
        result = {"name": name, "command": command, "cwd": str(REPO), "exit_status": completed.returncode, "log": f"evidence/{name}.log"}
        if name.endswith("-contract"):
            data = json.loads((OUTPUT / f"{name}.json").read_text())
            result.update(assertions=len(data["tests"]), failures=len(data["failures"]))
        results.append(result)
        print(json.dumps(result), flush=True)
    after = snapshot()
    initial = json.loads((OUTPUT.parent / "before.json").read_text())
    protected = {name: initial[name] == {relative: entry["sha256"] for relative, entry in after[name].items()}
                 for name in ("generic_template", "corrected_knn", "original_forward")}
    protected["archive"] = initial["archive_sha256"] == after["archive_sha256"]
    with zipfile.ZipFile(AUTHORING / "outputs/learning-workflow.zip") as archive:
        archived = {name.removeprefix("learning-workflow/"): hashlib.sha256(archive.read(name)).hexdigest()
                    for name in archive.namelist() if not name.endswith("/")}
    active = {name: entry["sha256"] for name, entry in after["skill"].items()}
    changes = {"added": sorted(active.keys() - initial["skill"].keys()),
               "modified": sorted(name for name in active.keys() & initial["skill"].keys() if active[name] != initial["skill"][name]),
               "removed": sorted(initial["skill"].keys() - active.keys())}
    passed = before == after and all(protected.values()) and all(result["exit_status"] == 0 and result.get("failures", 0) == 0 for result in results)
    report = {"verified_at": datetime.now().astimezone().isoformat(), "self_check_only": True, "passed": passed,
              "inputs_stable_during_run": before == after, "protected_inputs_unchanged_since_pre_edit": protected,
              "consumer_version": json.loads((REPO / "frontend/package.json").read_text())["version"],
              "consumer_revision": (OUTPUT / "revision.log").read_text().strip(), "commands": results, "final": after,
              "skill_changes": changes,
              "skill_tree_sha256": hashlib.sha256("".join(f"{active[name]}  {name}\n" for name in sorted(active)).encode()).hexdigest(),
              "archive": {"rebuilt": False, "stale": archived != active, "archive_files": len(archived), "active_files": len(active),
                          "different_or_missing": sorted(name for name in active.keys() | archived.keys() if active.get(name) != archived.get(name))}}
    (OUTPUT / "verification.json").write_text(json.dumps(report, indent=2) + "\n")
    raise SystemExit(not passed)
