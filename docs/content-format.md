# Content format

Horus reads notes from `content/knowledge`. In local work this path is a symlink to `A003_Learning`, which is the Horus-Content repository. Horus only reads it and never writes to it. In CI, a shallow clone of Horus-Content replaces the symlink. The path is in `.gitignore`.

## Tree

```text
A003_Learning/
  Semester-1 ... Semester-8/
    <Code>_<Course-Name>/
      folder.json            id and name (required), optional publish, alsoIn
      Materi/                raw sources (slides, books, exam bundles), listed on request
      UTS/  UAS/  Others/    notes folders (layout: see "Notes folders" below)
      Praktikum/Catatan/     notes folder; Praktikum-N working repositories are not published
      Tugas-Besar/Catatan/   notes folder; Tubes or Tubes-N working repositories are not published
      project/               learning-workflow work area, git-ignored, never published
  Extracurricular/<Topic>/   Topic with its own folder.json; sub-Topics allowed
  _template/                 starter folder; names that start with "_" are ignored
```

## Publish rules

1. Everything under `Semester-1..8` and `Extracurricular` publishes by default. A `folder.json` with `"publish": false` hides that folder.
2. Put assignments that are not an assessment (`Tugas-Kecil`, `PR`, `Tugas`) in the Course `Others/` folder. They count as `Others/` but the build does not read them.
3. These are never published: `Praktikum-*`, `Tubes`, `Tubes-*`, `Tugas-Kecil`, `PR`, `project`, `work`, directories that have their own `.git`, dot directories, build artifacts (`node_modules`, `__pycache__`, `target`, `dist`, `build`, LaTeX temp files).
4. A file over 100 MB stays on disk and is never pushed. `scripts/check-size.sh` in the vault lists such files.
5. The Go build ignores symbolic links. A retaken Course lives in one Semester and uses `"alsoIn": ["semester-N"]` in its `folder.json`. A local symlink in the other Semester is only for convenience.
6. Every `.md` file under a notes folder becomes a note, at any depth. Notes are sorted by `order.materials` in the `folder.json` of the notes folder (or of its assessment folder for `Catatan/`), matched by file stem; unlisted notes come last in path order.
7. A demo is any `.js` file under a `demos/` directory. Its ID is `demo-<stem>`, unique per Course or Extracurricular Topic.

## Notes folders

The layout of a notes folder, its `folder.json` order, the support pages, the knowledge graph, and the writing rules are defined once, in the `learning-workflow` skill: `references/horus-bundled-folder.md`. The checker that enforces them is `scripts/check_horus_bundled_folder.py` in Horus-Content, run by its CI before every deploy. This file describes only what the Go build reads; when the two disagree, `build/scan.go` decides.
