# Horus Note Viewer

## Current Scope

As of 5 November 2026, `src/main.tsx` opens the browser-local knowledge library
implemented in `KnowledgeApp`. The original note viewer's actual shell,
navigation, controls and reading styles are used directly across pages. The
approved LoFi contributes the library hierarchy, not a separate visual system.
The former Knowledge API and source scanner remain removed. There is no server,
account, cloud backup, or automatic external-source synchronization.

The repository directory organization remains. Package contracts, canonical
fixtures and historical evidence are retained outside the runtime reading flow.
Other product domains are outside this implementation.

## Reading Behavior

- A folder's material navigation lists every H1 document in role order: Guide, chapter materials, Laboratory, Question Map, Gallery, then Sources.
- Material navigation never includes H2-H6. Contents lists the complete H1-H6 hierarchy for the active document.
- H2 is a Header page; H3-H6 belong to its parent H2 page.
- Overview order is Recent, Folders, Notes (unfiled only), Tags; the overview has no navigation sidebar.
- Cards open folder/tag collections; Notes “Show more” opens all notes.
- Folder pages have no shell material bar. Their workspace always exposes Guide, Materials, Laboratory, Question Map, Gallery, and Sources, with explicit setup states for missing content.
- Folder workspaces open in Viewer mode for reading. Editor mode contains folder management and the single Upload notes entry point.
- Folder and note collections offer card and list layouts.
- Search is inline in the header, across title, content, filename, metadata, folder and tags.
- Upload notes to a selected folder or to unfiled Notes; create folders through Folders “Show more”.
- IndexedDB persists files, folders and reading history on the current browser/origin.
- Knowledge lives at `/knowledge`; the product switcher marks other modules as coming soon. Production hosting must serve the SPA for direct requests to this path.
- Bundled SBD examples ship with the build; manually imported notes do not upload to a server or synchronize between devices.
- Validate UTF-8, Markdown extension, empty/binary content, YAML, 2 MB/file, 20 files/batch and duplicate content before import.
- Display contains the theme, reading-width input (480–1300 px) and material pagination control. The reader also supports a left-hand Contents panel, fragment navigation, focus mode and foldable source disclosures.
- Guide, Question Map, Gallery, and Sources use continuous layouts. Laboratory uses an index page followed by one H2 page per interactive demo. Gallery displays every bundled source screenshot with its source file and page. Laboratory embeds trusted demos, while Sources renders safe external links and local paths as text.
- Print is available for an open note and prints all of its rendered Markdown, not library controls or related notes.
- Resolve imported Markdown/wiki note links with origin context; retain browser back/forward and collection context.
- Source handoff supports explicit HTTPS/Obsidian frontmatter URLs; it does not synchronize files.
- Preserve Markdown and metadata bytes; never write back to external sources.
- React/TypeScript/Vite only; no Go, API, vault configuration or authentication required.
- The original single-note syntax fixture at `/?syntax-test` remains a visual regression target; its ViewerChrome and ViewerActions components also render every active page.

## Evidence Boundary

Current acceptance covers the local library, reader, and retained read-only importer tests.
Historical integration reports do not establish current runtime features.
Rendering is not proof of source fidelity, learning outcomes, production
readiness, or full Obsidian syntax compatibility.

PRD FR-039–041 and FR-043 are implemented at browser-local scope. FR-042 uses
the existing renderer with its safety limitations: arbitrary media and local
attachments are not imported, and only trusted bundled Mermaid sources render.
FR-044 is a source handoff, not confirmation that an external app is installed.
FR-038 remains unimplemented without a connected source service. Clearing site
data removes imported notes; users must keep originals or download their copies.
