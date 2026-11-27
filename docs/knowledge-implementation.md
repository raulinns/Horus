# Horus Knowledge — implementation and evidence

Date: November 4, 2026. Scope: approved repository restructuring, optional authoring profile, local Knowledge dashboard/explorer, read-only source adapter and package reader integration. This supersedes historical prototype status only for these changes; no PRD edit or production-readiness claim is made.

## Primary Requirement Version

The actual Google Docs PRD was exported November 4, 2026 at 02:24:09 UTC. It identifies **HORUS Draft v0.2**, last updated **October 23, 2026**. Preserved body: `requirements/prd-2026-11-04.txt`, SHA-256 `d87f48b7e91c79a6469748b1c2571e9904d4d8f981dd79d8cc437e8696a4b05c`. Sanitized HTTP metadata is alongside it; ephemeral response cookies were not retained.

PRD facts: React/TypeScript/Vite frontend, Go modular monolith; read-only external source ownership; FR-038–FR-044 note synchronization/upload/grouping/search/rendering/relationships/source handoff. PostgreSQL belongs to the longer-term application architecture. The local slice does not invent domain/database functionality to fill folders.

## Implemented Traceability

| Requirement | Implemented local behavior | Boundary |
| --- | --- | --- |
| FR-038 | Read-only Learning-tree scanner; visible-tab 5s UI polling; backend 2s TTL; explicit Sync rereads bytes; stale source warning and retry | Snapshots in process memory; no bidirectional sync, vault copy, daemon watcher or durable stale cache |
| FR-039 | UTF-8 `.md` upload, 512KiB, multipart progress, validated before exclusive-create local persistence; duplicate filename 409 | App-owned `content/uploads` only; not content deduplication or package ZIP ingestion |
| FR-040 | Course/semester sidebar, source/folder/tag filters; zero-note course groups; case-insensitive course search | Only Markdown under external Catatan/Notes is eligible; not whole-vault migration |
| FR-041 | Case-insensitive all-term title/body/metadata/tag search | In-memory catalog search, not production full-text indexing |
| FR-042 | Existing Markdown/math/table/code/callout reader, safe local raster-image API, source disclosures and fallback | Not complete Obsidian syntax. Runtime Go explicitly disables SVG/HTML demos; legacy fixture route retains its narrower validated SVG/pinned-demo path |
| FR-043 | Source/folder-aware actual filename/wiki links, related-note routes and origin context; Back/Forward without reload | No authoring relationship mutation; unsupported package metadata is diagnosed rather than silently interpreted |
| FR-044 | Validated Obsidian URL plus explicit handoff confirmation | No `.obsidian` settings/plugins access; app launch depends on the OS protocol handler |

Latest explicit UI instructions are maintained: Header H2 owns one page, Header 2 H3 remains inside it, TOC lists headings only, Materi list is separate, view switch supports all Headers, navigation does not reload the document, and metadata/raw Markdown are foldable. Deeper valid generic anchors stay reachable without introducing deeper TOC hierarchy.

## Architecture Decisions

1. **Repository ownership:** existing OS workspace stays in place; Horus is the root. `frontend`, `backend/modules`, `shared`, `content`, and `docs` separate implementation/content. Other business-module folders are documented boundaries only. LearnHarness is not integrated.
2. **Content ownership:** `content/packages/<materi>` owns canonical app-managed packages and adjacent metadata/graph/assets. Plain local notes and uploads are separate. External Obsidian stays external/read-only. Upload roots must be canonically disjoint from the configured external root.
3. **Version compatibility:** generic `/v1` contracts remain unchanged. The Horus skill profile is explicitly selected and adds authoring layout/heading constraints, not schema aliases. Unsupported schemas/fields produce errors/fallbacks. Go runtime supports a conservative subset with diagnostics, not a claim of full generic contract acceptance.
4. **Two consumers:** TypeScript fixture tooling and Go runtime independently implement their bounded read boundaries; they are not silently treated as equivalent validators. Their error/asset policies differ deliberately. Canonical graph/Markdown equality for real fixtures and the revised profile is checked, while unsupported asset behavior remains visible.
5. **Derived data:** summaries, routes, search text and caches are rebuildable. Graph and concept outline consume the same graph; heading TOC is derived separately from canonical prose. Source publication status is never promoted by the viewer.
6. **Navigation/performance:** SPA history and a detached Header page model avoid document reloads and keep only the active page mounted. The heavy reader module is lazy-loaded on first read; Mermaid is already dynamically imported by the showcase path. Polling runs only when visible. This is not a quantified large-vault performance result.
7. **Runtime security:** loopback Go API, same-origin Vite proxy, origin/Host validation, bounded traversal/uploads, symlink/path confinement, raster MIME allowlist. No arbitrary HTML demo execution through Go; no weakening of the legacy pinned-fixture boundary. No authenticated remote/public deployment is provided.
8. **Build boundary:** npm workspace lockfile and Go module/sums reproduce dependency resolution. A temporary clean copy with no node_modules, build artifacts, private env or evidence passes installation, unit/build/race/vet and compiled Go smoke. Reproducible resolution does not imply bit-for-bit builds or external registry availability guarantees.

## Verification And Preserved Failures

- Final frontend suite: **94 tests**; Go module tests, race tests and vet pass.
- Authoring profile: **10 tests** (including exact scanner placement); final consumer regression run **81 tests** also imports/renders the generic template, corrected kNN and revised profile example. The earlier skill report pins its own tested snapshot and remains separate.
- Browser suite: **71 passed, 1 desktop skip** for a mobile-only case. Desktop/mobile are Chromium emulation, not Safari/Firefox/device acceptance.
- Original visual baselines and failed first integration outputs are preserved under `../frontend/evidence/horus-integration-first-pass/`. The new directed graph intentionally changes graph snapshots. After intentional rebaseline, a normal run **without update mode** passes.
- The first browser run exposed lazy-reader focus loss and a keyboard-test startup race; scoping Suspense to the reader preserves the outer route heading, and keyboard verification waits for the lazy skip link to mount. Embedded main landmarks were removed. Live axe exposed an SVG link accessible-name mismatch; visible text now supplies its accessible name.
- Live API/browser evidence uses the actual configured read-only source: **165 catalog entries** including **162 external Markdown files**, three local packages, and **29 course groups** at the recorded snapshot. All external note hashes match before/after. Template and corrected kNN stay byte-identical to their protected source fixtures; the new synthetic Horus example is copied byte-identically from the revised skill.
- Live desktop 1440×900/mobile 390×844: zero axe findings for dashboard, corrected-package reader and profile reader; graph/outline/formula/H3 page ownership checked; no document reload, page overflow, page errors, failed HTTP responses or automatic external requests in those probes.
- Separate independent review found three reproducible issues; fixes and corrective regressions are documented in `independent-review-2026-11-04.md`. No second independent approval is claimed.

Commands/logs and final input hashes are in `../frontend/evidence/knowledge-integration/`; screenshots and structured real-source results are in `../frontend/evidence/knowledge-live/`.

## Remaining Unproven / Next Implementation Boundary

- No authentication, authorization, PostgreSQL persistence, production deployment, multi-user behavior or other domain modules. Public remote serving needs a separate security/deployment design.
- No complete Obsidian parser, arbitrary `/v1` producer acceptance, accepted generic media pipeline, SVG runtime approval or arbitrary demo sandbox. Runtime asset diagnostics are intentional limitations, not successful enhanced rendering.
- Stale snapshots do not survive restart; polling/cache limits and whole-vault load are not performance-tested. Hostile concurrent filesystem replacement remains unproven.
- No complete-course forward test or independent source-fidelity/instructional review. Synthetic profile example remains draft. No learning-effectiveness claim.
- The distributable learning-workflow ZIP is intentionally **stale**; only the source skill was revised. Repacking/releasing remains a separate authorized step.

Stop here for review/annotation. Expand into production architecture only on further instruction.


---

<!-- merged from docs/library-implementation.md -->
## Browser-local library implementation

Implemented 5 November 2026 from the approved note-viewer LoFi, the current
Horus design system, and PRD snapshot `requirements/prd-2026-11-04.txt`.

### Runtime

`frontend/src/main.tsx` opens `KnowledgeApp`. The home hierarchy is Recent,
Folders, unfiled Notes, and Tags. The overview has no sidebar; the reader's
Contents control opens the note outline on the left.
Query-string routes connect collections, upload and reader; fragments identify
reading sections and the source view. Links retain ordinary browser navigation
and modified-click behavior. The search bar shows inline links, never a search
page. All notes is available through Notes “Show more”.

`frontend/src/library.ts` owns note parsing, search and IndexedDB transactions.
The `horus-library` database stores the library in the `library` object store.
Transactions read the latest state before applying a mutation, so duplicate
imports and folder creation are checked again at commit time. UI success is
reported only after the transaction completes. Theme is a separate optional
localStorage preference. No backend or network upload is implied.

Seeded content includes the Markdown syntax example and Reading Notes in
Examples, plus A Small Garden in Garden. Existing stored libraries receive the
two additional examples once without replacing their saved notes.
History starts empty. Users can create folders and import their own notes;
folder and unfiled destinations use the same validation and persistence flow.
UTF-8 Markdown bytes, including BOM and line endings, are retained as text;
frontmatter is parsed without rewriting the original. Source view offers a
download of that text. Duplicate content is rejected, including within a batch.
Limits are 2 MB per file and 20 files per batch. Browser quota errors are shown
without reporting a successful import.

### Reading and source safety

The original shell, sanitized renderer and H2-page/H3-child reader are reused
directly, with English UI labels. Wiki links and `.md` links resolve to imported
filenames or titles. Target notes show their origin; missing note links show
recovery guidance. Collections, browser history, Contents links, paged/all
sections, theme, focus mode, print and source disclosures are connected. Contents
opens the left-hand outline; the heading strip has a separate control and
Display holds the paging preference.

External source handoff accepts explicit HTTPS or Obsidian frontmatter URLs.
It does not prove that a service is reachable or an app is installed. There is
no source scanner or synchronization service. Arbitrary images/attachments and
untrusted Mermaid diagrams retain the existing renderer's safety restrictions;
they are not silently fetched or executed. Raw Markdown is escaped in source
disclosures. User-authored content is not translated.

PRD coverage: FR-039–041, FR-043 and source handoff FR-044 at browser-local scope;
FR-042 within the renderer limitations above. FR-038 external synchronization
remains unimplemented. No simulated sync timers or fabricated server results
from the prototype are shipped.

### Design and verification

The original implemented viewer is the mandatory design, not an inspiration.
`ViewerChrome`, `ViewerActions`, `ViewerSearch`, `ViewerNavigation`,
`ViewerHeadingNavigation` and `ViewerPager` are consumed directly by both `App`
and `KnowledgeApp`. They retain the original shell DOM, CSS, brand/context,
search, Display, theme, Print, material tabs, heading strip and pager. All active
pages use `.app.toc-closed` and `.viewer`; reading uses the original
`.reference-viewer.horus-reading` without replacement paper or toolbar styles.
The separate library navbar, duplicate note-title block and section-selector
toolbar are removed. `LibraryCard`, `LibraryUploadCard` and `LibrarySection`
provide one anatomy for overview and collection pages. Page code supplies
routes, data and handlers; reusable components do not own library persistence
or routing. See `reusable-viewer-components.md` for composition contracts.

Verification recorded for the initial reusable-component implementation:

- `npm test`: 79 tests pass across four files, including reusable composition contracts.
- `npm run build`: TypeScript and Vite production build pass. Vite still warns
  about large chunks; this is not a performance certification.
- `npm run test:e2e`: 34 desktop/mobile tests pass, including imports, persisted
  reload, folders/tags/search, related-note origin, fragment back/forward,
  source disclosures, safe rendering, focus mode and denied-storage recovery.
- Browser tests include Axe A/AA checks for library, inline search, reading,
  source and upload states in both themes; no violations in those tested states.
- Existing syntax-reference design-system screenshots pass unchanged with
  `maxDiffPixels: 0` at that point. Dark baselines were later updated for the
  requested black-and-blue palette; this is not a claim of visual equivalence.
- Computed-style checks compare the original shell against 11 active page/state
  routes on desktop and mobile, including reading paper typography and spacing.
- Impeccable mechanical detector returns no findings for the new app/CSS.

Storage is isolated by browser, profile and origin. Clearing site data removes
the library; users must keep original files. This implementation is not cloud
backup, cross-device synchronization, account security or full accessibility
certification. Existing design-system limitations remain documented separately.
