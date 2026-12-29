package main

import (
	"bytes"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// tree writes a content directory from path -> text.
func tree(t *testing.T, files map[string]string) string {
	t.Helper()
	root := t.TempDir()
	for name, text := range files {
		p := filepath.Join(root, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, []byte(text), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	return root
}

// built builds the files and returns the manifest, the notes by id, and the log.
func built(t *testing.T, files map[string]string) (Manifest, map[string]NoteData, string, string) {
	t.Helper()
	out, log, err := runBuild(t, tree(t, files))
	if err != nil {
		t.Fatal(err, log)
	}
	m := readJSON[Manifest](t, filepath.Join(out, "manifest.json"))
	notes := map[string]NoteData{}
	for _, n := range m.Notes {
		notes[n.ID] = readJSON[NoteData](t, filepath.Join(out, n.File))
	}
	return m, notes, log, out
}

const courseC = "Semester-1/c/folder.json"

func TestFolderRules(t *testing.T) {
	_, notes, log, _ := built(t, map[string]string{
		courseC:                                      `{"id":"c","name":"C"}`,
		"Semester-1/c/UAS/materials/a.md":            "## A\n",
		"Semester-1/c/UAS/hidden/b.md":               "## B\n",
		"Semester-1/c/UAS/hidden/folder.json":        `{"publish":false}`,
		"Semester-1/c/Praktikum/Catatan/p.md":        "## P\n",
		"Semester-1/c/Praktikum/Catatan/folder.json": `{"publish":false}`,
	})
	if len(notes) != 1 {
		t.Errorf("publish:false below an assessment must hide the folder, got %d notes", len(notes))
	}
	if strings.Contains(log, "cannot read directory") {
		t.Errorf("a Course without Materi is valid:\n%s", log)
	}
	m, notes, log, _ := built(t, map[string]string{
		"Extracurricular/T/folder.json":        `{"name":"T","order":{"materials":["guide","zeta","alpha"]}}`,
		"Extracurricular/T/guide.md":           "## G\n",
		"Extracurricular/T/materials/alpha.md": "## A\n[lab](../demos/d.js)\n",
		"Extracurricular/T/materials/zeta.md":  "## Z\n",
		"Extracurricular/T/demos/d.js":         `export const meta = { title: "T demo" }`,
		"Extracurricular/U/folder.json":        `{"name":"U"}`,
		"Extracurricular/U/n.md":               "## N\n[lab](demos/d.js)\n",
		"Extracurricular/U/demos/d.js":         `export const meta = { title: "U demo" }`,
	})
	var order []string
	for _, n := range m.Notes {
		if strings.Contains(n.Path, "/materials/") {
			order = append(order, n.Title)
		}
	}
	if strings.Join(order, ",") != "zeta,alpha" {
		t.Errorf("order.materials of the Topic must order its materials folder, got %v", order)
	}
	if strings.Contains(log, "has no folder.json") {
		t.Errorf("materials belongs to its Topic:\n%s", log)
	}
	for id, title := range map[string]string{"extracurricular/t/materials/alpha": "T demo", "extracurricular/u/n": "U demo"} {
		if d := notes[id].Demos; len(d) != 1 || d[0].Title != title {
			t.Errorf("%s demos = %+v", id, d)
		}
	}
}

func TestWorkFoldersInsideAnAssessmentAreSkipped(t *testing.T) {
	files := map[string]string{courseC: `{"id":"c"}`, "Semester-1/c/UTS/a.md": "x"}
	for _, dir := range []string{"_draf", ".x", "Praktikum-1", "Tubes-1", "node_modules", "nested/.git"} {
		files["Semester-1/c/UTS/"+dir+"/b.md"] = "x"
	}
	files["Semester-1/c/UTS/nested/c.md"] = "x"
	if _, notes, _, _ := built(t, files); len(notes) != 1 {
		t.Errorf("only a.md should be published, got %d notes", len(notes))
	}
}

func TestFolderErrorsStopTheBuild(t *testing.T) {
	cases := map[string]map[string]string{
		"duplicate folder id":            {"Semester-1/A/folder.json": `{"id":"a"}`, "Semester-1/A/UTS/a.md": "x", "Semester-1/B/folder.json": `{"id":"a"}`, "Semester-1/B/UTS/b.md": "x"},
		"duplicate folder id (shortcut)": {"Semester-1/A/folder.json": `{"id":"a","alsoIn":["semester-2"]}`, "Semester-1/A/UTS/a.md": "x", "Semester-2/B/folder.json": `{"id":"a"}`, "Semester-2/B/UTS/b.md": "x"},
		"invalid folder.json":            {"Semester-3/d/folder.json": `{"id":"d","publish":false,}`, "Semester-3/d/UTS/a.md": "x"},
	}
	for want, files := range cases {
		_, _, err := runBuild(t, tree(t, files))
		if err == nil || !strings.Contains(err.Error(), strings.TrimSuffix(want, " (shortcut)")) {
			t.Errorf("%s: err = %v", want, err)
		}
	}
}

func TestLinkAndAssetEdges(t *testing.T) {
	_, notes, log, _ := built(t, map[string]string{
		courseC:                          `{"id":"c"}`,
		"Semester-1/c/UTS/v1.2-notes.md": "---\ntitle: Bab 2. Fungsi\n---\n",
		"Semester-1/c/UTS/t.md":          "---\ntitle: TCP/IP v1.2 stack\n---\n",
		"Semester-1/c/UTS/demos/x.js":    `export const meta = { title: "Bayes' rule" }`,
		"Semester-1/c/UAS/demos/x.js":    `other`,
		"Semester-1/c/secret.png":        "s",
		"Semester-1/c/UTS/d.svg":         "<svg/>",
		"Semester-1/c/UTS/a.md":          "[[v1.2-notes]] [[Bab 2. Fungsi]] [[TCP/IP v1.2 stack]] [[x.js]] [d](demos/x.js)\n![i](%2e%2e/secret.png)\n<img width=\"3\" src=\"d.svg\">\n",
	})
	a := notes["c/uts/a"]
	for _, l := range a.Links {
		if l.Missing {
			t.Errorf("broken link %q", l.Target)
		}
	}
	if len(a.Links) != 5 || len(a.Demos) != 1 || a.Demos[0].Title != "Bayes' rule" {
		t.Errorf("links = %+v demos = %+v", a.Links, a.Demos)
	}
	if !strings.Contains(log, "UAS/demos/x.js") || !strings.Contains(log, "UTS/demos/x.js") {
		t.Errorf("the second demo with one name should be reported:\n%s", log)
	}
	if len(a.Assets) != 1 || a.Assets["d.svg"] == "" {
		t.Errorf("assets = %v", a.Assets)
	}
}

func TestUnreadableImageWarns(t *testing.T) {
	root := tree(t, map[string]string{courseC: `{"id":"c"}`, "Semester-1/c/UTS/a.md": "![i](d.svg)", "Semester-1/c/UTS/d.svg": "<svg/>"})
	os.Chmod(filepath.Join(root, "Semester-1/c/UTS/d.svg"), 0)
	if _, err := os.ReadFile(filepath.Join(root, "Semester-1/c/UTS/d.svg")); err == nil {
		t.Skip("file modes do not apply to this user")
	}
	if _, log, err := runBuild(t, root); err != nil || !strings.Contains(log, "cannot read image") {
		t.Errorf("err = %v log = %s", err, log)
	}
}

func TestFrontmatterEdges(t *testing.T) {
	for in, body := range map[string]string{"---\n---\nhi": "hi", "---\n---\nhi\n\n---\nmore": "hi\n\n---\nmore"} {
		if p := splitFrontmatter(in); p.Body != body || p.Warning != "" {
			t.Errorf("%q -> %+v", in, p)
		}
	}
	for _, in := range []string{"---\nx: .nan\n---\nhi", "---\nx: .inf\n---\nhi"} {
		if p := splitFrontmatter(in); p.Body != "hi" || p.Warning == "" || len(p.Frontmatter) != 0 {
			t.Errorf("%q -> %+v", in, p)
		}
	}
	m, _, _, _ := built(t, map[string]string{
		courseC:                 "{\"id\":\"c\"}",
		"Semester-1/c/UTS/a.md": "---\ntitle: 2024\ntags: [2024, x]\n---\n",
		"Semester-1/c/UTS/b.md": "# T one {#one}\n",
	})
	if m.Notes[0].Title != "2024" || strings.Join(m.Notes[0].Tags, ",") != "2024,x" {
		t.Errorf("numeric metadata = %+v", m.Notes[0])
	}
	if m.Notes[1].Title != "T one" {
		t.Errorf("H1 title = %q", m.Notes[1].Title)
	}
}

func TestMaskCodeFences(t *testing.T) {
	for in, kept := range map[string]bool{
		"````md\n```\n[[in]]\n```\n````\n":      false,
		"> ```\n> [[in]]\n> ```\n":              false,
		"```x``` text\n[[in]] later\n":          true,
		"```\n> ```\n[[in]]\n```\n":             false, // a quoted marker does not close an unquoted fence
		"> ```\n> code\n\n[[in]] after quote\n": true,
	} {
		if got := strings.Contains(maskCode(in), "[[in]]"); got != kept {
			t.Errorf("maskCode(%q) keeps the link: %v", in, got)
		}
	}
}

func TestSearchLeavesHiddenTextOut(t *testing.T) {
	for in, want := range map[string]string{
		"<!-- a\n\nhidden\n-->\ntext":             "text",
		"<!--\n## Hidden\n- item\n-->\n\ntext":    "text",
		"text %%secret\n\nnote%%":                 "text",
		"text `<!--` a `-->`":                     "text <!-- a -->",
		"```x``` text":                            "x text",
		"a ^[lihat [tautan](https://a.b) lagi] b": "a b|lihat tautan lagi",
	} {
		s := searchSections(in)
		if len(s) != 1 || strings.Join(s[0].Blocks, "|") != want {
			t.Errorf("%q -> %q", in, s)
		}
	}
}

func TestEmptyContentWritesLists(t *testing.T) {
	out, _, err := runBuild(t, t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	if got := string(mustRead(t, filepath.Join(out, "search-index.json"))); got != "[]" {
		t.Errorf("search-index.json = %s", got)
	}
}

func TestKnowledgeMapRolesAndOutlines(t *testing.T) {
	root := tree(t, map[string]string{
		courseC:                       `{"id":"c"}`,
		"Semester-1/c/UTS/full.md":    "## A\n\nTeks.\n",
		"Semester-1/c/UTS/outline.md": "---\ntitle: O\n---\n\n## A\n\n<!-- nanti -->\n\n## Prasyarat dan lanjutan\n\n### Prasyarat\n\n- [Full](full.md)\n",
		"_knowledge-map/graph.json": `{"courses":[{"id":"c","topics":[{"id":"t","notes":["Semester-1/c/UTS/full","Semester-1/c/UTS/outline"]}]}],
		  "roles":[{"id":"soc","label":"SOC","topics":["c/t"]}]}`,
	})
	out, log, err := runBuild(t, root)
	if err != nil {
		t.Fatal(err, log)
	}
	km := readJSON[KnowledgeMap](t, filepath.Join(out, "knowledge-map.json"))
	if len(km.Roles) != 1 || km.Roles[0].Label != "SOC" || strings.Join(km.Roles[0].Topics, ",") != "c/t" {
		t.Errorf("roles = %+v", km.Roles)
	}
	if notes := km.Courses[0].Topics[0].Notes; len(notes) != 2 || notes[0].Outline || !notes[1].Outline {
		t.Errorf("notes = %+v", notes)
	}
}

func TestKnowledgeMapEdges(t *testing.T) {
	root := tree(t, map[string]string{"_knowledge-map/graph.json": `{"courses":[]}`})
	out, _, err := runBuild(t, root)
	if err != nil {
		t.Fatal(err)
	}
	if got := string(mustRead(t, filepath.Join(out, "knowledge-map.json"))); strings.Contains(got, "null") {
		t.Errorf("a missing list must become []: %s", got)
	}
	os.WriteFile(filepath.Join(root, "_knowledge-map/graph.json"), []byte(`{`), 0o644)
	var stderr bytes.Buffer
	if err := run([]string{root, out}, &stderr); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(filepath.Join(out, "knowledge-map.json")); !os.IsNotExist(err) {
		t.Error("an invalid graph.json must not leave the old map in place")
	}
}
