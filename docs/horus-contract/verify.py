import hashlib
import json
import os
import shutil
import subprocess
import tempfile
from datetime import datetime
from pathlib import Path

import yaml

from test_material import MATERIAL


REPO = Path(__file__).resolve().parents[2]
OUTPUT = Path(__file__).resolve().parent / "evidence"
AUTHORING = Path(os.environ.get("LEARNING_AUTHORING_ROOT", "/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik"))
SKILL = AUTHORING / "outputs/learning-workflow"
AUDIT = AUTHORING / "audit-learning-workflow-2026-10-30"
PYTHON = AUDIT / ".venv/bin/python"


def inventory(root):
    return {str(filename.relative_to(root)): hashlib.sha256(filename.read_bytes()).hexdigest()
            for filename in sorted(root.rglob("*")) if filename.is_file()}


def snapshot():
    return {"skill": inventory(SKILL), "template": inventory(SKILL / "assets/templates/note-package"),
            "knn": inventory(AUDIT / "rewrite-forward-v2/package"),
            "legacyExample": inventory(SKILL / "assets/examples/horus-materi"),
            "archive": hashlib.sha256((AUTHORING / "outputs/learning-workflow.zip").read_bytes()).hexdigest()}


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    initial = json.loads((OUTPUT / "before.json").read_text())
    before = snapshot()
    results = []
    with tempfile.TemporaryDirectory() as temporary:
        staged = Path(temporary) / "material"
        shutil.copytree(SKILL / "assets/templates/note-package", staged)
        filename = staged / "index.md"
        text = filename.read_text()
        end = text.index("\n---", 3)
        metadata = MATERIAL.load_metadata(text)
        template = yaml.safe_load((SKILL / "assets/templates/horus-frontmatter.yaml").read_text())
        metadata.update(course=template["course"], horus=template["horus"])
        filename.write_text("---\n" + yaml.safe_dump(metadata, allow_unicode=True, sort_keys=False) + "---" + text[end + 4:])
        (OUTPUT / "staged-package-hashes.json").write_text(json.dumps(inventory(staged), indent=2) + "\n")
        commands = [
            ("metadata-mutations", [str(PYTHON), "-m", "unittest", "discover", "-s", "docs/horus-contract", "-p", "test_material.py", "-v"]),
            ("heading-profile-regressions", [str(PYTHON), "-m", "unittest", "discover", "-s", "docs/skill-update", "-p", "test_profile.py", "-v"]),
            ("staged-marker", [str(PYTHON), str(SKILL / "scripts/check_horus_material.py"), str(staged)]),
            ("skill-validation", [str(PYTHON), "/home/raulin/.codex/skills/.system/skill-creator/scripts/quick_validate.py", str(SKILL)]),
            ("consumer-regressions", ["node_modules/.bin/vitest", "run", "--config", "docs/horus-contract/vitest.config.ts"]),
        ]
        for name, root, tree in (("generic", SKILL / "assets/templates/note-package", False), ("knn", AUDIT / "rewrite-forward-v2/package", False), ("staged", staged, False), ("skill-tree", SKILL, True)):
            command = [str(PYTHON), str(AUDIT / "tools/check_contract.py"), str(root), "--output", str(OUTPUT / f"{name}-contract.json")]
            commands.append((f"{name}-contract", command + (["--tree"] if tree else [])))
        for name, command in commands:
            completed = subprocess.run(["rtk", "proxy", *command], cwd=REPO, env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1"}, capture_output=True, text=True)
            (OUTPUT / f"{name}.log").write_text(completed.stdout + completed.stderr)
            result = {"name": name, "command": ["rtk", "proxy", *command], "cwd": str(REPO), "exit_status": completed.returncode, "log": f"{name}.log"}
            if name.endswith("-contract") and (OUTPUT / f"{name}.json").exists():
                data = json.loads((OUTPUT / f"{name}.json").read_text())
                result.update(assertions=len(data["tests"]), failures=len(data["failures"]))
            results.append(result)
            print(json.dumps(result), flush=True)
    after = snapshot()
    protected = {key: initial[key] == after[key] for key in ("template", "knn", "legacyExample", "archive")}
    passed = before == after and all(protected.values()) and all(result["exit_status"] == 0 and result.get("failures", 0) == 0 for result in results)
    report = {"verified_at": datetime.now().astimezone().isoformat(), "passed": passed, "self_check_only": True,
              "skill_stable_during_verification": before == after, "protected_unchanged": protected, "commands": results,
              "skill_sha256": hashlib.sha256("".join(f"{digest}  {name}\n" for name, digest in sorted(after["skill"].items())).encode()).hexdigest(),
              "final": after, "runtime_discovery_implemented": False, "archive_rebuilt": False,
              "not_verified": ["browser execution of new assets", "Go discovery of Horus metadata", "independent content review", "general demo sandbox safety", "whole-vault migration", "learning effectiveness"]}
    (OUTPUT / "verification.json").write_text(json.dumps(report, indent=2) + "\n")
    raise SystemExit(not passed)
