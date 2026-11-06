# Horus

Horus is a single-user web app for personal knowledge and productivity. It aims to connect tasks, projects, notes, resources, meetings, and calendars in one workflow. The full scope is defined in the product requirements document (PRD).

> **Status:** early development. Only the Note Viewer prototype exists. Everything else is planned.

## What works today

The Note Viewer prototype is a library and reader for Markdown notes. It runs in the browser and stores data locally.

- Library page with recent notes, folders, notes without a folder, and tags.
- Upload Markdown files into a folder. Files, folders, and history persist in IndexedDB.
- One search bar that matches title, content, metadata, folder, and tag.
- Reader that splits a note into pages at each H2 heading. H3 stays on the parent page.
- Links between notes keep the note you came from. Source links open when the note lists them.
- Rendering of tables, callouts, code, and math, plus a limited set of Mermaid diagrams. Local media is not imported yet.
- Bundled sample content under `content/knowledge/`.

Limits: storage is local to one browser. There is no backend, editing, AI, login, or vault sync yet.

## Coming soon

| Module | Status |
| --- | --- |
| Vault sync (read-only, from Obsidian) | Coming soon |
| `learning-workflow` content import | Coming soon |
| Task management | Coming soon |
| Project management | Coming soon |
| Meeting management with AI notes | Coming soon |
| Quick capture | Coming soon |
| Resources library | Coming soon |
| Calendar integration | Coming soon |
| Dashboard | Coming soon |
| Admin dashboard | Coming soon |

Planning happens in [GitHub Issues](../../issues). The map issue labelled `wayfinder:map` links every open decision.

## Run the prototype

Requirements: Node.js 22.12 or newer, and npm.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open <http://127.0.0.1:5173/knowledge>.

Other commands:

```sh
npm test            # unit and component tests
npm run build       # type check and production build
npm run test:e2e    # browser tests (needs Playwright browsers)
```

## Source of truth

The PRD is the requirements source. Obsidian stays the source of truth for notes, and Horus will only read from it.
