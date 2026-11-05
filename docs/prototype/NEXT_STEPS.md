# Remaining implementation plan

The current prototype is an isolated fixture viewer, not a completed security or production acceptance. Before broadening the product:

1. Independently review the latest provenance, source-path, fenced-code, heading, and SVG changes; retain failures and rechecks.
2. Validate all required `/v1` fields and cross references, including media and malformed cases, against the package contract without changing it. Add independent mutation oracles.
3. Decide and implement a real execution boundary for arbitrary demos, including self-navigation and network egress. Until then, execute only the pinned template fixture and reject changed demos.
4. Define a safe SVG theming strategy for image context and test contrast, sanitization, accessibility, and adversarial content across declared themes.
5. Verify enhanced-renderer failure falls back to raw Markdown, test source unavailability and all required responsive/accessibility/security states, and preserve the test evidence.
6. Put the isolated prototype under a deliberate version-control and deployment boundary; verify a clean-checkout build and a static deployment with an explicit host security policy. The fresh-copy check is not a substitute.
7. Refresh the authoritative PRD revision and perform final independent read-only acceptance. Do not expand into authentication, sync, or unrelated platform features in this slice.
