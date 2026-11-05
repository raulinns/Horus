import { readFile } from "node:fs/promises";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { parse, stringify } from "yaml";
import { importPackage } from "../../frontend/scripts/import-package";
import { Markdown } from "../../frontend/src/App";

const authoring = process.env.LEARNING_AUTHORING_ROOT ?? "/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik";
const skill = path.join(authoring, "outputs/learning-workflow");

it("keeps the Horus metadata extension out of narrative while preserving generic graph/assets", async () => {
  const root = path.join(skill, "assets/templates/note-package");
  const raw = await readFile(path.join(root, "index.md"), "utf8");
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(raw)!;
  const metadata = parse(match[1]!);
  const template = parse(await readFile(path.join(skill, "assets/templates/horus-frontmatter.yaml"), "utf8"));
  const canonical = `---\n${stringify({ ...metadata, course: template.course, horus: template.horus })}---\n${raw.slice(match[0].length)}`;
  const result = await importPackage(root, "metadata-test", "Metadata test", new Map([["index.md", canonical]]));
  expect(result.diagnostics).toEqual([]);
  expect(result.model).not.toBeNull();
  const model = result.model!;
  expect(model.rawMarkdown).toBe(canonical);
  expect(model.markdown).not.toContain("horus-material/v1");
  const html = renderToStaticMarkup(Markdown({ model }));
  expect(html).not.toContain("horus-material/v1");
  expect(html).not.toContain("material_order");
  expect(html).toContain("graph-panel");
  expect(html).toContain("outline-panel");
  expect(model.diagrams).toHaveLength(1);
  expect(model.demos).toHaveLength(1);
});
