# Learning-workflow: optional Horus authoring profile

## Parent integration recheck

After the original pinned self-check below, the parent integrated the actual Go scanner and corrected the placement reference to `content/packages/<mirrored-course-grouping>/<materi-id>/` (not the earlier generic `content/<...>` proposal). Plain notes use `content/notes/`; upload persistence is separate. The package schemas, generic template, corrected kNN and synthetic example remain unchanged. A tenth profile regression checks the documented location. Current source inventories and recheck logs are in `../../frontend/evidence/knowledge-integration/`; the original evidence below remains historical and is not relabeled as current. The synthetic example is now also loaded and browser-tested through the actual Go importer/reader. Runtime review is still not independent authoring/content approval; the ZIP remains stale.

Date: 4 November 2026, Asia/Jakarta. Final successful verification snapshot completed at **09:43:28 +07:00**; consumer drift observed at **09:44:41 +07:00**. No delegates or independent approval. Status: **skill implemented and mechanically self-checked; recorded consumer results are snapshot-bound and superseded for current-app acceptance**.

## Authority and source boundaries

The user explicitly authorized skill revision per the audit. This worker edited only:

- `/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik/outputs/learning-workflow/**`;
- that authoring `outputs/PROJECT_STATE.json` and `outputs/PROJECT_LOG.md`;
- this repository's `docs/skill-update/**`.

No application/runtime, frontend, backend, `content/`, PRD, protected original fixture, installed skill, or other root documentation was edited by this worker. The coordinating work relocated the application while this task ran; those changes are not part of this worker's implementation. The first read attempted the old authoring-side prototype path, which did not exist; the live repo audit was then read before any skill edits. It is now at `docs/prototype/SKILL_COMPATIBILITY_AUDIT.md`.

Read the skill entrypoint, primary package/workflow contracts, Planner/Author/Orchestrator/Reviewer contracts, generic package, authoring state/log, and live consumer importer/model/renderer/reader behavior. The existing generic checker was reused read-only; no internet source, PRD edit, or protected fixture rewrite was needed. `before.json` records the pre-edit skill and protected inputs, not an inferred historical checksum.

## Changed paths and behavior

Paths in the following list are relative to the authorized `outputs/learning-workflow/` directory.

- `SKILL.md`: explicit optional profile routing; generic `/v1` remains default. Canonical app-managed package ownership is distinguished from external Obsidian sources; no consumer write-back or vault copying.
- `references/content-package.md`: clarified concept outline vs Markdown TOC; linked the optional heading profile without imposing it on generic `/v1`.
- `references/workflow.md`: reuse existing assignment `constraints` for `consumer_profile=horus`, propagate selection in work/handoffs, never reinterpret self-check as independent approval.
- `references/horus-profile.md` (new): one Materi/package, H1 title, anchored H2 Header/pages, anchored H3 Header 2 within preceding H2, exact graph fields and stable traversal, required closed graph/outline display directives, asset support/fallback boundaries, final-byte evidence and review gates.
- `roles/planner.md`: concept → heading anchor → H2 page mapping in planning evidence, separate domain relationships, derived outline and display planning.
- `roles/author.md`: one canonical `index.md`, stable anchors and accepted mapping, required displays, no independent concept outline or UI shell.
- `roles/orchestrator.md`: route profile, run generic plus profile checks, pin final package and consumer bytes, separate import/render/browser/safety claims, no unauthorized release repackaging.
- `roles/package-reviewer.md`: read-only profile checklist, both displays/targets/TOC distinctions, browser gaps and final-byte identity; no self-approval.
- `assets/examples/horus-materi/{content-package.json,graph.json,index.md,references.json}` (four new files): separate synthetic draft example, with H2/H3, independent/parent/prerequisite concepts, a joint two-premise chain, formula, callout, source-status disclosure and text fallback. It is not an approved or source-verified lesson.
- `scripts/check_horus_profile.py` (new): read-only, standard-library authoring subset checker. Recomputes stable outline, checks exact required graph field names/collections, dependencies/cycles, chain references, H2/H3 anchors and parent-page mapping, and both exact/closed graph directives. Ignores fenced examples, rejects an independent `outline.json`, and returns machine-readable errors/mapping with nonzero exit on failure. It supplements rather than replaces the full checker, parser, source review, renderer or security boundary.

This is **7 modified + 6 added skill files, 0 removed**; the active tree has **39 files**. All six `/v1` schema identifiers and required semantics remain unchanged. The reusable generic template remains byte-identical. The corrected k-NN remains a valid generic package and is intentionally not silently flattened into the narrower Horus heading subset.

The profile documents the requested integration placement proposal: `frontend/`, `backend/modules/{projects,tasks,meetings,calendar,knowledge,library,integrations}/`, and `content/<mirrored-course-grouping>/<materi-id>/`. All canonical app-managed package Markdown/assets belong under `content/`, preserving course grouping; an external Obsidian vault is not a copied mirror. This task does not implement that application layout or authorize source migration.

Other authorized outputs:

- Authoring `outputs/PROJECT_STATE.json`: a separate current revision record, historical QA explicitly scoped to 2026-10-30, current phase/next action and stale archive status. Old independent-review and 188-assertion claims remain historical, not new approval.
- Authoring `outputs/PROJECT_LOG.md`: appended dated authorization, changes, observed results, hashes and unperformed gates; earlier log preserved.
- `docs/skill-update/test_profile.py`: 9 tests, including 13 graph mutations and 11 heading/directive mutations, additional fence/parallel-outline checks, stable ready-entry selection, unchanged generic template and unmodified legacy k-NN behavior.
- `docs/skill-update/consumer.test.tsx`: direct import and static render of the untouched generic template, untouched corrected k-NN, and new profile example. Checks diagnostics, graph/outline identity, all concept anchors, new example H2/H3 page mapping, AND connector, formula/callout, and a heading-derived TOC larger than the concept outline.
- `docs/skill-update/vitest.config.ts`: isolated cache and explicit inclusion of those 3 checks plus existing importer/Markdown regressions; no app configuration change.
- `docs/skill-update/verify.py`: repeatable RTK-prefixed runner, exact command/cwd/exit recording, final-byte inventories and input stability/protected-input checks. JSON outputs are examined for failures because the old checker process exit alone is not an assertion oracle.
- `docs/skill-update/before.json`, `docs/skill-update/evidence/*`: pre-edit hashes, final manifests, raw logs and checker results; no packaged working evidence.

## Actual commands and results

Run from `/home/raulin/.t3/projects/quatro-knowledge-management-system`:

```sh
rtk proxy python docs/skill-update/verify.py
```

Exit **0**. The runner records every exact subprocess argument, cwd, exit status and log path in `evidence/verification.json`; it invokes all subprocesses with `rtk proxy` and sets `PYTHONDONTWRITEBYTECODE=1`. Reproduction requires the existing authoring audit virtualenv/dependencies and this checkout's installed Node dependencies; no installation or external fetch was performed. `LEARNING_AUTHORING_ROOT` can override the authoring root.

Important actual subprocesses (full generic checker arguments are recorded without abbreviation in the JSON):

```sh
rtk proxy python -m unittest discover -s docs/skill-update -p test_profile.py -v
rtk proxy python /home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik/outputs/learning-workflow/scripts/check_horus_profile.py /home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik/outputs/learning-workflow/assets/examples/horus-materi
rtk proxy node_modules/.bin/vitest run --config docs/skill-update/vitest.config.ts
rtk proxy /home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik/audit-learning-workflow-2026-10-30/.venv/bin/python /home/raulin/.codex/skills/.system/skill-creator/scripts/quick_validate.py /home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik/outputs/learning-workflow
```

- Profile unittest: **9 pass**, including the **24 table-driven defective mutations** and additional behavioral checks. These are self-checks, not independent reviewer gates.
- Consumer/unit run with Vitest **4.1.12**: **76 pass** = existing importer **49**, existing Markdown **24**, new final-byte consumer regressions **3**. Each of the three packages imports without diagnostics and statically renders graph and outline from its actual graph object. The new example's concept targets resolve to the intended H2/H3 page map. Existing React list-key warnings remain in the raw log; they are not errors fixed by this scope.
- Official skill validator: **Skill is valid!**, exit **0**.
- Existing `tools/check_contract.py`: generic template **200 assertions / 0 failures**; corrected k-NN **184 / 0**; new example **169 / 0**; active skill `--tree` **102 / 0**. These are current counts, not the old 188-assertion k-NN log.
- Final profile CLI: exit **0**, no errors, explicit four-concept page mapping in `evidence/profile-example.log`.
- All inventoried skill, consumer and verification-tool inputs were unchanged between the start and end of the final run. Pre-edit vs final hashes also confirm **8 generic template files, 4 corrected k-NN files, 9 original-forward files, and the ZIP unchanged**. A subsequent handoff check detected consumer drift from concurrent application work, including `frontend/src/App.tsx`; **skill final bytes still match**. `evidence/post-verification-drift.json` records tested/current hashes for the changed files. Therefore the successful run characterizes the pinned 09:43:28 consumer snapshot, not the subsequently edited current app.

An initial patch attempt had an unmatched context line in the package contract. Its SKILL entrypoint portion applied; the unapplied contract portion was corrected with a targeted patch before testing. A final inventory assertion failed when concurrent consumer files changed; the verifier was rerun successfully, and later consumer drift was explicitly preserved rather than chased indefinitely or relabeled as acceptance. No failed test outcome was relabeled as a pass. The obsolete full compatibility characterization was not used as an acceptance oracle; this revision ran targeted final-byte import/static-render tests and the existing importer/Markdown unit suites instead.

## Pinned final bytes

`evidence/verification.json` stores every package/skill/consumer path's SHA-256 and byte length, verification-tool hashes, the exact existing checker hash, protected input comparisons and command results. Consumer identity: **`@horus/frontend` 0.1.0**, base revision **`074158d51988ac44175bc244409bfe1308fea0a3`**. That base revision does not identify uncommitted relocation bytes; the working-tree hashes below and complete inventory are authoritative for this run.

- Active skill tree SHA-256: `c4a3e1a608dfcb2338c75537944c7242e7bb4a30cdb4cf783286f4c69fd30eb4`. Algorithm: SHA-256 over concatenated sorted `sha256 + two spaces + relative path + newline` records for all 39 files.
- Consumer importer `backend/modules/knowledge/import-package.ts`: `1719727abacb87d83341e5ad0b433c803cfc281dcca9940f6522dba2a029f326`.
- Consumer renderer `frontend/src/App.tsx`: `57f2c5495b84d2ad3a29bf2cdd7b5b7782e9e44cc2e42ac70f1c5e3ae6f0fcdc`.
- Consumer routing `frontend/src/reader-document.tsx`: `7923ad2f4855352081001b639c659bb0a4bc90d2553e5c0453387c9b1b15042e`.
- Root lockfile: `52cae7350339571780f08880b074e11ceb55c931419997ae0ad780802ba4053b`.

Changing any corresponding source/asset/consumer bytes invalidates the relevant results. This invalidation **occurred after the successful run**: concurrent consumer edits make these results insufficient for current-app acceptance. The skill/package hashes remain final and current at the handoff check; the consumer hashes identify tested bytes only. Rerun `verify.py` after application work stabilizes before extending a compatibility claim. A successful run does not permit claiming compatibility with another consumer revision or arbitrary output.

## Limits and unresolved decisions

1. **Browser/visual/navigation acceptance is unperformed in this revision.** Static rendering and in-memory page routing are not direct-fragment or Back/Forward browser proof. Actual visible graph/outline, desktop/mobile, interaction and fallback behavior require a separate scoped browser check. No browser tools, app server, build/fixture regeneration or runtime implementation were started here.
2. **A full visual knowledge graph was not accepted by this worker.** The tested Markdown renderer presented concept cards and joint-premise text; the tests did not prove complete parent/prerequisite/group edge visualization. Concurrent new graph/application code was not verified here. Do not relabel either the earlier cards or the new untested implementation as acceptance from these checks.
3. **General consumer compatibility is not established.** The audit's registration, full required-field/directive validation, arbitrary demo, SVG-link/style and media support findings are not closed by skill instructions. The historical audit is not asserted to describe every later consumer change; only the bounded importer/render checks above were reproduced on pinned bytes. Required assets need their own feature acceptance, not silent omission or an expanded allowlist.
4. **No independent authoring-profile review was performed.** This assigned child task did not spawn further delegates; its self-checks remain self-checks. The parent coordinated separate repository, frontend, backend, and runtime-review agents as requested. That runtime review is not authoring-profile acceptance. The example is synthetic and `draft`, with human review required. No complete lesson/course forward test, new PDF fact verification, instructional quality approval, general runtime security, transfer, retention, or learning-effectiveness result is claimed.
5. **External sources and canonical placement remain permission-bound.** The proposed app-managed layout is documented, not implemented by this worker. Moving any existing package into it or migrating legacy H4+ notes requires separate source ownership and mapping decisions; external Obsidian is never copied or rewritten by this integration.
6. **Archive release is intentionally unresolved.** `outputs/learning-workflow.zip` was not rebuilt. Its unchanged SHA-256 is `43d9f06f2bb21d6c5a833d42562ee9407484300664e4e377b943f8dc4d99e67c`; it is **stale**, containing **33 old files vs 39 active files**, with **13 added/modified paths** not represented by the active bytes. Do not distribute it as this revision. Repackaging needs a deliberate release decision after the desired review/acceptance gates, not an automatic side effect of this task.
