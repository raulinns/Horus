# Go content build

`build/` reads a Horus-Content directory and writes the static files the viewer loads (ADR 0001, issue #32).

```sh
cd build && go run . [-base /content] [-repo owner/Horus-Content] [-ref main] <content-dir> <out-dir>
cd frontend && npm run build:content   # content/knowledge -> frontend/public/content
```

Standard library only, plus `gopkg.in/yaml.v3` for frontmatter (arbitrary YAML: lists, nested maps, dates).

## Output

| File | Content |
| --- | --- |
| `manifest.json` | Folder tree with recursive note counts, one entry per note, `Materi` sources (name, size, raw GitHub URL). |
| `notes/<id>.<hash>.json` | Frontmatter, H2/H3 outline, raw Markdown body, resolved links with `missing`, asset URLs, demos, warnings. No HTML. |
| `search-index.json` | Per note: title, tags, and sections: heading slug, heading, and text blocks (paragraph, list item, table row, callout title, side note). Fenced code and display math are dropped; a long formula becomes "…". |
| `demos/`, `assets/` | Demo modules and images up to 512 kB, hashed names. Binaries are never copied. |

Types: `build/types.go` and `frontend/src/content-types.ts` (keep both in step).

## Rules

- Tree: path is the only place. `Semester-1..8` and `Extracurricular` always listed. A Course needs `folder.json` (missing: warning, folder name used). Assessment folders are `UTS`, `UAS`, `Praktikum`, `Tugas-Besar`, `Others`; Course and Assessment appear only when a note exists. Praktikum and Tugas-Besar read only `Catatan/`.
- Ignored: names starting with `.` or `_`, `node_modules`, `__pycache__`, `target`, `dist`, `build`, `Praktikum-*`, `Tubes`, `Tubes-*`, `Tugas-Kecil`, `PR`, directories with their own `.git`, symbolic links. `"publish": false` hides a folder at any depth. A `folder.json` that is not valid JSON stops the build, because it could hold `"publish": false`.
- Note id: `<course-id>/<assessment>/<slug>`; Extracurricular: `extracurricular/<topic path>/<slug>`. Slug is the lowercase path under the notes folder. A duplicate note id or folder id fails the build.
- Images: a note names an image relative to itself or to its notes folder. In Extracurricular, a `materials` folder uses the Topic above it (the folder with `folder.json`).
- `alsoIn: ["semester-N"]` in a Course `folder.json` adds a Shortcut in that Semester.
- Links: `[[x]]`, `[[x|alias]]`, `[[x#h]]`, `[[x#h|alias]]` (`[[#h]]` stays inside the note), and Markdown links to `.md`/`.js`. A target matches by base name or title, same Course first. Broken links get `missing: true` and a build warning. Links in code are ignored.
- Heading ids and link-name rules are checked on both sides with `shared/link-contract.json` (`go test` and `frontend/tests/link-contract.test.ts`).
- Order inside a folder: `order.materials` in the notes folder or assessment `folder.json`, then path. A `materials` folder of a Topic uses the `folder.json` of that Topic.
- `updated` comes from frontmatter only (file times are not stable in a clone).
- A bad note warns and still publishes; the build continues.

## Spike answers

- Binary URL: `https://raw.githubusercontent.com/<repo>/<ref>/<path>` (set with `-repo`, `-ref`). jsDelivr was not chosen: its file size limit is lower than the 100 MB Horus-Content limit. Not verified against the live repository yet; check once the repository is public.
- Search index: one JSON array. For the current vault (184 notes) it is 3.0 MB, 0.9 MB gzip, loaded when search first opens. Re-measure past ~1,000 notes; split by Semester if it grows.
- Output size for the current vault (247 notes, 2026-12-30): about 19 MB, below the Vercel 100 MB static cap.
- Speed: 127 real notes build in about 0.6 s; 1,000 generated notes pass a 5 s test budget.

## Deploy

Vercel runs the root `vercel.json` build command: `scripts/clone-content.sh` (shallow clone of Horus-Content), `scripts/install-go.sh` (Go 1.23.12 into `.go-toolchain`, because the build image has no Go), `npm run build:content` (this tool, output to `frontend/public/content`), then the viewer build. Hashed files under `/content/notes`, `/demos` and `/assets` are cached for a year; `manifest.json` and `search-index.json` revalidate. A GitHub Action in Horus-Content calls a Vercel Deploy Hook on push. Rollback: promote an earlier deployment, or `git revert` in Horus-Content. The Vercel project must allow source files outside the root directory only if its root is `frontend/`; with the repository root as project root, `build/` is already included.
