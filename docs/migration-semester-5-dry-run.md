# Dry-run report: Semester 5 vault migration (issue #34)

Status: DRY RUN ONLY. Nothing was moved, deleted, initialised, or written inside `A003_Learning`.
Date: 2026-12-01.

## 1. How Endra tracks A003_Learning today

The spec assumes the Endra repo tracks `A003_Learning`. That assumption is wrong.

| Fact | Evidence |
|---|---|
| Endra root (`~/Documents/Endra`) tracks 0 files under `02_Areas/` | `git ls-files 02_Areas` returns nothing. Endra's history holds only Horus planning docs. |
| `A003_Learning` has its **own** git repo | `.git` at its root, remote `origin = github.com/raulinns/IF24-ITB`, branch `docs/laporan`, 1 unpushed commit (`324d5d9 update`). |
| That repo tracks 4355 files under `Semester-5/` and 3545 under `IF2120_...` (root copy) | `git ls-files` |
| That repo is mid-flight | 7234 status entries, `MERGE_RR` present, many tracked files deleted in the working tree (`Semester-3/IF2110...`, `Semester-3/IF2120.../Catatan/*.md`, `Tugas/PR*.pdf`). |
| Its `.gitmodules` is out of sync | `git submodule status` aborts: `no submodule mapping found in .gitmodules for path 'Semester-3/IF2110_.../Tugas-Besar'`. The 7 Semester-5 working repos are gitlinks (mode 160000) with **no** `.gitmodules` entry. |
| Working repos have their own `.git` directories (not gitfiles) | `IF3110/Tugas-Besar`, `IF3170/Tugas-Besar-1`, `IF3170/Tugas-Besar-2`, `IF3130/Tugas-Besar`, `IF3130/Tugas-Kecil`, `IF3140/Tugas-Besar`, `IF3140/Praktikum/Praktikum-5`. Their history lives inside themselves, so a plain rename keeps it. |
| `IF3140_Sistem-Basis-Data/.git` and `IF3141_Sistem-Informasi/.git` are **empty directories** | They hold no files. Git ignores them (toplevel stays `A003_Learning`). They look like leftovers. |

Consequence for step (f). `git init` cannot run: the repo exists, and it carries the old history, the IF24-ITB remote, and the private IF-notes. User story 14 wants a new repo with no history. See question Q1.

Endra needs no `git rm --cached` step, since it tracks nothing here.

## 2. Findings that block or change the spec

1. **Existing repo in A003_Learning** (above). Q1.
2. **IF2120 exists in three places**: `A003_Learning/IF2120_.../` (root, 86 files, old copy with 3545 tracked files), `Semester-3/IF2120_.../` (90 files, 4 extra top-level notes `.md`), `Semester-5/IF2120_.../` (86 files). All are 118 MB. Spec says: if `Semester-3/` already holds IF2120, ask before merging. Q2.
3. **Over 100 MB**: `Semester-5/IF3151_.../Tugas-Besar/COMPLETE-BintangMuda.pdf` (284 MB). Q9.
4. **Tugas-Besar of IF3140 contains `.settings`, `.project`, `.vibe-wise`** (Eclipse and tool dirs). They sit inside a working repo, so they stay ignored.
5. **Bundled `content/knowledge/` folders are tracked in the Horus repo** (`git ls-files content/knowledge` lists 255 files). Step (g) needs `git rm` for them, then a symlink, then `.gitignore`, in one commit.

## 3. Plan per course (what will move after approval)

Legend: `mv` = rename on the same filesystem. `git mv` is used only where the old repo tracks the path and Q1 keeps that repo. Folders with their own `.git` are renamed only, never written into.

### IF3110 Pengembangan Aplikasi Web
| From | To | Note |
|---|---|---|
| `Catatan/UTS/*` (LaTeX, PDF, md, figures, sources) | `UTS/` | `.aux .log .toc .maf .mtc .mtc0 .out`, `arara.log` stay in place, and the ignore rules hide them. |
| `Bundel UTS WBD.pdf` | `Materi/` | Starts with `Bundel`. |
| `Tugas-Besar/` (own `.git`, remote `IF3110_K02_02_Tocatdz_2.0`) | `Tugas-Besar/Tugas-Besar-2/`? | Number needed. Q5. Then create empty `Tugas-Besar/Catatan/`. |
| `Tugas-Kecil/` | stays | Not published. |
| `Contoh/php-client-server/` | ambiguous | Q6. |
| `IF3110_Pengembangan-Aplikasi-Web.md` | ambiguous | Q7 (course index). |
| bundle `if3110-...-demonstrasi-tugas-besar` | `Tugas-Besar/Catatan/` | Keeps id and `folder.json`. |
| New | `folder.json` (id `if3110-pengembangan-aplikasi-web`) | |

### IF3130 Sistem Paralel dan Terdistribusi
| From | To |
|---|---|
| `Catatan/UTS/*` (only `arara.log` seen at depth 1, rest to be listed at move time) | `UTS/` |
| `Catatan/IF3130-Rumus-dan-Sintaks.md` | `Others/` (cheat sheet, no exam cut). Q4. |
| `Bundel Soal Sistem Paralel dan Terdistribusi.pdf` | `Materi/` |
| `Tugas-Besar/` (own `.git`) | `Tugas-Besar/Tugas-Besar-1/`? Q5. Add `Tugas-Besar/Catatan/`. |
| `Tugas-Kecil/` (own `.git`) | stays |
| index `.md` | Q7 |

### IF3140 Sistem Basis Data
| From | To |
|---|---|
| `Catatan/UTS-HTML/*` (HTML study site, `__pycache__`, `vendor`, `fonts`, `build.py`) | `UTS/UTS-HTML/` (keep the site together). `__pycache__` stays ignored. |
| `Catatan/Praktikum/*` (LaTeX, `main.pdf`, figures, sections) | `Praktikum/Catatan/` |
| `Praktikum/Praktikum-0`, `Praktikum-5` (own `.git`) | stay as `Praktikum/Praktikum-N` |
| `Praktikum/*.docx`, `P02_13523123_13523134.pdf` | ambiguous. Q8. |
| `Praktikum/work/` (verification logs) | ambiguous. Q8. |
| `Bundel Soal Sistem Basis Data.pdf` | `Materi/` |
| `Panduan-Uji-FRM.md` | ambiguous. Q7. |
| `Tugas-Besar/` (own `.git`) | `Tugas-Besar/Tugas-Besar-1/`? Q5. |
| `.agents .codex .aws .claude`, empty `.git` | stay, ignored (dot dirs). Empty `.git` flagged. |
| bundle `if3140-sistem-basis-data` | `UTS/` and `UAS/` by topic (Q3), the rest `Others/` |
| bundle `if3140-sistem-basis-data-praktikum` | `Praktikum/Catatan/` |

### IF3141 Sistem Informasi
| From | To |
|---|---|
| `Catatan-UTS-SI.html` | `UTS/` (recommended). Q4. |
| `UTS_IF3141_..._M..docx` (own exam answer sheet) | ambiguous. Q8. |
| `Template-Ujian/` (draw.io templates, zip) | `Others/`? Q4. |
| `Tugas/tugas1-kel5.pdf` | not published. Q8. |
| `Tugas-Besar/` (`M1`, `Referensi`, no `.git`) | not a repo. Q5. |
| `Catatan/` (empty) | removed after the move. |
| `.agents .codex .aws`, empty `.git` | ignored |

### IF3151 Interaksi Manusia Komputer
| From | To |
|---|---|
| `Catatan/` (empty) | removed |
| `Tugas-Besar/` (PDFs, `M1`, no `.git`, 280 MB) | Q5, Q9 |
| Materi (10 PDFs) | stays in `Materi/` |
| index `.md` | Q7 |

### IF3170 Inteligensi Artifisial
| From | To |
|---|---|
| `Catatan/01-...` to `06-...` (29 md files) | `UTS/` (proposed). Q3. |
| `Catatan/10-` to `15-` folders | `UAS/` (proposed). Q3. |
| `Catatan/Catatan-Kuis-IF3170/` | `Others/` |
| `Catatan/work/` (`catatan-viewer.html`, `10-decision-tree-knn-dtl`) | follows its note. Q3. |
| `Bundel Soal ...pdf`, `Pembahasan Kuis 2.pdf`, `Latihan-UAS-IF3170-2024.xlsx` | `Materi/` (Q4 for the last two) |
| `Tugas-Besar-1`, `Tugas-Besar-2` (own `.git`; 826 MB and 26 MB) | `Tugas-Besar/Tugas-Besar-1/`, `Tugas-Besar/Tugas-Besar-2/` + `Tugas-Besar/Catatan/` |
| `Tugas-Kecil/` (4 loose files), `Praktikum/Praktikum-1..2` | stay (Praktikum-N keeps its name) + empty `Praktikum/Catatan/` |
| `docs/` (LaTeX report, images, build files) and `docs.zip` | ambiguous. Q8. |
| bundle `if3170-inteligensia-artifisial` | `UAS/` or `UTS/` by topic (Q3), ambiguous to `Others/`. Its `if3170-inteligensia-artifisial` id stays. |

### IF2120 (to Semester 3)
Pending Q2. Proposed: keep `Semester-3/IF2120_.../` as the target, `Catatan/UTS`->`UTS/`, `Catatan/UAS`->`UAS/` (incl. `work/`; its `node_modules` stays ignored), `Catatan/*.md` (4 top-level notes) -> Q2, `PR/` stays unpublished (PR rule), `Tugas-Besar/` (no `.git`, holds notebook, csv, prototype) -> Q5, `Spesifikasi Tugas Besar...md` -> Q7. Bundle `if2120-probabilitas-statistika` -> merge target per Q2. `Semester-5/IF2120_...` and root `IF2120_...` are duplicates and get removed only after your explicit answer.

### Other bundles and root files
| Item | To |
|---|---|
| `architecture-design` | `Extracurricular/Horus/` (path: spelled `Extracurricullar` in the vault today, see Q10) |
| `_template` | `_template/` at repo root |
| `content/knowledge/README.md` (Horus content readme) | Q10 |
| `Semester-5/KSM 13524044 Semester 1 Tahun 2026-2027-URS.pdf` (class schedule) | Q7 |

## 4. Allowlist `.gitignore` (draft, applied in step f)

```
/*
!/.gitignore
!/_template/
!/Extracurricular/
!/Semester-[1-8]/
!/GLOSSARY.md   # only if you want it, otherwise drop
# inside Semester-N/<Course>/ : folder.json, Materi, UTS, UAS, Others, Praktikum/Catatan, Tugas-Besar/Catatan
# always out: .git dirs, Praktikum-*, Tugas-Besar-*, Tugas-Kecil, PR, dot dirs,
# node_modules __pycache__ target dist build, *.aux *.log *.toc *.mtc *.mtc0 *.maf *.out *.fls *.fdb_latexmk
```

Plus `scripts/check-size.sh`: lists files over 100 MB that `git add -A --dry-run` would add. Fixture test follows the spec (7 cases).

## 5. Skips and warnings so far
- Skipped (never moved): all 7 working repos' content, `Tugas-Kecil/*`, `PR/`, dot dirs, LaTeX temp files, `node_modules`, `__pycache__`.
- Warning: `COMPLETE-BintangMuda.pdf` 284 MB.
- Warning: `IF3170/Tugas-Besar-1` is 826 MB (ignored, never committed).
- Warning: course folders carry `.env` (IF3110 `Tugas-Besar/.env`) inside a working repo. Ignored by rule.
- Warning: A003 repo has 1 unpushed commit and uncommitted deletions that look like a half-finished move done at 08:34-08:49 today. This run does not touch them.

## 6. Questions (one batch, answer all, then I execute)

| # | Files | Recommended | Reason |
|---|---|---|---|
| **Q1** | Existing repo `A003_Learning/.git` (IF24-ITB, 1 unpushed commit, Semester-1..4 history, 7 gitlinks) | Move it aside with `mv .git ../A003_Learning-IF24-ITB.git-backup` after you push or accept losing the 1 commit, then `git init` | Story 14 wants a new repo with no old history. Caveat: the working repos are plain dirs with their own `.git`, so they survive. Gitlinks and old history go to the backup. Alternative: keep the old `.git` and add a new Horus-Content repo in a clean directory (breaks "A003 is the repo"). |
| **Q2** | `IF2120_...` at root, `Semester-3/IF2120_...`, `Semester-5/IF2120_...`; four extra notes in `Semester-3/.../Catatan/*.md` (Pendahuluan Statistika, Probabilitas, Variabel Random, Nilai Ekspektasi) | Keep `Semester-3/` copy, delete the two duplicates after a byte-compare confirms equality, 4 notes go to `UTS/` | Same 86 files. Semester-3 has 4 more and is the right place. Diff report goes into the final report before any delete. |
| **Q3** | IF3170 `Catatan/01-06*` -> `UTS/`; `10-15*` -> `UAS/`; `Catatan/work/*` follows | Cut at 06/10 (Materi 01-06 = UTS topics: agent, search, CSP, game, KBS/RBS; 07+ = learning) | Folder numbering, Materi numbering, and existing UAS Q&A all align. Notes 07-09 do not exist. Same cut for IF3140 bundle (Materi 01-07 UTS, 08-15 UAS) and the IF3170 bundle (all 10-15, so UAS). |
| **Q4** | `IF3130-Rumus-dan-Sintaks.md`, `Catatan-UTS-SI.html`, `Template-Ujian/`, `Latihan-UAS-IF3170-2024.xlsx`, `Pembahasan Kuis 2.pdf` | Rumus -> `Others/`; UTS-SI html -> `UTS/`; Template-Ujian -> `Others/`; xlsx and Pembahasan -> `Materi/` | One-line reasons: cheat sheet without exam cut; exam notes; reusable templates; raw sources. |
| **Q5** | Which number for each loose `Tugas-Besar` repo: IF3110, IF3130, IF3140 (all `Tugas-Besar`), IF3141/IF3151/IF2120 (no repo, plain folders) | Repos -> `Tugas-Besar/Tugas-Besar-<n>/` using the remote name or you tell me n. Non-repo folders: contents -> `Tugas-Besar/Tugas-Besar-1/` and stay unpublished | I cannot read the number from the data. Plain folders hold deliverables, not published notes. |
| **Q6** | `IF3110/Contoh/php-client-server` (3 files) | `Materi/` | Reference example, no note. |
| **Q7** | Course index `.md` in IF3110, IF3130, IF3140, IF3151, IF3141, IF2120 (all ~489 bytes?), `Panduan-Uji-FRM.md`, `Spesifikasi Tugas Besar IF2120 ...md`, `KSM ... URS.pdf` | Index `.md` -> delete only if it is a bare link stub (I print its content in the final report), `Panduan-Uji-FRM.md` -> `Others/`, Spesifikasi -> `Tugas-Besar/Catatan/`, `KSM` PDF -> out of the repo (leave ignored at `Semester-5/`) | Rule says keep the index only if it is a real note. |
| **Q8** | `IF3140/Praktikum/*.docx` and `P02_...pdf` and `Praktikum/work/`; `IF3141` `UTS_IF3141_...docx`, `Tugas/`; `IF3170/docs/` and `docs.zip`; IF2120 `PR/` | Leave all of them in place. The allowlist ignores them, so they stay private. | They are not notes. The allowlist already excludes them, so "placed" means "stays and is ignored". Confirm that counts as placed. |
| **Q9** | `IF3151/Tugas-Besar/COMPLETE-BintangMuda.pdf` 284 MB | Keep it, ignored, never published | Over 100 MB, size check lists it. |
| **Q10** | `Extracurricullar/` (vault spelling) vs `Extracurricular/` (spec); `content/knowledge/README.md`; `Concepts/` at root; `A003_Learning.md`, `index.md`, `README.md`, `Semester-5.base` at root; `GLOSSARY.md` | Rename `Extracurricullar` -> `Extracurricular`; `Horus/` goes under it; `Concepts/`, root `.md` files, `.base` stay out of the allowlist (ignored) | Spec path is `Extracurricular/Horus/`. Root files are Obsidian dashboards, not notes of Semester 1-8. |

Note: "placed" for Q8 and Q10 means "stays in its course folder and the allowlist ignores it". No file is published by accident.

## 7. What you must do next (nothing is done by me)
1. Answer Q1-Q10 (reply with the table numbers and your choices).
2. After the run: `git remote add origin <Horus-Content>`, first push, Vercel deploy hook, and the CI shallow clone path. I do none of these.
3. Decide what to do with the old `IF24-ITB` repo and its unpushed commit (Q1).
