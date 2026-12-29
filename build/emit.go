package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
)

const maxAsset = 512 * 1024 // largest image that is copied into the output, in bytes

var outputDirs = []string{"notes", "demos", "assets"}

var demoTitleRe = regexp.MustCompile("title\\s*:\\s*(?:\"([^\"]+)\"|'([^']+)'|`([^`]+)`)")

func build(o options, stderr io.Writer) error {
	warnings := 0
	s := &scanner{root: o.content, warn: func(format string, args ...any) {
		warnings++
		fmt.Fprintf(stderr, "warning: "+format+"\n", args...)
	}}
	folders := s.scan()
	if len(s.failures) > 0 {
		return fmt.Errorf("%s", strings.Join(s.failures, "; "))
	}

	// Duplicate ids fail the build: two notes must never share an address.
	byID := map[string]*scanNote{}
	var duplicates []string
	for _, n := range s.notes {
		if first, ok := byID[n.id]; ok {
			duplicates = append(duplicates, fmt.Sprintf("duplicate note id %q: %s and %s", n.id, s.rel(first.abs), s.rel(n.abs)))
			continue
		}
		byID[n.id] = n
	}
	if len(duplicates) > 0 {
		return fmt.Errorf("%s", strings.Join(duplicates, "; "))
	}

	// The directories stay in place between runs: a running Vite dev server stops seeing files in a directory that was recreated.
	o.written = map[string]bool{}
	for _, sub := range outputDirs {
		if err := os.MkdirAll(filepath.Join(o.out, sub), 0o755); err != nil {
			return err
		}
	}

	demos, err := copyDemos(s, o)
	if err != nil {
		return err
	}
	if err := resolve(s, o, demos); err != nil {
		return err
	}

	manifest := Manifest{Folders: folders, Notes: []NoteEntry{}}
	index := []SearchEntry{}
	for _, n := range s.notes {
		file, err := writeHashed(o, "notes", strings.ReplaceAll(n.id, "/", "__"), ".json", mustJSON(n.data))
		if err != nil {
			return err
		}
		n.entry.File = file
		manifest.Notes = append(manifest.Notes, n.entry)
		index = append(index, SearchEntry{ID: n.id, Title: n.data.Title, Tags: n.entry.Tags, Sections: searchSections(n.data.Body)})
	}
	attachSourceURLs(folders, o)
	if err := os.WriteFile(filepath.Join(o.out, "manifest.json"), mustJSON(manifest), 0o644); err != nil {
		return err
	}
	compact, err := json.Marshal(index)
	if err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(o.out, "search-index.json"), compact, 0o644); err != nil {
		return err
	}
	if err := writeKnowledgeMap(s, o); err != nil {
		return err
	}
	// Stale files go last, so the manifest on disk never names a missing file.
	if err := prune(o); err != nil {
		return err
	}
	fmt.Fprintf(stderr, "built %d notes, %d warnings\n", len(s.notes), warnings)
	return nil
}

func mustJSON(v any) []byte {
	raw, err := json.MarshalIndent(v, "", "  ")
	if err != nil {
		panic(err)
	}
	return append(raw, '\n')
}

// writeHashed writes content under a name that carries its hash, so the file can be cached for a year.
func writeHashed(o options, dir, name, ext string, content []byte) (string, error) {
	sum := sha256.Sum256(content)
	file := fmt.Sprintf("%s/%s.%s%s", dir, name, hex.EncodeToString(sum[:4]), ext)
	o.written[file] = true
	return file, os.WriteFile(filepath.Join(o.out, filepath.FromSlash(file)), content, 0o644)
}

// prune removes the output files that this run did not write.
func prune(o options) error {
	for _, sub := range outputDirs {
		entries, err := os.ReadDir(filepath.Join(o.out, sub))
		if err != nil {
			return err
		}
		for _, entry := range entries {
			if o.written[sub+"/"+entry.Name()] {
				continue
			}
			if err := os.RemoveAll(filepath.Join(o.out, sub, entry.Name())); err != nil {
				return err
			}
		}
	}
	return nil
}

type builtDemo struct {
	NoteDemo
	path string
}

func copyDemos(s *scanner, o options) (map[string]builtDemo, error) {
	built := map[string]builtDemo{}
	for _, d := range s.demos {
		key := d.scope + "/" + strings.ToLower(d.stem)
		if first, ok := built[key]; ok {
			s.warn("%s: demo has the same name as %s in one Course and was not published", s.rel(d.path), s.rel(first.path))
			continue
		}
		raw, err := os.ReadFile(d.path)
		if err != nil {
			s.warn("%s: cannot read demo: %v", s.rel(d.path), err)
			continue
		}
		file, err := writeHashed(o, "demos", pathSlug(d.scope+"-"+d.stem), ".js", raw)
		if err != nil {
			return nil, err
		}
		title := d.stem
		if m := demoTitleRe.FindSubmatch(raw); m != nil {
			title = string(m[1]) + string(m[2]) + string(m[3])
		}
		built[key] = builtDemo{NoteDemo{ID: "demo-" + pathSlug(d.stem), Title: title, URL: o.base + "/" + file}, d.path}
	}
	return built, nil
}

// resolve turns the references of each note into links, demos and assets.
func resolve(s *scanner, o options, demos map[string]builtDemo) error {
	type candidate struct{ id, course string }
	byKey := map[string][]candidate{}
	for _, n := range s.notes {
		for _, key := range []string{linkKey(n.rel), strings.ToLower(n.data.Title)} {
			byKey[key] = append(byKey[key], candidate{n.id, n.course})
		}
	}
	for _, n := range s.notes {
		seen := map[string]bool{}
		for _, ref := range references(n.masked) {
			if ref.Kind == "image" {
				if err := assetFor(s, o, n, ref.Target); err != nil {
					return err
				}
				continue
			}
			if seen[ref.Kind+ref.Target] {
				continue
			}
			seen[ref.Kind+ref.Target] = true
			if ref.Kind == "demo" {
				stem := strings.TrimSuffix(path.Base(ref.Target), path.Ext(ref.Target))
				d, ok := demos[n.demoScope+"/"+strings.ToLower(stem)]
				if !ok {
					n.data.Links = append(n.data.Links, NoteLink{Target: ref.Target, Missing: true})
					s.warn("%s: broken demo link %q", s.rel(n.abs), ref.Target)
					continue
				}
				n.data.Links = append(n.data.Links, NoteLink{Target: ref.Target, Demo: d.ID})
				if !slices.Contains(n.data.Demos, d.NoteDemo) {
					n.data.Demos = append(n.data.Demos, d.NoteDemo)
				}
				continue
			}
			var same, other []candidate
			seenID := map[string]bool{}
			matches := byKey[strings.ToLower(decode(ref.Target))] // a title may hold a slash
			if len(matches) == 0 {
				matches = byKey[linkKey(ref.Target)]
			}
			for _, c := range matches {
				if seenID[c.id] {
					continue
				}
				seenID[c.id] = true
				if c.course == n.course {
					same = append(same, c)
				} else {
					other = append(other, c)
				}
			}
			pick := same
			if len(pick) == 0 {
				pick = other
			}
			if len(pick) == 0 {
				s.warn("%s: broken link %q", s.rel(n.abs), ref.Target)
				n.data.Links = append(n.data.Links, NoteLink{Target: ref.Target, Missing: true})
				continue
			}
			if len(pick) > 1 {
				s.warn("%s: link %q matches %d notes; using %s", s.rel(n.abs), ref.Target, len(pick), pick[0].id)
			}
			n.data.Links = append(n.data.Links, NoteLink{Target: ref.Target, ID: pick[0].id})
		}
	}
	return nil
}

// assetFor copies a small image beside the note into assets/ and records its URL under the name the note uses.
func assetFor(s *scanner, o options, n *scanNote, target string) error {
	if _, done := n.data.Assets[target]; done {
		return nil
	}
	decoded := decode(target)
	if strings.Contains(decoded, "..") || filepath.IsAbs(decoded) {
		n.data.Warnings = append(n.data.Warnings, fmt.Sprintf("Image %q is outside the note folder and was skipped.", target))
		return nil
	}
	// A note names an image relative to itself or to its assessment folder.
	var file string
	var info os.FileInfo
	for _, dir := range []string{filepath.Dir(n.abs), n.base} {
		candidate := filepath.Join(dir, filepath.FromSlash(decoded))
		if i, err := os.Lstat(candidate); err == nil && i.Mode().IsRegular() {
			file, info = candidate, i
			break
		}
	}
	if info == nil {
		n.data.Warnings = append(n.data.Warnings, fmt.Sprintf("Image %q was not found.", target))
		s.warn("%s: image %q not found", s.rel(n.abs), target)
		return nil
	}
	if info.Size() > maxAsset {
		n.data.Warnings = append(n.data.Warnings, fmt.Sprintf("Image %q is larger than %d kB and was not published.", target, maxAsset/1024))
		s.warn("%s: image %q is %d bytes; not copied", s.rel(n.abs), target, info.Size())
		return nil
	}
	raw, err := os.ReadFile(file)
	if err != nil {
		n.data.Warnings = append(n.data.Warnings, fmt.Sprintf("Image %q could not be read.", target))
		s.warn("%s: cannot read image %q: %v", s.rel(n.abs), target, err)
		return nil
	}
	name, err := writeHashed(o, "assets", "img", filepath.Ext(file), raw)
	if err != nil {
		return err
	}
	n.data.Assets[target] = o.base + "/" + name
	return nil
}

// attachSourceURLs replaces the vault-relative path kept by the scanner with the raw GitHub URL.
func attachSourceURLs(list []*FolderNode, o options) {
	for _, f := range list {
		for i := range f.Sources {
			parts := strings.Split(f.Sources[i].URL, "/")
			for j := range parts {
				parts[j] = url.PathEscape(parts[j])
			}
			f.Sources[i].URL = fmt.Sprintf("https://raw.githubusercontent.com/%s/%s/%s", o.repo, url.PathEscape(o.ref), strings.Join(parts, "/"))
		}
		attachSourceURLs(f.Children, o)
	}
}
