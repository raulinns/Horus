# Horus repository migration

Date: 4 November 2026. The existing OS workspace root remains `/home/raulin/.t3/projects/quatro-knowledge-management-system`; it is now the Horus repository root. No branch or commit is created.

## Before and after

| Before | After | Preservation |
| --- | --- | --- |
| `prototype-note-vault-viewer/app/` | `frontend/` | Entire app moved, including historical evidence and browser snapshots. UI behavior is not redesigned. |
| `prototype-note-vault-viewer/fixtures/template/` | `content/packages/template/` | Canonical package bytes preserved. |
| `prototype-note-vault-viewer/fixtures/knn/` | `content/packages/knn/` | Canonical package bytes preserved. |
| Other prototype docs, ADRs, `.gitignore` | `docs/prototype/` | Historical text and original paths remain unchanged. |
| `app/scripts/import-package.ts` | `backend/modules/knowledge/import-package.ts` | Only shared import paths change; `frontend/scripts/import-package.ts` re-exports it. |
| `app/src/model.ts` | `shared/knowledge.ts` | Implementation unchanged; frontend re-export shim retained. |
| `app/src/markdown.ts` | `shared/markdown.ts` | Implementation unchanged; frontend re-export shim retained. |
| App package lock | Root `package-lock.json` | Converted to workspaces by npm; original retained in `docs/prototype/app-package-lock.pre-workspace.json`. |
| App installed dependencies | Root `node_modules/` | Reused locally; reproducibility comes from root lockfile. |

The audit report is now `docs/prototype/SKILL_COMPATIBILITY_AUDIT.md`. Its historical JSON/log evidence remains under `frontend/evidence/skill-compatibility-audit-*`. No protected external authoring artifact is moved or edited. No changes are made to `docs/requirements/` or `docs/skill-update/` by this migration.

## Boundaries

Root npm workspaces are `frontend` and `backend`. Backend npm dependencies (`yaml`, `jsdom`, and TypeScript declarations) serve only the existing importer build/compatibility tooling. The application backend is a **Go modular monolith**, per live HORUS PRD revision 0.2, last changed 23 October 2026, section 2228. The parent owns its Go runtime catalog scanner/API and combined dev orchestration. No Node runtime is introduced.

`backend/modules/{projects,tasks,meetings,calendar,library,integrations}` contain honest boundary READMEs only. `knowledge` contains the migrated tooling and may receive parent-owned Go files. No domain features are implemented by this migration. `shared/` is source code reused directly; it adds no extra package or build process.

Local content lives in `content/packages/`, one canonical Markdown package per Materi with metadata and assets inside it. Future source mirrors must retain source grouping; no Obsidian copying, watcher, sync engine, or source auto-discovery is introduced. See `content/README.md`.

## Commands

Run from repository root:

```sh
npm install
npm run fixtures
npm test
npm run build
npm run test:audit
npm run frontend -- --host 127.0.0.1 --port 5173 --strictPort
```

`npm test` rebuilds local fixture JSON and runs the existing importer/Markdown unit suites. The separate audit characterization requires external authoring artifacts; set `LEARNING_AUTHORING_ROOT` if those sources are elsewhere. It retains original expectations, so passing does not mean producer/consumer gaps are fixed. Its static consumer hashes now read the actual backend importer and shared model instead of the re-export shims. Historical hash logs are not regenerated in place.

Migration initially provides `npm run dev` as frontend-only plumbing; the parent will replace it with coherent Go API + Vite orchestration. Use `npm run frontend` for an explicitly frontend-only command. The existing Vite default is 4173; pass `--port 5173 --strictPort` for the existing parent-managed development port. The migration does not stop, restart, or take over the existing port 5173 server: the parent must stop/restart it after the move.

## Verification and limitations

Verified on 4 November 2026 with Node.js 25.0.0 and npm 11.6.2:

- Root workspace install succeeds offline using the existing dependency cache; workspace dependency inspection resolves both packages.
- `npm test`: 73 tests pass across the existing importer and Markdown suites.
- `npm run build`: TypeScript build and Vite production build pass; existing large-chunk warnings remain.
- `npm run test:audit`: the single protected-source compatibility characterization passes with unchanged assertions; output saved to `/tmp/horus-migration-audit.log`, not over historical evidence.
- `npm run frontend -- --help`: forwards arguments to Vite correctly without starting another server.
- SHA-256 comparison confirms 412 original files remain byte-identical after path mapping, excluding the six intentionally edited migration files and regenerated `.tsbuildinfo`. This includes canonical packages, UI sources, historical evidence, snapshots, original lockfile archive, shared implementation bodies, and prototype docs. Inventory: `/tmp/horus-migration-before.sha256`.
- `git diff --check` passes.

Long browser suites are deliberately not run. Existing Playwright baselines and historical failures remain under `frontend/`; this migration is not a security, contract, UI, or full-stack acceptance claim. App/CSS/dashboard files are feature/parent-owned after relocation. Verification is a migration checkpoint before parent/feature changes, not verification of their later work.

The still-running old dev server recreated only `.vite/deps` cache files under `prototype-note-vault-viewer/app/` after the actual source move. They are ignored generated caches, not a second source tree; they were left alone rather than racing or killing the parent-managed server. Parent should stop the old process, restart from root/new frontend, and remove that stale cache directory when safe.

The nested historical `.gitignore` is archived verbatim; the new root `.gitignore` ignores installed dependencies, dist outputs, TypeScript build metadata, and disposable Playwright reports/results, not historical evidence or snapshots.
