# Knowledge frontend handoff — 2026-11-04

## Ownership and integration

- Implemented only `frontend/src/features/knowledge/**`, the two `frontend/tests/knowledge*.test.tsx` files, `frontend/tests/e2e/knowledge.spec.ts`, and this report. No App/main/config/script changes by this implementation agent.
- Public entry point: `frontend/src/features/knowledge/index.ts` exports `KnowledgeApp` and the `KnowledgeAppProps` type.
- Signature: `KnowledgeApp({ renderReader }: { renderReader: (detail: KnowledgeNoteDetail) => ReactNode })`.
- Parent supplies the existing reader, keeps explicit `?fixture=` routing outside this component, and owns the Vite API proxy. Parent integration was present for the successful browser checks.
- No dependencies added. Uses React, browser History/Fetch/XHR/FormData/AbortController APIs, shared catalog types, and the existing shared fenced-code masker. Tests use the existing Vitest/Testing Library/Playwright/axe packages.

## Surface and behavior

- Operational blue/slate workspace, not marketing cards: semester/course browse sidebar, course search, source status disclosure, full-text note explorer, and Markdown upload. Mobile course navigation is an explicit collapsed disclosure to keep the workspace first.
- Course groups and counts come from `catalog.courses`; source counts/status come from `catalog.sources`; list totals come from actual catalog notes. No fabricated statistics.
- Search includes title, summary, body/metadata `searchText`, course, folder, and tags. Whitespace-separated search terms use case-insensitive AND matching. Course/source/folder/tag filters combine; Reset filter clears them.
- Initial loading, initial failure/retry, successful empty catalog, filtered empty results, invalid/unsupported notes, partial/unavailable sources, stale retained catalog, sync-in-progress, sync result, and upload failures have separate readable states.
- Source status and last successful sync time remain explicit, including retained copies when a source is unavailable. A scan time is never labeled as a source's successful sync time. Failed fetches retain prior catalog/detail and label it as potentially stale.
- `GET /api/knowledge/catalog` runs initially and every five seconds while visible, plus when visibility returns. It does not reload the document or reset filters. Manual Sync uses `POST /api/knowledge/sync`; obsolete catalog requests are aborted.
- Routes are `/` and `/knowledge?note=<id>`. History pushState/popstate supports Back/Forward without document reload. Course selection and explicit explorer return keep current in-memory filters. Route changes focus the main heading.
- Reader context includes course/semester/folder/source, read-only status, timestamps, source failure warning, explorer return, related notes, and an explicit return link using `from=<previous-note-id>`.
- A changed catalog note version fetches and replaces actual detail, rather than merely changing a banner. Aborted and late note requests cannot overwrite a newer route. On update failure the retained detail is explicitly labeled stale and retry remains available.
- Relative Markdown note links and plain wiki links resolve within the same source, preferring current-folder matches before unique title matches. Ambiguous and missing links show actionable fallback without blanking the reader.
- Plain wiki links are rewritten only in a cloned derived `record.model.markdown` passed to the render prop. `rawMarkdown`, canonical metadata, `/v1` structures, and source files are untouched. Fenced/inline code and embeds are not rewritten.
- Obsidian handoff accepts only a validated `obsidian://open?vault=...&file=...` URL with required nonempty values, no extra/duplicate parameters, credentials, traversal, absolute file paths, control bytes, or `.obsidian` target. The URL is displayed first; a separate confirmation link is the only custom-protocol handoff. Article Obsidian links never auto-launch.
- Upload requires an explicit nonempty `.md` selection, maximum 512 × 1024 bytes, then Upload. XHR reports actual byte progress and a separate server-validation waiting state. Multipart field is `file`. Server error messages, including HTTP 409 duplicates, stay visible; no optimistic success/import. Cancellation aborts the request.
- Parent reader remains responsible for Markdown/media rendering and safe `GET /api/knowledge/assets/{noteId}?path=...` URLs. Feature CSS excludes reader descendants from its generic control styling.

## Internal exports

- `catalog.ts`: `KnowledgeFilters`, `emptyFilters`, `filterNotes`, `noteRoute`, `readKnowledgeRoute`, `prepareKnowledgeMarkdown`, `validatedSourceUrl`, `NoteLinkResolution`, `resolveNoteLink`.
- `api.ts`: `KnowledgeApiError`, `getCatalog`, `syncCatalog`, `getNote`, `validateUpload`, `uploadMarkdown`.
- Only the component and its props type are re-exported from `index.ts`.

## Validation commands

Run from the repository root, using RTK:

```sh
rtk proxy npm exec --workspace=@horus/frontend -- tsc -b --pretty false
rtk proxy npm exec --workspace=@horus/frontend -- vitest run tests/knowledge-catalog.test.tsx tests/knowledge-app.test.tsx
rtk proxy npm exec --workspace=@horus/frontend -- vite build --logLevel error
rtk proxy npm exec --workspace=@horus/frontend -- playwright test tests/e2e/knowledge.spec.ts --workers=1
```

- Focused unit suite: 15 passing tests. Covers combined filters, title/body/metadata search, retained unavailable-source notes, URL validation, wiki preprocessing, link ambiguity, API endpoints/errors, upload limits, routes/focus/popstate, detail race cancellation, upload duplicate/success, explicit handoff, visibility gating, and actual version replacement.
- Initial integrated browser suite: 8 passing desktop/mobile cases. Includes filters, unavailable-source context, no-reload Back/Forward (window sentinel), related/wiki links, broken-link recovery, actual multipart duplicate/success uploads, direct missing-note recovery, dashboard axe scan with zero violations, and horizontal bounds.
- Final focused confirmation: **8 passed / 2 failed out of 10**. Added visible catalog/detail update passes on both devices. The two failures are the route-heading focus assertion: the existing embedded reader's initial layout effect steals focus after the wrapper focuses its heading. Parent identified and owns the App fix; no App changes were made here. Because those navigation cases stop at the focus assertion, the newly added reader horizontal-bounds assertion was not reached in that final run. Dashboard horizontal bounds and axe pass on both devices.
- Feature-only TypeScript checking and explicit TypeScript checking of all owned tests passed. Full `tsc -b` passed after the parent included the new features/components in its node project. Earlier test-only `ByRoleOptions.exact` errors were corrected; no configuration workaround was added here.
- Impeccable context was loaded once for the owned target; existing `docs/prototype/PRODUCT.md` and `DESIGN.md` supplied project context. Mechanical detector returned `[]`. Dashboard desktop/mobile screenshots were visually inspected; the resulting bounded fix collapses mobile course navigation.
- Screenshots are produced only by `knowledge.spec.ts`, under its normal Playwright output directories, named `knowledge-dashboard.png` and `knowledge-reader.png`. Existing viewer tests and goldens were not modified.

## Known limits and parent follow-up

- Catalog link resolution has no canonical filename field: it uses catalog folder/title. When a source filename differs from the exposed note title and no unique match is possible, users get explicit missing/ambiguous recovery rather than a guessed target. Embeds are left to the existing renderer, not newly implemented as cross-note transclusion.
- Filters survive navigation while this component remains mounted, not a full browser refresh. The `from` parameter retains immediate previous-note context; the full traversal chain is preserved in browser history rather than persisted as a separate graph.
- Successful API response shapes are trusted to the shared server contract; this feature is not a second importer/schema-validation boundary.
- Browser tests use deterministic mock catalog/detail/upload responses. They verify frontend behavior, not live filesystem scanning, parser fidelity, asset confinement, duplicate persistence, or external source availability. Parent owns backend integration and the full legacy reader regression baseline.
- Parent is correcting the embedded reader's initial focus behavior and nested main landmark. Parent also owns the full browser rerun. No further browser run was started after this coordination request, to avoid replacing shared Playwright evidence.
- Browser custom-protocol confirmation cannot prove Obsidian is installed or that the OS completed the handoff. Cancellation cannot promise rollback of a server import that already committed; catalog refresh discovers committed results.
- No authentication, cloud services, AI, external note edits/migrations, source write-back, `.obsidian` scanning, or authoring-contract changes were implemented.
