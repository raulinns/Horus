# Horus Knowledge backend handoff

Implemented November 4, 2026 against `docs/requirements/prd-2026-11-04.txt` (Horus rev0.2, last updated October 23, 2026), scoped to FR-038–FR-044 and the local prototype. The JSON contract is `shared/knowledge-catalog.ts`, with `FixtureRecord` from `shared/knowledge.ts`. No frontend, shared contract, TypeScript importer, package README, external vault, or other business module is written by this implementation.

## Run and configuration

Requires Go 1.25 or newer (`os.Root` confinement). From `backend`:

```sh
go run ./cmd/horus
```

| Variable | Default | Meaning |
| --- | --- | --- |
| `HORUS_API_ADDR` | `127.0.0.1:8080` | Literal loopback IP and port. IPv6 `[::1]:8080` also works. Non-loopback, unspecified, and DNS-name binds are rejected; there is no remote/authenticated mode. |
| `HORUS_CONTENT_ROOT` | `../content` relative to backend process working directory | App-owned root containing `packages`, `notes`, and `uploads`. Must already exist for uploads; scanner does not create it. |
| `HORUS_OBSIDIAN_ROOT` | unset | Read-only learning-tree root supplied through the parent's local environment. Never hardcoded, inferred from home directories, or logged. |
| `HORUS_VAULT_NAME` | unset | Optional Obsidian identity, for example `Endra`. Without it, source URLs are null. |
| `HORUS_VAULT_PREFIX` | empty | Optional vault-relative prefix, for example `02_Areas/A003_Learning`. Absolute, traversal, hidden, and URL-like prefixes are rejected for source links. |

The vault identity is not a filesystem configuration path. In particular, `Endra/.obsidian` is never scanned or read. There are no source mutation methods and no source migration. Uploads enforce canonical resolved root disjointness: equal roots, either direction of nesting, and symlink aliases are rejected with `403 UNSAFE_SOURCE_ROOTS` before mkdir or write. Missing final path components are resolved against existing canonical ancestors, so a not-yet-created nested external root is also protected. An unverifiable root fails closed. Do not pass a private vault root as the app-owned content root.

Runtime uses standard `net/http` with header/read/write/idle timeouts and graceful SIGTERM/SIGINT shutdown. The only runtime dependency is `gopkg.in/yaml.v3` v3.0.1. `go.sum` also records yaml.v3's upstream test dependency; it is not an application dependency.

## HTTP contract

All paths are local same-origin `/api` endpoints. JSON is UTF-8; errors are always shaped as `{"error":{"code":"...","message":"..."}}` for application requests. Messages do not include configured absolute filesystem roots. Transport-level malformed HTTP remains the Go HTTP server's responsibility.

| Method / path | Successful response |
| --- | --- |
| `GET /api/health` | `200 {"status":"ok"}`; liveness only, not source availability. |
| `GET /api/knowledge/catalog` | `200 KnowledgeCatalog`; rescans at most once per approximately 2 seconds. |
| `POST /api/knowledge/sync` | `200 KnowledgeCatalog`; forces a bounded rescan regardless of TTL and clears the file-body cache, even for equal-size/equal-mtime replacements. |
| `GET /api/knowledge/notes/{id}` | `200 KnowledgeNoteDetail`; stale cached notes remain readable if a source becomes unavailable. Unknown IDs return 404. |
| `POST /api/knowledge/uploads` | Multipart with exactly one `file` part. `201 KnowledgeNoteDetail`, matching the frontend uploader. Invalid text/YAML/name/size returns 400, existing filename 409, unavailable persistence 503. |
| `GET /api/knowledge/assets/{noteId}?path=relative` | Confined raster image bytes with a matching extension and sniffed MIME. Unsafe paths return 400; missing/oversize/symlink files 404; disabled type/MIME mismatch 415. |

`KnowledgeCatalog` has exactly `schemaVersion: "horus-knowledge-catalog/v1"`, `scannedAt`, `sources`, `courses`, `notes`. Source rows use `id`, `label`, `kind`, `status`, `lastSync`, `message`, `noteCount`. Source IDs/kinds are `local` and `obsidian`; statuses are `ready`, `partial`, `unavailable`. Both source rows are always present, including an unconfigured external source with `lastSync: null`.

Course rows use `id`, `name`, `semester`, `folder`, `sourceId`, `noteCount`. Note summaries use `id`, `title`, `summary`, `tags`, `courseId`, `course`, `semester`, `folder`, `relativePath`, `sourceId`, `sourceLabel`, `kind`, `status`, `updatedAt`, `version`, `searchText`, `diagnostics`. `relativePath` is the actual canonical note filename relative to its source root (for example `packages/template/index.md`), including declared alternate package entries; it is not derived from display title or ID. The shared frontend contract adds it as an optional field for compatibility; Go always emits it. `kind` is `markdown` or `package`; note `status` is `ready`, `invalid`, or `unsupported`, not a publication/review status. Arrays encode as arrays, including when empty. Dates are UTC RFC3339 timestamps; `updatedAt` is the canonical file's filesystem modification time.

`KnowledgeNoteDetail` contains exactly `note`, `record`, `related`, `sourceUrl` (string or null), `version`. `record` uses `key`, `label`, `model` (or null), `diagnostics`, and optional `rawFallback`. Models retain the existing `PackageModel` names, including `canonicalSource`, `rawMarkdown`, `markdown`, `graph`, `sources`, `diagrams`, `demos`, `diagnostics`, `hashes`. No `graphPath` or alternate response envelope is added.

IDs are stable SHA-256-derived values of source ID plus source-relative path, not absolute roots. Plain note versions hash bytes. Package versions hash the canonical content and read manifest/reference/graph/asset-metadata hashes; changing graph or metadata changes the version even if index.md is unchanged. Disabled SVG/HTML payloads are not read and do not participate in runtime versions.

### Browser boundary

There is no permissive CORS header. The server rejects non-loopback/non-localhost Host headers, cross-site fetch metadata, and an Origin different from the request Host. The parent's existing Vite proxy must preserve the incoming Host (the default proxy behavior); do not enable `changeOrigin: true` without revisiting this check. Vite development/preview accesses `/api` as same-origin; browser code must not call port 8080 cross-origin.

This is not authentication. A trusted local process can call the API. No remote bypass option, auth middleware, tenant boundary, cloud adapter, AI, database, or PostgreSQL dependency is implemented.

## Source scanning and freshness

- Local scanning is limited to `content/{packages,notes,uploads}`; local note subfolders can be arbitrary. Root README/instruction files are not indexed. A package directory containing `content-package.json` is imported once, follows its safe declared entry, and does not index embedded Markdown assets as separate notes.
- External scanning traverses learning-root `Semester*/course/{Catatan,Notes}` (folder names Catatan/Notes are case-insensitive), then descendants of those note folders. It does not recursively search unrelated course subtrees for note folders. Materials/Materi, assets, code/src, diagrams, demos, hidden folders, `.git`, `.obsidian`, node_modules, build/dist/vendor/target/coverage are pruned. Structural course rows can have zero notes. A nonempty frontmatter course overrides the note's displayed/grouped course; the structural folder row may remain as an empty row.
- Symlink files and directories are not imported. Reads use `os.Root`, reject unsafe relative paths, and bound regular files before reading. The scanner has no source write API and does not create directories. Only the upload endpoint creates app-owned `uploads` when necessary.
- Default bounds are 512 KiB per Markdown/JSON dependency, 5,000 notes per source, 50,000 directory entries per source, depth 16, and approximately 64 MiB read bytes per source per scan. The byte budget can exceed its boundary by at most one 512 KiB read, and counts repeated package reads conservatively. Bounds produce partial source diagnostics instead of unbounded traversal. Raster assets are separately bounded to 8 MiB.
- `Config` permits overriding TTL/note/entry/depth bounds for embedding/tests; these are not additional environment variables. File-body caching uses mtime and size with a 64 MiB cache ceiling. TTL-driven reads can reuse unchanged metadata; explicit `Catalog(true)`/POST sync clears that cache before scanning and detects changed bytes even if both mtime and size are restored. Normal filesystem changes are detected on forced sync or the next TTL-eligible request.
- Successful rescans replace snapshots, so new/changed/deleted notes appear/disappear. If an external root is unavailable, its last in-memory notes, courses, and `lastSync` remain intact, the source is marked `unavailable`, and its message explicitly calls the retained snapshot stale. `scannedAt` is the catalog scan-attempt timestamp, not proof that an unavailable source is current. On recovery, a normal rescan replaces the stale snapshot. Snapshots are not persisted across backend restarts.
- An incomplete but readable source is `partial`; its `lastSync` is the completed bounded scan time. Individual unreadable/oversize files are omitted with source diagnostics. Invalid/unsupported readable note bytes instead remain available as raw fallbacks with per-note diagnostics.

Plain Markdown needs no learning-package schema. Valid optional title/summary/language/course/collection metadata is used; otherwise title comes from the first unfenced H1 or filename. Tags accept YAML lists or comma/space-delimited strings and inline hashtags outside fenced code. `searchText` includes raw body/frontmatter, title, tags, course, semester, and source-relative path, including nested metadata that cannot be JSON-encoded. This is a synthesized read-only display model, not a schema-valid package or evidence of human review: draft, review required, graph null, and empty provenance/assets by default.

Outgoing wiki links and relative .md links resolve within the same source, preferring an exact relative path. Bare wiki names can resolve uniquely within the same course; ambiguous names do not choose an arbitrary first match. Traversal, remote URLs, and cross-source matches are not resolved. `related` is sorted deterministically. Obsidian URLs are encoded `obsidian://open?vault=...&file=...` links built only from the configured identity/prefix and relative note path. Local notes always have `sourceUrl: null`.

## Package validation and deliberate limits

The Go importer follows `backend/modules/knowledge/import-package.ts` as the algorithmic reference, but does not call Node at runtime. It accepts only the explicit learning-content-package/v1, learning-note/v1, learning-references/v1, and learning-graph/v1 schemas. Missing required fields are not silently filled. Note language and required metadata types, date fields, review fields, canonical source system/path, and manifest arrays/paths are validated. Unknown/invalid packages return a raw fixed-name index.md fallback where possible; invalid canonical entries retain available raw bytes.

Graphs require all five arrays and valid, namespace-unique slug IDs, complete concept/proposition/chain fields, resolvable groups/concepts/propositions/source references, unique real unfenced heading anchors, and a complete outline equal to stable topological traversal (entry-first when eligible, otherwise concept declaration order). Missing references, cycles, reordered outlines, and invalid jointly required chain premises disable only the graph/outline; canonical prose remains available. Premise arrays are preserved as jointly required, never flattened into independent edges. Frontmatter `graph_ref` and each graph/outline directive `src` must agree with the manifest graph. Malformed structural directives also disable graph enhancement; pointers are not ignored.

Source records validate required field types and reject unsafe source_path or non-http(s) source URLs. Reference metadata is never fetched. Invalid source records are omitted with diagnostics; unresolved provenance is not silently presented as verified. Publication status remains exactly the source value; missing reviewer metadata warns rather than promoting status.

Security-first unsupported features:

- All runtime demos are disabled (`safe: false`, `html: null`), including the formerly hash-pinned template. The known template hash is not a route to approving arbitrary runtime HTML. Demo metadata/summary remains available with `DEMO_DISABLED` diagnostics. No sandbox is weakened and no HTML entrypoint is loaded/executed.
- All SVG is disabled pending robust XML allowlisting. Diagram title/caption/alt remain available with `SVG_DISABLED`; no raw SVG is served or inserted. Only PNG/JPEG/WebP/GIF may be served through the image endpoint, with MIME checking and `nosniff`.
- Nonempty media manifests, aliases, note prerequisites, related_notes, and media_refs receive explicit unsupported-metadata diagnostics. Their original content remains in raw Markdown. Runtime related notes currently come from Markdown/wiki links, not fabricated package relationships. Browser-specific rendering of tables, math, callouts, and safe Markdown images remains the parent reader's responsibility.
- Markdown is canonical source, not trusted HTML. The frontend must continue escaping/sanitizing raw HTML and sandboxing any independently supported assets. No backend field grants execution authority.

Uploads accept plain UTF-8 Markdown only, reject NUL/binary text, invalid/duplicate YAML, aliases/deep YAML, and declared package schemas (a single upload cannot supply all required package assets). Filenames are case-insensitive .md extensions, must start with a letter/digit, contain no path, and are limited to 123 characters/240 bytes. Multipart framing is bounded to 576 KiB. `O_EXCL` prevents silent overwrite, bytes are synced before 201, and failed writes are removed. Duplicate means the same filename on the local filesystem, not content deduplication. On the exceptional path where bytes persist but scan limits prevent indexing, the endpoint reports `503 UPLOAD_NOT_INDEXED` explicitly and retains the file; it does not claim success or delete user data.

## Verification evidence

Executed from `backend` on November 4, 2026:

```sh
go test ./...
go test -race ./...
go vet ./...
HORUS_TEST_CONTENT_ROOT="$PWD/../content" go test ./modules/knowledge -run TestOptionalLocalContentBaseline -v
```

Tests use TempDir/httptest and cover read-only scans and byte/mtime preservation, ignored private/unrelated trees, tags/course/search, zero-note courses, stable IDs and changed versions, add/update/delete sync, TTL, forced same-size/same-mtime replacement detection, unavailable-source stale snapshots/recovery, concurrent readers, actual ordinary/package/alternate-entry relative paths, required field types, raw fallbacks, graph schema/refs/headings/cycles/stable outline/joint chains/directive pointers, uploads/duplicates/restart persistence, equal/nested/aliased source-root upload rejection with no tree mutation, symlink and traversal rejection, MIME/size attacks, error envelopes, Host/Origin boundaries, and local-only bind validation.

The optional app-owned-content baseline reads only `content`, never `HORUS_OBSIDIAN_ROOT`. Both actual template and kNN packages retain canonical prose and validated graphs. Template reports the deliberate SVG/demo diagnostics; kNN reports that aliases metadata is retained but not interpreted. This is scoped implementation evidence, not production acceptance or a claim that all PRD rendering/authentication/cloud requirements are implemented.

Final verification passed `go test ./...`, `go test -race ./...`, `go vet ./...`, and the optional actual-content baseline. Statement coverage for `modules/knowledge` is approximately 86%; `cmd/horus` compiles but has no direct unit-test coverage. The parent owns runtime/Vite integration and should restart its older backend process to load these changes.
