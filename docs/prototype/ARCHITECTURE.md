# Note/Vault Viewer vertical-slice proposal

Status: proposed; implementation is intentionally not started.  
Inspection cutoff: 2026-10-31T16:12:35+07:00 (Asia/Jakarta).

## 1. Scope and authority

This slice proves one immutable package directory can be imported into a normalized, read-only model and rendered in a browser. It supports exactly the canonical template fixture and corrected k-NN fixture. It includes package diagnostics, reader/navigation UI, light/dark tokens, graph and outline views, safe SVG display, sandboxed standalone demos, source/provenance panels, named failure states, responsive behavior, accessibility checks, and a static deployment smoke test.

It excludes authoring, write-back, generalized ingestion, database persistence, production search, authentication, collaboration, synchronization, analytics, AI chat, and publication workflows.

Authority order:

1. package `/v1` contracts and fixture bytes;
2. PRD revision 2862 for product behavior and system boundaries;
3. this proposal for prototype-only decisions;
4. assumptions explicitly identified below.

The LearnHarness checkout is implementation evidence and a reuse candidate, not authority over the PRD or package schema.

## 2. Inspected identity

| Artifact | Version / SHA-256 |
|---|---|
| PRD captured export | Google Docs revision `2862`; `827d65a72d902d81809a3218976f7d8f3cead9f72e05f4774abb8e101c023de4` |
| Learning workflow entrypoint | `c4540408aeec018c3455fe77076f1133c2370469743314bc3a7ea2b1d70c8e24` |
| Package contract | `cac7f53adf6ed93339f2463dc2ca8c1ea401775814d9195097317f9f5d0293e5` |
| Workflow contract | `3c82a73dc44b05c4eab01af05d53e1aebfcbd7cce24d604fce2fb2a60f1b6a10` |
| Content quality contract | `192eb77310545f58e1cda4ac7b0898c0da5172854e11e6ce8db2e0e013fb8115` |
| Canonical template manifest | `99290a4db4d9b20773fb6f72a6c7df15dcf8be1ad72135f98905e1202683c19c` |
| Canonical template Markdown | `ce1474f965f43f3c81e8321b0eaa3c54d6e6645317463c3d84aca1399cd9994d` |
| Canonical template graph | `dc066527045587aec5049771d92c507fa7cbc816cca76991e81d8b246d36a527` |
| Corrected k-NN manifest | `e41577700924d960f9caf31af8d7783a71fd9f862a50d7b7b37c941604cdca02` |
| Corrected k-NN Markdown | `3374e8c2a0ec60b70277904aa8fcf94754649373330e1d7a2fba95dcc9107324` |
| Corrected k-NN graph | `7c1542fab4685020b79bbd0744f8b155c6233b21c228b72e5bafce759735bdf7` |
| Corrected checker evidence | `31d8d04f740660b65dba38248a5c163f362aa9b5acf3a8c3855743ca161ee107` (188/188 passing claims in file) |
| LearnHarness code | Git `3dd52110bbcbcba81645453ce0a8fdc230594c47`, clean checkout; package `0.3.9` |
| LearnHarness lockfile | `e45fc7b873e51997d4e460b64c7c042eee08370a261a795447847c48d88d385b` |

The earlier forward fixture is retained as invalid evidence: its graph SHA-256 is `2620089d4defc45f39b3df0b28e6b82fb95218150ab2ca5b8130f3fdaa1a7fd7` and uses non-contract aliases/missing required arrays despite its original report claiming success.

## 3. PRD facts, contract facts, and prototype decisions

### PRD facts

- FR-038–039 require read-only synchronization/upload behavior.
- FR-040–044 require grouping, searchability, extended Markdown, related context, and source handoff.
- NFR-013 requires explicit failures, actionable retry, idempotency for cross-system operations, and raw Markdown fallback when Obsidian parsing fails.
- NFR-014 requires visible loading, stale, conflict, retry, cancel, partial-success, and recovery states; this slice proves the applicable subset.
- Obsidian/file Markdown remains the source of truth; PKMS has no MVP write-back.
- AI output is versioned, reviewable, and not authoritative.

### Package contract facts

- `index.md` is canonical narrative.
- Only the six exact `/v1` schema identifiers are defined.
- Manifest pointers resolve from package root; diagram/demo entries resolve from their manifest directories.
- The outline is the exact `graph.json.outline`; graph and outline cannot have separate structure stores.
- New headings require explicit stable anchors.
- Supported directives are four asset/structure directives and three callout kinds.
- Demos are standalone, local, network-free, storage-free, and parent-DOM-free.
- Status transition authority is outside automated checks and outside this prototype.

### Prototype decisions

- Import is a pure function over a fixture-root capability; no recursive generalized crawler.
- All schemas are exact and closed at the required-field/enum level, but unknown optional JSON fields are retained in a diagnostic `extensions` record rather than silently discarded or interpreted.
- Unknown schema versions are fatal for enhanced import; raw `index.md` may be exposed only as an explicitly untrusted/degraded text view when the entry file is safely readable.
- Duplicate IDs across semantic namespaces are treated as fatal within one package model, even though the authoring contract only promises namespace-local uniqueness. This avoids ambiguous UI keys and cross-reference targets. The diagnostic names both locations.
- Unresolved references are fatal when they prevent a canonical or structural model (entry, graph, concept, chain); asset/source references become warnings with localized fallbacks when the note remains readable.
- A prerequisite cycle is fatal for enhanced graph/outline rendering but does not suppress canonical Markdown.
- Graph/outline divergence is fatal for structure widgets and a warning on the note; the Markdown remains readable.
- Source unavailable is a warning/stale state that preserves the last imported bytes and metadata, never claims freshness, and disables only the external handoff.
- `draft`, `reviewed`, and `published` are displayed verbatim. Inconsistent review metadata is a warning; the viewer never promotes, demotes, or rewrites status.

## 4. Import boundary

```text
FixtureRoot (read-only capability)
  -> resolve content-package.json
  -> parse exact manifest schema
  -> resolve confined package-relative paths
  -> read bytes once and hash them
  -> parse canonical frontmatter + Markdown source
  -> parse references, graph, diagram/demo manifests
  -> validate cross-file identities and security invariants
  -> emit ImportResult<NormalizedPackage, Diagnostic[]>
```

The boundary accepts a logical fixture key plus a server-owned root, never a client-supplied absolute path. Resolution normalizes separators, rejects absolute/drive/UNC/URL forms and NUL bytes, joins against the real package root, follows no symlink whose real path escapes it, and checks regular-file type and bounded size before reading. Imported bytes are not rewritten, copied back, or normalized in place. A before/after Merkle inventory proves non-mutation.

## 5. Normalized view model

| View-model field | Source | Rule |
|---|---|---|
| `package.id` | manifest + frontmatter | exact match required |
| `package.schema` | manifest | exact `learning-content-package/v1` |
| `note.rawMarkdown` | `index.md` body | immutable canonical fallback |
| `note.frontmatter` | YAML frontmatter | exact `/v1` required fields; dates remain source strings plus parsed validity |
| `note.renderTree` | Markdown parser | derived, disposable, never canonical |
| `note.status` / `review` | frontmatter | displayed verbatim; consistency diagnostic only |
| `references.byId` | `references.json` | preserves provenance and unavailable-source state |
| `graph` | `graph.json` | exact `/v1`; original array order retained |
| `outline.items` | `graph.outline` joined to concepts | no second outline parser/store |
| `headings.byId` | explicit Markdown anchors | one-to-one with concept heading IDs |
| `diagrams.byId` | manifest + diagram manifest + SVG bytes | sanitized render result plus metadata/fallback |
| `demos.byId` | manifest + demo manifest + HTML bytes | sandbox descriptor, never inserted into host DOM |
| `media.byId` | manifest | hash verified before display |
| `diagnostics` | importer/parser/security checks | stable code, severity, safe package-relative location, recovery |
| `provenance` | source records + byte hashes | no private host paths exposed |

Canonical content and derived indexes are separate types. The browser receives a serializable normalized model and safe asset endpoints/inline blobs, never filesystem paths.

## 6. Supported versions and compatibility

Supported exactly:

- `learning-content-package/v1`
- `learning-note/v1`
- `learning-references/v1`
- `learning-graph/v1`
- `learning-diagram/v1`
- `interactive-demo/v1`

There is no migration in this slice. A version not listed above yields `UNSUPPORTED_SCHEMA_VERSION`; no aliasing, field rename, coercion, or best-effort semantic migration occurs. A future migration registry must be explicit, directional, tested with golden inputs, and produce a new in-memory representation without rewriting source bytes.

## 7. Error taxonomy and fallbacks

### Fatal import

Missing/unparseable manifest; unsafe entry path; unreadable canonical entry; unsupported package/note schema; manifest/note ID mismatch; malformed required frontmatter; duplicate global ID; unresolvable required graph identity; package-root escape.

Result: no enhanced viewer. If a safely resolved `index.md` exists, offer escaped raw Markdown with the fatal diagnostics. Otherwise show a package error state.

### Section-fatal, note-readable

Malformed graph; prerequisite cycle; outline mismatch; missing heading anchor; invalid SVG; missing diagram/demo; unsupported asset schema; demo security policy violation.

Result: canonical note renders, the affected directive becomes an inline diagnostic/fallback, and unaffected sections remain usable.

### Warning / stale

Unresolved external source, missing optional source locator, inconsistent status/review metadata, unverified asset check flags, unavailable external handoff, unknown optional fields.

Result: render with a visible label and recovery/context. Never call stale content current.

Diagnostics are stable objects: `{code, severity, scope, safePath, message, recovery, cause?}`. Messages expose package-relative paths only.

## 8. Markdown and directive policy

Parsing is AST-based with raw HTML disabled. Standard Markdown, GFM tables, fenced code, and math are enabled. Frontmatter is parsed separately and never rendered as content. Directives are recognized only when their complete block syntax and exact attributes parse; unknown or malformed directives render as escaped raw Markdown inside a warning block, not executable HTML.

Allowed callouts: `note`, `important`, `warning`. Asset directives resolve only to declared manifest entries. Both `knowledge-graph` and `learning-outline` must use the already imported `graph.json` object. If enhanced parsing throws, the note switches to an escaped raw-Markdown view with a diagnostic and a retry action; source bytes remain available.

## 9. SVG, demo, and theme security

SVG is treated as untrusted active content. It is parsed and allowlisted, removing/rejecting scripts, `foreignObject`, event attributes, external URLs, external CSS/fonts, unsafe links, and disallowed XML features. A rejection shows manifest title, alt/caption, and an actionable missing/unsafe-asset fallback; unsafe bytes are never mounted.

Demos run in an iframe with `sandbox="allow-scripts"` only—no `allow-same-origin`, forms, popups, downloads, top navigation, or modals. The document uses an opaque origin and a restrictive iframe CSP: `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src 'none'; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'`. Host communication is a versioned allowlist for resize, ready, and sanitized error events. The parent validates `event.source`, message shape, type, and bounds; it sends no package secrets. External requests are blocked and asserted at browser level.

The host owns semantic `--note-*` tokens and serializes a minimal theme bridge into the opaque demo document. Diagram tokens are supplied on a sanitized SVG wrapper. Package assets may consume tokens but cannot redefine host/global tokens.

## 10. Information architecture and design direction

Design read: a Read-mode learning workspace for one reader, calm and editorial with restrained PKMS chrome. Variance 4/10, motion 2/10, density 4/10.

Desktop uses a narrow global rail, package/outline navigation, a 65–72 character reading column, and an optional context rail for metadata, sources, and diagnostics. Mobile collapses both rails into labeled sheets while keeping status, title, and main reading flow first. There is one predictable tab order, a skip link, visible 3:1+ focus indicator, 44px practical touch targets, no hover-only actions, no nested scrolling around prose, and reduced-motion behavior.

The system uses semantic tokens mapped to the package's `--note-*` bridge. Light and dark palettes are designed separately. Branding is a quiet wordmark, one blue action/accent family, neutral reading surfaces, and a small provenance motif; content diagrams and formulas remain visually primary. Typography prioritizes locally available/self-hosted readable faces and system fallbacks; no runtime font request is permitted for the prototype.

States are first-class routes/fixtures: loading, empty, warning/stale, malformed, unsupported, missing asset, and raw fallback. Each states what happened, what remains trustworthy, and the available recovery.

## 11. Deployment and reproducibility boundary

The prototype is a deterministic application build with fixtures copied into a read-only build input. Dependency versions are lockfile-pinned; no runtime external network is required. Build metadata records source hashes and tool versions. A clean temporary checkout/build must produce the same application assets modulo explicitly documented nondeterministic framework metadata; fixture hashes must match exactly.

The deployment smoke target is a local production server or static-compatible host selected after framework approval. This does not prove multi-user isolation, production observability, CDN behavior, or hostile-tenant containment.

## 12. Assumptions and open decisions

Assumptions:

- The two named fixture directories are authorized local inputs.
- A local single-user prototype may resolve fixtures server-side at build/request time.
- The canonical template is intentionally synthetic and its false asset verification flags must remain visible.
- Search is unnecessary to prove this slice; outline and package switching are sufficient navigation.

One material decision requires approval before implementation: whether this slice should be built as an isolated prototype application beside the LearnHarness checkout (recommended), or integrated into that existing Next.js application. Isolation keeps the PRD/product experiment reversible and prevents coupling the package contract to LearnHarness's current graph-import semantics; integration demonstrates reuse sooner but inherits an unrelated product shell, AGPL licensing context, and a framework that differs from the PRD proposal.

Framework selection follows that ownership decision. No other routine choice is being escalated.

## 13. Claim limitations

This proposal and eventual slice can demonstrate tested contract handling, deterministic fixture traversal, browser rendering, and bounded iframe/SVG defenses. It cannot prove source fidelity, semantic truth of propositions, learning effectiveness, production security, arbitrary-package compatibility, complete Markdown compatibility, publication authority, or future migration correctness.
