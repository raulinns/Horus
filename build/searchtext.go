package main

import (
	"html"
	"regexp"
	"slices"
	"strconv"
	"strings"
)

var (
	quoteRe      = regexp.MustCompile(`^(?:[ \t]*>)+[ \t]?`)
	anyHeadingRe = regexp.MustCompile(`^#{1,6}[ \t]+(.+?)[ \t]*#*[ \t]*$`)
	calloutRe    = regexp.MustCompile(`^\[!([\w-]+)\][+-]?[ \t]*(.*)$`)
	listItemRe   = regexp.MustCompile(`^(?:[-*+]|\d{1,9}[.)])[ \t]+(?:\[.\][ \t]+)?`)
	ruleRe       = regexp.MustCompile(`^(?:-[ \t]*){3,}$|^(?:\*[ \t]*){3,}$|^(?:_[ \t]*){3,}$`)
	tableRuleRe  = regexp.MustCompile(`^\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?$`)

	mathRe       = regexp.MustCompile(`\$\$?([^$]+)\$\$?`)
	escapeRe     = regexp.MustCompile("\\\\([!-/:-@\\[-`{-~])")
	commentRe    = regexp.MustCompile(`(?s)<!--.*?-->|%%.*?%%`)
	imageRe      = regexp.MustCompile(`!\[[^\]]*\]\([^)]*\)|!\[\[[^\]]+\]\]`)
	wikiTextRe   = regexp.MustCompile(`\[\[(?:[^\]|]+\|)?([^\]|]+)\]\]`)
	linkTextRe   = regexp.MustCompile(`\[([^\]]*)\]\([^)]*\)`)
	breakRe      = regexp.MustCompile(`(?i)<br\s*/?>`)
	tagRe        = regexp.MustCompile(`</?[a-zA-Z][^>]*>`)
	sideNoteRe   = regexp.MustCompile(`\^\[((?:[^\[\]\n]|\[\[[^\]\n]+\]\]|\[[^\[\]\n]*\])+|[^\]\n]+)\]`) // same rule as SIDE_NOTE in showcase-renderer.tsx
	starRe       = regexp.MustCompile(`\*{1,3}([^\s*](?:[^*]*[^\s*])?)\*{1,3}`)
	markRe       = regexp.MustCompile(`==|~~`)
	underscoreRe = regexp.MustCompile(`(^|[^\p{L}\p{N}_])_{1,3}([^_]+)_{1,3}`)
	keptRe       = regexp.MustCompile("\x00(\\d+)\x00")
	styledRe     = regexp.MustCompile(`\*+[^*]+\*+|~~[^~]+~~|\[[^\]]*\]\([^)]*\)`)

	greekRe     = regexp.MustCompile(`\\(alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|rho|sigma|tau|phi|chi|omega)\b`)
	mathMarksRe = regexp.MustCompile(`[_^{}]`)
)

// searchSections splits a note into its headings and the text blocks below each of them.
// A block is one paragraph, list item, table row, callout title, or side note. Fenced code and display math are left out.
func searchSections(body string) []SearchSection {
	body = dropComments(body)
	sections := []SearchSection{{Blocks: []string{}}}
	slugs := map[string]bool{}
	var open []string
	quoted := false
	add := func(text string) {
		last := &sections[len(sections)-1]
		for _, block := range searchText(text) {
			// The reader could not tell two equal results below one heading apart.
			if wordRe.MatchString(block) && !slices.Contains(last.Blocks, block) {
				last.Blocks = append(last.Blocks, block)
			}
		}
	}
	flush := func() {
		if len(open) > 0 {
			add(strings.Join(open, " "))
			open = nil
		}
	}
	until := "" // closing marker of the fence or math block we are in
	for _, raw := range strings.Split(strings.ReplaceAll(body, "\r\n", "\n"), "\n") {
		inQuote := quoteRe.MatchString(raw)
		line := strings.TrimSpace(quoteRe.ReplaceAllString(raw, ""))
		if until != "" {
			if strings.HasPrefix(line, until) || until == "$$" && strings.HasSuffix(line, until) {
				until = ""
			}
			continue
		}
		if inQuote != quoted {
			flush()
			quoted = inQuote
		}
		if !ruleRe.MatchString(line) {
			for marker := listItemRe.FindString(line); marker != ""; marker = listItemRe.FindString(line) {
				flush()
				line = line[len(marker):]
			}
		}
		switch {
		case line == "" || ruleRe.MatchString(line):
			flush()
		case openFence(line) != "":
			flush()
			until = openFence(line)
		case strings.HasPrefix(line, "$$") && strings.Count(line, "$$") == 1:
			flush()
			until = "$$"
		case anyHeadingRe.MatchString(line):
			flush()
			title := explicitIDRe.ReplaceAllString(anyHeadingRe.FindStringSubmatch(line)[1], "")
			if strings.EqualFold(strings.TrimSpace(title), "contoh dan maknanya") {
				continue // the viewer turns this heading into a callout without an id
			}
			sections = append(sections, SearchSection{Slug: viewerSlug(line, title, slugs), Title: searchText(title)[0], Blocks: []string{}})
		case inQuote && calloutRe.MatchString(line):
			flush()
			m := calloutRe.FindStringSubmatch(line)
			if m[2] == "" {
				m[2] = m[1]
			}
			add(m[2])
		case strings.HasPrefix(line, "|"):
			flush()
			if !tableRuleRe.MatchString(line) {
				add(tableRow(line))
			}
		default:
			open = append(open, line)
		}
	}
	flush()
	if len(sections[0].Blocks) == 0 {
		sections = sections[1:]
	}
	return sections
}

// dropComments removes <!-- --> and %% %% comments, which the reader does not show. Comment marks inside code stay.
func dropComments(body string) string {
	var out strings.Builder
	end := 0
	for _, at := range commentRe.FindAllStringIndex(maskCode(body), -1) {
		out.WriteString(body[end:at[0]])
		end = at[1]
	}
	return out.String() + body[end:]
}

// viewerSlug repeats the heading id rule of showcase-renderer.tsx: styled text and link labels are not part of the id.
func viewerSlug(line, title string, used map[string]bool) string {
	base := headingSlug(html.UnescapeString(styledRe.ReplaceAllString(title, "")))
	if id := explicitIDRe.FindString(line); id != "" {
		base = strings.Trim(strings.TrimSpace(id), "{#}")
	}
	slug := base
	for n := 2; used[slug]; n++ {
		slug = base + "-" + strconv.Itoa(n)
	}
	used[slug] = true
	return slug
}

func tableRow(line string) string {
	const pipe = "\x01"
	line = strings.Trim(strings.ReplaceAll(line, `\|`, pipe), "|")
	cells := strings.Split(line, "|")
	for i := range cells {
		cells[i] = strings.TrimSpace(strings.ReplaceAll(cells[i], pipe, "|"))
	}
	return strings.Join(cells, " · ")
}

// searchText removes inline Markdown and keeps the text the reader sees. Side notes (^[text]) follow as separate texts.
func searchText(text string) []string {
	var kept []string
	keep := func(value string) string {
		kept = append(kept, value)
		return "\x00" + strconv.Itoa(len(kept)-1) + "\x00"
	}
	text = inlineCodeRe.ReplaceAllStringFunc(text, func(code string) string { return keep(strings.TrimSpace(strings.Trim(code, "`"))) })
	text = strings.ReplaceAll(text, `\$`, keep("$"))
	text = mathRe.ReplaceAllStringFunc(text, func(math string) string { return keep(mathText(strings.Trim(math, "$"))) })
	notes := ""
	text = sideNoteRe.ReplaceAllStringFunc(text, func(note string) string {
		notes += "\x02" + note[2:len(note)-1]
		return ""
	}) + notes
	text = escapeRe.ReplaceAllStringFunc(text, func(escape string) string { return keep(escape[1:]) })
	text = imageRe.ReplaceAllString(text, "")
	text = wikiTextRe.ReplaceAllString(text, "$1")
	text = linkTextRe.ReplaceAllString(text, "$1")
	text = breakRe.ReplaceAllString(text, " ")
	text = tagRe.ReplaceAllString(text, "")
	for starRe.MatchString(text) { // inner emphasis first
		text = starRe.ReplaceAllString(text, "$1")
	}
	text = markRe.ReplaceAllString(text, "")
	text = underscoreRe.ReplaceAllString(text, "$1$2")
	text = html.UnescapeString(text)
	for keptRe.MatchString(text) { // a kept formula can hold a kept escape
		text = keptRe.ReplaceAllStringFunc(text, func(mark string) string {
			n, _ := strconv.Atoi(strings.Trim(mark, "\x00"))
			return kept[n]
		})
	}
	texts := strings.Split(spaceRe.ReplaceAllString(text, " "), "\x02")
	for i := range texts {
		texts[i] = strings.TrimSpace(texts[i])
	}
	return texts
}

// mathText keeps a short formula readable ("H_0" becomes "H0") and shortens every other formula to "…".
// It must match mathText in frontend/src/search-landing.ts.
func mathText(tex string) string {
	const mark = "\x01" // "_" counts as a letter for \b, so "\sigma_1" needs another separator
	tex = greekRe.ReplaceAllString(mathMarksRe.ReplaceAllString(tex, mark), "$1")
	if strings.Contains(tex, `\`) || strings.Contains(tex, "\x00") {
		return "…"
	}
	return strings.ReplaceAll(tex, mark, "")
}

var wordRe = regexp.MustCompile(`[\p{L}\p{N}]`)
