package main

import (
	"encoding/json"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"slices"
	"sort"
	"strings"
	"time"
)

var assessments = map[string]string{"uts": "UTS", "uas": "UAS", "praktikum": "Praktikum", "tugas-besar": "Tugas-Besar", "others": "Others"}
var assessmentOrder = []string{"UTS", "UAS", "Praktikum", "Tugas-Besar", "Others"}
var ignoredDirs = map[string]bool{"node_modules": true, "__pycache__": true, "target": true, "dist": true, "build": true, "Tubes": true, "Tugas-Kecil": true, "PR": true, "project": true, "work": true}
var latexTemp = regexp.MustCompile(`(?i)\.(aux|log|out|toc|fls|fdb_latexmk|synctex\.gz|bbl|blg)$`)

type folderJSON struct {
	ID      string   `json:"id"`
	Name    string   `json:"name"`
	Publish *bool    `json:"publish"`
	AlsoIn  []string `json:"alsoIn"`
	Order   struct {
		Materials []string `json:"materials"`
	} `json:"order"`
}

type demoFile struct {
	scope, stem, path string // scope is the Course or Topic that the demo belongs to
}

// scanNote is a Markdown file found in the tree, before links are resolved.
type scanNote struct {
	id, folderID, course, rel, abs, base string
	demoScope                            string
	data                                 NoteData
	entry                                NoteEntry
	masked                               string
}

type scanner struct {
	root     string
	warn     func(format string, args ...any)
	notes    []*scanNote
	demos    []demoFile
	failures []string
}

func (s *scanner) readFolderJSON(dir string) (folderJSON, bool) {
	var f folderJSON
	raw, err := os.ReadFile(filepath.Join(dir, "folder.json"))
	if err != nil {
		return f, false
	}
	if err := json.Unmarshal(raw, &f); err != nil {
		// The file may hold "publish": false, so a guess could publish hidden notes.
		s.fail("invalid folder.json in %s: %v", s.rel(dir), err)
		return f, false
	}
	return f, true
}

func hidden(f folderJSON) bool { return f.Publish != nil && !*f.Publish }

// fail records an error that stops the build after the scan. A folder is read more than once, so repeats are dropped.
func (s *scanner) fail(format string, args ...any) {
	if text := fmt.Sprintf(format, args...); !slices.Contains(s.failures, text) {
		s.failures = append(s.failures, text)
	}
}

func (s *scanner) rel(p string) string {
	r, _ := filepath.Rel(s.root, p)
	return filepath.ToSlash(r)
}

// skipDir applies the publish rules: no dot or underscore names, build artifacts, working repositories, nested git repos.
func skipDir(dir, name string) bool {
	if strings.HasPrefix(name, ".") || strings.HasPrefix(name, "_") || ignoredDirs[name] || strings.HasPrefix(name, "Praktikum-") || strings.HasPrefix(name, "Tubes-") {
		return true
	}
	_, err := os.Lstat(filepath.Join(dir, ".git"))
	return err == nil
}

func (s *scanner) entries(dir string) []fs.DirEntry {
	list, err := os.ReadDir(dir)
	if err != nil {
		s.warn("%s: cannot read directory: %v", s.rel(dir), err)
	}
	return list // sorted by name
}

// walk visits files under dir, honouring the publish rules. Symbolic links are never followed.
func (s *scanner) walk(dir string, visit func(abs string, entry fs.DirEntry)) {
	for _, e := range s.entries(dir) {
		abs := filepath.Join(dir, e.Name())
		switch {
		case e.Type()&fs.ModeSymlink != 0:
		case e.IsDir():
			if skipDir(abs, e.Name()) {
				continue
			}
			if f, _ := s.readFolderJSON(abs); !hidden(f) {
				s.walk(abs, visit)
			}
		default:
			visit(abs, e)
		}
	}
}

func fixedTop() []*FolderNode {
	tops := []*FolderNode{{ID: "extracurricular", Name: "Extracurricular", Kind: "extracurricular", Children: []*FolderNode{}}}
	for i := 1; i <= 8; i++ {
		tops = append(tops, &FolderNode{ID: fmt.Sprintf("semester-%d", i), Name: fmt.Sprintf("Semester %d", i), Kind: "semester", Children: []*FolderNode{}})
	}
	return tops
}

type shortcut struct{ semester, courseFolder string }

func (s *scanner) scan() []*FolderNode {
	tops := fixedTop()
	var shortcuts []shortcut
	for _, top := range tops {
		var dir string
		for _, e := range s.entries(s.root) {
			if e.IsDir() && e.Type()&fs.ModeSymlink == 0 && pathSlug(e.Name()) == top.ID {
				dir = filepath.Join(s.root, e.Name())
			}
		}
		if dir == "" {
			continue
		}
		if top.Kind == "extracurricular" {
			s.topic(top, dir, top.ID, "")
			continue
		}
		for _, e := range s.entries(dir) {
			abs := filepath.Join(dir, e.Name())
			if !e.IsDir() || e.Type()&fs.ModeSymlink != 0 || skipDir(abs, e.Name()) {
				continue
			}
			if course := s.course(top, abs, &shortcuts); course != nil {
				top.Children = append(top.Children, course)
			}
		}
	}
	byID := map[string]*FolderNode{}
	var index func(list []*FolderNode)
	index = func(list []*FolderNode) {
		for _, n := range list {
			if byID[n.ID] != nil {
				s.fail("duplicate folder id %q (%s and %s)", n.ID, byID[n.ID].Name, n.Name)
			}
			byID[n.ID] = n
			index(n.Children)
		}
	}
	index(tops)
	for _, sc := range shortcuts {
		target, host := byID[sc.courseFolder], byID[sc.semester]
		if host == nil || target == nil {
			s.warn("alsoIn: %s cannot be placed in %q", sc.courseFolder, sc.semester)
			continue
		}
		node := &FolderNode{ID: sc.semester + "/" + strings.SplitN(sc.courseFolder, "/", 2)[1], Name: target.Name, Kind: "course", NoteCount: target.NoteCount, Children: []*FolderNode{}, ShortcutOf: target.ID}
		index([]*FolderNode{node})
		host.Children = append(host.Children, node)
	}
	for _, top := range tops {
		sortNodes(top.Children)
	}
	return tops
}

func sortNodes(list []*FolderNode) {
	sort.SliceStable(list, func(i, j int) bool { return list[i].ID < list[j].ID })
}

func (s *scanner) course(semester *FolderNode, dir string, shortcuts *[]shortcut) *FolderNode {
	f, ok := s.readFolderJSON(dir)
	if hidden(f) {
		return nil
	}
	base := filepath.Base(dir)
	if !ok || f.ID == "" {
		s.warn("%s: folder.json is missing or has no id; using the folder name", s.rel(dir))
		f.ID = pathSlug(base)
	}
	if f.Name == "" {
		f.Name = strings.ReplaceAll(base, "-", " ")
	}
	node := &FolderNode{ID: semester.ID + "/" + f.ID, Name: f.Name, Kind: "course", Children: []*FolderNode{}}
	for _, name := range assessmentOrder {
		adir := ""
		for _, e := range s.entries(dir) {
			if e.IsDir() && e.Type()&fs.ModeSymlink == 0 && assessments[strings.ToLower(e.Name())] == name {
				adir = filepath.Join(dir, e.Name())
			}
		}
		if adir == "" {
			continue
		}
		if child := s.assessment(node, f, name, adir); child != nil {
			node.Children = append(node.Children, child)
			node.NoteCount += child.NoteCount
		}
	}
	if node.NoteCount == 0 {
		return nil
	}
	node.Sources = s.sources(filepath.Join(dir, "Materi"))
	for _, also := range f.AlsoIn {
		*shortcuts = append(*shortcuts, shortcut{semester: also, courseFolder: node.ID})
	}
	semester.NoteCount += node.NoteCount
	return node
}

func (s *scanner) assessment(course *FolderNode, f folderJSON, name, dir string) *FolderNode {
	notesDir := dir
	if name == "Praktikum" || name == "Tugas-Besar" {
		notesDir = filepath.Join(dir, "Catatan") // working repositories beside Catatan are never read
		if info, err := os.Stat(notesDir); err != nil || !info.IsDir() {
			return nil
		}
	}
	for _, d := range []string{dir, notesDir} {
		if f, _ := s.readFolderJSON(d); hidden(f) {
			return nil
		}
	}
	node := &FolderNode{ID: course.ID + "/" + pathSlug(name), Name: name, Kind: "assessment", Children: []*FolderNode{}}
	courseID := strings.TrimPrefix(course.ID, strings.SplitN(course.ID, "/", 2)[0]+"/")
	order := s.order(notesDir, dir)
	var found []*scanNote
	s.walk(notesDir, func(abs string, e fs.DirEntry) {
		lower := strings.ToLower(e.Name())
		switch {
		case strings.HasSuffix(lower, ".md"):
			note := s.noteFile(abs, filepath.ToSlash(mustRel(notesDir, abs)), courseID+"/"+pathSlug(name), node.ID, courseID)
			note.base, note.demoScope = notesDir, courseID
			found = append(found, note)
		case strings.HasSuffix(lower, ".js") && strings.Contains(filepath.ToSlash(abs), "/demos/"):
			s.demos = append(s.demos, demoFile{scope: courseID, stem: strings.TrimSuffix(e.Name(), filepath.Ext(e.Name())), path: abs})
		}
	})
	sortByOrder(found, order)
	s.notes = append(s.notes, found...)
	node.NoteCount = len(found)
	if node.NoteCount == 0 {
		return nil
	}
	return node
}

func mustRel(base, p string) string { r, _ := filepath.Rel(base, p); return r }

// order reads order.materials of the folder.json in the notes directory or its assessment directory.
func (s *scanner) order(dirs ...string) map[string]int {
	for _, d := range dirs {
		if f, ok := s.readFolderJSON(d); ok && len(f.Order.Materials) > 0 {
			rank := map[string]int{}
			for i, stem := range f.Order.Materials {
				rank[stem] = i
			}
			return rank
		}
	}
	return nil
}

func sortByOrder(notes []*scanNote, rank map[string]int) {
	stem := func(n *scanNote) string { return strings.TrimSuffix(filepath.Base(n.rel), filepath.Ext(n.rel)) }
	sort.SliceStable(notes, func(i, j int) bool {
		ri, iok := rank[stem(notes[i])]
		rj, jok := rank[stem(notes[j])]
		if iok != jok {
			return iok
		}
		if iok && ri != rj {
			return ri < rj
		}
		return notes[i].rel < notes[j].rel
	})
}

// topic reads one Extracurricular folder. demoScope is the id of the nearest Topic above it, "" at the top.
func (s *scanner) topic(node *FolderNode, dir, id, demoScope string) {
	root := id == "extracurricular"
	if _, ok := s.readFolderJSON(dir); ok || demoScope == "" {
		demoScope = id
	}
	var found []*scanNote
	// A materials folder belongs to the Topic above it: its notes name images relative to that Topic.
	base := dir
	if parent := filepath.Dir(dir); filepath.Base(dir) == "materials" {
		if _, ok := s.readFolderJSON(parent); ok {
			base = parent
		}
	}
	for _, e := range s.entries(dir) {
		abs := filepath.Join(dir, e.Name())
		if e.Type()&fs.ModeSymlink != 0 {
			continue
		}
		if e.IsDir() {
			if skipDir(abs, e.Name()) {
				continue
			}
			f, _ := s.readFolderJSON(abs)
			if hidden(f) {
				continue
			}
			child := &FolderNode{ID: id + "/" + pathSlug(e.Name()), Name: strings.ReplaceAll(e.Name(), "-", " "), Kind: "topic", Children: []*FolderNode{}}
			if f.Name != "" {
				child.Name = f.Name
			}
			s.topic(child, abs, child.ID, demoScope)
			if child.NoteCount > 0 {
				node.Children = append(node.Children, child)
				node.NoteCount += child.NoteCount
			}
		} else if strings.HasSuffix(strings.ToLower(e.Name()), ".md") {
			note := s.noteFile(abs, e.Name(), id, id, "")
			note.base, note.demoScope = base, demoScope
			found = append(found, note)
		} else if strings.HasSuffix(strings.ToLower(e.Name()), ".js") && strings.Contains(filepath.ToSlash(abs), "/demos/") {
			s.demos = append(s.demos, demoFile{scope: demoScope, stem: strings.TrimSuffix(e.Name(), filepath.Ext(e.Name())), path: abs})
		}
	}
	if len(found) > 0 {
		if _, ok := s.readFolderJSON(dir); !ok && !root && base == dir {
			s.warn("%s: Topic holds notes but has no folder.json", s.rel(dir))
		}
		sortByOrder(found, s.order(dir, base))
		s.notes = append(s.notes, found...)
		node.NoteCount += len(found)
	}
	sortNodes(node.Children)
}

func (s *scanner) sources(dir string) []SourceEntry {
	var list []SourceEntry
	if _, err := os.Stat(dir); os.IsNotExist(err) {
		return nil
	}
	s.walk(dir, func(abs string, e fs.DirEntry) {
		if latexTemp.MatchString(e.Name()) {
			return
		}
		info, err := e.Info()
		if err != nil {
			return
		}
		list = append(list, SourceEntry{Name: filepath.ToSlash(mustRel(dir, abs)), Size: info.Size(), URL: s.rel(abs)})
	})
	return list
}

func (s *scanner) noteFile(abs, rel, idPrefix, folderID, course string) *scanNote {
	raw, err := os.ReadFile(abs)
	n := &scanNote{folderID: folderID, course: course, rel: rel, abs: abs}
	if err != nil {
		s.warn("%s: cannot read note: %v", s.rel(abs), err)
	}
	slug := pathSlug(strings.TrimSuffix(rel, filepath.Ext(rel)))
	n.id = idPrefix + "/" + slug
	parsed := splitFrontmatter(string(raw))
	n.masked = maskCode(parsed.Body)
	n.data = NoteData{ID: n.id, Frontmatter: parsed.Frontmatter, Body: parsed.Body, Outline: outline(n.masked), Links: []NoteLink{}, Assets: map[string]string{}, Demos: []NoteDemo{}, Warnings: []string{}}
	if parsed.Warning != "" {
		n.data.Warnings = append(n.data.Warnings, parsed.Warning)
		s.warn("%s: %s", s.rel(abs), parsed.Warning)
	}
	title := strings.TrimSpace(scalarText(parsed.Frontmatter["title"]))
	if title == "" {
		title = firstH1(n.masked)
	}
	if title == "" {
		title = strings.TrimSuffix(filepath.Base(rel), filepath.Ext(rel))
	}
	n.data.Title = title
	typ := "material"
	for _, key := range []string{"type", "folder_section"} {
		if v, ok := parsed.Frontmatter[key].(string); ok && v != "" {
			typ = v
			break
		}
	}
	n.entry = NoteEntry{ID: n.id, FolderID: folderID, Path: s.rel(abs), Title: title, Tags: tags(parsed.Frontmatter["tags"]), Type: typ, Updated: scalarText(parsed.Frontmatter["updated"])}
	return n
}

// scalarText gives the text of a frontmatter value: YAML reads "title: 2024" as a number. Lists and maps give "".
func scalarText(value any) string {
	switch v := value.(type) {
	case string:
		return v
	case time.Time:
		return v.Format("2006-01-02")
	case int, int64, uint64, float64, bool:
		return fmt.Sprint(v)
	}
	return ""
}

func tags(value any) []string {
	var raw []string
	switch v := value.(type) {
	case []any:
		for _, item := range v {
			raw = append(raw, scalarText(item))
		}
	default:
		raw = regexp.MustCompile(`[,\s]+`).Split(scalarText(v), -1)
	}
	seen := map[string]bool{}
	list := []string{}
	for _, t := range raw {
		t = strings.TrimSpace(strings.TrimPrefix(strings.TrimSpace(t), "#"))
		if t != "" && !seen[t] {
			seen[t] = true
			list = append(list, t)
		}
	}
	return list
}
