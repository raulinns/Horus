package main

import (
	"net/url"
	"path"
	"regexp"
	"strconv"
	"strings"

	"gopkg.in/yaml.v3"
)

var (
	frontmatterRe = regexp.MustCompile(`(?s)\A\x{FEFF}?---\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|\z)(.*)\z`)
	openFenceRe   = regexp.MustCompile("(?m)^(```+|~~~+)")
	inlineCodeRe  = regexp.MustCompile("(`+)[^`\n]+?(`+)")
	wikiRe        = regexp.MustCompile(`(!?)\[\[([^\]\n]+)\]\]`)
	mdLinkRe      = regexp.MustCompile(`(!?)\[[^\]\n]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)`)
	headingRe     = regexp.MustCompile(`(?m)^(#{2,3})[ \t]+(.+?)[ \t]*#*[ \t]*$`)
	h1Re          = regexp.MustCompile(`(?m)^#[ \t]+(.+?)[ \t]*$`)
	explicitIDRe  = regexp.MustCompile(`\s*\{#[a-z0-9]+(?:-[a-z0-9]+)*\}\s*$`)
	slugDropRe    = regexp.MustCompile(`[^\p{L}\p{N}\s-]`)
	spaceRe       = regexp.MustCompile(`\s+`)
	imageExtRe    = regexp.MustCompile(`(?i)\.(png|jpe?g|gif|webp|svg)$`)
	schemeRe      = regexp.MustCompile(`(?i)^[a-z][a-z0-9+.-]*:`)
)

// headingSlug must match the viewer (frontend/src/content-client.ts headingSlug); shared/link-contract.json holds the cases.
func headingSlug(value string) string {
	s := strings.ToLower(strings.TrimSpace(value))
	s = slugDropRe.ReplaceAllString(s, "")
	return spaceRe.ReplaceAllString(s, "-")
}

// pathSlug turns a path segment into a lowercase id part.
func pathSlug(value string) string {
	var b strings.Builder
	dash := true
	for _, r := range strings.ToLower(value) {
		if r >= 'a' && r <= 'z' || r >= '0' && r <= '9' {
			b.WriteRune(r)
			dash = false
		} else if !dash {
			b.WriteByte('-')
			dash = true
		}
	}
	return strings.Trim(b.String(), "-")
}

type parsedNote struct {
	Frontmatter map[string]any
	Body        string
	Warning     string
}

// splitFrontmatter never fails: a bad block becomes a warning and the note still publishes.
func splitFrontmatter(markdown string) parsedNote {
	result := parsedNote{Frontmatter: map[string]any{}, Body: markdown}
	m := frontmatterRe.FindStringSubmatch(markdown)
	if m == nil {
		if regexp.MustCompile(`\A\x{FEFF}?---\r?\n`).MatchString(markdown) {
			result.Warning = "Frontmatter is missing its closing --- line."
		}
		return result
	}
	result.Body = m[2]
	var parsed map[string]any
	if err := yaml.Unmarshal([]byte(m[1]), &parsed); err != nil {
		result.Warning = "Invalid YAML frontmatter; metadata was ignored."
		return result
	}
	if parsed != nil {
		result.Frontmatter = parsed
	}
	return result
}

// maskCode blanks fenced and inline code so scans never read links or headings inside code.
func maskCode(body string) string {
	var out strings.Builder
	fence := ""
	for _, line := range strings.SplitAfter(body, "\n") {
		trimmed := strings.TrimLeft(line, " ")
		switch {
		case fence != "":
			if strings.HasPrefix(trimmed, fence) {
				fence = ""
			}
			out.WriteString(blank(line))
		case openFenceRe.MatchString(trimmed):
			fence = openFenceRe.FindString(trimmed)[:3]
			out.WriteString(blank(line))
		default:
			out.WriteString(inlineCodeRe.ReplaceAllStringFunc(line, blank))
		}
	}
	return out.String()
}

func blank(s string) string {
	return strings.Map(func(r rune) rune {
		if r == '\n' {
			return r
		}
		return ' '
	}, s)
}

func outline(masked string) []Heading {
	var list []Heading
	seen := map[string]int{}
	for _, m := range headingRe.FindAllStringSubmatch(masked, -1) {
		title := explicitIDRe.ReplaceAllString(m[2], "")
		slug := headingSlug(title)
		if n := seen[slug]; n > 0 {
			seen[slug]++
			slug = slug + "-" + strconv.Itoa(n+1)
		} else {
			seen[slug] = 1
		}
		list = append(list, Heading{Level: len(m[1]), Title: strings.TrimSpace(title), Slug: slug})
	}
	return list
}

func firstH1(masked string) string {
	if m := h1Re.FindStringSubmatch(masked); m != nil {
		return strings.TrimSpace(m[1])
	}
	return ""
}

// rawRef is one reference found in a note body, as written.
type rawRef struct {
	Target string // name part as written, no heading
	Kind   string // "note", "demo", "image"
}

func decode(value string) string {
	if v, err := url.PathUnescape(value); err == nil {
		return v
	}
	return value
}

// references finds the five wikilink forms ([[x]], [[x|a]], [[x#h]], [[x#h|a]], [[#h]]), Markdown links to .md/.js, and images.
func references(masked string) []rawRef {
	var refs []rawRef
	for _, m := range wikiRe.FindAllStringSubmatch(masked, -1) {
		target := strings.TrimSpace(strings.SplitN(m[2], "|", 2)[0])
		name := strings.TrimSpace(strings.SplitN(target, "#", 2)[0])
		if name == "" {
			continue // [[#heading]] points inside the same note
		}
		switch {
		case m[1] == "!" && imageExtRe.MatchString(name):
			refs = append(refs, rawRef{name, "image"})
		case m[1] == "!":
		case strings.HasSuffix(strings.ToLower(name), ".js"):
			refs = append(refs, rawRef{name, "demo"})
		default:
			refs = append(refs, rawRef{name, "note"})
		}
	}
	for _, m := range mdLinkRe.FindAllStringSubmatch(masked, -1) {
		target := m[2]
		if schemeRe.MatchString(target) || strings.HasPrefix(target, "#") || strings.HasPrefix(target, "/") {
			continue
		}
		name := strings.SplitN(target, "#", 2)[0]
		lower := strings.ToLower(name)
		switch {
		case m[1] == "!" && imageExtRe.MatchString(name):
			refs = append(refs, rawRef{name, "image"})
		case m[1] == "!":
		case strings.HasSuffix(lower, ".md"):
			refs = append(refs, rawRef{name, "note"})
		case strings.HasSuffix(lower, ".js"):
			refs = append(refs, rawRef{name, "demo"})
		}
	}
	return refs
}

// linkKey is how a target is compared: base name, no .md, lower case.
func linkKey(target string) string {
	base := path.Base(strings.ReplaceAll(decode(target), "\\", "/"))
	return strings.ToLower(strings.TrimSuffix(base, path.Ext(base)))
}

var (
	mathBlockRe = regexp.MustCompile(`(?s)\$\$.*?\$\$`)
	punctRe     = regexp.MustCompile(`[#>*_|\[\]()!~=^{}$\x60]+`)
)

// plainText strips Markdown for the search index. Code and math are dropped.
func plainText(body string) string {
	var out strings.Builder
	fence := ""
	for _, line := range strings.Split(body, "\n") {
		trimmed := strings.TrimLeft(line, " ")
		if fence != "" {
			if strings.HasPrefix(trimmed, fence) {
				fence = ""
			}
			continue
		}
		if openFenceRe.MatchString(trimmed) {
			fence = openFenceRe.FindString(trimmed)[:3]
			continue
		}
		out.WriteString(line)
		out.WriteByte('\n')
	}
	text := mathBlockRe.ReplaceAllString(out.String(), " ")
	text = regexp.MustCompile(`\$[^$\n]+\$`).ReplaceAllString(text, " ")
	text = regexp.MustCompile(`\[!\w+\][+-]?`).ReplaceAllString(text, " ")
	text = punctRe.ReplaceAllString(text, " ")
	return strings.TrimSpace(spaceRe.ReplaceAllString(text, " "))
}
