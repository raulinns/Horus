# Knowledge content

Each directory under this path is bundled as one Horus knowledge folder. Copy `_template`, rename it to a stable folder ID, then edit `folder.json`.

Required structure:

```text
folder-id/
  folder.json
  guide.md
  laboratory.md
  question-map.md
  gallery.md
  sources.md
  materials/
  diagrams/
  demos/
```

Material Markdown and demo `.js` files use lowercase slug filenames with no sequence number. Display order comes only from `folder.json`:

```json
{
  "id": "example-folder",
  "name": "Nama folder",
  "version": 2,
  "order": {
    "materials": ["decision-tree-knn", "knn"],
    "demos": ["knn-satu-dimensi"]
  }
}
```

Entries are file names without extension. Every file appears exactly once and every entry names an existing file. The app logs a console warning for a missing, duplicate, or orphan entry, and appends unlisted files after the listed ones. Without `order`, files fall back to numeric filename order (legacy folders only).

Directories beginning with `_` are templates or documentation and are not bundled into the application.

## Templates

`_template` contains one starter for each Markdown file: `guide.md`, `materials/materi.md`, `laboratory.md`, `question-map.md`, `gallery.md`, and `sources.md`. Replace every `[bracketed]` placeholder or delete its section; never leave bracketed instructions in learner-visible text. Rename `materials/materi.md` to a slug per material and list each slug in `order.materials`.

## Writing rules

1. **No H1, no repeated title.** The reader starts a new page at every `##`; a `# Title` line only creates an extra title-only page. Put the title in frontmatter (`title:`), start the body with `##`, and use `###` for detail inside a page. Do not add `{#id}` markers to visible headings.
2. **Technical terms stay in English** when they are standard (decision tree, entropy, information gain, overfitting, pruning, training set, feature, label, lazy learning). Write the Indonesian explanation once, next to the term, and then keep using the English term consistently. Translate only words that have a natural, common Indonesian equivalent.
3. **Pareto 20/80.** Open each page with the core idea that gives most of the understanding; add edge cases and extensions after the core is clear. Do not label this ordering in learner-visible text, and do not drop agreed coverage.
4. **Formal, academic, easy Indonesian.** Short sentences, one idea each. Every sentence must continue the previous one: use the previous sentence's result as the next sentence's starting point, and use connectors (karena itu, akibatnya, sebaliknya) instead of jumping between facts.
5. **Callouts for support only.** Put examples in `> [!example] Contoh` and common misconceptions in `> [!warning] Miskonsepsi umum`. Core explanation never lives only inside a callout. Label an example as from the slide, adapted, or author-created.
6. **Follow the slide order.** Make each `##` page correspond to a slide segment so the text matches what was taught in class. Reorder only when a prerequisite would otherwise be missing, and say why in the revision log, not in the page.
7. **Sources only on `sources.md`.** Do not repeat citations in materials; keep claim-to-page locators in the internal work log.
8. **Table-based support pages.** `guide.md` identity, `sources.md`, and `laboratory.md` use tables (`| Nama file | Deskripsi singkat |`). `question-map.md` has one `##` per exam first (normally `UTS` and `UAS`; add `Kuis` only when given), then one `## Latihan <materi>` per material, in `order.materials`, holding that material's practice questions with `###` groups. The question is plain text outside any callout; its answer goes in a foldable callout (`> [!example]- Jawaban`), structured downward: each sub-question (a), (b), (c) in its own paragraph, the formula first, then each step in its own `$$` display block (or one `aligned` block), and no provenance labels. Separate paragraphs inside the callout with an empty `>` line; consecutive lines would merge into one. Practice questions are written only here, never inside the materials. `laboratory.md` keeps one `##` per demo, in demo order, so the note view can place each demo on its own page.
9. **Gallery assets.** Bundled images must be PNG/JPG/SVG under `diagrams/` or `sources/` with plain filenames (no spaces, `%`, `?`, `#`, `:`). SVG must have `viewBox`, no `&`, no `<!--`/`<!DOCTYPE>`, no `href`/`src` except `#id`, and no scripts or `url(...)` to other files; otherwise it is silently not registered.
10. **Callouts are only `Contoh` and `Miskonsepsi umum`.** No other callout kind or title; put the provenance label in the first words of the body.
11. **No numbers in displayed titles.** Frontmatter `title:` and headings never start with a number; order comes from `folder.json` `order`, never from filenames.
12. **Demos** are ES-module plugins following `learning-workflow/references/demo-standard.md` and start from `assets/demo/demo-template.js`.
13. **Math** uses KaTeX: variables, functions and equations in `$...$` / `$$...$$`; literal values and code in backticks.
