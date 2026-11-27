# Content directories

`knowledge/` is the active repository-owned content source for Horus. Each direct child is one bundled knowledge folder with `folder.json`, support Markdown, `materials/`, `diagrams/`, and `demos/`. Copy `knowledge/_template/` when starting a folder. Material Markdown and demo HTML files load alphabetically, so use zero-padded numeric prefixes.

`packages/` remains authoring fixture and contract-test data. The fixture builder reads `packages/template` and `packages/knn`; these packages are not displayed in the active browser library.

Browser uploads remain separate from both directories. They are copied to IndexedDB for the current browser and origin; the application does not write uploaded files into this repository.
