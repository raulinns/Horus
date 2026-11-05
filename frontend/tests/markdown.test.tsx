import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { prepareShowcase, renderShowcase, ShowcaseRenderer } from "../src/showcase-renderer";
import { buildReaderDocument } from "../src/reader-document";

describe("reader page model", () => {
  it("splits only Header pages, keeping Header 2 and deeper content under their parent", () => {
    const parsed = buildReaderDocument(renderShowcase("## Satu **tebal**\n\n### Anak\n\n#### Lebih dalam\n\n```md\n## Bukan halaman\n```\n\n## Dua\n\nIsi."));
    expect(parsed.pages.map((page) => page.title)).toEqual(["Satu tebal", "Dua"]);
    expect(parsed.pages[0]!.headings.map((heading) => [heading.title, heading.level])).toEqual([["Satu tebal", 2], ["Anak", 3], ["Lebih dalam", 4]]);
    expect(renderToStaticMarkup(<>{parsed.pages[0]!.nodes}</>)).toContain("Bukan halaman");
    expect(parsed.targets.get("user-content-anak")).toBe(parsed.pages[0]!.id);
  });

  it("indexes cross-page block IDs and footnotes from the single complete parse", () => {
    const parsed = buildReaderDocument(renderShowcase("# Judul\n\n## Satu\n\n[[#^blok]] Catatan.[^1]\n\n## Dua\n\nTujuan. ^blok\n\n[^1]: Referensi."));
    expect(parsed.pages[0]!.title).toBe("Judul");
    expect(parsed.headings[0]).toMatchObject({ title: "Judul", level: 1 });
    expect(parsed.headings.filter((heading) => heading.level === 1)).toHaveLength(1);
    expect(parsed.targets.get("user-content-blok")).toBe("user-content-dua");
    const html = renderToStaticMarkup(<>{parsed.pages.flatMap((page) => page.nodes)}</>);
    for (const match of html.matchAll(/href="#([^"]+)"/g)) expect(parsed.targets.has(match[1]!)).toBe(true);
    expect(parsed.pages.at(-1)!.title).toBe("Catatan kaki");
    expect([...parsed.targets.entries()].some(([id, page]) => id.endsWith("fn-1") && page === "reader-footnotes")).toBe(true);
  });

  it("handles empty content and content without headers", () => {
    expect(buildReaderDocument(null).pages).toHaveLength(1);
    expect(buildReaderDocument(renderShowcase("Satu paragraf.")).pages.map((page) => page.id)).toEqual(["reader-intro"]);
  });
});

describe("standalone showcase", () => {
  it("connects sanitized heading, block and footnote fragments to existing IDs", () => {
    const html = renderToStaticMarkup(<ShowcaseRenderer markdown={'[[#Bagian]] [[#^blok]]\n\n## Bagian\n\nParagraf. ^blok\n\nCatatan.[^1]\n\n[^1]: Sumber.'} />);
    expect(html).toContain('href="#user-content-bagian"');
    expect(html).toContain('id="user-content-bagian"');
    expect(html).toContain('href="#user-content-blok"');
    expect(html).toContain('id="user-content-blok"');
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    const footnotes = [...html.matchAll(/href="#([^"]*fn[^"]*)"/g)].map((match) => match[1]);
    expect(footnotes.length).toBeGreaterThanOrEqual(2);
    for (const target of footnotes) expect(ids).toContain(target);
  });

  it("renders extended syntax without changing fenced code", () => {
    const source = '==highlight== H~2~O X^2^ [[Dashboard|Buka Dashboard]]\n\n> [!info]- Tutup\n> Isi\n\n%%rahasia%%\n\n```text\n%%literal%%\n```';
    const html = renderToStaticMarkup(<ShowcaseRenderer markdown={source} />);
    expect(html).toContain('<mark>highlight</mark>');
    expect(html).toContain('<sub>2</sub>');
    expect(html).toContain('<sup>2</sup>');
    expect(html).toContain('href="#dashboard-permanent-link"');
    expect(html).toContain('<details');
    expect(html).toContain('<summary');
    expect(html).not.toContain('rahasia');
    expect(html).toContain('%%literal%%');
  });

  it("removes only comments outside fenced code", () => {
    expect(prepareShowcase('%%hidden%%\n```\n%%literal%%\n```')).toContain('%%literal%%');
    expect(prepareShowcase('%%hidden%%')).not.toContain('hidden');
    expect(prepareShowcase('`%%literal%%`')).toContain('%%literal%%');
    expect(prepareShowcase('%%[[Dashboard|hidden]]%%')).not.toContain('Dashboard');
  });

  it("sanitizes active HTML", () => {
    const html = renderToStaticMarkup(<ShowcaseRenderer markdown={'<img src="https://probe.invalid/image.png" onerror="alert(1)"><script>alert(1)</script><kbd>Ctrl</kbd>'} />);
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('probe.invalid');
    expect(html).toContain('<kbd>Ctrl</kbd>');
  });

  it("renders nested and foldable callouts while leaving inline code alone", () => {
    const html = renderToStaticMarkup(<ShowcaseRenderer markdown={'`%%literal%%`\n\n> [!info]+ Buka\n> Luar\n>\n>> [!warning] Dalam\n>> Isi'} />);
    expect(html).toContain('%%literal%%');
    expect(html).toContain('<details class="obsidian-callout callout-info" open="">');
    expect(html).toContain('callout-warning');
  });
});
