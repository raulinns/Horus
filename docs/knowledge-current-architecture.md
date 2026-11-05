# Knowledge: current architecture

This describes the repository implementation on 2026-11-05, not the older Go
scanner or proposed product architecture. Source of truth is the code; historical
handoffs and evidence elsewhere in `docs/` may describe removed functionality.

## Runtime and navigation

The active application is React/TypeScript built with Vite in `frontend/`.
`frontend/src/main.tsx` mounts `KnowledgeApp` at `/knowledge`; `/` and
`/knowledge/` are normalized to `/knowledge` with query and fragment preserved.
Other paths show a missing-page screen. A `syntax-test` query parameter instead
mounts the isolated showcase `App` and rewrites the URL to `/`, retaining only
`mode=all` and the fragment.

`KnowledgeApp.tsx` implements navigation with the History API and query strings,
not a server router: `view` selects home (default), `all`, `recent`, `folders`,
`folder`, `tags`, `tag`, `upload`, or `note`; `id` identifies a folder, tag, or
note where applicable. `from` and `origin` preserve navigation context, while
hashes identify reader sections and `#note-source` opens metadata/source. Back,
forward, and hash changes synchronize the view. Note IDs refer to this browser's
library, so sharing a URL does not transfer its content to another browser.

The reader uses `showcase-renderer.tsx` and `reader-document.tsx`. A folder's
material bar lists its H1 documents in folder-role order. H2-H6 do not appear in
that bar or in a second horizontal strip. Contents exposes the complete H1-H6
hierarchy. H2 sections form reader pages for chapter material; H3-H6 remain
inside their H2 page. Guide, Question Map, Gallery, and Sources use continuous
layouts. Laboratory uses an index page and one H2 page per interactive demo.
All-sections mode and Markdown-only print remain available
for chapter material. Search operates locally over note
title, Markdown, filename, tags, and folder name. Internal Markdown links are
resolved against the library; missing targets are reported rather than fetched
from a vault. Imported local attachments are not available, and rendering
sanitizes HTML; arbitrary executable embeds are not a runtime integration
mechanism.

## Browser data and imports

`frontend/src/library.ts` opens IndexedDB database `horus-library`, version 1,
object store `library`, key `current`. The stored value is one `Library` object
containing notes, folders, and seed-version markers. Each `changeLibrary` call
reads and writes that object in a read-write transaction, seeding examples and
SBD if needed. Opening a note updates `openedAt`; visibility refresh reloads the
library. Theme uses the separate `horus-theme` localStorage key.

Uploads read `.md` files into browser storage, not into the repository or a
backend. Files are limited to 2 MiB each; empty, binary, invalid frontmatter,
and duplicate Markdown content are rejected. Title and tags are derived from
frontmatter or content; HTTPS and `obsidian:` source URLs may be retained as
links. They do not establish synchronization. There is no note editing, vault
scanner, account, cloud sync, or active Go API. `backend/` is a boundary only;
`frontend/scripts/` package validation and `content/packages/` are not the
active runtime library.

Data belongs to the current browser and origin, not the user account or source
file. Clearing site data, using another browser/origin, storage restrictions,
or quota failures can make it unavailable. Keep originals or download the
Markdown copy from the reader's Sources & metadata view; downloads are not a
complete library backup of folders and reading history. Storage errors are
surfaced in the UI, but browser storage should not be treated as durable backup.

## Bundled content

`library.ts` statically imports the showcase, examples, and eleven SBD Markdown
documents. SBD is seeded into `sbd-if3140` as Guide, six chapter materials,
Laboratory, Question Map, Gallery, and Sources. Known seeded IDs are refreshed
when `sbdVersion` advances, preserving their import and reading timestamps;
unrelated user notes are not rewritten. The folder workspace exposes the same
six destinations, with honest setup states when a folder lacks authored content.
The two SBD HTML simulators are separately bundled and embedded from the trusted
Laboratory registry. They run in sandboxed `srcdoc` frames with scripts allowed
but no same-origin privilege and a restrictive CSP; imported Markdown cannot
supply executable embeds. Laboratory links open the H2 page assigned to each
frame, and only that page's demo is mounted. Gallery bundles
and displays all source-atlas screenshots with source file/page metadata, while
Sources renders HTTPS references as links and local paths as text. See
`frontend/src/sbd/README.md`.

## Running and deployment caveats

From the repository root, `npm ci`, then
`npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`; `npm run build`
produces the frontend Vite build. No Go service, vault configuration, or API is
required. `frontend/vite.config.ts` does not configure a non-root base path, and
navigation hardcodes `/knowledge`: deployment under a URL subdirectory is not
currently supported without changes. A static host must serve the SPA entry for
direct visits and refreshes at `/knowledge` and `/knowledge/`; without fallback,
client-side routing cannot run. Unknown paths still render the app's missing-page
screen if the host serves the entry. Verify host fallback and browser storage on
the actual deployment; repository configuration alone does not establish either.

The default Vite development binding is not an authentication or security
boundary. Exposing a server publicly does not add accounts, access control, or
shared data. External links and optional source URLs remain external, and the
application is not a general Obsidian vault importer or a production-readiness
certification.
