package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
	"time"
)

var update = flag.Bool("update", false, "rewrite golden files")

func runBuild(t *testing.T, content string) (out string, log string, err error) {
	t.Helper()
	out = t.TempDir()
	var stderr bytes.Buffer
	err = run([]string{content, out}, &stderr)
	return out, stderr.String(), err
}

func readJSON[T any](t *testing.T, path string) T {
	t.Helper()
	raw := mustRead(t, path)
	var v T
	if e := json.Unmarshal(raw, &v); e != nil {
		t.Fatal(e)
	}
	return v
}

func golden(t *testing.T, name string, got []byte) {
	t.Helper()
	path := filepath.Join("testdata", "golden", name)
	if *update {
		os.MkdirAll(filepath.Dir(path), 0o755)
		os.WriteFile(path, got, 0o644)
	}
	want, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if string(want) != string(got) {
		t.Errorf("%s differs from golden (run go test -update)\n%s", name, got)
	}
}

func TestValidTree(t *testing.T) {
	out, log, err := runBuild(t, "testdata/valid")
	if err != nil {
		t.Fatal(err)
	}
	m := readJSON[Manifest](t, filepath.Join(out, "manifest.json"))
	if !strings.Contains(log, "folder.json is missing") {
		t.Error("missing folder.json should warn")
	}
	if !strings.Contains(log, "Invalid YAML frontmatter") {
		t.Error("bad frontmatter should warn and not stop the build")
	}
	if !strings.Contains(log, `broken link "gone"`) {
		t.Errorf("broken link should be reported:\n%s", log)
	}
	// The golden files hold the folders, assessments, sources, shortcut, links, demos and warnings.
	golden(t, "manifest.json", mustRead(t, filepath.Join(out, "manifest.json")))
	var alpha NoteEntry
	for _, n := range m.Notes {
		if n.ID == "test-course/uts/alpha" {
			alpha = n
		}
	}
	golden(t, "alpha.json", mustRead(t, filepath.Join(out, alpha.File)))
}

func mustRead(t *testing.T, p string) []byte {
	t.Helper()
	raw, err := os.ReadFile(p)
	if err != nil {
		t.Fatal(err)
	}
	return raw
}

func TestAssetFileIsWritten(t *testing.T) {
	out, _, err := runBuild(t, "testdata/valid")
	if err != nil {
		t.Fatal(err)
	}
	m := readJSON[Manifest](t, filepath.Join(out, "manifest.json"))
	var file string
	for _, n := range m.Notes {
		if n.ID == "test-course/uts/alpha" {
			file = n.File
		}
	}
	note := readJSON[NoteData](t, filepath.Join(out, file))
	if url := note.Assets["diagrams/dot.svg"]; !strings.HasPrefix(url, "/content/assets/") {
		t.Errorf("asset = %q", url)
	} else if _, err := os.Stat(filepath.Join(out, strings.TrimPrefix(url, "/content/"))); err != nil {
		t.Error("asset file not copied")
	}
}

func TestSearchIndexAndNoBinaries(t *testing.T) {
	out, _, err := runBuild(t, "testdata/valid")
	if err != nil {
		t.Fatal(err)
	}
	index := readJSON[[]SearchEntry](t, filepath.Join(out, "search-index.json"))
	var alpha SearchEntry
	for _, e := range index {
		if e.ID == "test-course/uts/alpha" {
			alpha = e
		}
	}
	text := fmt.Sprint(alpha.Sections)
	if alpha.Title != "Alpha note" || len(alpha.Sections) != 3 || !strings.Contains(text, "Intro with") || strings.Contains(text, "not-a-link") {
		t.Errorf("alpha = %+v", alpha)
	}
	filepath.Walk(out, func(p string, info os.FileInfo, _ error) error {
		if strings.HasSuffix(p, ".pdf") {
			t.Errorf("binary copied: %s", p)
		}
		return nil
	})
}

func TestRebuildKeepsDirectoriesAndDropsStaleFiles(t *testing.T) {
	content := t.TempDir()
	dir := filepath.Join(content, "Semester-1", "c", "UTS", "materials")
	os.MkdirAll(dir, 0o755)
	os.WriteFile(filepath.Join(content, "Semester-1", "c", "folder.json"), []byte(`{"id":"c","name":"Course"}`), 0o644)
	note := filepath.Join(dir, "note.md")
	out := t.TempDir()
	buildOnce := func(body string) (os.FileInfo, []string) {
		os.WriteFile(note, []byte(body), 0o644)
		var stderr bytes.Buffer
		if err := run([]string{content, out}, &stderr); err != nil {
			t.Fatal(err, stderr.String())
		}
		info, err := os.Stat(filepath.Join(out, "notes"))
		if err != nil {
			t.Fatal(err)
		}
		files, _ := filepath.Glob(filepath.Join(out, "notes", "*"))
		return info, files
	}
	firstDir, first := buildOnce("## One\n")
	secondDir, second := buildOnce("## Two\n")
	if !os.SameFile(firstDir, secondDir) {
		t.Error("the notes directory was recreated")
	}
	if len(first) != 1 || len(second) != 1 || first[0] == second[0] {
		t.Errorf("expected one new hashed note and no stale one, got %v then %v", first, second)
	}
}

func TestDuplicateIDFails(t *testing.T) {
	_, _, err := runBuild(t, "testdata/duplicate")
	if err == nil || !strings.Contains(err.Error(), "duplicate note id") {
		t.Fatalf("err = %v", err)
	}
}

func TestSlugContract(t *testing.T) {
	cases := readJSON[[]struct{ Heading, Slug string }](t, "../shared/link-contract.json")
	for _, c := range cases {
		if got := headingSlug(c.Heading); got != c.Slug {
			t.Errorf("headingSlug(%q) = %q, want %q", c.Heading, got, c.Slug)
		}
	}
}

func TestThousandNotesBudget(t *testing.T) {
	root := t.TempDir()
	for c := 0; c < 20; c++ {
		dir := filepath.Join(root, "Semester-4", fmt.Sprintf("IF%04d_Course", c), "UTS")
		os.MkdirAll(dir, 0o755)
		os.WriteFile(filepath.Join(dir, "..", "folder.json"), []byte(fmt.Sprintf(`{"id":"c%d","name":"Course %d"}`, c, c)), 0o644)
		for n := 0; n < 50; n++ {
			body := fmt.Sprintf("---\ntitle: Note %d\ntags: [t%d]\nupdated: 2026-01-01\n---\n## Heading\nSee [[note-%d]].\n%s\n", n, n%5, (n+1)%50, strings.Repeat("Some text for search. ", 60))
			os.WriteFile(filepath.Join(dir, fmt.Sprintf("note-%d.md", n)), []byte(body), 0o644)
		}
	}
	start := time.Now()
	out, _, err := runBuild(t, root)
	if err != nil {
		t.Fatal(err)
	}
	if took := time.Since(start); took > 5*time.Second {
		t.Errorf("1,000 notes took %v", took)
	}
	m := readJSON[Manifest](t, filepath.Join(out, "manifest.json"))
	if len(m.Notes) != 1000 {
		t.Fatalf("notes = %d", len(m.Notes))
	}
	if size := len(mustRead(t, filepath.Join(out, "manifest.json"))); size > 600*1024 {
		t.Errorf("manifest is %d bytes", size)
	}
}

func TestWorkAreasAreNotPublished(t *testing.T) {
	content := t.TempDir()
	course := filepath.Join(content, "Semester-1", "c")
	for _, dir := range []string{"UAS/materials", "UAS/project", "UAS/work"} {
		os.MkdirAll(filepath.Join(course, dir), 0o755)
	}
	os.WriteFile(filepath.Join(course, "folder.json"), []byte(`{"id":"c","name":"Course"}`), 0o644)
	os.WriteFile(filepath.Join(course, "UAS", "materials", "note.md"), []byte("## One\n"), 0o644)
	os.WriteFile(filepath.Join(course, "UAS", "project", "PROJECT_LOG.md"), []byte("## Log\n"), 0o644)
	os.WriteFile(filepath.Join(course, "UAS", "work", "draft.md"), []byte("## Draft\n"), 0o644)
	out, log, err := runBuild(t, content)
	if err != nil {
		t.Fatal(err, log)
	}
	files, _ := filepath.Glob(filepath.Join(out, "notes", "*"))
	if len(files) != 1 {
		t.Errorf("only materials/note.md should be published, got %v", files)
	}
}

func TestTopicMaterialsUseTheTopicAsImageBase(t *testing.T) {
	content := t.TempDir()
	topic := filepath.Join(content, "Extracurricular", "IT", "Security")
	loose := filepath.Join(content, "Extracurricular", "Loose")
	for _, dir := range []string{topic, loose} {
		for _, sub := range []string{"materials", "diagrams"} {
			os.MkdirAll(filepath.Join(dir, sub), 0o755)
		}
		os.WriteFile(filepath.Join(dir, "materials", "note.md"), []byte("## One\n\n![Dot](diagrams/dot.svg)\n"), 0o644)
		os.WriteFile(filepath.Join(dir, "diagrams", "dot.svg"), []byte("<svg/>"), 0o644)
	}
	os.WriteFile(filepath.Join(topic, "folder.json"), []byte(`{"name":"Security"}`), 0o644)
	out, log, err := runBuild(t, content)
	if err != nil {
		t.Fatal(err, log)
	}
	// Without folder.json the parent is not a Topic, so its files stay out of reach.
	if !strings.Contains(log, `Loose/materials/note.md: image "diagrams/dot.svg" not found`) {
		t.Errorf("image outside a Topic should warn:\n%s", log)
	}
	for _, n := range readJSON[Manifest](t, filepath.Join(out, "manifest.json")).Notes {
		if n.ID != "extracurricular/it/security/materials/note" {
			continue
		}
		if url := readJSON[NoteData](t, filepath.Join(out, n.File)).Assets["diagrams/dot.svg"]; !strings.Contains(url, "/assets/img.") {
			t.Errorf("asset url = %q", url)
		}
		return
	}
	t.Error("note id of the materials folder changed")
}

func TestKnowledgeMapResolvesNotes(t *testing.T) {
	content := t.TempDir()
	course := filepath.Join(content, "Semester-1", "c")
	os.MkdirAll(filepath.Join(course, "UAS", "materials"), 0o755)
	os.WriteFile(filepath.Join(course, "folder.json"), []byte(`{"id":"c","name":"Course"}`), 0o644)
	os.WriteFile(filepath.Join(course, "UAS", "materials", "note.md"), []byte("---\ntitle: Catatan Satu\n---\n## One\n"), 0o644)
	os.MkdirAll(filepath.Join(content, "_knowledge-map"), 0o755)
	graph := `{"domains":[{"id":"d","label":"D"}],"courses":[{"id":"c1","label":"C1 Course","semester":1,"domain":"d","topics":[
	  {"id":"t","label":"Topik","phase":"UAS","phase_source":"notes","concepts":[{"id":"k","label":"Konsep"}],
	   "notes":["Semester-1/c/UAS/materials/note","Semester-1/c/UAS/materials/missing"]}]}],
	  "relations":[{"from":"c1/t.k","to":"c1/t.k","text":"x"}]}`
	os.WriteFile(filepath.Join(content, "_knowledge-map", "graph.json"), []byte(graph), 0o644)
	out, log, err := runBuild(t, content)
	if err != nil {
		t.Fatal(err, log)
	}
	km := readJSON[KnowledgeMap](t, filepath.Join(out, "knowledge-map.json"))
	notes := km.Courses[0].Topics[0].Notes
	if len(notes) != 1 || notes[0].Title != "Catatan Satu" || !strings.HasSuffix(notes[0].ID, "note") {
		t.Errorf("topic notes = %+v", notes)
	}
	if !strings.Contains(log, "unpublished note") {
		t.Errorf("missing note should warn, log: %s", log)
	}
	os.RemoveAll(filepath.Join(content, "_knowledge-map"))
	var stderr bytes.Buffer
	if err := run([]string{content, out}, &stderr); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(filepath.Join(out, "knowledge-map.json")); !os.IsNotExist(err) {
		t.Errorf("knowledge-map.json should be removed when graph.json is gone")
	}
}

func TestSearchSections(t *testing.T) {
	body := strings.Join([]string{
		"Lead **bold** and ==marked== text", "on two lines.", "",
		"## Uji $\\sigma$ dan `me_cleaner`", "",
		"- first [link](a.md) term^[Side *note*.]", "- ## Inner", "- a*b **c *d* e**", "- second [[note|alias]]", "",
		"| A | B |", "| --- | --- |", "| `x \\| y` | $\\sigma_1^{2}$ |", "",
		"> [!note]- Penjelasan", "> Folded *text* with $\\frac{1}{2}$ kept.", ">", "> $$", "> hidden", "> $$", "",
		"> ```sql", "> SELECT hidden", "> ```", "",
		"### Contoh dan Maknanya", "", "Contoh &amp; isi 2 * 3.", "",
		"## Sama", "", "satu", "", "## Sama", "", "dua", "", "dua",
	}, "\n")
	want := []SearchSection{
		{"", "", []string{"Lead bold and marked text on two lines."}},
		{"uji-sigma-dan-mecleaner", "Uji sigma dan me_cleaner", []string{"first link term", "Side note."}},
		{"inner", "Inner", []string{"a*b c d e", "second alias", "A · B", "x | y · sigma12", "Penjelasan", "Folded text with … kept.", "Contoh & isi 2 * 3."}},
		{"sama", "Sama", []string{"satu"}},
		{"sama-2", "Sama", []string{"dua"}},
	}
	if got := searchSections(body); !reflect.DeepEqual(got, want) {
		t.Errorf("got  %q\nwant %q", got, want)
	}
}
