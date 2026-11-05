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
