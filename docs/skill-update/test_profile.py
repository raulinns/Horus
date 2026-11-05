import copy
import importlib.util
import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path


AUTHORING = Path(os.environ.get("LEARNING_AUTHORING_ROOT", "/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik"))
SKILL = AUTHORING / "outputs/learning-workflow"
sys.dont_write_bytecode = True
SPEC = importlib.util.spec_from_file_location("profile_check", SKILL / "scripts/check_horus_profile.py")
PROFILE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(PROFILE)


class HorusProfileTests(unittest.TestCase):
    def test_documented_package_placement_matches_horus_scanner(self):
        reference = (SKILL / "references/horus-profile.md").read_text()
        self.assertIn("content/packages/<mirrored-course-grouping>/<materi-id>/", reference)
        self.assertIn("content/notes/", reference)
        self.assertNotIn("\ncontent/<mirrored-course-grouping>", reference)

    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name) / "package"
        shutil.copytree(SKILL / "assets/examples/horus-materi", self.root)

    def graph(self, edit):
        path = self.root / "graph.json"
        graph = json.loads(path.read_text())
        edit(graph)
        path.write_text(json.dumps(graph))

    def note(self, old, new):
        path = self.root / "index.md"
        text = path.read_text()
        self.assertIn(old, text)
        path.write_text(text.replace(old, new, 1))

    def test_example_has_stable_h2_h3_mapping(self):
        result = PROFILE.inspect(self.root)
        self.assertEqual(result["errors"], [])
        self.assertEqual(result["concept_pages"], [
            {"concept_id": "fondasi", "heading_id": "fondasi", "page_id": "fondasi", "depth": 2},
            {"concept_id": "syarat", "heading_id": "syarat", "page_id": "syarat-dan-penerapan", "depth": 3},
            {"concept_id": "penerapan", "heading_id": "penerapan", "page_id": "syarat-dan-penerapan", "depth": 3},
            {"concept_id": "konteks", "heading_id": "konteks", "page_id": "konteks", "depth": 2},
        ])

    def test_graph_order_uses_ready_entry_then_array_order(self):
        graph = json.loads((self.root / "graph.json").read_text())
        self.assertEqual(PROFILE.stable_outline(graph), ["fondasi", "syarat", "penerapan", "konteks"])
        graph["entry_concept_id"] = "penerapan"
        self.assertEqual(PROFILE.stable_outline(graph), ["fondasi", "syarat", "penerapan", "konteks"])
        graph["entry_concept_id"] = "konteks"
        self.assertEqual(PROFILE.stable_outline(graph), ["konteks", "fondasi", "syarat", "penerapan"])

    def test_outline_mutations(self):
        baseline = json.loads((self.root / "graph.json").read_text())
        edits = {
            "unstable-independent-order": lambda graph: graph.update(outline=["fondasi", "konteks", "syarat", "penerapan"]),
            "missing-concept": lambda graph: graph["outline"].pop(),
            "duplicate-outline": lambda graph: graph["outline"].append("fondasi"),
            "cycle": lambda graph: graph["concepts"][0].update(prerequisites=["penerapan"]),
            "missing-dependency": lambda graph: graph["concepts"][0].update(prerequisites=["missing"]),
            "duplicate-id": lambda graph: graph["concepts"].append(copy.deepcopy(graph["concepts"][0])),
            "missing-entry": lambda graph: graph.update(entry_concept_id="missing"),
            "alias-parent": lambda graph: graph["concepts"][0].__setitem__("parent_id", graph["concepts"][0].pop("parent")),
            "alias-statement": lambda graph: graph["propositions"][0].__setitem__("statement", graph["propositions"][0].pop("text")),
            "alias-chains": lambda graph: graph.__setitem__("reasoning_chains", graph.pop("chains")),
            "missing-groups": lambda graph: graph.pop("groups"),
            "wrong-type": lambda graph: graph.update(outline=None),
            "missing-premise": lambda graph: graph["chains"][0].update(premises=["missing"]),
        }
        for name, edit in edits.items():
            with self.subTest(name=name):
                graph = copy.deepcopy(baseline)
                edit(graph)
                (self.root / "graph.json").write_text(json.dumps(graph))
                self.assertTrue(PROFILE.inspect(self.root)["errors"])

    def test_heading_and_directive_mutations(self):
        path = self.root / "index.md"
        baseline = path.read_text()
        edits = {
            "h4": ("### Syarat {#syarat}", "#### Syarat {#syarat}"),
            "orphan-h3": ("## Struktur Materi", "### Struktur Materi"),
            "missing-anchor": ("### Syarat {#syarat}", "### Syarat"),
            "duplicate-anchor": ("{#konteks}", "{#syarat}"),
            "broken-target": ("{#syarat}", "{#syarat-baru}"),
            "duplicate-title": ("# Contoh Struktur Materi\n", "# Contoh Struktur Materi\n\n# Judul Kedua\n"),
            "missing-graph-display": (':::knowledge-graph{src="graph.json"}\n:::', ""),
            "missing-outline-display": (':::learning-outline{src="graph.json"}\n:::', ""),
            "wrong-src": (':::knowledge-graph{src="graph.json"}', ':::knowledge-graph{src="missing.json"}'),
            "unclosed-directive": (':::learning-outline{src="graph.json"}\n:::', ':::learning-outline{src="graph.json"}'),
            "wrong-frontmatter": ("graph_ref: graph.json", "graph_ref: missing.json"),
        }
        for name, (old, new) in edits.items():
            with self.subTest(name=name):
                self.assertIn(old, baseline)
                path.write_text(baseline.replace(old, new, 1))
                self.assertTrue(PROFILE.inspect(self.root)["errors"])

    def test_title_edit_preserves_identity_and_fenced_code_is_not_navigation(self):
        self.note("### Syarat {#syarat}", "### Judul Berubah {#syarat}")
        with (self.root / "index.md").open("a") as stream:
            stream.write('\n````md\n#### Bukan heading\n```\n:::learning-outline{src="missing.json"}\n````\n')
        self.assertEqual(PROFILE.inspect(self.root)["errors"], [])

    def test_fenced_directives_do_not_satisfy_display_requirement(self):
        self.note(':::learning-outline{src="graph.json"}\n:::', '```md\n:::learning-outline{src="graph.json"}\n:::\n```')
        self.assertIn("missing learning-outline display", PROFILE.inspect(self.root)["errors"])

    def test_parallel_outline_is_rejected(self):
        (self.root / "outline.json").write_text("[]")
        self.assertIn("independent outline.json is not allowed", PROFILE.inspect(self.root)["errors"])

    def test_generic_template_is_unchanged_and_passes_subset(self):
        self.assertEqual(PROFILE.inspect(SKILL / "assets/templates/note-package")["errors"], [])

    def test_corrected_knn_is_not_silently_flattened(self):
        root = AUTHORING / "audit-learning-workflow-2026-10-30/rewrite-forward-v2/package"
        before = (root / "index.md").read_bytes()
        self.assertTrue(PROFILE.inspect(root)["errors"])
        self.assertEqual((root / "index.md").read_bytes(), before)


if __name__ == "__main__":
    unittest.main(verbosity=2)
