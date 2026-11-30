# Horus performance profile: bundle, IndexedDB, load path

Resolves #24. Measured on 2026-12-01 at commit f151af0 with `npm run build` (Vite, `build.sourcemap: true`).
This is a read-only analysis. No app code changed.

## Summary

- The entry chunk `index-*.js` is 2.88 MB raw and 800 kB gzip. The browser must download, parse, and run it before first paint.
- About 1.8 MB of that entry chunk is knowledge content. `bundled-content.ts` inlines it with eager `import.meta.glob`.
- Mermaid and its diagram chunks are already lazy (`import("mermaid")` in `showcase-renderer.tsx`). They do not block first load.
- Images (8.6 MB) are emitted as separate files (`?no-inline`). They load only when a note shows them.
- PDFs, DOCX, ZIP, and XLSX (about 108 MB of the 116 MB folder) match no glob. They do not enter the build.
- IndexedDB stores the whole library as one record. Every `changeLibrary()` call reads and rewrites that full record.

## Top costs

| # | Cost | Size / effect | Where | Blocks first paint? |
|---|------|---------------|-------|---------------------|
| 1 | Entry JS chunk | 2,880 kB raw / 800 kB gzip | `dist/assets/index-*.js` | Yes |
| 2 | Content inlined in entry chunk | ~1,816 kB source (sourcemap) | `bundled-content.ts` eager globs | Yes |
| 3 | Libraries in entry chunk: react-dom 620 kB, katex 586 kB, parse5 269 kB, yaml 258 kB, micromark/mdast/unified ~300 kB, dompurify 84 kB | ~2.1 MB source | `main.tsx`, reader pipeline, `library.ts` | Yes |
| 4 | CSS (one file, includes KaTeX CSS) | 218 kB raw / 127 kB gzip | `dist/assets/index-*.css` | Yes (render-blocking) |
| 5 | Lazy Mermaid stack: `elk` 1,477 kB, `cynefin` 654 kB, `mermaid.core` 641 kB, `cytoscape` 443 kB, plus ~30 diagram chunks | ~4.3 MB raw total | `showcase-renderer.tsx:177` | No. Only when a note has a Mermaid block |
| 6 | First seed or version bump: `parseNote()` (YAML parse) for each bundled note, then one `put` of the full library | 74 notes, ~1.2 MB markdown, stored about twice (`markdown` + `body`) | `library.ts` `addBundledContent`, `changeLibrary` | No. But content shows only after it finishes |
| 7 | Full-record rewrite on each `changeLibrary()` (mount, tab becomes visible, note opened) | ~2.5 MB structured clone per call | `KnowledgeApp.tsx:168,179,207` | No. Runs after paint |
| 8 | Fonts | 39 files, 559 kB | KaTeX and design system | Partly (on first use) |

Chunk sizes come from the Vite build output and `gzip -c | wc -c`. Library and content sizes are unminified source bytes from `index-*.js.map` `sourcesContent`. Minified bytes are smaller for libraries. Content strings stay about the same size.

## What the eager globs pull in

Source: `frontend/src/bundled-content.ts`. The alias `@knowledge-content` points to `content/knowledge` (`frontend/vite.config.ts`). There are 6 knowledge folders.

| Glob | Mode | Files | Bytes |
|------|------|-------|-------|
| `*/folder.json` | JSON, eager | 6 | 2.9 kB |
| `*/{guide,laboratory,question-map,gallery,sources}.md` | `?raw` string, eager | 30 | 570 kB |
| `*/materials/*.md` | `?raw` string, eager | 44 | 664 kB |
| `*/demos/*.js` | ES module, eager | 19 | 169 kB |
| `*/{diagrams,sources}/**/*.svg` | `?raw` string, eager (only for `safeBundledSvg`) | 23 | 410 kB |
| `*/{diagrams,sources}/**/*.{svg,png,jpg,...}` | URL only (`?no-inline`) | 101 | 8.6 MB, separate files |

Total inlined text is about 1.8 MB. It compresses to about 260 kB gzip.
The raw SVG strings are used only for the safety check. They still ship in the entry chunk, so each SVG ships twice (string and file).
All 19 demo modules evaluate at startup, even if the user never opens a demo.

## IndexedDB seeding

Source: `frontend/src/library.ts`.

- Database `horus-library`, version 1, store `library`, one key `current`.
- `changeLibrary()` opens one `readwrite` transaction. It reads `current`, runs `addBundledContent()`, applies the change, and writes the whole object back.
- `addBundledContent()` compares `contentVersions[folder.id]` with the `version` in `folder.json`. When a folder version is higher, it re-parses every note of that folder with `parseNote()` (YAML frontmatter through `yaml.parseDocument`).
- On a first visit there is no record. `initialLibrary()` then parses all 74 notes on the main thread.
- When no version changed, the cost is one read and one full write of the record.
- The `notes.findIndex(...)` lookup inside the loop over `bundledNotes` is O(n x m). It is small today. It grows quadratically with content.
- `searchNotes()` joins title, full markdown, and tags for every note on each query. It is linear in total content size.

## First-load path

1. `index.html` loads `index-*.css` (render-blocking) and `index-*.js` (module).
2. The entry chunk evaluates. This includes all eager content modules, the 19 demo modules, and the ordering and SVG checks in `bundled-content.ts`.
3. `main.tsx` redirects `/` to `/knowledge` and renders `<KnowledgeApp />`. First paint happens here, without library data.
4. `useEffect(load)` calls `changeLibrary()`. It opens IndexedDB, seeds or migrates, and writes the record. Then `setLibrary` renders the content.
5. A Mermaid block in an opened note triggers the lazy `mermaid` import and its diagram chunk.

First paint waits for steps 1 and 2 (about 800 kB gzip JS plus 127 kB gzip CSS). Usable content also waits for step 4.

## Options to evaluate (not done here)

- Move content out of the entry chunk. Use non-eager globs or a generated JSON index that loads after paint.
- Drop the eager `?raw` SVG glob. Run `safeBundledSvg` at build time.
- Load demo modules only when a demo opens.
- Load KaTeX (JS and CSS) only for notes with math.
- Parse frontmatter once at build time. Store one IndexedDB record per note, not one large record.
