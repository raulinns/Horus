# Horus Note Viewer Design

The original implemented note viewer is the mandatory application design, not
an inspiration or isolated reference. All other pages extend its shell and
controls. The LoFi defines library information architecture, not a replacement
navbar or reader. Historical decisions are in `../docs/decisions.md`.

`ViewerChrome` and `ViewerActions` are shared directly by the original viewer
and the active library. Their DOM and `shell.css` implement the same Horus |
context brand, 64px topbar, search with / shortcut, Display settings,
centered material navigation and expandable heading links. Only labels
and destination-specific content change. New UI labels remain English.

## Reader

Use the original `.viewer`, `.reference-viewer.horus-reading`,
`.material-content` and `.page-navigation` without library-specific paper,
typography or toolbar overrides. Contents opens a left-hand reader outline, and
lists the complete H1-H6 hierarchy. Display contains theme, reading width and
the one-section-per-page preference for material documents. Print is shown for an
open note and excludes surrounding library UI. A note's material navigation is
the ordered set of H1 documents in its folder: Guide, chapter materials,
Laboratory, Question Map, Gallery, and Sources. There is no duplicate title block,
separate reader tab row or native section-selector toolbar above the paper.
Frontmatter and raw Markdown remain foldable. Focus mode hides header/context
chrome; Escape or Exit focus mode restores it.

Material navigation contains H1 documents only. H2-H6 are available through
Contents and never appear in a second horizontal strip. H2 headings form pages
for material documents; H3-H6 remain with their parent H2. Guide, Question Map,
Gallery, and Sources stay continuous regardless of the material pagination
preference. Laboratory always uses one page for its index and one H2 page per
interactive demo. Preserve cross-page fragments, footnotes, keyboard
focus and disclosure state. Gallery presents source screenshots directly with
their filenames and pages. Laboratory embeds only the trusted registered demo
assigned to the active page.
Wide content must scroll inside its container, not overflow the viewport.
Reading width accepts 480–1300 px and is capped by the available viewport.
Dark mode uses black canvas and paper, with deeper blue accents.

## Scope

Library cards follow the reference's spacious three-column rhythm on desktop,
two columns on medium screens, one on phones. Recent is above Folders, unfiled
Notes, then Tags. Manual-upload cards use a dashed outline and a circled plus.
Cards use borders, not new shadows; only search results use the existing popover
shadow. Bundled examples are labeled as examples; reading history is not seeded.
Folder and note collections can switch between cards and a compact list.
Folder pages omit the shell material navigation and instead present Guide,
Materials, Laboratory, Question Map, Gallery, and Sources. Viewer mode is the
default and contains only reading paths. Editor mode contains file management
and the primary Upload notes action. Missing roles remain visible as honest
setup states rather than disappearing.

The header search never opens a search page. It uses the original TextInput and
search-results treatment; results are ordinary keyboard-accessible links. Native
file selection, destination select, validation/review and clear import feedback
form one flow. The original shell's literal responsive breakpoints and control
sizes are authoritative; its documented target-size limitations remain.

There are no task, meeting or account screens. Package graph/demo rendering is
not part of the runtime; Mermaid and extended Markdown examples remain supported.
Static design evidence is not runtime accessibility or usability acceptance.

## Extracted Foundations

Shared tokens, Button, TextInput, Switch, Disclosure, TabLink and reading
typography now live in `src/design-system/`. Import `index.css` once and wrap
independent surfaces in `.horus-theme[data-theme]`; use `.horus-reading` for
content. The viewer consumes these same primitives. Do not duplicate its raw
palette or require the whole `.app` shell on another page.

See `../docs/design-system.md` for composition rules and inherited limitations;
`../docs/design-system.html` is generated documentation, not an application route.
