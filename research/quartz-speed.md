# Why Quartz is fast, and what Horus can reuse

Ticket: raulinns/Horus#23. Date: 2026-12-01.
Sources: Quartz docs (quartz.jzhao.xyz) and the `v4` branch of github.com/jackyzha0/quartz.
Note: the live docs now describe v5 (hosting page uses a `v5` branch). The source links below are pinned to `v4`.

## Short answer

Quartz is fast because the browser does almost no work.
All Markdown work happens once, at build time.
The server only sends static files.
The client swaps page bodies over `fetch` instead of reloading.
Search uses one prebuilt JSON file and a small client index.

## 1. Build-time pipeline

- `npx quartz build` bundles the Quartz source with esbuild, then runs parse, filter, emit. [architecture]
- Parse: each file goes through remark-parse, Markdown transformers, remark-rehype, then HTML transformers. Frontmatter and link resolution are transformer steps. [architecture]
- All slugs are collected first, so links resolve at build time. [architecture]
- Above about 128 files, parsing runs in a worker pool, in batches of 128. [architecture]
- Pages are rendered with Preact to static HTML. `useState` and `useEffect` do not run. [architecture]
- CSS is minified with Lightning CSS. Scripts are wrapped in IIFEs and minified by esbuild. [componentResources.ts]
- `--serve` mode keeps parsed ASTs per slug and rebuilds only changed files (250 ms debounce). Normal builds have no persistent cache. [architecture]

## 2. Static output

- Output: one `.html` file per page, plus folder and tag pages, `static/contentIndex.json`, sitemap, RSS. [architecture]
- CSS and JS file names contain a content hash. Cache them for a long time. Do not cache HTML long. [hosting]
- Any static host works: GitHub Pages, Cloudflare Pages, Netlify, Vercel, or Nginx/Caddy/Apache. [hosting]
- Nginx needs `try_files $uri $uri.html $uri/ =404;` for clean URLs. [hosting]

## 3. SPA navigation

- SPA mode is optional (`cfg.enableSPA`). Without it, links do full page loads. [componentResources.ts]
- A window click listener intercepts local links. [spa.inline.ts]
- On click it fetches the target HTML, parses it with `DOMParser`, and patches `document.body` with a micromorph-style DOM diff. [spa.inline.ts]
- It swaps `<head>` elements that lack `data-persist`, then calls `history.pushState`. [spa.inline.ts]
- Any error falls back to `window.location.assign(url)`. [spa.inline.ts]
- Components re-init on a `nav` event. Cleanup runs on `prenav`. [spa.inline.ts]
- There is no hover prefetch in the router. [spa.inline.ts]
- Link popovers do fetch the target page on `mouseenter`. The result stays in the DOM, so the fetch is not repeated. [popover.inline.ts]

## 4. Search index

- Search uses FlexSearch. Docs claim under 10 ms for up to half a million words. [full-text-search]
- The index file is `static/contentIndex.json`. Each entry has `slug`, `filePath`, `title`, `links`, `tags`, `content` (plain text). [contentIndex.tsx]
- `richContent` (HTML) is added only if `rssFullHtml` is true. Default is off, so the file stays small. [contentIndex.tsx]
- Every page starts the fetch early: `const fetchData = fetch("static/contentIndex.json").then(d => d.json())`. The script is SPA-preserved, so it runs once. [renderPage.tsx]
- The client builds a FlexSearch `Document` index on first search setup. Fields `title`, `content`, `tags` use `tokenize: "forward"`. The encoder splits CJK characters. [search.inline.ts]

## 5. What applies to Horus

Current state: `frontend/src/bundled-content.ts` eager-imports all Markdown (`?raw`), SVG, demos, and manifests with `import.meta.glob({ eager: true })`.
That is about 1.3 MB of Markdown in 81 files, inside the main JS bundle.
The browser must download and parse all of it before first render.
It also renders Markdown at runtime on every view.

Ranked by impact for a low-spec, cheap server:

1. **Serve static files only.** Build with Vite, serve `dist/` with Nginx or Caddy, or a free static host. No Node process at runtime. Set `immutable` cache on hashed assets and short cache on HTML. This matches Quartz hosting.
2. **Stop eager imports.** Change Markdown and SVG globs to lazy (`eager: false`). Vite then splits each note into its own chunk. Keep only `folder.json` manifests eager. Low effort, large gain.
3. **Pre-render Markdown at build time.** Add a small build script (or Vite plugin) that runs the same remark/rehype chain once and writes `notes/<id>.html` or JSON. The client fetches one file per note. This is the Quartz core idea.
4. **Emit a separate search index.** Write one `search-index.json` (id, title, tags, plain text). Fetch it early but outside the main bundle. Build the client index on first search. Keep HTML out of the index.
5. **Keep client routing, add cheap prefetch.** Horus is already a SPA. Add `fetch` or `import()` of the note chunk on link hover or focus. Quartz popovers show the hover pattern works.
6. **Optional: static HTML per page.** Pre-render note pages to real HTML for first load and SEO. This is more work in React (SSG). Do it only if first-load time still matters after steps 1 to 4.

Do not copy: the micromorph body swap. React Router already does client navigation.
Build CPU stays on the dev machine or CI (GitHub Actions), not on the cheap server.

## Sources

- [architecture] https://quartz.jzhao.xyz/advanced/architecture
- [hosting] https://quartz.jzhao.xyz/hosting
- [full-text-search] https://quartz.jzhao.xyz/features/full-text-search
- [spa.inline.ts] https://github.com/jackyzha0/quartz/blob/v4/quartz/components/scripts/spa.inline.ts
- [popover.inline.ts] https://github.com/jackyzha0/quartz/blob/v4/quartz/components/scripts/popover.inline.ts
- [search.inline.ts] https://github.com/jackyzha0/quartz/blob/v4/quartz/components/scripts/search.inline.ts
- [contentIndex.tsx] https://github.com/jackyzha0/quartz/blob/v4/quartz/plugins/emitters/contentIndex.tsx
- [renderPage.tsx] https://github.com/jackyzha0/quartz/blob/v4/quartz/components/renderPage.tsx
- [componentResources.ts] https://github.com/jackyzha0/quartz/blob/v4/quartz/plugins/emitters/componentResources.ts
