# Viewer-only cleanup — 5 November 2026

User-authorized scope: physically remove unused application modules while
preserving the current repository organization and Markdown Extended Syntax Test.

## Removed

- Knowledge dashboard/explorer, catalog API client and associated tests.
- Go runtime, scanner, uploads, HTTP handlers and backend tests.
- Projects, Tasks, Meetings, Calendar, Library and Integrations scaffolds.
- Embedded/external reader integration, unused package graph/demo renderer,
  multi-fixture browser suite, runtime compatibility audit and API proxies.
- Backend npm workspace, Go/live commands and environment example.

## Preserved

- Showcase Markdown, reader UI, sanitization, math/Mermaid, navigation, themes
  and foldable source disclosures.
- `frontend/`, `backend/`, `shared/`, `content/` and `docs/` organization.
- Canonical packages, authoring contracts, skill, PRD, Figma and local config.
- Read-only importer/mutation tests; importer moved from the removed backend
  module into `frontend/scripts/import-package.ts`.
- Historical evidence, screenshots and reports. Historical scripts referring
  to the former `App.Markdown` export or deleted modules are archived evidence,
  not current executable acceptance. No failed evidence was overwritten.

## Current Verification

Use root `npm test`, `npm run build`, and `npm run test:e2e`. These commands no
longer require Go or a vault. Browser acceptance covers only the single-note
viewer, not removed modules. Verification results are recorded in the latest
`PROJECT_LOG.md` entry; prior Knowledge acceptance is historical only.
