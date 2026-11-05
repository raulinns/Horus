# Canonical content packages

One Materi is one canonical Markdown package: its Markdown entry point, metadata, references, graph, and declared assets belong together inside that package. The existing `template/` and `knn/` packages retain their original `index.md`, `content-package.json`, `references.json`, `graph.json`, and any diagram/demo assets; relocation does not rewrite their contracts or hashes.

`horus-example/` contains the byte-identical synthetic draft example emitted by the revised skill's optional Horus profile. It demonstrates H2/H3 page ownership and shared graph/outline input; it is not a source-verified or approved course lesson.

`packages/` is the local group today. Preserve source grouping when future explicitly managed mirrors are introduced (for example `sources/<source-name>/packages/<materi>/`), rather than flattening unrelated sources into one folder. This is a layout boundary, not an implemented mirror or sync engine. The current fixture builder intentionally reads only `packages/template` and `packages/knn`.

An external Obsidian vault or authoring-skill source remains external and protected. The Go Knowledge runtime now reads eligible external Markdown into in-memory snapshots and polls for changes; it does not copy, migrate, or edit the source. App-owned ordinary Markdown may live in `notes/`; successful browser uploads go only into ignored `uploads/`. `notes/` follows local course/semester folders when present. The frontend-generated fixture JSON is a derived build artifact, not a replacement for canonical Markdown packages. Package identifiers and historical metadata are preserved, not normalized during migration.
