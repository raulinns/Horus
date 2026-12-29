# Final report: Semester 5 vault migration (issue #34)

Date: 2026-12-01. Supersedes the dry-run report, which is deleted and stays in the Git history.

## Result

| Step | State |
|---|---|
| (a) dry-run report, (b) approval | done (owner answered Q1-Q10 and B1-B6) |
| (c) restructure 6 Semester 5 courses + IF2120 to Semester-3 | done |
| (d) `folder.json` per Course | done (7 courses) |
| (e) bundles moved | done: architecture-design, _template, IF3110 TB, IF3140 + praktikum, IF3170, IF2120 |
| (f) new repo in `A003_Learning` | done: 1 local commit, no remote, no gitlinks, allowlist `.gitignore`, `scripts/check-size.sh` |
| (g) `content/knowledge` symlink | done: Horus commit `30aabc5` (local, not pushed) |
| (h) checks | passed (below) |

## Old repo (IF24-ITB)

- Pushed to `origin/docs/laporan` in two commits. The 284 MB `COMPLETE-BintangMuda.pdf` was removed from 3 unpushed local commits (rewritten) because GitHub rejects files over 100 MB. The file stays on disk, ignored.
- `.gitmodules` now lists the 7 Semester 5 working repos; the stale IF2120 `Tugas-Besar` entry was removed (it pointed to `Tubes-Probstat`, a plain folder now).
- Its `.git` was deleted after `HEAD == origin/docs/laporan`. Its `.git/modules` (git data of 12 Semester 3-4 submodules) was kept and moved into the new `.git/modules`, so those submodules still resolve.
- One GitHub warning: `IF3170/Praktikum/Praktikum-1/Referensi-Nau/LingkunganBelajarVirtualMahasiswa.csv` is 52 MB. The push worked.
- The local backup branch `backup/pre-filter-2026-12-01` went with the old `.git`. The remote has the rewritten history.

## Moved (summary)

- IF3110, IF3130, IF3140, IF3141, IF3151, IF3170: `Catatan/*` to `UTS/`, `UAS/`, `Others/`, `Praktikum/Catatan/` as agreed. Working repos renamed to `Tugas-Besar/Tubes` (IF3170: `Tubes-1`, `Tubes-2`); `Tugas-Besar/Catatan/` created.
- IF2120 now only in `Semester-3/` with `"alsoIn": ["semester-5"]`. `Semester-5/IF2120…` is a local symlink (ignored by git, skipped by the Go build). The root copy and the Semester-5 copy were byte-identical to Semester-3 (apart from 4 notes only in Semester-3) and were deleted.
- Bundles: IF3170 and IF2120 notes, demos, diagrams to `UAS/`. IF3140 split by topic (UTS: storage-indeks, performance-tuning, query-sql, transaksi, concurrency; UAS: the rest; `Others`: sql-cheat-sheet). Sources already in `Materi/` were not duplicated. New files and the shared pages are in `Materi/Bundel-<code>/`.
- Deleted by decision: 5 course index `.md` files (IF3110, IF3130, IF3140, IF3141, IF3151) and the IF2120 index copies.
- `KSM … URS.pdf` moved to `A001_Dokumen-Diri`. `Extracurricullar` renamed to `Extracurricular`; `architecture-design` is `Extracurricular/Horus/`.

## Skipped (stays on disk, not published)

Working repos (`Tubes*`, `Praktikum-N`, `Tugas-Kecil`), `PR/`, `docs/` and `docs.zip` (IF3170), `IF3141/Tugas`, the IF3141 exam `.docx`, `IF3140/Praktikum/*.docx` and `P02_…pdf`, dot directories, LaTeX temp files, `node_modules`, `__pycache__`, `Semester-5.base`, root Obsidian files, `Concepts/`, the 284 MB PDF.

## Checks

- Fixture test: allowlist adds exactly the 11 expected files; the size check reports the 101 MB file and an embedded repo.
- Real tree: 1487 files to commit, `scripts/check-size.sh` exits 0, no `.env`, credential, dot-directory, working-repo, or LaTeX temp file in the list.
- Every Course has a valid `folder.json`; ids are unique and reuse the old ids. No `Catatan/` remains outside `Praktikum/` and `Tugas-Besar/`. Links in the moved bundle pages resolve.
- All 21 nested repositories report a valid HEAD (history preserved).
- `git status` renames check: not applicable to the new repo (no old history by design). The old repo recorded the restructure as a commit.

## Warnings and open items

1. Working repos hold uncommitted or unpushed work. I did not write into them:
   `IF3140 Tugas-Besar/Tubes` (branch `test/frm/acceptance-unit-tests`, 95 changes), `IF3130 Tugas-Kecil` (16), `IF3140 Praktikum-5` (11), `IF3170 Tubes-2` (11, behind 1), `IF3110 Tubes` (3), `IF3130 Tubes` (1), `IF3170 Tubes-1` (ahead 1).
2. Semesters 1-4 are not migrated. Their `Materi/` folders are in the allowlist; their old `Catatan/` folders are not published until migrated. Four unmigrated Semester 3-4 working repos have explicit lines in `.gitignore`; remove each line when its semester is migrated.
3. Some `README.md`/`guide.md` text inside moved bundles still describes the old single-folder layout (for example IF3140 `Bundel-IF3140/README.md`).
4. Per-assessment `folder.json` in `UTS/` and `UAS/` holds only `version` and `order`. The Go build must accept that (owner decision, differs from the glossary).
5. `Extracurricular/Horus` has no `publish` key, so it publishes (default yes).
6. `Semester-5/IF2120…` symlink: the Go build must skip symlinks.

## Owner next steps (not done by me)

1. Commit or push the working repos in warning 1 if you want the gitlinks to match.
2. In `A003_Learning`: `git remote add origin <Horus-Content URL>` then `git push -u origin main`. Run `scripts/check-size.sh` first.
3. Create the Vercel deploy hook and the CI shallow clone of Horus-Content into `content/knowledge`.
4. Push the Horus commit `30aabc5` when ready. Unrelated local changes (`frontend/src/main.tsx` and untracked files) are untouched.
