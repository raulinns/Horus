import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";
import { buildReaderDocument } from "../src/reader-document";
import { renderShowcase } from "../src/showcase-renderer";
import { sideNoteMargin, stackSideNotes } from "../src/side-notes";

const render = (markdown: string) => new JSDOM(renderToStaticMarkup(<>{renderShowcase(markdown)}</>)).window.document;

describe("side notes", () => {
  it("keeps the note beside its term, in reading order, without a footnote section", () => {
    const document = render("Satu^[Isi `satu`.] lalu\n\n| A |\n|---|\n| Dua^[Isi dua.] |\n\n> [!extra]- Contoh\n> Tiga^[Isi tiga.]");
    expect([...document.querySelectorAll(".side-note-body")].map((body) => body.textContent)).toEqual(["Isi satu.", "Isi dua.", "Isi tiga."]);
    expect([...document.querySelectorAll("button.side-note-marker")].map((button) => button.textContent)).toEqual(["1", "2", "3"]);
    expect(document.querySelector("p .side-note code")?.textContent).toBe("satu");
    expect(document.querySelector("td .side-note")).not.toBeNull();
    expect(document.querySelector("details.callout-extra .side-note")).not.toBeNull();
    expect(document.querySelector("[data-footnotes]")).toBeNull();
  });

  it("names its button and connects it to the closed note", () => {
    const document = render("Kata^[Isi.]");
    const button = document.querySelector("button")!;
    const body = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(button.getAttribute("aria-label")).toBe("Catatan samping 1");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(body.hasAttribute("hidden")).toBe(true);
    expect(body.getAttribute("role")).toBe("note");
  });

  it("leaves ordinary footnotes at the end of the note", () => {
    const content = renderShowcase("Satu.[^1] Dua^[Isi samping.]\n\n[^1]: Sumber.");
    const document = new JSDOM(renderToStaticMarkup(<>{content}</>)).window.document;
    expect(document.querySelectorAll("[data-footnotes] li")).toHaveLength(1);
    expect(document.querySelector("[data-footnotes]")!.textContent).toContain("Sumber.");
    expect(document.querySelector("[data-footnotes]")!.textContent).not.toContain("Isi samping.");
    expect(buildReaderDocument(content).pages.at(-1)!.id).toBe("reader-footnotes");
  });

  it("uses the margin only when the paper leaves enough room", () => {
    expect(sideNoteMargin(1440, 1040)).toEqual({ shift: 68, width: 220 });
    expect(sideNoteMargin(1920, 1040)).toEqual({ shift: 0, width: 280 });
    expect(sideNoteMargin(1180, 1040)).toBeUndefined();
  });

  it("moves a note down instead of covering the previous one", () => {
    expect(stackSideNotes([{ top: 10, height: 50 }, { top: 20, height: 30 }, { top: 300, height: 10 }])).toEqual([10, 72, 300]);
  });
});

describe("Petunjuk membaca", () => {
  it("shows every mark and fold colour with the real renderer", () => {
    const document = render(readFileSync("src/reading-guide.md", "utf8"));
    expect([...document.querySelectorAll("details > summary")].map((title) => title.textContent)).toEqual(["Penjelasan", "Prasyarat", "Turunan", "Contoh", "Miskonsepsi umum", "Tambahan penulis"]);
    for (const selector of ["li strong", "li mark", "li .side-note", ".callout-extra"]) expect(document.querySelector(selector), selector).not.toBeNull();
  });

  it("is linked from the Display panel", () => {
    expect(readFileSync("src/KnowledgeApp.tsx", "utf8")).toContain('className="reading-guide-link"');
  });
});
