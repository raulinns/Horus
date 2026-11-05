# Horus: sumber tetap, tampilan berbasis Materi

Superseded selection proposal: the user subsequently rejected per-course policies and chose one uniform authoring/frontmatter contract for all courses. The implemented Semester-5 filter and its evidence below remain valid; alternatives A/C are historical proposals, not current decisions. Current metadata and shared asset rules: `docs/horus-contract/README.md` in the app repository and `references/horus-material.md` in the authoring skill. No marker-based runtime discovery is implemented yet.

Date: 2026-11-04. Status: proposal, except the Semester-5 scanner filter implemented below. No UI redesign, vault migration, source rewrite, or authoring-contract revision is performed here. Figma design precedes further UI work.

## Current behavior and immediate boundary

The Go runtime catalogs eligible Markdown as individual notes, or a declared local content package as one note. It does not yet have a virtual Material aggregate. The external scanner recognizes semester/course folders and Catatan/Notes descendants; this includes support Markdown as well as learning content. Real Semester-5 paths include concept files and exam/project supporting files. File location alone therefore does not establish publication intent or a reliable material boundary.

`HORUS_OBSIDIAN_SEMESTER=Semester-5` now selects one exact child directory of the unchanged external Learning root before descending. Other semester subtrees are not traversed. Relative paths and existing note IDs remain stable; local packages/notes/uploads are unaffected. Empty selection preserves previous cross-semester behavior; an unmatched selection returns no external notes, not a broad fallback. Runtime configuration requires restart. This is a scope limit, not semantic cleanup or a publication filter.

## Vocabulary and target reading behavior

- Course: existing physical course folder.
- Material: logical unit corresponding to one lecture deck, book chapter, or another explicitly identified teaching unit. One Material can reference several concept files without moving or copying them.
- Concept: H2 reader page within its Material; H3 stays on the parent H2 page. The all-headers switch retains the previous behavior.
- Exam/quiz: optional collection of links to Materials/concepts, not the owner of their canonical identity.
- Course navigation: all published Materials in the active course, ordered by explicit teaching-unit order; not merely other Markdown files or items from the current exam directory.
- Content sidebar: current Material's H2/H3 list first, course Material list separately below. No new independent page for H3.

## Alternatives with the existing folders unchanged

### A. Rule-based projection

Store an app-owned course policy specifying allowed subtree, include/exclude patterns, and grouping rules. Backend derives the view without modifying vault files. This is fastest for existing notes, and new matching files enter automatically. However, naming rules cannot reliably infer that several concepts belong to the same slide deck. Filename-only grouping may mix repeated concepts or treat an exam as a Material. Excluding README/PROJECT_LOG helps but is insufficient as the complete publication contract.

### B. Metadata-driven projection

Future authoring supplies explicit course, Material identity, teaching source identity, concept identity, order, and reader eligibility. The scanner discovers qualifying content automatically; no manual checkbox is needed for each new note. Existing files need an adapter or app-owned sidecar because this metadata is not universally present. These fields are proposed routing metadata, not silently added required fields in generic learning-content-package/v1. Review status alone is not permission to include content in the main reader, and structural validity is not source fidelity.

### C. Course/source index plus automatic discovery — recommended hybrid

Keep a small app-owned index per course identifying intended lecture decks/chapters and automatic membership rules. Match new authoring output using stable source/Material IDs, not title guesses. Reuse verified existing metadata where it actually exists. Legacy files use a one-time course-level mapping where a deterministic folder or naming rule is possible; ambiguous files remain candidates rather than appearing in the main course navigation.

The user chooses a course/source policy once, not every Markdown file. Newly authored qualifying files appear automatically. Files that have no trustworthy mapping cannot be placed accurately without some additional signal; the system must expose that uncertainty rather than inventing a source or silently publishing them. A changed rule should have a membership preview before activation.

## Recommended storage and ownership

The vault remains the canonical source for external Markdown and its assets. App-owned selection/grouping metadata can live under content/catalog/ without mirroring the vault; the current scanner ignores that directory, so a separate explicit loader would be needed. Local authoring packages continue under content/packages/ as complete canonical packages. Derived indexes and caches are rebuildable and are not additional canonical Markdown copies.

This is a virtual collection, not a filesystem reorganization. It does not use symlink mirrors, require a plugin, or require Obsidian to run. No source is rewritten as an assembled Markdown file.

## Proposed integration contract, not implemented

Add a versioned projection model rather than changing the meaning of existing horus-knowledge-catalog/v1 notes. Define a Material with stable course/Material IDs, title, teaching-source references, order, eligibility, and ordered member references. Each member identifies a confined source-relative file and optionally an explicit heading selector. Keep original source version, original anchors, and provenance per member.

The projection adapter constructs the existing reader model from members. Header splitting must be AST-aware: ignore headings in fenced code, retain nested H3, and exclude repeated document titles/frontmatter from the displayed body. Resolve links/assets against each original member directory; namespace colliding heading/concept IDs with stable member identity and rewrite internal references consistently. Do not present joined Markdown as one unchanged original source. Preserve each raw source separately, and never silently merge graphs by label.

Graph and graph-derived outline must share the same normalized graph. If member graphs can be combined, remap IDs and every edge/reference consistently, retaining source identity. If no validated graph exists, show a heading-based reading outline explicitly identified as such; do not fabricate a Knowledge Graph from headings. Lecture/chapter order and conceptual dependency order are distinct.

Missing/ambiguous members produce diagnostics; no fallback to indexing every Markdown. Invalid enhanced content retains raw-source recovery but is not automatically treated as published. An unavailable source marks the projection stale or unavailable; it must not silently substitute another note. Existing draft/reviewed/published statuses remain unchanged in the vault.

## Implementation sequence after user chooses the selection model

1. Define the projection contract, membership policy, source identity, ordering and diagnostics using one Semester-5 course.
2. Show a non-mutating membership report: included, excluded, ambiguous, missing metadata. Do not auto-publish ambiguous legacy mappings.
3. Adapt one teaching Material from multiple concept files with stable anchors, preserved provenance, graph/outline checks and relative assets.
4. Verify no source writes; mutation cases for collisions, missing members, stale source, membership changes, unsupported metadata and ambiguous mappings.
5. Design and document course/Material/header navigation in Figma before implementing the new UI. Retain SPA navigation, lazy active-Material rendering, H2 page selection and H3 nesting; cache by source version and bound prefetching.

No claim is made that current Semester-5 exam-oriented notes can be correctly decomposed automatically, or that a Markdown file already equals a pedagogically coherent concept. The desired authoring granularity needs to be explicit: one logical Material package containing H2 concepts remains compatible with the current profile; separate concept files would need the projection adapter above.

## Verification of the immediate semester change

- `cd backend && go test ./...`, `go test -race ./...`, and `go vet ./...` passed on 2026-11-04.
- Initial new-test assertions omitted the existing local course and failed on course counts; corrected the assertion to include that unchanged local course, then reran all three commands successfully. No scanner workaround was added for that test mistake.
- Built a temporary Go binary and exercised the real catalog API on loopback port 18081, without replacing the user's running server. Result: 49 external notes, 7 external courses, every external note/course in Semester-5, and 3 unchanged local package entries. External source status was ready; local source status remained partial, so this is not a claim that all existing package diagnostics are resolved.
- The 49 external notes still include any eligible support Markdown; the new filter is not the proposed semantic selection layer. Temporary process and files were removed. The already-running application must be restarted to use the changed environment.
