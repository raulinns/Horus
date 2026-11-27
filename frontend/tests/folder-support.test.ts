import { describe, expect, it } from "vitest";
import { orderByManifest, parseSources } from "../src/folder-support";

describe("orderByManifest", () => {
  it("follows the declared order, not filename order", () => {
    const { ordered, warnings } = orderByManifest(["knn.md", "decision-tree-knn.md", "decision-tree-learning.md"], ["decision-tree-knn", "decision-tree-learning", "knn"], "f", "materials");
    expect(ordered).toEqual(["decision-tree-knn.md", "decision-tree-learning.md", "knn.md"]);
    expect(warnings).toEqual([]);
  });
  it("warns about files missing from order and appends them", () => {
    const { ordered, warnings } = orderByManifest(["a.md", "b.md", "c.md"], ["b"], "f", "materials");
    expect(ordered).toEqual(["b.md", "a.md", "c.md"]);
    expect(warnings).toHaveLength(2);
    expect(warnings[0]).toMatch(/a\.md/);
  });
  it("warns about orphan and duplicate entries", () => {
    const { ordered, warnings } = orderByManifest(["a.md", "b.md"], ["b", "ghost", "b", "a"], "f", "demos");
    expect(ordered).toEqual(["b.md", "a.md"]);
    expect(warnings.some((w) => /ghost/.test(w))).toBe(true);
    expect(warnings.some((w) => /duplicate/i.test(w))).toBe(true);
  });
  it("falls back to numeric filename order without order, with no warning", () => {
    expect(orderByManifest(["10-x.md", "2-y.md"], undefined, "f", "materials")).toEqual({ ordered: ["2-y.md", "10-x.md"], warnings: [] });
  });
});

describe("parseSources", () => {
  it("parses the template table (Nama file / Deskripsi singkat)", () => {
    const md = "---\ntitle: Sumber\n---\n\n| Nama file | Deskripsi singkat |\n| --- | --- |\n| [a.pdf](sources/a.pdf) | Slide A, 10 halaman. |\n| [b.pdf](sources/b%20c.pdf) | Slide B. |\n";
    expect(parseSources(md)).toEqual([
      { label: "a.pdf", target: "sources/a.pdf", description: "Slide A, 10 halaman." },
      { label: "b.pdf", target: "sources/b c.pdf", description: "Slide B." },
    ]);
  });
  it("still parses bullet lists", () => {
    expect(parseSources("- [x](https://e.org/x) — desc\n- [y](sources/y.pdf)")).toEqual([
      { label: "x", target: "https://e.org/x", description: "desc" },
      { label: "y", target: "sources/y.pdf", description: undefined },
    ]);
  });
  it("skips header, separator and non-link rows", () => {
    expect(parseSources("| Nama file | Deskripsi singkat |\n| --- | --- |\n| plain | text |")).toEqual([]);
  });
  it("supports pipes escaped in descriptions", () => {
    expect(parseSources("| [a.pdf](sources/a.pdf) | a \\| b |")[0]!.description).toBe("a | b");
  });
});

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

describe("content folders honour the order contract", () => {
  const root = join(__dirname, "../../content/knowledge");
  const folders = readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory());
  for (const folder of folders) {
    it(`${folder.name}: order matches files exactly`, () => {
      const manifest = JSON.parse(readFileSync(join(root, folder.name, "folder.json"), "utf8")) as { order?: { materials?: string[]; demos?: string[] } };
      for (const kind of ["materials", "demos"] as const) {
        const dir = join(root, folder.name, kind);
        const ext = kind === "materials" ? ".md" : ".js";
        const files = existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith(ext)) : [];
        if (!manifest.order && folder.name !== "_template") continue; // legacy folders without order keep the filename fallback
        expect(orderByManifest(files, manifest.order?.[kind] ?? [], folder.name, kind).warnings).toEqual([]);
      }
    });
  }
});
