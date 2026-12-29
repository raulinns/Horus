package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
)

// The knowledge map comes from Horus-Content: _knowledge-map/graph.json, written by the learning-workflow
// skill (build_map.py). The build copies it to knowledge-map.json and replaces each topic's note paths with
// the ids and titles of the published notes, so the dashboard can open them. Without graph.json nothing is
// written and the dashboard hides the section.

type kmConcept struct {
	ID    string `json:"id"`
	Label string `json:"label"`
}

type kmNoteRef struct {
	ID    string `json:"id"`
	Title string `json:"title"`
	// Outline marks a note that has headings but no content yet.
	Outline bool `json:"outline,omitempty"`
}

// kmRole names the target topics of a job role; the reader adds their prerequisites.
type kmRole struct {
	ID     string   `json:"id"`
	Label  string   `json:"label"`
	Topics []string `json:"topics"`
}

type kmTopic struct {
	ID          string      `json:"id"`
	Label       string      `json:"label"`
	Phase       *string     `json:"phase"`
	PhaseSource string      `json:"phase_source"`
	Concepts    []kmConcept `json:"concepts"`
	NotePaths   []string    `json:"notes"`
	Notes       []kmNoteRef `json:"-"`
}

type kmCourse struct {
	ID       string    `json:"id"`
	Label    string    `json:"label"`
	Semester int       `json:"semester"`
	Domain   string    `json:"domain"`
	Topics   []kmTopic `json:"topics"`
}

type kmDomain struct {
	ID    string `json:"id"`
	Label string `json:"label"`
}

type kmRelation struct {
	From string `json:"from"`
	To   string `json:"to"`
	Text string `json:"text"`
}

type kmSource struct {
	Domains   []kmDomain   `json:"domains"`
	Courses   []kmCourse   `json:"courses"`
	Relations []kmRelation `json:"relations"`
	Roles     []kmRole     `json:"roles"`
}

// Output contract read by frontend/src/knowledge-map-model.ts.
type KnowledgeMapTopic struct {
	ID          string      `json:"id"`
	Label       string      `json:"label"`
	Phase       *string     `json:"phase"`
	PhaseSource string      `json:"phaseSource"`
	Concepts    []kmConcept `json:"concepts"`
	Notes       []kmNoteRef `json:"notes"`
}

type KnowledgeMapCourse struct {
	ID       string              `json:"id"`
	Label    string              `json:"label"`
	Semester int                 `json:"semester"`
	Domain   string              `json:"domain"`
	Topics   []KnowledgeMapTopic `json:"topics"`
}

type KnowledgeMap struct {
	Domains   []kmDomain           `json:"domains"`
	Courses   []KnowledgeMapCourse `json:"courses"`
	Relations []kmRelation         `json:"relations"`
	Roles     []kmRole             `json:"roles"`
}

// isOutline reports that a note has no text besides headings and its list of related notes.
func isOutline(body string) bool {
	related := false
	for _, line := range strings.Split(dropComments(body), "\n") {
		line = strings.TrimSpace(line)
		if strings.HasPrefix(line, "## ") {
			related = strings.EqualFold(strings.TrimSpace(line[3:]), "Prasyarat dan lanjutan")
		}
		if line != "" && !related && !anyHeadingRe.MatchString(line) {
			return false
		}
	}
	return true
}

func writeKnowledgeMap(s *scanner, o options) error {
	target := filepath.Join(o.out, "knowledge-map.json")
	raw, err := os.ReadFile(filepath.Join(o.content, "_knowledge-map", "graph.json"))
	var src kmSource
	if err == nil {
		if err = json.Unmarshal(raw, &src); err != nil {
			s.warn("_knowledge-map/graph.json: %v", err)
		}
	}
	if err != nil {
		// No usable map in this content tree: remove an old copy so the dashboard does not show stale data.
		if rmErr := os.Remove(target); rmErr != nil && !os.IsNotExist(rmErr) {
			return rmErr
		}
		return nil
	}
	byPath := map[string]*scanNote{}
	for _, n := range s.notes {
		rel, err := filepath.Rel(s.root, n.abs)
		if err != nil {
			continue
		}
		byPath[strings.TrimSuffix(filepath.ToSlash(rel), filepath.Ext(rel))] = n
	}
	out := KnowledgeMap{Domains: src.Domains, Relations: src.Relations, Roles: src.Roles, Courses: []KnowledgeMapCourse{}}
	if out.Domains == nil {
		out.Domains = []kmDomain{}
	}
	if out.Roles == nil {
		out.Roles = []kmRole{}
	}
	if out.Relations == nil {
		out.Relations = []kmRelation{}
	}
	for _, c := range src.Courses {
		course := KnowledgeMapCourse{ID: c.ID, Label: c.Label, Semester: c.Semester, Domain: c.Domain, Topics: []KnowledgeMapTopic{}}
		for _, t := range c.Topics {
			topic := KnowledgeMapTopic{ID: t.ID, Label: t.Label, Phase: t.Phase, PhaseSource: t.PhaseSource, Concepts: t.Concepts, Notes: []kmNoteRef{}}
			if topic.Concepts == nil {
				topic.Concepts = []kmConcept{}
			}
			for _, p := range t.NotePaths {
				n, ok := byPath[p]
				if !ok {
					s.warn("_knowledge-map: topic %s/%s names unpublished note %q", c.ID, t.ID, p)
					continue
				}
				topic.Notes = append(topic.Notes, kmNoteRef{ID: n.id, Title: n.data.Title, Outline: isOutline(n.data.Body)})
			}
			course.Topics = append(course.Topics, topic)
		}
		out.Courses = append(out.Courses, course)
	}
	return os.WriteFile(target, mustJSON(out), 0o644)
}
