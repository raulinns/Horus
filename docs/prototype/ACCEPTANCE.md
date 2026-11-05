# Acceptance and independent evidence plan

Tests are defined before implementation. Generated output is never its own oracle.

## Contract traversal

1. Canonical template and corrected k-NN load through the same public importer function.
2. Fixture byte inventories before and after every suite are identical.
3. The normalized model contains exact source IDs, status, metadata, references, hashes, and canonical raw Markdown.
4. Both structure widgets reference the same in-memory graph object identity/content hash.
5. No browser payload, diagnostic, URL, DOM attribute, console entry, or screenshot contains a private absolute path.

## Rendering

- Template proves frontmatter, provenance, diagram, graph, outline, demo, and draft/unverified signals.
- Corrected k-NN proves formulas, exact five-concept outline, shared-premise chain, citations, and raw source metadata.
- Standard Markdown, tables, code, formulas, allowed callouts, and four directives have DOM assertions.
- Parser failure preserves escaped raw Markdown and an actionable diagnostic.
- Missing assets preserve caption/alt/manifest identity and do not create broken uncontrolled elements.

## Required negative fixtures

| Mutation | Expected result |
|---|---|
| unknown schema version | fatal enhanced import; safe raw fallback if entry resolves |
| missing manifest | fatal package error |
| duplicate global ID | fatal with both safe relative locations |
| unresolved source reference | localized warning; citation marked unresolved |
| missing heading anchor | structure section-fatal; prose readable |
| graph cycle | graph/outline section-fatal; prose readable |
| graph/outline divergence | both structure widgets disabled from one diagnostic |
| missing diagram | inline missing-asset fallback |
| SVG forbidden content | SVG rejected; metadata fallback; no active node |
| demo external URL | iframe request blocked and violation reported |
| demo storage/parent DOM attempt | access throws/fails; host state unchanged |
| malformed directive | escaped raw directive plus warning |
| unavailable canonical source | stale/source-unavailable state; cached bytes labeled honestly |
| status/review inconsistency | warning; source status displayed unchanged |

Additional mutations cover absolute/UNC/drive paths, encoded traversal, escaping symlinks, manifest/note ID mismatch, malformed YAML/JSON, repeated anchors, unknown directive attributes, broken proposition/chain IDs, media hash mismatch, oversized files, and MIME/content mismatch.

## Browser matrix

- Chromium via Playwright at 1440×900 and 390×844; one 768px intermediate check for navigation collapse.
- Light, dark, and reduced-motion contexts.
- Every route/state has console-error and unexpected-network assertions.
- Keyboard-only sequence covers skip link, package navigation, outline anchors, metadata/source disclosure, theme control, graph controls, demo controls, and recovery actions.
- Focus remains visible and unobscured; route/state changes focus the main heading or diagnostic summary as appropriate.
- axe-core has zero serious/critical violations; any lower-impact exception is documented with DOM evidence and owner.
- Major-state visual baselines: valid template, valid k-NN, loading, empty, warning/stale, missing asset, unsupported version, malformed package, raw fallback; desktop and mobile for valid plus fatal/fallback states.

## Security assertions

- Host CSP is present in production response.
- Demo iframe sandbox tokens equal the approved allowlist; no `allow-same-origin`.
- Demo `fetch`, XHR, WebSocket, EventSource, beacon, external image/font/script, worker, form, popup, top navigation, cookies, local/session storage, indexedDB, and parent DOM probes cannot gain authority.
- Parent ignores forged, wrong-source, oversized, or unknown bridge messages.
- SVG corpus rejects `script`, `foreignObject`, event handlers, external/JavaScript URLs, CSS imports, external fonts, XML entities, and unsafe links.
- Path corpus rejects root escape before read and does not leak the host path in errors.

## Reproducibility and independent review

1. Record Node/package-manager/browser versions and lock hash.
2. Run parse/unit/mutation suites from the normal workspace.
3. Copy tracked prototype sources into a clean temporary directory, install from lockfile, build, start production mode, and execute smoke tests without fixture mutation.
4. Compare fixture hashes and built manifest; document framework-generated nondeterministic fields if any.
5. A fresh read-only reviewer receives the original brief, raw contract paths/hashes, test reports, screenshots, axe output, network/console logs, CSP/sandbox probes, clean-build record, and source diff. The reviewer may not edit reviewed files.

## Acceptance gate

Implementation is acceptable only when all required positive and negative cases produce their specified classification/fallback, all security probes fail closed, source inventories are byte-identical, browser/accessibility assertions pass, clean-build smoke passes, and the independent review has no blocking finding. A passing prototype remains non-production.

## User-approved reader refinement — 2026-11-03

This scoped refinement does not mark the broader acceptance gate above complete.

- One Header per page by default; Header 2 stays within its parent. H4+ is preserved as content but excluded from the two-level TOC.
- Daftar Konten is left-aligned; other navigation groups are centered. Daftar Isi contains only current-Materi Header/Header 2; Daftar Materi is separately labeled below it.
- A single switch in Tampilan offers all-Header mode and retains the current heading when switched back.
- Header/material changes, source view, direct anchors, Back/Forward, cross-page block references, and footnote return links work without reloading the document.
- Inactive page DOM detaches, disclosure state restores, settings remain stable, and demos do not run until started or remain mounted after leaving their page.
- Unit checks cover grouping, fenced headings, formatted titles, canonical anchors/directives/source immutability, duplicate generated IDs across directive chunks, and global target mapping. Chromium desktop/mobile checks cover routing, keyboard focus, geometry, axe, and visual baselines; responsive bounds also include 360, 768, and 1024px.
- Final evidence is recorded in iteration 10 of PROJECT_LOG.md. No independent review, new clean-copy/deployment proof, or large-vault performance result is implied.
