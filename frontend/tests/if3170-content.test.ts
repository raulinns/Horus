import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { bundledAssetResolver, bundledFolders, bundledNotes, folderAssetRegistry, folderDemoRegistry, safeBundledSvg } from "../src/bundled-content";
import { initialLibrary, parseNote } from "../src/library";
import { GalleryDocument } from "../src/KnowledgeApp";
import { renderShowcase } from "../src/showcase-renderer";
import { buildReaderDocument } from "../src/reader-document";

describe("IF3170 bundled content", () => {
  it("loads its material, support pages and demo in the intended order", () => {
    const id = "if3170-inteligensia-artifisial";
    expect(bundledFolders).toContainEqual({ id, name: "IF3170 Inteligensia Artifisial", version: 10 });
    const notes = bundledNotes.filter((note) => note.folderId === id);
    expect(notes.map((note) => note.filename)).toEqual([
      "guide.md", "decision-tree-knn.md", "decision-tree-learning.md", "knn.md", "linear-logistic-regression.md", "laboratory.md", "question-map.md", "gallery.md", "sources.md",
    ]);
    expect(notes.find((note) => note.filename === "decision-tree-learning.md")?.markdown).toContain("GainRatio");
    expect(notes.find((note) => note.section === "laboratory")?.markdown.match(/^## /gm)).toHaveLength(1);
    expect(folderDemoRegistry[id]?.map((demo) => demo.filename)).toEqual(["knn-satu-dimensi.js"]);
    const library = initialLibrary();
    expect(library.folders.some((folder) => folder.id === id)).toBe(true);
    expect(library.notes.filter((note) => note.folder === id)).toHaveLength(9);
  });
  it("shows titles and headings without leading numbers", () => {
    for (const note of bundledNotes.filter((item) => item.folderId === "if3170-inteligensia-artifisial")) {
      const parsed = parseNote(note.markdown, note.filename, note.folderId, note.id);
      expect(parsed.title, note.filename).not.toMatch(/^\d/);
      expect(parsed.body.match(/^#{1,6} .+$/gm)?.filter((line) => /^#{1,6} \d/.test(line)) ?? [], note.filename).toEqual([]);
      expect(parsed.body, note.filename).not.toMatch(/^# /m);
    }
  });
});

describe("trusted folder images", () => {
  const folder = "if3170-inteligensia-artifisial";
  const bundled = bundledNotes.find((item) => item.folderId === folder && item.section === "material")!;
  const note = parseNote(bundled.markdown, bundled.filename, folder, bundled.id);
  const image = "diagrams/01-pohon-tenis.svg";

  it("resolves only exact trusted same-folder assets", () => {
    const resolve = bundledAssetResolver(note)!;
    expect(resolve(image)).toBeTruthy();
    for (const target of ["../" + image, "diagrams/../" + image, "%2e%2e/" + image, "/" + image, "https://example.com/a.svg", "diagrams\\01-pohon-tenis.svg", "diagrams/missing.svg", "if3140-sistem-basis-data/" + image]) expect(resolve(target)).toBeUndefined();
    expect(bundledAssetResolver({ ...note, markdown: note.markdown + "\nchanged" })).toBeUndefined();
    expect(bundledAssetResolver({ ...note, body: "![Injected](diagrams/01-pohon-tenis.svg)" })).toBeUndefined();
    expect(bundledAssetResolver({ ...note, id: "uploaded" })).toBeUndefined();
    expect(bundledAssetResolver({ ...note, folder: "if3140-sistem-basis-data" })).toBeUndefined();
  });

  it("renders an image element only through the trusted resolver", () => {
    const markdown = `![Tree](${image})\n\n![Remote](https://example.com/x.png)\n\n![Traversal](../${image})`;
    const html = renderToStaticMarkup(renderShowcase(markdown, { resolveImage: bundledAssetResolver(note) }));
    expect(html).toContain('alt="Tree"');
    expect(html).toContain(bundledAssetResolver(note)!(image));
    expect(html).not.toContain('src="https://example.com');
    expect(html.match(/<img /g)).toHaveLength(1);
    expect(renderToStaticMarkup(renderShowcase(markdown))).not.toContain("<img ");
  });

  it("rejects active SVG and external dependencies", () => {
    expect(safeBundledSvg('<svg><use href="#local"/></svg>')).toBe(true);
    for (const svg of ['<svg onload="alert(1)"/>', '<svg><script/></svg>', '<svg><image href="https://example.com/x"/></svg>', '<svg><image href=https://example.com/x /></svg>', '<svg><style>@import "x"</style></svg>', '<svg><style>path{fill:url(https://example.com/x)}</style></svg>', '<!DOCTYPE svg><svg/>']) expect(safeBundledSvg(svg)).toBe(false);
  });

  it("shows only the selected trusted folder gallery", () => {
    const gallery = bundledNotes.find((item) => item.folderId === folder && item.section === "gallery")!;
    const galleryNote = parseNote(gallery.markdown, gallery.filename, folder, gallery.id);
    const html = renderToStaticMarkup(createElement(GalleryDocument, { note: galleryNote }));
    expect(folderAssetRegistry.some((asset) => asset.folderId === folder && asset.path === image)).toBe(true);
    expect(html).toContain(bundledAssetResolver(galleryNote)!(image));
    expect(html).toContain("Rekonstruksi berdasarkan");
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(renderToStaticMarkup(createElement(GalleryDocument, { note: { ...galleryNote, id: "uploaded" } }))).not.toContain("<img ");
    expect(renderToStaticMarkup(createElement(GalleryDocument, { note: { ...galleryNote, folder: "other" } }))).not.toContain("<img ");
  });

  it("hides explicit heading markers and preserves anchor targets", () => {
    const rendered = renderShowcase("[Jump](#klasifikasi)\n\n## Klasifikasi {#klasifikasi}");
    const html = renderToStaticMarkup(rendered);
    expect(html).not.toContain("{#klasifikasi}");
    const document = buildReaderDocument(rendered);
    expect(document.headings[0]?.title).toBe("Klasifikasi");
    expect(document.targets.has(document.headings[0]!.id)).toBe(true);
    expect(html).toContain(`href="#${document.headings[0]!.id}"`);
  });

  it("keeps duplicate heading targets distinct", () => {
    const rendered = renderShowcase("## Same\n\n## Same\n\n## Other {#fixed}\n\n## Other {#fixed}");
    const ids = buildReaderDocument(rendered).headings.map((heading) => heading.id);
    expect(new Set(ids).size).toBe(4);
  });
});
