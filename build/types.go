package main

// JSON contract read by the viewer (frontend/src/content-types.ts).

type SourceEntry struct {
	Name string `json:"name"`
	Size int64  `json:"size"`
	URL  string `json:"url"`
}

type FolderNode struct {
	ID         string        `json:"id"`
	Name       string        `json:"name"`
	Kind       string        `json:"kind"`
	NoteCount  int           `json:"noteCount"`
	Children   []*FolderNode `json:"children"`
	Sources    []SourceEntry `json:"sources,omitempty"`
	ShortcutOf string        `json:"shortcutOf,omitempty"`
}

type NoteEntry struct {
	ID       string   `json:"id"`
	FolderID string   `json:"folderId"`
	Path     string   `json:"path"`
	Title    string   `json:"title"`
	Tags     []string `json:"tags"`
	Type     string   `json:"type"`
	Updated  string   `json:"updated"`
	File     string   `json:"file"`
}

type Manifest struct {
	Folders []*FolderNode `json:"folders"`
	Notes   []NoteEntry   `json:"notes"`
}

type NoteLink struct {
	Target  string `json:"target"`
	ID      string `json:"id,omitempty"`
	Demo    string `json:"demo,omitempty"`
	Missing bool   `json:"missing"`
}

type NoteDemo struct {
	ID    string `json:"id"`
	Title string `json:"title"`
	URL   string `json:"url"`
}

type Heading struct {
	Level int    `json:"level"`
	Title string `json:"title"`
	Slug  string `json:"slug"`
}

type NoteData struct {
	ID          string            `json:"id"`
	Title       string            `json:"title"`
	Frontmatter map[string]any    `json:"frontmatter"`
	Outline     []Heading         `json:"outline"`
	Body        string            `json:"body"`
	Links       []NoteLink        `json:"links"`
	Assets      map[string]string `json:"assets"`
	Demos       []NoteDemo        `json:"demos"`
	Warnings    []string          `json:"warnings"`
}

// SearchSection is one heading of a note with the text blocks below it; the first one has no slug when text precedes every heading.
type SearchSection struct {
	Slug   string   `json:"slug"`
	Title  string   `json:"title"`
	Blocks []string `json:"blocks"`
}

type SearchEntry struct {
	ID       string          `json:"id"`
	Title    string          `json:"title"`
	Tags     []string        `json:"tags"`
	Sections []SearchSection `json:"sections"`
}
