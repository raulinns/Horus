import copy
import importlib.util
import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

import yaml


AUTHORING = Path(os.environ.get("LEARNING_AUTHORING_ROOT", "/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik"))
SKILL = AUTHORING / "outputs/learning-workflow"
sys.dont_write_bytecode = True
sys.path.insert(0, str(SKILL / "scripts"))
SPEC = importlib.util.spec_from_file_location("material", SKILL / "scripts/check_horus_material.py")
MATERIAL = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MATERIAL)


class MaterialTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name) / "package"
        shutil.copytree(SKILL / "assets/templates/note-package", self.root)
        self.path = self.root / "index.md"
        text = self.path.read_text()
        end = text.index("\n---", 3)
        self.metadata = MATERIAL.load_metadata(text)
        self.body = text[end + 4:]
        template = yaml.safe_load((SKILL / "assets/templates/horus-frontmatter.yaml").read_text())
        self.metadata["course"] = template["course"]
        self.metadata["horus"] = template["horus"]
        self.write()

    def write(self):
        self.path.write_text("---\n" + yaml.safe_dump(self.metadata, allow_unicode=True, sort_keys=False) + "---" + self.body)

    def edit_json(self, relative, edit):
        filename = self.root / relative
        value = json.loads(filename.read_text())
        edit(value)
        filename.write_text(json.dumps(value))

    def test_valid_package_with_diagram_and_demo(self):
        self.assertEqual(MATERIAL.inspect(self.root)["errors"], [])

    def test_marker_mutations(self):
        baseline = copy.deepcopy(self.metadata["horus"])
        for field, value in (("schema_version", "horus-material/v9"), ("course_id", "/home/private"), ("semester_id", "Semester 5"), ("material_order", True), ("material_order", 0), ("material_order", "1"), ("material_order", 1.5), ("unit_kind", "exam"), ("primary_source_ref", "missing"), ("enabled", True)):
            with self.subTest(field=field, value=value):
                self.metadata["horus"] = {**baseline, field: value}
                self.write()
                self.assertTrue(MATERIAL.inspect(self.root)["errors"])

    def test_missing_marker_and_each_field(self):
        baseline = copy.deepcopy(self.metadata)
        for field in (None, *baseline["horus"]):
            with self.subTest(field=field):
                self.metadata = copy.deepcopy(baseline)
                if field is None:
                    self.metadata.pop("horus")
                else:
                    self.metadata["horus"].pop(field)
                self.write()
                self.assertTrue(MATERIAL.inspect(self.root)["errors"])

    def test_generic_template_is_not_auto_enrolled(self):
        self.assertTrue(MATERIAL.inspect(SKILL / "assets/templates/note-package")["errors"])

    def test_yaml_rejects_duplicate_keys_aliases_and_depth(self):
        for text in ("---\nhorus: {}\nhorus: {}\n---\n", "---\na: &ref {}\nb: *ref\n---\n", "---\na: " + "[" * 40 + "0" + "]" * 40 + "\n---\n"):
            with self.subTest(text=text):
                with self.assertRaises(ValueError):
                    MATERIAL.load_metadata(text)

    def test_metadata_is_separate_from_body(self):
        self.assertNotIn("horus-material/v1", self.body)
        self.assertIn("# Contoh Konsep", self.body)

    def test_course_and_material_identity(self):
        self.metadata["course"] = None
        self.write()
        self.assertTrue(MATERIAL.inspect(self.root)["errors"])
        self.metadata["course"] = "Course"
        self.metadata["id"] = "different"
        self.write()
        self.assertTrue(MATERIAL.inspect(self.root)["errors"])

    def test_concept_ids_must_match_graph(self):
        self.metadata["concept_ids"] = ["missing"]
        self.write()
        self.assertTrue(MATERIAL.inspect(self.root)["errors"])

    def test_asset_and_source_link_mutations(self):
        relative = "diagrams/concept-overview/diagram.json"
        baseline = (self.root / relative).read_text()
        for field, value in (("id", "different"), ("schema_version", "learning-diagram/v9"), ("concept_ids", ["missing"]), ("source_refs", ["missing"]), ("file", "../../../escape.svg"), ("file", str(self.root / "diagrams/concept-overview/diagram.svg"))):
            with self.subTest(field=field):
                (self.root / relative).write_text(baseline)
                self.edit_json(relative, lambda record: record.update({field: value}))
                self.assertTrue(MATERIAL.inspect(self.root)["errors"])

    def test_demo_offline_declarations_are_required(self):
        relative = "demos/process-trace/demo.json"
        for field in ("network_required", "storage_required"):
            self.edit_json(relative, lambda record: record.update({field: True}))
            self.assertTrue(MATERIAL.inspect(self.root)["errors"])
            self.edit_json(relative, lambda record: record.update({field: False}))

    def test_symlink_assets_are_rejected(self):
        filename = self.root / "diagrams/concept-overview/diagram.svg"
        target = Path(self.directory.name) / "outside.svg"
        target.write_text(filename.read_text())
        filename.unlink()
        filename.symlink_to(target)
        self.assertTrue(MATERIAL.inspect(self.root)["errors"])

    def test_duplicate_and_undeclared_assets(self):
        self.edit_json("content-package.json", lambda manifest: manifest["diagrams"].append(copy.deepcopy(manifest["diagrams"][0])))
        self.assertTrue(MATERIAL.inspect(self.root)["errors"])

    def test_graph_outline_and_heading_checks_still_apply(self):
        self.edit_json("graph.json", lambda graph: graph.update(outline=[]))
        self.assertTrue(MATERIAL.inspect(self.root)["errors"])

    def test_valid_title_change_preserves_identity(self):
        self.metadata["title"] = "Judul baru"
        self.write()
        self.assertEqual(MATERIAL.inspect(self.root)["errors"], [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
