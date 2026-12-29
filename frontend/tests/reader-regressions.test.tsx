// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App";
import { parseLocalNote } from "../src/local-upload";
import { buildReaderDocument, ReaderPage } from "../src/reader-document";
import { blockText } from "../src/search-landing";
import { prepareShowcase, renderShowcase } from "../src/showcase-renderer";

const options = { english: true, resolveImage: (target: string) => ({ "Pasted image 1.png": "/u.png", "é.png": "/e.png" })[target] };
const html = (markdown: string) => renderToStaticMarkup(<>{renderShowcase(markdown, options)}</>);
const page = (markdown: string) => { document.body.innerHTML = html(markdown); return document.body; };
const titles = (markdown: string) => buildReaderDocument(renderShowcase(markdown, options)).headings.map((heading) => heading.title);

describe("Markdown syntax", () => {
  it("highlights a phrase that holds inline code, math or bold text", () => {
    const body = page("**Pernyataan ==`match`== lalu ==JSON== dan ==klausa `else` pada $n$==**, a == b == c");
    expect([...body.querySelectorAll("mark")].map((mark) => mark.textContent!.slice(0, 13))).toEqual(["match", "JSON", "klausa else p"]);
    expect(body.textContent).toContain("a == b == c");
    expect(body.textContent!.match(/==/g)).toHaveLength(2);
  });
  it("shows a published image embed with its width", () => {
    const image = page("![[Pasted image 1.png|300]] ![[none.png]]").querySelector("img")!;
    expect([image.getAttribute("src"), image.getAttribute("width")]).toEqual(["/u.png", "300"]);
    expect(document.body.textContent).toContain("Embed unavailable: none.png");
  });
  it("finds an image by its name when Markdown encoded it", () => expect(html("![d](é.png)")).toContain('src="/e.png"'));
  it("leaves numbers such as #123 alone", () => {
    expect([...page("PR #123 dan #uts-2").querySelectorAll(".vault-tag")].map((tag) => tag.textContent)).toEqual(["#uts-2"]);
  });
  it("keeps code, math and bold text in a callout title", () => {
    const body = page("> [!note]- Rumus `x` dan **dua**\n> isi\n\n> [!tip] `kode`\n> isi");
    expect([...body.querySelectorAll(".callout-title")].map((title) => title.innerHTML)).toEqual(["Rumus <code>x</code> dan <strong>dua</strong>", "<code>kode</code>"]);
    expect([...body.querySelectorAll(".obsidian-callout > p")].map((p) => p.textContent!.trim())).toEqual(["isi", "isi"]);
  });
  it("keeps brackets in a side note", () => {
    const body = page("a ^[lihat [tautan](https://a.b) lagi] b ^[selang [0, 1)] c");
    expect([...body.querySelectorAll(".side-note-body")].map((note) => note.textContent)).toEqual(["lihat tautan lagi", "selang [0, 1)"]);
    expect(body.querySelector(".side-note-body a")).not.toBeNull();
  });
  it("does not change code in callouts and lists, or formulas", () => {
    for (const source of ["> ```bash\n> if [[ $a || $b ]]; then %%x%%\n> ```", "1. a\n\n    ```\n    [[a|b]] ^[x]\n    ```", "$P[[a|b]]$ dan $x^[2]$", "$$\nA = [[1|2]]\n$$"]) expect(prepareShowcase(source).trim()).toBe(source);
    expect(prepareShowcase("%%harga $5%% lalu $6 [[a|b]]")).toBe(" lalu $6 [[a&#124;b]]\n\n");
    expect(prepareShowcase("> ```\n> kode\n\n%%rahasia%%")).not.toContain("rahasia");
  });
  it("does not caption a diagram of a note as a test fixture", () => expect(html("```mermaid\ngraph TD; A-->B\n```")).not.toContain("fixture"));
});

it("uses the visible text of a heading as its title", () => {
  expect(titles("### $n$\n\n## Rataan, $\\sigma$ Diketahui\n\n## A^[teks] b\n\n## C[^1]\n\n[^1]: x").slice(0, 4)).toEqual(["n", "Rataan, σ Diketahui", "A b", "C"]);
});

it("reads a table row without the text of its side note", () => {
  const row = page("| A | B |\n|---|---|\n| Entropy^[ukuran ketidakpastian] | murni |").querySelector("tbody tr")!;
  expect(blockText(row).text.trim()).toBe("Entropy murni");
});

it("accepts empty frontmatter in a local note", () => {
  expect(parseLocalNote("---\n---\n# T\n\n---\nx", "a.md")).toMatchObject({ title: "T", body: "# T\n\n---\nx" });
});

describe("mounted pages", () => {
  let root: Root | undefined;
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  afterEach(() => { act(() => root?.unmount()); root = undefined; history.replaceState(null, "", "/"); });
  const mount = async (node: React.ReactNode) => { document.body.innerHTML = "<div></div>"; root = createRoot(document.body.firstElementChild!); await act(async () => root!.render(node)); };

  it("does not remember the folds that Mode lengkap opened", async () => {
    const reader = buildReaderDocument(renderShowcase("> [!note]- Satu\n> isi", options)).pages[0]!;
    const show = async (memoryKey: string, fullMode: boolean) => { await act(async () => { root!.render(<ReaderPage key={memoryKey} page={reader} memoryKey={memoryKey} fullMode={fullMode} />); }); await act(async () => { await new Promise((done) => setTimeout(done, 20)); }); };
    await mount(null);
    await show("n:0", false); await show("n:0", true);
    expect(document.querySelector("details")!.open).toBe(true);
    await show("n:1", true); await show("n:1", false); await show("n:0", false);
    expect(document.querySelector("details")!.open).toBe(false);
  });

  it("survives a malformed percent sign in the fragment", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    vi.stubGlobal("scrollTo", () => {});
    history.replaceState(null, "", "/?syntax-test#100%");
    await mount(<App />);
    expect(document.querySelector("main")).not.toBeNull();
    vi.unstubAllGlobals();
  });
});
