# PRD clarity gaps: items that need separate grilling

Ticket: raulinns/Horus#28. Parent map: raulinns/Horus#1.

## Sources

- PRD v0.2 Google Doc (`1VfSgp_yPn3dtzL5Jkswjk1pqTU-w52u3yQ957UtHtD0`). The Google Docs MCP read failed because the response was too large for the connector. This note uses the repo copy `docs/requirements/prd-2026-11-04.txt` (PRD v0.2, dated 23 Oct 2026) instead.
- Iteration 2 revisions and code rule: issue #1 body.
- IDs refer to the PRD tables for Functional Requirements (FR), Non-Functional Requirements (NFR), User Stories (US), and metrics (M). The section "Tech Stack dan Software Architecture" has no IDs. This note cites it as "Tech Stack".

## How to read this list

Each row is one gap. "Conflict" means the PRD disagrees with an iteration 2 revision. "Ambiguous" means the PRD text allows more than one build. The question is the one a grilling session must answer.

## Gaps

### [Platform]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| P1 | Tech Stack (PostgreSQL, S3 storage) | Conflict | Revision 2 asks for free GitHub-based storage. Is PostgreSQL dropped, or kept only for Horus-owned data (tasks, meetings, audit log) while notes live in GitHub? |
| P2 | Tech Stack (Go API, Go workers, modular monolith) | Conflict | Does the iteration 2 note viewer need a backend, or is it a static site (Quartz style)? At what point does the Go backend become necessary? |
| P3 | NFR-005, FR-094 | Ambiguous | Is the site private? If content is in GitHub, is the repo private, and how does a static site enforce auth? |
| P4 | NFR-001, NFR-002 | Ambiguous | On which device class and network are LCP 2.5 s and INP 200 ms measured, and for which library size (now 116 MB)? |
| P5 | NFR-003, NFR-008, FR-090 to FR-093 | Ambiguous | With GitHub as the store, is git history the backup? Which "Horus-owned data" still needs a separate backup? |
| P6 | NFR-013, NFR-014 | Ambiguous | Which operations are "cross-system" in iteration 2 (only vault-to-GitHub sync?), and where are correlation IDs stored without a database? |
| P7 | NFR-007 | Ambiguous | Which browsers and minimum device spec are "supported"? |
| P8 | Issue #1 code rule | Ambiguous | What is the concrete "low-spec server" budget (RAM, CPU, bundle size cap)? |

### [Note]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| N1 | FR-040, US-12 | Conflict | FR-040 groups by "folder, tag, or group". Is "group" removed now that the hierarchy is Extracurricular / Semester 1-8 / Course / Assessment? Is the hierarchy a folder path or metadata? |
| N2 | FR-040 | Ambiguous | Where do notes go that fit no Course or Assessment (semester-level notes, or an assessment type other than UTS, UAS, Praktikum, Tugas-Besar)? |
| N3 | FR-038, US-11 | Ambiguous | What triggers the vault sync (manual, schedule, git push)? What is the path from the Obsidian vault to the GitHub store? |
| N4 | FR-039, US-11 | Conflict | Local Markdown upload "without sync" assumes app storage (now IndexedDB). With GitHub storage, does upload commit to the repo, stay local, or get dropped? |
| N5 | FR-041, NFR-012, M-03 | Ambiguous | Is a prebuilt static search index acceptable, and may body search load lazily? Which metadata fields are searchable? |
| N6 | FR-042 | Ambiguous | Which Markdown dialect (Obsidian wikilinks, embeds, callouts)? Which math engine? Which media types and size limits? |
| N7 | FR-043, US-13 | Ambiguous | Does "related context" mean backlinks, a graph view, or only the forward link? |
| N8 | FR-044 | Ambiguous | Does "open the source" mean an `obsidian://` URI, a GitHub file URL, or both? |
| N9 | FR-038 vs NFR-014 | Ambiguous | A read-only copy cannot conflict. Are the "stale" and "conflict" states still required for notes? |

### [Dashboard]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| D1 | FR-003, FR-006, US-02 | Conflict | Revision 1 keeps Recent notes, Folders, and Tags. Is the PRD dashboard (tasks, projects, meetings, resources) deferred? What defines "recent" (modified time, viewed time, count)? |
| D2 | FR-040 and revision 1 | Ambiguous | Extracurricular and Semester 1-8 always show. Are they fixed in code or in config? Can more than 8 semesters exist? |
| D3 | FR-007, US-03 | Ambiguous | Which activities count in statistics, and which periods (week, month, semester)? |
| D4 | FR-002 | Ambiguous | Does "load latest data after login" mean fetch on each visit with no offline cache? |

### [Workflow]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| W1 | US-11, FR-038, revision 1 | Ambiguous | Who assigns a note its Semester, Course, and Assessment: the `learning-workflow` skill, frontmatter, or the folder path? Which one is the source of truth? |
| W2 | Revision 1 (lazy folders) | Ambiguous | What is the Course folder naming rule (code, name, or both, e.g. `IF3170`)? |
| W3 | Revision 3 | Ambiguous | Where does the "how Horus works" note live, since it fits no semester? |

### [Task]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| T1 | FR-009 | Ambiguous | The shortcut grammar mixes languages ("tom", mon-sun, p1-p3). What is the full grammar? |
| T2 | FR-024 | Ambiguous | What are the axes of the 3x3 matrix? |
| T3 | FR-012, FR-014 | Ambiguous | Which fields are the task "information" and "terms" (ketentuan)? |
| T4 | FR-020, FR-021 | Ambiguous | Is task progress a plain ratio of done subtasks? How is project progress weighted? |

### [Project]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| PJ1 | FR-031 | Ambiguous | Which fields form "project configuration" (Kanban columns, icon, template, target date)? |
| PJ2 | FR-030 to FR-037 vs revision 1 | Ambiguous | Is a Course a kind of Project, or a separate concept? |

### [Meeting]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| MT1 | FR-056 | Ambiguous | Which AI provider writes the summary? Is "Hermes" that component? Is it paid? |
| MT2 | FR-052 | Ambiguous | Which tasks block a time slot: only tasks with a work time, or also tasks with only a deadline? |

### [Capture]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| C1 | FR-061, FR-062 | Ambiguous | Which chat platforms? A chat bot needs a running server. How does that fit a free, static setup? |
| C2 | FR-064, NFR-011 | Ambiguous | What is the capture classification set? Are backlog limits a warning or a hard block? |

### [Resources]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| R1 | FR-068, FR-070 | Conflict | Uploaded files need storage. With no paid store, where do resource files go (GitHub, LFS, external link only)? |
| R2 | FR-040 vs FR-070 | Ambiguous | Are Note and Resource one entity with two views, or two entities? The PRD summary lists Note inside Resource. |
| R3 | FR-074 | Ambiguous | What is the resource status set (to read, reading, done)? |

### [Calendar]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| CA1 | FR-075, FR-079 | Ambiguous | Only Google Calendar? One-way or two-way sync? Which side wins on conflict? |

### [Admin]

| # | ID | Type | Question for grilling |
|---|----|------|-----------------------|
| A1 | FR-082 | Ambiguous | What are Hermes, 9Router, and Oh My Pi? Are they in Horus scope or separate services? |
| A2 | FR-083, FR-084 | Conflict | Start, stop, and restart assume a VPS. Do they still apply if hosting is static and free? |
| A3 | FR-088, FR-089 | Ambiguous | Where is the activity log stored without a database, and for how long? |

## Count per module tag

| Tag | Gaps |
|-----|------|
| [Platform] | 8 |
| [Note] | 9 |
| [Dashboard] | 4 |
| [Workflow] | 3 |
| [Task] | 4 |
| [Project] | 2 |
| [Meeting] | 2 |
| [Capture] | 2 |
| [Resources] | 3 |
| [Calendar] | 1 |
| [Admin] | 3 |
| Total | 41 |

## Suggested grilling order

1. P1, P2, N4, R1. Storage decides most other answers.
2. N1, N2, W1, W2, D1, D2. These set the hierarchy for the iteration 2 viewer.
3. N5, P4, P8. These set weight and search.
4. The rest, when each module gets its detailed spec.
