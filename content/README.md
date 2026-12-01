# Content directories

`knowledge/` is a symlink to `A003_Learning`, the Horus-Content repository (see ADR 0001). Horus only reads it. Layout, publish rules, and writing rules are in `docs/content-format.md`. The path is in `.gitignore`; CI clones Horus-Content into it.

`packages/` remains authoring fixture and contract-test data. The fixture builder reads `packages/template` and `packages/knn`; these packages are not displayed in the active browser library.

Browser uploads remain separate from both directories. They are copied to IndexedDB for the current browser and origin; the application does not write uploaded files into this repository.
