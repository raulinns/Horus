# Backend boundary

This directory preserves the repository layout only. The previous Go API,
Knowledge scanner, uploads, and unused domain scaffolds have been removed.
The current Markdown Extended Syntax Test viewer has no backend dependency.

Read-only package validation tooling lives in `../frontend/scripts/` and uses
the contract models in `../shared/`. It is not a runtime backend.
