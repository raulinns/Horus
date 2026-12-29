// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createIndex, distance, matchRanges, search, snippet } from "../src/fuzzy";
import { createNoteIndex, findBlocks } from "../src/note-search";
import { blockText, landOnBlock, mathText } from "../src/search-landing";

describe("fuzzy search", () => {
  const index = createIndex(["Clustering membagi data menjadi kelompok.", "Entropy dengan missing value dibiarkan saja karena nilai kosong itu masih dapat dihitung sebagai satu kategori tersendiri.", "Nilai yang hilang diisi modus.", "Pohon keputusan memakai information gain.", "Missing data berbeda dari value kosong."].map((text) => ({ text })));
  const first = (query: string) => search(index, query)[0]?.block.text ?? "";
  it("matches typos, swaps and prefixes", () => {
    for (const query of ["clustering", "clustring", "clsutering", "clust", "CLUSTERING"]) expect(first(query), query).toMatch(/^Clustering/);
    expect(first("infromation gian")).toMatch(/information gain/);
  });
  it("needs every word and ranks neighbours first", () => {
    expect(first("missing value")).toMatch(/^Entropy/);
    expect(search(index, "missing pohon")).toHaveLength(0);
  });
  it("needs an exact start for short words and finds nothing for noise", () => {
    for (const query of ["ai", "dri"]) expect(search(index, query), query).toHaveLength(0); // one typo, or inside a word
    expect(search(index, "zzzzzz")).toHaveLength(0);
    expect(distance("gain", "gian", 1)).toBe(1);
  });
  it("keeps the match in the snippet and marks it", () => {
    const text = `${"kata ".repeat(60)}entropy di tengah ${"akhir ".repeat(60)}`;
    const parts = snippet(text, matchRanges(text, "entrpy"));
    expect(parts.find((part) => part.hit)?.text).toBe("entropy");
    expect(parts.map((part) => part.text).join("").length).toBeLessThan(160);
  });
});

it("lists at most three results per note and thirty in all", () => {
  const entries = Array.from({ length: 12 }, (_, n) => ({ id: `n${n}`, title: `Note ${n}`, tags: ["uts"], sections: [{ slug: "h", title: "Heading", blocks: ["entropy one", "entropy two", "entropy three", "entropy four"] }] }));
  const index = createNoteIndex(entries);
  const results = findBlocks(index, "entropy");
  expect(results).toHaveLength(30);
  expect(results.filter((block) => block.noteId === "n0")).toHaveLength(3);
  expect(findBlocks(createNoteIndex(entries.slice(0, 1)), "note 0")[0]).toMatchObject({ text: "Note 0", slug: "h" });
});

describe("landing on a block", () => {
  let scrolled: Element[];
  beforeEach(() => {
    scrolled = [];
    vi.stubGlobal("CSS", {});
    Element.prototype.scrollIntoView = function () { scrolled.push(this); };
    document.body.innerHTML = `<main>
      <h2 id="user-content-a">A</h2><p>Sama persis.</p>
      <h2 id="user-content-b">B</h2>
      <details><summary class="callout-title">Penjelasan</summary><details><summary>Dalam</summary><p>Nilai <strong>en</strong>tropy <span class="katex"><annotation>H_0</annotation><span>H0</span></span> dan <span class="katex"><annotation>\\frac{1}{2}</annotation></span>.</p></details></details>
      <ul><li>Induk<ul><li>Anak</li></ul></li></ul><table><tbody><tr><td>satu</td><td>dua</td></tr></tbody></table>
      <p>Sama persis.</p><h2 id="user-content-c">C</h2><p>Hanya di C</p></main>`;
  });
  afterEach(() => vi.unstubAllGlobals());

  it("reads a block as the index holds it", () => {
    expect(blockText(document.querySelector("details p")!).text).toBe("Nilai entropy H0 dan ….");
    expect(blockText(document.querySelector("li")!).text).toBe("Induk");
    expect(blockText(document.querySelector("tr")!).text.trim()).toBe("satu dua");
    expect(mathText("\\sigma_1^2")).toBe("sigma12");
  });
  it("opens every fold around the block and marks it when the Highlight API is missing", () => {
    expect(landOnBlock(document, "user-content-b", "Nilai entropy H0 dan ….", "entropy")).toBe(true);
    expect([...document.querySelectorAll("details")].every((details) => details.open)).toBe(true);
    expect(scrolled).toEqual([document.querySelector("details p")]);
    expect(document.querySelector("details p")!.hasAttribute("data-search-hit")).toBe(true);
  });
  it("opens a closed side note and scrolls to its term", () => {
    document.querySelector("main > p")!.innerHTML = `Istilah<span class="side-note"><button class="side-note-marker" aria-expanded="false">1</button><span class="side-note-body" hidden>Arti istilah</span></span> ini`;
    const clicked = vi.fn();
    document.querySelector("button")!.addEventListener("click", clicked);
    expect(blockText(document.querySelector("main > p")!).text).toBe("Istilah ini");
    expect(landOnBlock(document, "user-content-a", "Arti istilah", "arti")).toBe(true);
    expect(clicked).toHaveBeenCalledOnce();
    expect(scrolled).toEqual([document.querySelector(".side-note")]);
  });
  it("takes the block below the right heading and stops at the next heading", () => {
    landOnBlock(document, "user-content-b", "Sama persis.", "sama");
    expect(scrolled[0]).toBe(document.querySelectorAll("main > p")[1]);
    expect(landOnBlock(document, "user-content-b", "Hanya di C", "hanya")).toBe(false);
  });
});
