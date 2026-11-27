# Decisions


---

<!-- merged from docs/prototype/ADRS.md -->
## Decision record index

Status: accepted on 2026-10-31 after Phase 1 confirmation.

### ADR-001 — Pure read-only fixture importer

**Decision:** Use a server-owned fixture root and a pure import function. Resolve every path through a confinement guard, hash bytes, and return an immutable normalized model plus diagnostics. Never write to package directories.

**Reason:** This proves FR-038/039 and the package source-of-truth invariant with the smallest boundary that can later be replaced by an adapter.

**Consequences:** No production scanner, watcher, database, or sync engine. Before/after inventories are mandatory evidence.

### ADR-002 — Exact `/v1`, no implicit migration

**Decision:** Support only the six documented `/v1` identifiers. Reject aliases, coercions, and unknown versions for enhanced rendering.

**Reason:** The first forward report falsely passed alias fields. Silent normalization would preserve that failure mode.

**Consequences:** Compatibility is narrower but auditable. A future migration registry is separate work.

### ADR-003 — Canonical bytes and derived render model are separate

**Decision:** Preserve raw frontmatter and Markdown; create disposable AST/view/index structures without serializing them back to source.

**Reason:** Rendering must not become authoring or a second source of truth.

**Consequences:** Raw fallback is always possible when the entry is readable.

### ADR-004 — One graph object drives graph and outline

**Decision:** Parse `graph.json` once. Graph visualization consumes concepts/propositions/chains; outline consumes `outline` joined to the same concepts.

**Reason:** Prevent graph/TOC drift and honor the authoring contract.

**Consequences:** Any divergence disables both enhanced structure widgets with one diagnostic, while prose remains readable.

### ADR-005 — Opaque-origin demo sandbox

**Decision:** Run demo HTML via `srcdoc` or an equivalent isolated document with `sandbox="allow-scripts"`, restrictive CSP, blocked network/storage, and a tiny versioned `postMessage` bridge.

**Reason:** Standalone demos require script execution but must not acquire host origin, storage, DOM, or network authority.

**Consequences:** APIs needing same-origin fail by design. Theme values and resize events use an explicit bridge.

### ADR-006 — Sanitize SVG, never trust package markup

**Decision:** Parse and allowlist SVG before mounting. Reject active/remote content and show an accessible metadata fallback.

**Reason:** SVG is active content despite being an image-shaped artifact.

**Consequences:** Some otherwise viewable SVG features remain unsupported in this slice.

### ADR-007 — Localized degradation

**Decision:** Distinguish package-fatal, section-fatal, and warning/stale diagnostics. Preserve readable canonical content when a derived structure or asset fails.

**Reason:** PRD fallback behavior requires explicit, actionable degradation rather than blank screens.

**Consequences:** Tests must assert both the diagnostic and unaffected content.

### ADR-008 — Status is display-only

**Decision:** Display source `draft`, `reviewed`, or `published` exactly. Warn on inconsistent review metadata; never change status.

**Reason:** Publication authority is explicitly outside automation and this viewer.

**Consequences:** A visibly inconsistent package can still be read but never appears silently corrected.

### ADR-009 — Isolated prototype application

**Decision:** Create the vertical slice beside, not inside, LearnHarness. LearnHarness is reference evidence only and is not an integration target.

**Reason:** LearnHarness is a different product with graph-import behavior that writes derived knowledge state; the PRD proposes another architecture. Isolation keeps the experiment reversible while permitting selective reuse of proven parser/sandbox ideas.

**Consequences:** Some shell code is duplicated for the prototype; later integration requires an explicit adapter decision.

### ADR-010 — Header-sized pages over cached read-only render trees

**Status:** Accepted by the user on 2026-11-03; supersedes iteration 9's retained hidden DOM policy.

**Decision:** For this fixture slice, one local note is one Materi, top-level Markdown H2 is Header, and H3 is Header 2. Parse a complete note before grouping the already rendered top-level nodes, so fenced code, formatted headings, cross-page block IDs, and global footnote definitions are not broken by raw-text slicing. H3 remains on its H2 parent's page. Existing H4+ content remains readable without adding navigation levels. Opening prose and generated footnotes use supplementary Pengantar/Catatan kaki pages. Canonical Markdown and package metadata are unchanged.

**Navigation:** Daftar Konten opens a panel containing a two-level Daftar Isi for the current Materi and a separate Daftar Materi below it. History API URLs select material, mode, and fragment; fragment lookup resolves the containing page before scrolling/focusing its target. A switch in Tampilan enables all-Header mode while retaining the current heading. Source metadata is a separate support view, not a new Materi or package mutation.

**Lifetime:** Cache the parsed React element tree for each visited fixture in the app instance. Mount only the active page in single-Header mode; detach inactive pages and Sumber. Store last Header and disclosure booleans separately. Demos start explicitly, and unmount rather than continue hidden; their internal state resets. All-view opts into mounting all prose, not automatically running every demo. Mermaid remains dynamically imported when its page mounts.

**Limits:** This cache is bounded by the fixed local fixture catalog, not an LRU for an arbitrary vault. All fixture JSON still ships in the initial bundle; first-visit parsing is synchronous. No startup-time, low-end-device, large-vault, cross-browser, or heap-budget claim is established. The existing trusted-demo restriction and known iframe self-navigation limitation are unchanged; lifecycle gating is not a new sandbox boundary. No new dependency, authoring-skill edit, PRD edit, server ingestion, or production router is introduced.
