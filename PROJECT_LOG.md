# Horus Project Log

## 2026-11-05 — extract the current viewer design system

- Extracted the actual viewer palette, semantic light/dark roles, typography, spacing, radius, focus, elevation and reading styles into frontend/src/design-system. Preserved the blue shell/green reading-link split and existing per-role radii; this is not a Figma redesign.
- Added reusable Button, TextInput, Switch, Disclosure and TabLink. Migrated the live viewer to those primitives; retained its shell-specific layout/routing without adding other product pages. Created docs/design-system.md and a self-contained HTML catalog generated from the same source CSS and components.
- Captured 12 before-refactor screenshots (desktop/mobile × light/dark × reading/settings/source). All 12 after-refactor comparisons passed with maxDiffPixels 0 and Playwright's default per-pixel threshold 0.2, without updating those goldens; this is not PNG byte equality. Final verification: 67 unit/mutation tests, TypeScript/Vite production build and 24 browser cases passed, including standalone primitives outside .app and React search-ref/event behavior. Existing >500 kB bundle warnings remain.
- Recorded inherited limitations rather than silently changing the UI: border/surface ratios 1.3045 light and 1.4763 dark, small touch targets, and four detector warnings for existing content side borders/gradient. This is not full accessibility or usability acceptance. The initial catalog generator failed with React-not-defined, then passed after an explicit JSX tsconfig was supplied; no failed evidence was erased.
- No content, contract, PRD, authoring skill, Figma, vault, commit or branch changes. Evidence: frontend/evidence/design-system-final-2026-11-05/verification.json. Prior cleanup scope remains: only Markdown Extended Syntax Test is a product page.

## 2026-11-05 — physically remove unused modules

- Per explicit follow-up, deleted the previous Knowledge dashboard/explorer/API client, Go runtime/scanner/uploads, other domain scaffolds and their obsolete tests. Removed embedded-reader integration, unused package graph/demo renderer and its CSS, API proxies, backend workspace/dependencies and Go/live commands. Earlier entries describing retained inactive modules are superseded by this cleanup.
- Preserved frontend/backend/shared/content/docs organization; backend now contains only its boundary README. Moved the read-only contract importer into frontend/scripts; retained canonical packages, contract tests and historical evidence outside the runtime. Historical consumer audit scripts may reference removed exports and are not current acceptance.
- Active content remains Markdown Extended Syntax Test only. No Figma, PRD, authoring skill, vault or local configuration edits. Hash comparison confirmed all 17 protected package/showcase files byte-identical.
- Final verification after dependency/CSS cleanup: clean offline npm install, 59 unit/mutation tests, production TypeScript/Vite build and all 8 Playwright desktop/mobile tests passed. Coverage includes single-note/old-route behavior, no API requests, in-document navigation without reload, source folds, themes, reading mode, page bounds and no serious/critical axe findings in the tested initial views. Existing >500 kB build warnings remain; no full accessibility, visual equivalence, performance or production-readiness claim.
- Evidence: frontend/evidence/viewer-cleanup-final-2026-11-05/verification.json. README, product/design scope, project state and docs/viewer-cleanup.md updated. No commit or branch created.

## 2026-11-05 — restore showcase-only note viewer

- Per user clarification, the active application now contains only Markdown Extended Syntax Test and its reader/source views. Removed dashboard integration and template/kNN routing from the public entry; old page/fixture URLs open the showcase instead.
- Preserved frontend/backend/shared/content/docs structure, inactive Knowledge source code, package fixtures, contracts, source Markdown, and existing audit evidence. No vault, PRD, authoring skill, Figma, commit or branch changes.
- Default dev/build no longer require backend startup or fixture generation. Header paging, all-header mode, source disclosures and themes remain. Added dedicated desktop/mobile showcase acceptance coverage; older integration/browser suites remain historical, not current-app acceptance.
- Verification: production build and 94 frontend unit tests passed; all 8 dedicated Playwright desktop/mobile tests passed, including old-route normalization, no Knowledge API requests, single-material navigation, no-reload history, reading mode, source folds, themes, axe serious/critical checks and page bounds. Existing large-chunk build warnings remain; no performance or full accessibility conformance claim. Evidence: `frontend/evidence/viewer-only-2026-11-05/`.

## 2026-11-04 — uniform Horus frontmatter and shared asset contract

- Replaced the proposed per-course selection policy with one cross-course contract in the authoring skill: generic note fields plus a versioned `horus-material/v1` mapping. Added metadata template, role routing and an offline subset checker; graph/diagram/demo schemas remain unchanged and share package concept/source IDs.
- No application UI/parser/discovery changes, vault edits, migrations, deletions, PRD edits or archive rebuild. Existing scanner remains ordinary-Markdown based within the configured Semester-5 scope.
- Verified 14 new metadata tests, 10 heading-profile regressions, 82 consumer/importer/Markdown tests, official skill validation and four full contract checks. Protected inputs/ZIP unchanged; known React key warnings preserved. Details and hashes: `docs/horus-contract/README.md` and `docs/horus-contract/evidence/verification.json`. Runtime asset safety, independent approval and browser acceptance are not claimed.

## 2026-11-04 — Semester-5 scope and content projection proposal

- Kept the existing vault root/paths and UI unchanged; added exact external semester selection through `HORUS_OBSIDIAN_SEMESTER`, configured to `Semester-5` locally and in the example.
- Added regression coverage for selected/unconfigured/missing/unsafe selection, exact matching, unaffected local notes, and stable relative paths/IDs. Existing running processes require restart to receive the environment.
- Recorded rule-based, metadata-driven, and hybrid course/source-index alternatives in `docs/knowledge-content-options.md`. Selection/aggregation and the new course-wide Material navigation remain proposals; UI/UX work waits for Figma design. No vault, PRD, or authoring skill edits.
- Verification: Go tests, race tests and vet passed; isolated live API returned 49 Semester-5 external notes across 7 courses and 3 local packages. Existing local partial diagnostics remain; the current application process was not restarted. First test expectation failure and corrective recheck are recorded in the proposal.

## 2026-11-04 — approved Knowledge integration

- Read actual PRD Draft v0.2 export and eligible Learning-tree structure without reading `.obsidian` settings.
- Used separate agents for repository migration, skill revision, dashboard, Go runtime and independent read-only integration review.
- Migrated application into frontend/backend/shared/content/docs without moving the OS workspace or integrating LearnHarness; protected packages remained byte-identical.
- Revised optional Horus authoring profile, leaving generic `/v1`, protected template/kNN and the existing ZIP untouched. Added the profile's synthetic draft example to local app-owned packages.
- Added course/tag/source/folder search and grouping, visible-only source refresh, Markdown upload, related links/source handoff, lazy reader integration and directed concept map/text alternative.
- Preserved first failures, corrected focus/landmark/accessible-name issues, and fixed three independently reproduced source-boundary/cache/filename-resolution issues.
- Final reports, hashes, unit/browser/accessibility/read-only/clean-copy evidence: `docs/knowledge-implementation.md` and linked evidence. Verified scope is local Knowledge only; no production, arbitrary-demo, whole-vault or learning-effectiveness claim.

Earlier prototype history remains under `docs/prototype/`; authoring project history remains in its original workspace. No commit or branch created.


---

<!-- merged from docs/prototype/PROJECT_LOG.md -->
## Prototype Note/Vault Viewer project log

### Iteration — Separate views without reload

- 2026-11-03: corrected the previous interpretation: Materi and Sumber are separate visible views within the same loaded document, not consecutive sections shown together. Both remain mounted and the inactive view uses `hidden`; this preserves component state but is not a security boundary and does not pause scripts or demos in a hidden view.
- Section navigation uses URL fragments and supports direct source links and browser history; the outline switches to headings for the visible view. The source order remains Daftar sumber, Frontmatter, Markdown. Other requested course sections remain unimplemented.
- The first check exposed that hiding Sumber reduced the available scroll area below the footnotes, preventing the requested top offset; added space only for material containing footnotes. Failure and recheck logs are preserved in `app/evidence/section-toggle-first-check-2026-11-03.log` and `app/evidence/section-toggle-recheck-2026-11-03.log`.
- Validation: 68 unit tests and build passed; 12 focused desktop/mobile Playwright checks passed, including source visibility, state retention, browser back/forward, direct links, footnote offsets and serious/critical axe findings. Full visual regression and independent review remain outstanding; no production-readiness claim is made.

### Iteration — Single-page sections and footnotes

- 2026-11-03: corrected the earlier multi-page interpretation: Materi and Sumber now share the same document and navigation uses in-page fragments without reloading. Sumber lists references first, then frontmatter and Markdown; source text is keyboard-scrollable.
- Fragment targets, including footnotes and backlinks, have a top scroll margin accounting for the sticky header and expanded heading bar. Tests check the target position on desktop and mobile with the bar closed and open.
- Validation: 68 unit tests and build passed; eight focused browser tests passed, followed by four targeted section/footnote tests. The first focused run exposed scroll and keyboard-accessibility failures; its output is preserved at `app/evidence/one-page-first-check-2026-11-03.log`, followed by `one-page-recheck-2026-11-03.log` and `one-page-anchor-check-2026-11-03.log`. Full visual regression and independent review were not rerun.
- Only the existing Materi and Sumber are connected in this iteration; the requested additional course sections, vault integration and other features remain pending, now intended as sections within one note page rather than separate page loads.

### Iteration — Navigation and source page

- 2026-11-03: separated the current material and Sumber into navigable pages, moved the table-of-contents toggle into the material navigation row, made the Quatro title derive from available note metadata, and removed fixture-selection controls and the provenance rail from normal viewing. Existing fixture query URLs remain available for audit tests.
- Added an expandable heading strip and a desktop table-of-contents resize handle supporting pointer and keyboard. Sumber shows the available frontmatter, Markdown and reference records; it does not invent missing bibliographic data.
- The model still contains only one current material page, not a real multi-section course; the showcase outline presently includes h2 headings only. Course guidance, tag pages, full vault scanning/synchronization, syntax highlighting, laboratory, exam map, gallery and general cross-note links remain unimplemented.
- Validation: 68 unit tests passed, build passed, and the final focused desktop/mobile shell and showcase run passed four tests, including keyboard/pointer resize. A previous wider browser run passed 31 with one skip and two intentional visual-baseline mismatches from the changed shell; its logs and screenshots are retained under `app/evidence/navigation-first-check-2026-11-03*`. Existing baselines were not silently replaced. No full visual rebaseline or independent review was performed.

### Iteration — Showcase fragment links

- 2026-11-03: repaired links to sanitized local heading, block, and footnote IDs in the standalone showcase; fragments not present in the current rendered note are left unchanged. This does not implement general cross-note routing or a vault scanner.
- Validation: 68 unit tests and the build passed; the focused browser check passed on desktop and mobile after waiting for both asynchronous Mermaid diagrams. The initial desktop check failed before that wait; both logs are retained in `app/evidence/fragments-first-run-2026-11-03.log` and `app/evidence/fragments-recheck-2026-11-03.log`. Full regression and independent review were not run.
- Read the referenced PRD export (draft v0.2, dated 2026-10-23; accessed 2026-11-03). FR-038–044 cover read-only sources, grouping, search, rendering and source links. The requested broader dashboard, course pages, tags, source/gallery/lab pages and live vault integration are not implemented by this iteration.

### Iteration — Move to T3 project

- 2026-11-02: moved the prototype into the Quatro T3 project and copied the two source fixtures into `fixtures/` without changing the originals. Updated the importer build and tests to use those local copies; dependency and build outputs are Git-ignored.
- The first test run exposed a remaining reference to the old workspace variable; after correcting it, all 67 unit tests and the production build passed in the new location. The existing large-chunk warning remains. Browser tests were not rerun for this move.

### Iteration — Reference website shell

- 2026-11-02: adapted the supplied HTML's two-row header, section tabs, table-of-contents rail, reading settings, theme and print controls for the existing showcase and fixture viewer. The approved viewer renderer and viewer stylesheet were not changed. The labels and section data are adapted to this prototype rather than the original course.
- Showcase navigation uses sanitized heading IDs; the mobile rail is inert when closed. Search is local to the current note's section headings, not production search. Section selection reflects navigation clicks; scroll and browser-history synchronization are not implemented.
- The initial shell test exposed links targeting unsanitized heading IDs, and the first full browser run exposed accessible-name errors. Both were fixed; failure output is retained in `app/evidence/shell-browser-update-2026-11-02.log` and `/tmp/shell-targeted.log` (temporary). Earlier visual baselines are preserved in `app/evidence/baselines-before-shell-2026-11-02/`.
- Verification: 67 unit tests passed, build passed with existing large-chunk warnings, and final Playwright run passed 33 tests with one desktop-inapplicable test skipped. The run includes desktop/mobile, keyboard, axe, visual regression, and existing fixture checks; see `app/evidence/shell-browser-final-2026-11-02.log`. Updated screenshots are regression baselines, not independent proof of pixel equivalence. Full template identity and independent review remain unproven.

### Iteration — Reference-derived showcase rework

- 2026-11-02: moved the original HTML's embedded Plus Jakarta Sans, Inter and JetBrains Mono font declarations and licenses into the app; ported selected typography, colors, spacing, responsive rules and a reading surface. The user-supplied HTML and its scripts were not modified or executed by the viewer.
- Added a standalone local Markdown sample with GFM, KaTeX, limited vault links/embeds, block IDs, comments, alternate checkbox indicators, sanitized HTML, nested/foldable callouts and the two local Mermaid diagrams. Frontmatter remains original standalone metadata, not `/v1` status. The Dashboard and image are explicitly sample local assets.
- Mermaid accepts only the two diagram strings embedded in the showcase. It runs in strict mode, sanitizes output and displays SVG as an image; unknown diagrams show raw source. This is not a general untrusted-Mermaid boundary. Only the sample local image is allowed; unknown images and embeds show a fallback. The supplied Primary v1.4.0 stylesheet was not available, so callout styling is illustrative rather than an exact Primary-theme port.
- Initial browser checks exposed two issues: a changed navigation item invalidated the existing desktop visual snapshots, and a first Mermaid test verified the presence of SVG but not labels. The old snapshots are preserved in `app/evidence/baselines-before-showcase-2026-11-02/`; updated baselines reflect the added navigation item. The Mermaid check now verifies the label text. A missing checkbox accessible name was detected by axe and corrected. Full failure logs are retained in `app/evidence/`.
- The reference and showcase screenshots and computed heading properties are stored in `app/evidence/`. At the first comparison, desktop heading font/size/weight/line-height matched the reference; mobile line-height differed (1.16 vs 1.18), and the mobile CSS was corrected afterward. Different content and structure prevent a pixel-identical claim for the full document.
- The heading recheck in `app/evidence/reference-computed-recheck-2026-11-02.json` matches the measured reference on desktop and mobile for font family, size, line-height, weight and letter spacing. A later nested-callout unit test revealed that sanitization removed `<aside>` wrappers; allowing that non-executable element restored nested callouts and the browser now checks all 37 sample callouts.
- A first fresh-copy test failed because the two fixtures were outside the copied app; its log remains at `app/evidence/showcase-clean-copy.log`. Repeating with both fixture directories in their expected relative locations passed `npm ci`, all 67 unit tests, fixture generation and `npm run build`; see `app/evidence/showcase-clean-copy-recheck.log`. This is not a clean Git checkout. Vite reports large chunks, including Mermaid.
- Final full Playwright run: 31 passed, one desktop-inapplicable mobile test skipped. The showcase check covers desktop/mobile, both themes, serious/critical axe findings, local assets, two Mermaid labels, all callout wrappers, nested/foldable callouts, sanitized HTML details, and absence of unexpected external requests. The baseline refresh is a regression reference, not independent proof of fidelity. See `app/evidence/showcase-browser-final.log`.
- Existing authoring contracts, PRD and fixture packages remain unchanged. Full `/v1` coverage, general untrusted content safety, original Primary callout fidelity and an independent review of this rework remain unproven.

### Iteration — Standalone Markdown showcase (incomplete)

- 2026-11-02: added an independent Markdown showcase, selected by default, without changing the package importer or treating its `active` frontmatter as a `/v1` package status.
- Added a viewer stylesheet based on selected rules from the supplied HTML. The original font files and complete template have not been ported, and pixel equivalence has not been established. The existing package views retain their previous styling.
- The showcase is a shortened sample, not the complete Markdown supplied by the user. Obsidian syntax, Mermaid, raw HTML, Primary callouts and several other requested extensions are not implemented; the UI explicitly warns about incomplete support. No claim of full component coverage is warranted.
- Verification: existing unit suite 63 passed; production build passed after adding Vite raw-import types; targeted Playwright showcase check passed on desktop and mobile (2 tests). No full visual, accessibility, security or regression suite was rerun for this iteration.

### Iteration 1 — Raw contract inspection and Phase 1 proposal

- Time cutoff: 2026-10-31T16:12:35+07:00.
- Read the authoring skill entrypoint, workflow, package contract, content-quality standard, canonical package bytes, corrected k-NN package bytes, earlier invalid forward package/report, corrected recheck/report, top-level project state/log, captured PRD revision 2862, and relevant LearnHarness code.
- Recorded SHA-256 identities for the authoritative contracts and fixtures. Confirmed the workspace root is not a Git repository; the nested LearnHarness checkout is clean at commit `3dd52110bbcbcba81645453ce0a8fdc230594c47`.
- Confirmed the earlier forward report overstated validity: the retained first graph uses non-contract aliases/missing required arrays. The corrected package uses exact `/v1` fields and its recorded checker reports 188 assertions with zero failures.
- Distinguished PRD facts, package-contract facts, prototype decisions, assumptions, and one ownership decision.
- Defined the import boundary, normalized model, exact supported versions, no-migration policy, error taxonomy, Markdown fallback, path confinement, SVG sanitization, opaque-origin demo sandbox/CSP/bridge, status display, theme bridge, single graph source, deployment boundary, ADRs, and acceptance/mutation evidence.
- No authoring skill file, PRD file, package fixture, or LearnHarness source was modified. No framework or viewer code was created.
- Next: user confirms the proposal and chooses isolated prototype (recommended) or LearnHarness integration.

### Iteration 2 — Ownership decision

- User selected an isolated prototype application beside LearnHarness.
- LearnHarness is classified as a reference application only, not an extension or integration target.
- ADR-009 is accepted. Implementation may proceed without importing from, modifying, or depending on LearnHarness.

### Iteration 3 — Reference layout and initial review fixes

- 2026-11-02 (Asia/Jakarta): the user supplied an HTML and annotated image: the central reading surface is the viewer; header and sidebar form the minimal website. The annotation is not part of the UI.
- An independent read-only review found incomplete CSP injection, unsafe SVG handling, unhandled malformed metadata, graph and identifier validation errors, incorrect manifest hashing, fallback gaps, and path disclosure. It did not run tests. Findings remain open until independently rechecked.
- CSP is placed before demo content; SVG is parsed as XML against a restricted element/attribute allowlist; missing graph anchors disable graph and outline; outline prerequisites are checked; identifiers are checked within namespaces rather than across unrelated namespaces. Manifest hashes use input bytes. Selected errors no longer include filesystem exception text. Unsupported versions expose only a fixed-name, unparsed `index.md` fallback when available.
- Reader layout now has a dominant white reading surface, left package/contents navigation derived from the same graph, and a small header; context remains available after the reading surface. Previous visual baselines were retained under `app/evidence/baselines-before-redesign/`.
- An initial browser run failed because a safe SVG namespace was rejected and desktop sidebar text lacked contrast. Failure traces and screenshots are retained in `app/evidence/initial-review-failures/`. Both were corrected and the relevant browser checks rerun.
- 24 importer tests pass. The desktop/mobile Playwright suite reports 27 passed, one desktop-only skip, including axe checks on selected states and probes for iframe fetch, storage, and parent DOM access. Visual baselines were deliberately regenerated for the redesign and are not independent approval; full-page captures do not reliably show the opaque-origin demo contents.
- Limitations: not all required /v1 fields, IDs, cross references, media, or mutations are checked; iframe self-navigation and the full SVG attack surface remain unproven; CSP is not a complete security guarantee. The app is outside a Git checkout, so clean-repository build and source-immutability claims have not been established. PRD freshness has not been verified. No production readiness, source fidelity, or learning effectiveness is claimed.

### Iteration 4 — Independent recheck and fail-closed demo admission

- A second independent read-only review reproduced iframe self-navigation to an external URL using dynamically constructed JavaScript; the request was intercepted before leaving the browser. The earlier claim that this was merely unproven is superseded: sandbox plus the current CSP is not a general network boundary.
- As a fixture-only mitigation, the importer admits executable demo HTML only when its SHA-256 matches the single pinned template demo. Any changed or unknown demo is withheld with an actionable diagnostic; this is not a generalized secure demo sandbox or a claim that the pinned demo has been exhaustively audited. The corrected k-NN fixture does not declare a demo.
- Added tests for the obfuscated-navigation mutation, null source records, omitted concept fields, private graph reference strings, and stable ordering of simultaneously ready graph concepts. Graph diagnostics no longer echo raw untrusted IDs. This work has not yet received an independent post-fix review.
- Local recheck after these changes: 31 importer tests passed, build succeeded, and Playwright reported 27 passed with one mobile-only test skipped on desktop. These results do not remove the listed blockers.
- Remaining blockers include general untrusted demo isolation, a comprehensive SVG parser/host-DOM security review, full contract validation including media, reproducible clean build and deployment evidence, and final independent verification.

### Iteration 5 — Source validation and SVG isolation

- A third independent read-only review found that incomplete source records could crash the UI, invalid asset IDs could reach diagnostics, and proposition/chain source references were not checked. It confirmed that changed demo bytes are blocked by the fixture hash but did not claim a general sandbox.
- Import now rejects incomplete source records into a warning with an empty source list, validates asset IDs before use, does not echo duplicate IDs, and checks graph group/proposition/chain provenance references. Added targeted regression cases; 35 importer tests passed and the application built successfully.
- SVG is now rendered as an image rather than inserted into the host DOM, in addition to the XML allowlist. This reduces host-DOM exposure but means host CSS `--note-*` tokens do not inherit into the image; fixture fallback colors are used. A comprehensive adversarial review remains outstanding.
- The first browser recheck after the SVG change reported a mobile visual snapshot mismatch of 302 pixels and a two-pixel page-height difference. Failure evidence is retained in `app/evidence/svg-image-visual-failure/`; the snapshot test was updated to wait for image decoding before capture. The resulting baseline is not independent approval.

### Iteration 6 — Callouts and reproducibility check

- Added rendering and server-rendered tests for `note`, `important`, and `warning` Markdown callouts; malformed directive content is rendered as text. Four added tests bring the local total to 39. The existing desktop/mobile browser suite reported 27 passed and one mobile-only test skipped on desktop.
- Two build attempts after adding the TSX test failed due to the Node TypeScript project configuration; logs are retained as `app/evidence/callout-build-initial-failure.log` and `app/evidence/callout-build-second-failure.log`. After configuring JSX and the imported component, the build succeeded.
- A fresh temporary copy without existing `node_modules`, build output, or evidence successfully ran `npm ci`, `npm test`, and `npm run build`; logs are in `app/evidence/fresh-final-*.log`. This is a fresh-copy check, not a clean-Git-checkout guarantee or hardened deployment test.
- Compared the 33 authoring-skill files against the recorded inventory and verified the three recorded hashes for each required fixture; all matched. This confirms those particular recorded bytes, not every file or source-fidelity claim.
- Earlier blockers remain: full contract coverage including media, general demo isolation, SVG/theme security review, deployment policy, PRD freshness, and independent review of the most recent changes.

### Iteration 7 — Fourth review and targeted corrections

- A fourth independent read-only review found unvalidated frontmatter/asset source references, an absolute `source_path` reaching browser data, directives incorrectly recognized inside fenced code, and missing required SVG structure. The review did not run the full suite or reproduce the earlier fresh-copy check.
- Added provenance diagnostics for note, diagram, and demo source references; reject a source record set containing unsafe `source_path`; keep directives that overlap fenced code as literal Markdown; require an SVG `viewBox`, `role=img`, nonempty title and description. Media provenance is still unimplemented. Fenced directives that overlap code may conservatively remain raw instead of being enhanced.
- Anchored headings at levels 1–6 now preserve inline formatting and render their explicit anchors. Tests cover the review findings and heading levels.
- Local checks: 55 unit tests passed; build passed; desktop/mobile Playwright reported 27 passed and one mobile-only test skipped on desktop. A fresh temporary copy again passed `npm ci`, `npm test`, and build; logs are in `app/evidence/fresh-review5-*.log`. The latest corrections still need independent review.
- The actual local PKMS checkout exists at commit `f57bea5` and has pre-existing untracked files; it was inspected read-only and not modified. Its local `docs/PRD.md` has SHA-256 `4ebecd9c70f92ac3297849cdcfa43d7a022414eefb89c277b4b60091dcd9933a`. The earlier captured Google Docs revision 2862 has not been checked for a newer revision, so PRD currency is not established.

### Iteration 8 — Fenced structure and viewBox recheck

- A fifth independent read-only recheck reproduced three additional defects: graph anchors inside fenced code were accepted, a fenced closing marker could truncate a surrounding callout, and malformed SVG `viewBox` values were accepted. It ran 55 unit tests but did not establish overall acceptance.
- Importer and renderer now share a fence mask: anchors and directive delimiters inside fenced code are not interpreted structurally, while original fenced content inside callouts remains intact. SVG viewBox requires four finite SVG-number values and positive width and height.
- Local results: 63 unit tests passed; build passed; Playwright desktop/mobile reported 27 passed and one mobile-only test skipped on desktop. A fresh temporary copy passed `npm ci`, unit tests and build; evidence is in `app/evidence/fresh-review6-*.log`. These latest changes have not yet received an independent recheck and do not resolve earlier blockers.

### Iteration 9 — In-place section and footnote navigation, 2026-11-03

- Resumed the approved navigation refinement after interrupted/provider-failed turns. Materi and Sumber remain mounted and switch without document navigation or smooth scrolling. Local fragments, direct source links, Back/Forward, and keyboard focus continue to work. Hidden demos remain mounted and are not automatically paused.
- Removed the CSS `:target` padding rule. `history.pushState` did not reliably update that selector, leaving old footnote space behind. The navigation layout effect now derives temporary bottom space from the actual active target, clears it for other targets, and applies a header offset to all ID-bearing targets.
- Preserved failed experiments in `app/evidence/navigation-*.log` and the first/second/full-suite-first check folders. Scroll calls could be clamped to the pre-padding document range; fixed one/two-frame delays still failed intermittently in full-suite runs. A footnote-scoped ResizeObserver now realigns the target after the material border box changes and disconnects on navigation. There is no timer or retry loop. Internal fragment clicks retain modified-click browser behavior and focus their destination.
- Added normal-motion regression coverage for initial zero padding, footnote placement and focus, repeated section switches without intermediate scrolling, retained material DOM, padding cleanup, Back/Forward, direct footnote URLs, and page errors. Existing reduced-motion checks also cover heading/block links, footnote return links, and the expanded heading bar. The geometry assertions wait for the original safe-header gap criterion rather than assuming a particular frame has completed.
- Retained previous visual baselines in `app/evidence/baselines-before-navigation-2026-11-03/`. Refreshed baselines reflect the previously approved Quatro branding, Materi/Sumber tabs, and source-section separation, not a new redesign. Inspected desktop/mobile showcase and template captures together in `app/evidence/navigation-reviewed-baselines-2026-11-03.png`. Template iframe pixels are blank in these host captures; demo behavior is tested separately, so these images are not proof of demo visual fidelity.
- Final local results: **68 unit tests passed; production build passed; 41 Playwright tests passed and one mobile-only test was skipped on desktop**. The two navigation/anchor tests additionally passed three repetitions per device (12 checks) with the ResizeObserver implementation before the final build/recheck. Evidence: `app/evidence/navigation-verified-unit-2026-11-03.log`, `navigation-verified-build-2026-11-03.log`, `navigation-verified-suite-2026-11-03.log`, and `navigation-resize-stability-2026-11-03.log`.
- Build still warns about large chunks. The design detector reports the existing Inter font as overused; retained the approved typography instead of widening scope. These are local Chromium checks, not cross-browser acceptance, an independent post-fix review, a new clean-checkout/deployment check, production readiness, or proof of learning effectiveness. The earlier security/contract blockers remain open. No authoring-skill or PRD edits were made.

### Iteration 10 — Header pages and separate content/material navigation, 2026-11-03

- Implemented the user's corrected hierarchy: each of the three fixed local notes is a Materi; top-level Markdown H2 is Header and H3 is Header 2. Default mode mounts one Header page with its Header 2 descendants. Existing deeper headings remain visible content but do not create TOC levels or pages. Opening prose and generated footnotes have supplementary pages; canonical package files and the authoring skill/PRD are unchanged.
- Daftar Konten is the far-left navbar button, with other navigation groups centered independently of the sidebar. The panel lists only current-Materi Header/Header 2 entries under Daftar Isi, with an active-position marker; Daftar Materi is a distinct labeled list below it. Header tabs and previous/next controls complement the panel. Mobile uses the existing drawer with renamed controls; keyboard and pointer rail resizing remain available on desktop.
- Tampilan has one Satu header per halaman switch. All-view uses `mode=all`; switching modes preserves the current heading, including Header 2. History API navigation changes Materi/Header/Sumber without document reload. A target-to-page map mounts cross-page heading, block, footnote, and return-link destinations before scrolling and focusing. The existing conditional footnote padding and ResizeObserver realignment remain in place.
- Cached per-note parsed React trees replace iteration 9's retained hidden DOM policy. A complete showcase parse precedes page grouping, preserving global footnotes rather than slicing raw Markdown. Active-only mounting detaches unused page DOM; separately stored disclosure booleans and last Header restore lightweight reading state. Demos require Jalankan demo and reset when their page or material view unmounts. All-view mounts all prose but never auto-starts demos. Theme and reading width survive material changes within the session.
- Initial unit checks caught truncated formatted-heading titles in the grouping helper; recursive React-child text extraction fixes that without changing rendered prose. A footnote assertion was corrected to use the actual sanitized ID rather than guessing its prefix. An initial focused browser run recorded 11 passes and a mobile timeout: the inherited fixed search width covered the theme control. Constraining the mobile search width and using the compact header through 1000px resolves the collision; bounds checks now also cover 360/768/1024px. The failure log remains at `app/evidence/header-navigation-first-2026-11-03.log`; later Playwright runs replace its original transient result attachments.
- Previous visual baselines are retained in `app/evidence/baselines-before-header-pages-2026-11-03/`. Refreshed full-reading/state baselines and new Header-page/content-drawer baselines were inspected locally at desktop/mobile sizes. The default Header-page screenshots show Header 2 on its parent's page; the existing H4–H6 syntax examples remain content, not additional hierarchy. A regular no-update snapshot run verifies the refreshed baselines instead of treating their regeneration as proof.
- Final local checks: **73 unit tests passed, production build passed, 55 Playwright tests passed with one mobile-only case skipped on desktop**. Coverage includes no-reload route markers, direct fragments, Back/Forward, cross-page footnotes, switch position, disclosure restoration, iframe lifecycle, keyboard focus, axe serious/critical checks, responsive bounds, and visual assertions. Evidence: `app/evidence/header-unit-2026-11-03.log`, `header-build-2026-11-03.log`, `header-suite-first-2026-11-03.log`, `header-suite-second-2026-11-03.log`, and `header-verified-suite-2026-11-03.log`. Design detector output is `header-design-detector-2026-11-03.json`; its sole warning is the retained Inter font.
- ADR-010 records the lifetime and compatibility decision. This is active-DOM/first-visit-parse optimization, not a lazy network importer: fixture JSON remains bundled eagerly and the main bundle is about 1.07 MB minified / 326 KB gzip, with existing large-chunk warnings. Large-vault performance, heap budgets, low-end devices, cross-browser behavior, a fresh clean-copy/deployment run, and an independent post-change review are not established. Earlier contract/security blockers, including the trusted-demo-only boundary and iframe self-navigation limitation, remain open.
- Additional stability checks repeated mode-switch and cross-page-anchor cases three times per device. The default six-worker repetition had five workers killed by SIGKILL and seven passes (`header-anchor-stability-2026-11-03.log`); the exact kill cause was not established. Re-running the same 12 checks with `--workers=1` passed all 12 (`header-anchor-stability-serial-2026-11-03.log`). This is a serial stability check, not evidence that the host supports six concurrent browser workers.


### Iteration 11 — Annotated shell and foldable sources, 2026-11-04

- Implemented the user's preview annotations against the raw database-course HTML at /home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html. Daftar Konten now shares the Materi row at far left, while balanced side columns center its tabs. Restored brand-left/search-and-actions-right topbar placement; Quatro is larger than the muted course/material context. Header buttons use outlined rounded boundaries and solid material-colored active states with light/dark mappings.
- Removed the annotated reading-header status/collection/course row and the reading-width slider. Canonical metadata remains available in Sumber without source mutation. Tampilan contains the single/all-Header switch only. Frontmatter and Markdown are independent, initially closed native disclosures; keyboard Enter/Space works and direct fragments expand the target disclosure while preserving another open disclosure and native summary focus.
- Preserved prior snapshots in app/evidence/baselines-before-annotations-2026-11-04/. First browser run had 53 passes, two outdated switch-expectation failures, and one desktop skip. After updating that assertion, the expanded second run had 59 passes, two incorrect expectations that a same-document fragment would close the other disclosure, and one skip. Corrected the tests to verify independent retained state, not mutually exclusive behavior. Logs and attachments remain in annotation-suite-first/second-2026-11-04.log and annotation-first/second-check-2026-11-04/.
- Final regular no-update browser run: **61 passed, one mobile-only case skipped on desktop** (app/evidence/annotation-verified-suite-2026-11-04.log). Unit checks: **73 passed** (annotation-unit-2026-11-04.log); TypeScript/production build passed with the existing large-chunk warning (annotation-build-2026-11-04.log). Tests cover annotation geometry, source-fold keyboard/direct-link behavior, material selection colors, dark/light serious/critical axe checks, responsive bounds, existing routing/demo restrictions, and visual regression. Desktop/mobile navigation and source screenshots were inspected locally; this does not establish pixel identity to the reference.
- Design detector ran once on App.tsx and shell.css; it reported only two overused-font warnings for the retained reference fonts Inter and Plus Jakarta Sans (annotation-design-detect-2026-11-04.json). These are not accessibility or runtime failures. Dev server on port 5173 responds locally for continued user annotation.
- No PRD, authoring skill, or canonical fixture edits. Chromium emulation only; no independent post-change review, new clean-copy deployment run, large-vault benchmark, or expanded security acceptance. Earlier contract/security blockers remain unchanged.


### Iteration 12 — Horus branding and producer/consumer compatibility audit, 2026-11-04

- Applied the new annotation: replaced the only runtime Quatro brand with Horus; aligned brand/context text using a shared flex baseline. Preserved the smaller muted context and existing responsive layout. Updated current design/readme wording; historical log entries keep their original names.
- Reproduced the authoring boundary against raw learning-workflow contracts/roles/template and both original/corrected forward packages. The protected 33-file skill tree and package trees remained byte-identical before/after. Website fixture copies match their authoritative template/corrected counterparts. No skill, authoring template, PRD, or canonical input package was modified.
- SKILL_COMPATIBILITY_AUDIT.md separates producer-profile recommendations from consumer defects. Template/corrected k-NN import cleanly; the original failed forward graph is still rejected. Thirteen bounded observations cover core mapping, missing fields/directive pointers, H4 page-index mismatch, missing display directives, demo hash pinning, SVG restrictions, and ignored media. Passing characterization assertions are not acceptance of observed defects. Full hashes and observations are in app/evidence/skill-compatibility-audit-2026-11-04.json; the optional reproducer is app/tests/skill-compatibility.audit.test.tsx.
- Audit harness failure history retained: first used the parent folder instead of nested original package; second incorrectly assumed an H4 rendered ID was present in the derived routing index. Corrected the harness and captured actual behavior; did not alter audited artifacts. Logs: skill-compatibility-audit-first/second-2026-11-04.log and final skill-compatibility-audit-2026-11-04.log. This is an in-thread audit, not independent review or a new source-fidelity/learning-effectiveness claim.
- UI verification: 73 primary unit tests and 61 Chromium browser cases passed, one mobile-only case skipped on desktop. The first browser run used stale dist and failed four new branding expectations (horus-first-suite-2026-11-04.log; attachments in horus-stale-build-check-2026-11-04). Rebuilt, regenerated changed snapshots, visually inspected desktop/mobile together (horus-reviewed-layouts-2026-11-04.png), then passed the regular no-update suite (horus-verified-suite-2026-11-04.log). Prior snapshots remain in baselines-before-horus-2026-11-04/. Production build and final TypeScript/build check passed, with the existing large-chunk warning. Design detector ran once and reported only the two retained reference-font warnings.
- New work is a proposal: a consumer-specific H2/H3 authoring profile, final-byte compatibility checks, and explicit feature limits without altering /v1 semantics. General registration, full graph visualization, validation, media, demo/security, fresh deployment, and independent post-change acceptance remain open. The local dev server is left running on 5173 for user annotation.


---

<!-- merged from docs/viewer-cleanup.md -->
## Viewer-only cleanup — 5 November 2026

User-authorized scope: physically remove unused application modules while
preserving the current repository organization and Markdown Extended Syntax Test.

### Removed

- Knowledge dashboard/explorer, catalog API client and associated tests.
- Go runtime, scanner, uploads, HTTP handlers and backend tests.
- Projects, Tasks, Meetings, Calendar, Library and Integrations scaffolds.
- Embedded/external reader integration, unused package graph/demo renderer,
  multi-fixture browser suite, runtime compatibility audit and API proxies.
- Backend npm workspace, Go/live commands and environment example.

### Preserved

- Showcase Markdown, reader UI, sanitization, math/Mermaid, navigation, themes
  and foldable source disclosures.
- `frontend/`, `backend/`, `shared/`, `content/` and `docs/` organization.
- Canonical packages, authoring contracts, skill, PRD, Figma and local config.
- Read-only importer/mutation tests; importer moved from the removed backend
  module into `frontend/scripts/import-package.ts`.
- Historical evidence, screenshots and reports. Historical scripts referring
  to the former `App.Markdown` export or deleted modules are archived evidence,
  not current executable acceptance. No failed evidence was overwritten.

### Current Verification

Use root `npm test`, `npm run build`, and `npm run test:e2e`. These commands no
longer require Go or a vault. Browser acceptance covers only the single-note
viewer, not removed modules. Verification results are recorded in the latest
`PROJECT_LOG.md` entry; prior Knowledge acceptance is historical only.


---

<!-- merged from docs/independent-review-2026-11-04.md -->
## Independent integration review — November 4, 2026

Separate read-only reviewer agent inspected Go scanner/HTTP/package boundaries, frontend navigation, and orchestration. It reproduced failures in disposable directories; it did not edit the repository or external vault. This is runtime review, not independent authoring/content approval.

### Findings Preserved

1. **P1, overlapping roots:** configuring app-owned ContentRoot equal to, nested under, containing, or aliased to ObsidianRoot allowed an upload into the protected external tree. Reproduction: identical temporary roots, upload `review.md`, HTTP 201 and an external `uploads/review.md` file.
2. **P2, filename versus display title:** `b.md` with frontmatter `title: Display title` appeared in backend related results but frontend resolved links by displayed title. It could report missing or choose another note titled B.
3. **P2, explicit Sync cache:** same-size replacement preserving mtime left old bytes/version marked ready even after forced sync.

The reviewer found no generated absolute-root leak in representative responses. It did not browser-test no-reload or establish race-proof filesystem isolation. Its passing tests did not negate the three reproduced defects.

### Fixes And Regression Evidence

- Go `uploadRoot` canonicalizes existing ancestors and rejects root equality/nesting/aliases **before mutation**, failing closed if verification fails. `TestUploadsRejectOverlappingAndAliasedSourceRootsBeforeMutation` includes equal roots, both nesting directions, symlink aliases and nonexistent nested roots. Similar-looking disjoint siblings still allow uploads.
- Summaries now emit `relativePath`. Frontend links resolve actual source-relative filenames before basename/title fallbacks; explicit `.md` links cannot silently select a different known filename by display title. The new catalog regression includes a misleading B-titled note, missing filename and foreign-source collision.
- Explicit `Catalog(true)` clears byte caches before rereading. `TestExplicitSyncBypassesCacheForSameSizeAndMtime` verifies changed content/version after timestamp-preserving replacement.

Backend regressions, race tests, vet, frontend unit tests and the final browser/live checks were rerun after fixes. These are corrective rechecks by implementers, **not a second independent approval**. Concurrent hostile filesystem replacement and arbitrary user-controlled local runtime environments remain outside the established boundary.


---

## Renderer dan urutan folder — 7 November 2026

### Perubahan yang memengaruhi integrasi `learning-workflow`

Perubahan berikut mengubah kontrak antara skill `learning-workflow` dan aplikasi Horus. Berkas `learning-workflow/references/horus-bundled-folder.md` belum diperbarui dan perlu penyesuaian dengan izin pengguna.

1. **`folder.json` `order` kini dibaca aplikasi** (`frontend/src/bundled-content.ts`, `frontend/src/folder-support.ts`). Materi dan demo diurutkan menurut `order.materials` dan `order.demos`. Entri yatim, entri ganda, dan berkas yang tidak terdaftar menghasilkan `console.warn`; berkas yang tidak terdaftar ditambahkan di akhir. Tanpa `order`, urutan kembali ke nama berkas (numerik). Dampak pada referensi skill: paragraf "Until the Horus app reads `order`" dan "Known conflict" tidak berlaku lagi. Pemblokir "bundler masih mengurutkan menurut nama berkas" dapat ditutup setelah tes `tests/folder-support.test.ts` dan e2e dijalankan oleh pemilik skill.
2. **`_template/folder.json` memuat `order`** (`materials: ["01-materi"]`, `demos: []`). Skill menyalin template ini, sehingga `order` ikut tersalin.
3. **ID catatan materi tidak berubah.** `noteId` masih memakai awalan angka nama berkas bila ada (`sbd-01`), dan `<prefix>-<slug>` bila tidak ada. Mengganti nama berkas ke slug tanpa angka mengubah ID catatan, sehingga penggantian tetap menunggu keputusan pengguna.
4. **`sources.md` berbentuk tabel kini dirender** (`parseSources`). Format kontrak: kolom `Nama file` (tautan) dan `Deskripsi singkat`. Daftar butir `- [..](..)` tetap didukung. Pipa dalam deskripsi ditulis `\|`. Sebelumnya cabang non-SBD menampilkan tabel Markdown biasa.
5. **Fragment tanpa awalan `user-content-` kini berpindah halaman** (`#contoh-membangun-pohon-play-tennis`). Aturan skill "jangan menulis `#slug` mentah" tetap lebih aman, tetapi tidak lagi menyebabkan tautan diam. `#pohon` mentah yang tidak cocok dengan heading mana pun tetap jatuh ke halaman pertama.
6. **Skrip `test` memakai glob `tests/*.test.ts tests/*.test.tsx`; `test:e2e` menjalankan semua spec.** Tes baru: `tests/folder-support.test.ts`, `tests/e2e/bundled-folders.spec.ts`.

### Status verifikasi

- Gallery ganda **tidak terbukti**: pada `if3170-decision-tree-knn` dan `sbd-if3140`, setiap gambar muncul sekali di tampilan catatan dan tampilan folder. Tidak ada kode Gallery yang diubah; tes e2e menjadi regresi.
- `npm run verify`: 47 unit test lulus, build berhasil (peringatan bundle >500 kB masih ada), e2e 62 lulus dan 4 gagal. Keempat kegagalan adalah snapshot `design-system` (light/dark source, desktop/mobile; 719 piksel). Penyebabnya dua baris CSS `.horus-tab--neutral` di `src/design-system/components.css` yang belum di-commit dan ada sebelum sesi ini. Dengan versi HEAD berkas itu, 16 tes design-system lulus. Belum diputuskan: perbarui snapshot atau revisi CSS.
- Folder materi nyata belum memuat `order`; tes urutan e2e pada folder nyata hanya regresi, bukan bukti merah-ke-hijau. Bukti urutan ada di unit test.

### Alternatif kontrak ordering dan ID (menunggu pilihan pengguna)

Urutan sudah dibaca dari `order`. Dua keputusan kontrak masih terbuka; belum ada yang diimplementasikan. Kondisi sekarang: ID materi memakai awalan angka nama berkas bila ada, selain itu `<prefix>-<stem>`.

**A. Sumber ID catatan materi**

| Opsi | Aturan | Akibat |
| --- | --- | --- |
| A1 (kondisi sekarang) | Awalan angka bila ada, selain itu stem. | Tidak ada migrasi. Setelah berkas diganti slug, ID IF3170 dan SBD berubah dari `sbd-01` menjadi `sbd-pengantar`; tautan, tes, dan library tersimpan di browser ikut berubah. |
| A2 | Selalu `<prefix>-<stem>`; awalan angka hanya dihapus dari kontrak. | Aturan paling sederhana. ID lama (`sbd-01`) hilang pada semua folder; `version` harus dinaikkan dan tes yang memakai ID lama diperbarui. |
| A3 | `order.materials` menerima objek `{file, id}` untuk ID yang dipertahankan. | ID lama bisa dipertahankan setelah ganti nama. Kontrak lebih rumit dan perlu perubahan pemeriksa skill. |
| A4 | ID dari frontmatter `id:` pada tiap materi. | ID eksplisit dan tahan ganti nama. Menambah satu bidang wajib di setiap materi. |

Rekomendasi: A2 bila library tersimpan boleh direset (satu pengguna, folder dibundel); A3 bila ID lama harus bertahan.

**B. Penanganan `order` yang tidak konsisten**

| Opsi | Aturan | Akibat |
| --- | --- | --- |
| B1 (kondisi sekarang) | Peringatan konsol; berkas tak terdaftar ditambahkan di akhir. | Aplikasi tetap jalan; kesalahan mudah lolos. Penjaga: tes `content folders honour the order contract`. |
| B2 | Build gagal bila ada entri yatim, ganda, atau berkas tak terdaftar. | Kesalahan tertangkap sebelum rilis; menghambat pengeditan setengah jadi. |
| B3 | Folder tanpa `order` ditolak (tanpa fallback nama berkas). | Kontrak seragam; IF3170 dan SBD harus mendapat `order` lebih dulu. |

Rekomendasi: B1 sekarang, B2 setelah IF3170 dan SBD memuat `order`.

### Pembaruan template dan README (item 3)

`_template/materials/01-materi.md` diganti `materi.md`, `folder.json` memuat `order.materials: ["materi"]`, `laboratory.md` menautkan `demos/nama-demo.js`, `demos/README.md` dan `content/knowledge/README.md` menjelaskan slug tanpa angka dan `order`. Dampak pada skill: salinan template kini sesuai kontrak; aturan "prefiks `01-`" dan "01-01-nama.js" hilang. Snapshot `design-system` (4 berkas `*-source-*`) diperbarui karena CSS `.horus-tab--neutral` yang belum di-commit. Referensi `horus-bundled-folder.md` belum diubah; pencabutan blocker dilakukan pemilik skill setelah revisi ini.

### Keputusan A2 + B1 dan migrasi IF3170 dan SBD — 7 November 2026

**Keputusan pengguna:** A2 (ID selalu `<prefix>-<stem>`), B1 (peringatan konsol untuk `order` tidak konsisten), migrasi IF3170 dan SBD, dan nama tampilan folder diganti.

**Perubahan integrasi `learning-workflow`:**
1. **ID catatan materi kini hanya `<prefix>-<stem>`.** Aturan awalan angka dihapus dari `noteId` (`bundled-content.ts`). Contoh: `sbd-01` menjadi `sbd-pengantar`, `if3170-decision-tree-knn-02` menjadi `if3170-decision-tree-knn-decision-tree-learning`.
2. **Sinkronisasi library tersimpan berubah** (`library.ts`, `addBundledContent`). Saat versi folder naik, nama folder di library diperbarui ke nama bundel, dan catatan folder itu yang ID-nya tidak ada lagi di bundel dihapus. Tanpa ini berkas yang diganti nama meninggalkan catatan lama. Catatan buatan pengguna di dalam folder bundel ikut terhapus bila versinya naik; folder lain tidak terpengaruh.
3. **Folder dimigrasi ke slug dan `order`.**
   - IF3170 (`version` 7 menjadi 8): `decision-tree-knn`, `decision-tree-learning`, `knn`; demo `knn-satu-dimensi`.
   - SBD (`version` 9 menjadi 10): `pengantar`, `storage-indeks`, `performance-tuning`, `query-sql`, `transaksi`, `concurrency`; demo `bplus-tree`, `static-hashing`.
   - Tautan nama berkas di `guide.md`, `laboratory.md`, `sources.md`, `README.md`, dan `knn.md` ikut diperbarui; isi pembelajaran tidak berubah.
4. **Nama tampilan folder:** `IF3170 Inteligensia Artifisial` dan `IF3140 Sistem Basis Data`. ID dan direktori (`if3170-decision-tree-knn`, `sbd-if3140`) tidak berubah, sehingga URL folder tetap.
5. **ID demo di URL berubah:** `#folder-demo-01-bplus-tree` menjadi `#folder-demo-bplus-tree`.

**Dampak bagi pemilik skill:** `check_horus_bundled_folder.py` kini dapat dijalankan pada dua folder itu. Aturan 14 dan paragraf `order` di referensi siap dicabut dari daftar blocker.

**Verifikasi:** `npm run verify` lulus (52 unit test, 68 e2e). Tes baru: urutan SBD menurut `order` (alfabet akan menaruh `concurrency` pertama), ID hanya dari slug, penggantian nama folder dan pembersihan catatan lama. Tidak dijalankan terhadap kode lama, sehingga fase merah tidak dibuktikan. Browser dengan library lama belum diuji manual selain tes unit sinkronisasi.

### Penggantian nama direktori folder — 7 November 2026

Atas permintaan pengguna, direktori dan `id` folder diganti, sehingga URL folder dan ID catatan berubah.

| Lama | Baru | `noteIdPrefix` |
| --- | --- | --- |
| `if3170-decision-tree-knn` | `if3170-inteligensia-artifisial` | `if3170` (sebelumnya mengikuti `id`) |
| `sbd-if3140` | `if3140-sistem-basis-data` | `sbd` (tetap) |

Contoh ID catatan: `if3170-knn`, `sbd-pengantar`. Nama tampilan tidak berubah dari entri sebelumnya.

**Dampak pada `learning-workflow`:** `id` di `folder.json` harus sama dengan nama direktori, jadi skill memakai nama baru pada pemeriksa dan provenance. ID demo mengikuti `folder-demo-<stem berkas demo>`.

**Aplikasi:** `library.ts` memuat daftar `retiredBundledFolders` (`sbd-if3140`, `if3170-decision-tree-knn`). Library tersimpan yang masih memuat ID lama kehilangan folder dan catatan lama itu, lalu mendapat folder baru. `openedAt` dan `importedAt` catatan lama tidak dipindahkan. Verifikasi: `npm run verify` lulus (53 unit test, 68 e2e); migrasi ID folder hanya diuji lewat unit test, belum di browser dengan library lama.

### Pembersihan folder selain IF3140 dan IF3170 — 7 November 2026

Atas permintaan pengguna, folder aplikasi selain dua folder bundel dihapus beserta catatan dan tag-nya.

- **Dihapus dari kode:** folder `Examples` (catatan `markdown-extended-syntax-test` dan `reading-notes`) dan `Garden` (`small-garden`), fungsi `addExamples`, bidang `examplesVersion`, serta berkas `src/example-reading.md` dan `src/example-garden.md` (dihapus lewat `git rm`, belum di-commit). Perpustakaan awal kini hanya berisi folder bundel.
- **Library tersimpan:** pembersihan satu kali (bidang `bundledOnly` pada library) menghapus setiap folder yang bukan folder bundel beserta catatannya. Tag diturunkan dari catatan, sehingga ikut hilang. Catatan tanpa folder tidak dihapus. Setelah penanda terpasang, folder buatan pengguna tidak dihapus lagi.
- **Tetap ada:** `src/showcase.md` (fixture rute uji sintaks dan tes renderer; tidak lagi menjadi catatan di library) dan `content/knowledge/_template` (template skill, bukan folder aplikasi).
- **Dampak pada `learning-workflow`:** tidak ada pada kontrak folder. Skill tidak boleh bergantung pada folder `examples` atau catatan `showcase`.
- **Tes:** tes e2e `library.spec.ts` yang memakai Examples/Garden diarahkan ke IF3170/SBD; tes pembersihan satu kali ditambahkan di `library.test.ts`. `npm run verify` lulus (53 unit test, 68 e2e). Sesuai instruksi, tidak ada tes merah dan tidak ada uji manual di browser.

### State komponen tertutup dan Question Map per materi — 7 November 2026

**1. Komponen tertutup (`<details>`, callout lipat `[!x]-`/`[!x]+`) kembali tertutup saat pindah halaman.**
- Sebab: state hanya disimpan saat komponen halaman dilepas (unmount) ke `Map` milik `NoteReader`. State hilang saat catatan diganti, pada reload, dan pada jalur lain yang melepas komponen sebelum penyimpanan. Pindah Next/Previous dalam satu catatan sudah bekerja.
- Perbaikan: state disimpan pada setiap event `toggle`, di penyimpanan tingkat modul, dan disalin ke `sessionStorage` (`horus-details-state`). Kunci: `<id catatan>:<id halaman>` plus indeks `details` dalam halaman. State bertahan untuk pindah halaman, pindah catatan, dan reload dalam satu tab; hilang saat tab ditutup. Bukti: `tests/e2e/reader-state.spec.ts`.

**2. Question Map berhalaman, satu H1 per materi** (`reader-document.tsx`, `KnowledgeApp.tsx`).
- Format: `## UTS` dan `## UAS` tetap di awal, lalu satu `# Latihan <Materi>` per materi dengan urutan `order.materials`; di bawahnya `##` untuk kelompok soal. Latihan soal hanya ditulis di sini, tidak di berkas materi.
- Perilaku: Question Map memakai pager seperti materi (mengikuti tombol "semua bagian"). Sebuah H1 setelah konten awal memulai halaman baru dan berbagi halaman dengan `##` yang langsung mengikutinya. H1 pembuka dokumen (materi, Guide) tidak berubah. Folder tanpa H1 tambahan (IF3170, IF2120) hanya mendapat pager UTS dan UAS.
- Template (`_template/question-map.md`), `content/knowledge/README.md` aturan 8, dan `docs/knowledge-current-architecture.md` diperbarui.
- Bukti: `tests/reader-document.test.tsx` dan `tests/e2e/reader-state.spec.ts`.

**Perubahan yang diperlukan di skill `learning-workflow` (belum dikerjakan):**
1. Aturan 1 ("tanpa H1") mendapat pengecualian untuk `question-map.md`: H1 per materi setelah `## UTS` dan `## UAS`.
2. Aturan 8: format `question-map.md` seperti di atas; jumlah H1 sama dengan jumlah berkas di `order.materials`, urutan sama.
3. Latihan soal tidak ditulis di berkas materi. Keputusan terbuka: aturan 5 melarang callout untuk latihan dan jawaban; bila jawaban boleh dilipat dengan `> [!example]- ...`, aturan itu perlu dilonggarkan.
4. Pemeriksa `check_horus_bundled_folder.py`: periksa jumlah dan urutan H1 di `question-map.md`, dan peringatkan heading seperti "Latihan" atau "Soal" di berkas materi.
5. Konten yang ada: `README.md` SBD menyebut "bank soal per chapter" di dalam materi. Pemindahan ke `question-map.md` adalah pekerjaan konten, belum dilakukan.
6. Folder bundel ketiga `if2120-probabilitas-statistika` muncul di `content/knowledge` di luar sesi ini; tes pembersihan library kini mengikuti daftar bundel, bukan dua ID tetap.

**Verifikasi:** `npm run verify` lulus (58 unit test, 72 e2e). Tidak ada uji manual di browser.

### Bank soal SBD dipindahkan ke Question Map — 7 November 2026

Atas persetujuan pengguna: bagian `## Soal dan Pembahasan <materi>` di akhir enam materi SBD dipindahkan ke `question-map.md` sebagai `# Soal dan Pembahasan <materi>` (satu H1 per materi, urutan `order.materials`). Level heading di dalamnya diturunkan satu tingkat (H3 menjadi H2, H4 menjadi H3); isi tidak diubah. H1 pembuka `# Question Map` diganti frontmatter `title: Peta Soal` agar H1 hanya satu per materi. `folder.json` `version` 10 menjadi 11. Baris "Soal terkait: <judul>" di materi tetap sebagai teks penunjuk, bukan tautan. Cadangan sebelum perubahan ada di `/tmp/sbd-materials-backup` dan `/tmp/sbd-question-map-backup.md` (sementara). `npm run verify` lulus (58 unit test, 72 e2e). Folder IF3170 dan IF2120 belum dipindahkan: materinya masih memuat heading `Latihan`/`Soal` (lihat `learning-workflow/docs/revisions.md` entri 42).

### Gaya diagram seragam — 7 November 2026

Kontrak gaya diagram baru ada di `learning-workflow/references/diagram-style.md` (lihat entri 43–44 `docs/revisions.md`). Sisi Horus: diagram bundel dimuat lewat `<img>`, sehingga tidak mengikuti tema dan lebar tampil maksimum 792 px di kolom baca (diukur di Guide pada jendela 1440 px). Graf IF3170 (`03-knowledge-graph.svg`, `01-pohon-tenis.svg`) dan graf IF2120 (`knowledge-graph.svg`) diselaraskan; graf IF2120 ditumpuk vertikal menjadi 600×1240. Tidak ada perubahan kode aplikasi. Tes `library.test.ts` disesuaikan karena `question-map.md` SBD kini berfrontmatter. Cadangan sebelum perubahan: `/tmp/if2120-diagrams-backup`, `/tmp/if3170-diagrams-backup`, `/tmp/sbd-materials-backup` (sementara). `npm run verify` lulus (58 unit test, 72 e2e).

### Question Map tanpa H1, soal di luar callout — 7 November 2026

Menggantikan entri "State komponen tertutup dan Question Map per materi" pada bagian H1:
- **Format:** `## UTS`, `## UAS`, lalu satu `## Latihan <materi>` per materi (urutan `order.materials`) dengan `###` di dalamnya; tanpa H1. Soal ditulis ulang sebagai teks biasa di luar callout; jawaban di callout lipat `> [!example]- Jawaban`, ditulis dalam KaTeX satu langkah per baris tanpa label asal.
- **Aplikasi:** logika H1 di `reader-document.tsx` dibatalkan beserta `tests/reader-document.test.tsx`; Question Map tetap berhalaman (satu halaman per `##`). Tes e2e `reader-state.spec.ts` memakai struktur H2/H3.
- **Konten SBD:** bank soal yang sudah dipindahkan diturunkan satu tingkat lagi (H1 menjadi H2, dan seterusnya sampai H4). Format jawaban SBD masih format lama (label "Soal asli.", "Pembahasan penyusun", callout tanpa lipat, sekitar 107 label); pemeriksa melaporkan 151 galat di `question-map.md` SBD. Tidak ditulis ulang.
- **IF2120:** versi folder 4 dengan penanda waktu 11:27:40, setelah perubahan isi terakhir (11:27:27); graf `knowledge-graph.svg` di build identik dengan sumbernya (hash sama, 600×1240). Catatan tersimpan di browser hanya memuat Markdown; gambar selalu dari build.
- **Tes:** `bundled-folders.spec.ts` memakai `expect.poll` untuk urutan materi (sebelumnya gagal sekali pada mobile karena membaca sebelum render). `npm run verify`: 54 unit test, 72 e2e.

### Format jawaban Question Map — 7 November 2026

Aturan baru (skill `horus-bundled-folder.md` aturan 8, entri 50 `docs/revisions.md`): tiap subsoal di paragraf sendiri; jawaban memuat rumus, substitusi, dan langkah satu per blok dengan baris keterangan; rumus sebagai blok `$$` multi-baris atau `aligned`. Pengujian render: baris berurutan dalam callout menyatu menjadi satu baris dan `$$...$$` satu baris menjadi inline, jadi pemisahan harus memakai baris `>` kosong dan `$$` di baris sendiri. Template `_template/question-map.md` dan `content/knowledge/README.md` diperbarui. Tidak ada perubahan kode aplikasi. Konten IF2120 dan SBD belum mengikuti format ini.

### Panel Contents menutup saat pindah section — 8 November 2026

- **Sebab:** `KnowledgeApp.tsx` memanggil `setContentsOpen(false)` setiap `view` atau `id` berubah, sehingga panel Contents di kiri (Daftar isi dan Daftar halaman) ditutup paksa saat pindah catatan atau section.
- **Perbaikan:** di layar lebar (lebih dari 1100 px) panel tetap seperti yang dipilih pembaca, dipertahankan juga setelah reload dalam satu tab (`sessionStorage`, kunci `horus-contents-open`). Di layar sempit panel berupa overlay dan tetap menutup setelah navigasi, seperti sebelumnya.
- **Bukti:** `tests/e2e/reader-state.spec.ts` (desktop dan mobile) gagal sebelum perbaikan di desktop, lulus sesudahnya. `npm run verify`: 54 unit test, 74 e2e.
- **Dampak pada skill:** tidak ada. Bagian "Expected Horus UI" aturan 15 tidak menyebut perilaku ini.
