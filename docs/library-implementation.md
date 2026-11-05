# Browser-local library implementation

Implemented 5 November 2026 from the approved note-viewer LoFi, the current
Horus design system, and PRD snapshot `requirements/prd-2026-11-04.txt`.

## Runtime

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

## Reading and source safety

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

## Design and verification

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
