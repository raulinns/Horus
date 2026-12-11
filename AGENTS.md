# Horus

Notes viewer for Horus-Content, live at horus.web.id.

- `content/knowledge` is a symlink to the Horus-Content vault (`~/Documents/Endra/02_Areas/A003_Learning`). Content tasks edit that repository, not this one; see its `AGENTS.md`.
- Content deploys come from Horus-Content: a push to its `main` triggers the Vercel deploy hook. This repository deploys on its own push to `main`.
- `build/` is the Go content bundler (`scan.go` decides which files become notes). The reader is `frontend/src/KnowledgeApp.tsx` at `/knowledge`.
- Local preview: the `horus` entry in `.claude/launch.json` rebuilds content, then serves `http://127.0.0.1:5199/knowledge`.
- Checks: `go test ./...` in `build/`, `npm test` and `npm run build` in `frontend/`.
- Knowledge map: `build/knowledgemap.go` turns Horus-Content `_knowledge-map/graph.json` (learning-workflow skill) into `knowledge-map.json` with note ids; the library home renders it in `frontend/src/KnowledgeMap.tsx` (model and layout in `knowledge-map-model.ts`). Without graph.json the section is hidden.
