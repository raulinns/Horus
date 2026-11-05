# Independent integration review — November 4, 2026

Separate read-only reviewer agent inspected Go scanner/HTTP/package boundaries, frontend navigation, and orchestration. It reproduced failures in disposable directories; it did not edit the repository or external vault. This is runtime review, not independent authoring/content approval.

## Findings Preserved

1. **P1, overlapping roots:** configuring app-owned ContentRoot equal to, nested under, containing, or aliased to ObsidianRoot allowed an upload into the protected external tree. Reproduction: identical temporary roots, upload `review.md`, HTTP 201 and an external `uploads/review.md` file.
2. **P2, filename versus display title:** `b.md` with frontmatter `title: Display title` appeared in backend related results but frontend resolved links by displayed title. It could report missing or choose another note titled B.
3. **P2, explicit Sync cache:** same-size replacement preserving mtime left old bytes/version marked ready even after forced sync.

The reviewer found no generated absolute-root leak in representative responses. It did not browser-test no-reload or establish race-proof filesystem isolation. Its passing tests did not negate the three reproduced defects.

## Fixes And Regression Evidence

- Go `uploadRoot` canonicalizes existing ancestors and rejects root equality/nesting/aliases **before mutation**, failing closed if verification fails. `TestUploadsRejectOverlappingAndAliasedSourceRootsBeforeMutation` includes equal roots, both nesting directions, symlink aliases and nonexistent nested roots. Similar-looking disjoint siblings still allow uploads.
- Summaries now emit `relativePath`. Frontend links resolve actual source-relative filenames before basename/title fallbacks; explicit `.md` links cannot silently select a different known filename by display title. The new catalog regression includes a misleading B-titled note, missing filename and foreign-source collision.
- Explicit `Catalog(true)` clears byte caches before rereading. `TestExplicitSyncBypassesCacheForSameSizeAndMtime` verifies changed content/version after timestamp-preserving replacement.

Backend regressions, race tests, vet, frontend unit tests and the final browser/live checks were rerun after fixes. These are corrective rechecks by implementers, **not a second independent approval**. Concurrent hostile filesystem replacement and arbitrary user-controlled local runtime environments remain outside the established boundary.
