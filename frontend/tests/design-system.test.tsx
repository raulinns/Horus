import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
import { Button, Disclosure, Switch, TabLink, TextInput } from "../src/design-system";
import { contrastRatio, readTokenModes, resolveToken } from "../scripts/design-system-tokens";
import { ViewerActions, ViewerChrome, ViewerHeadingNavigation, ViewerNavigation, ViewerPager, ViewerSearch } from "../src/ViewerChrome";
import { LibraryCard, LibrarySection } from "../src/library-components";

describe("reusable viewer compositions", () => {
  it("composes the original chrome without adding a second visual shell", () => {
    const document = new JSDOM(renderToStaticMarkup(<ViewerChrome contextTitle="A note" brandHref="/library" search={<input aria-label="Search" />} actions={<button>Display</button>}><nav aria-label="Materials" /></ViewerChrome>)).window.document;
    expect(document.querySelectorAll(".nav-shell > .topbar")).toHaveLength(1);
    expect(document.querySelector(".brand")?.getAttribute("href")).toBe("/library");
    expect(document.querySelector(".brand-context")?.textContent).toBe("| A note");
    expect(document.querySelector(".nav-shell > nav")?.getAttribute("aria-label")).toBe("Materials");
  });
  it("leaves theme and reading preference state to its caller", () => {
    const document = new JSDOM(renderToStaticMarkup(<ViewerActions theme="dark" onThemeToggle={() => {}} settings={<Switch checked readOnly aria-label="One section" />} />)).window.document;
    expect(document.querySelector("details.reading-settings summary")?.getAttribute("aria-label")).toBe("Display");
    expect(document.querySelector("input")?.checked).toBe(true);
    expect(document.querySelector(".theme-toggle")?.getAttribute("aria-label")).toBe("Switch to light theme");
    expect(document.querySelector(".print-button")?.textContent).toBe("Print");
  });
  it("retains native search props, a connected label and non-submitting clear action", () => {
    const document = new JSDOM(renderToStaticMarkup(<ViewerSearch id="topic" label="Find notes" inputProps={{ value: "algebra", readOnly: true, "aria-describedby": "help" }} onClear={() => {}}><p id="help">Search your notes</p></ViewerSearch>)).window.document;
    const input = document.querySelector("input")!;
    expect(input.type).toBe("search");
    expect(input.labels?.[0]?.textContent).toBe("Find notes");
    expect(input.value).toBe("algebra");
    expect(input.getAttribute("aria-describedby")).toBe("help");
    expect(document.querySelector("button")?.type).toBe("button");
  });
  it("composes link navigation and caller-controlled heading visibility", () => {
    const document = new JSDOM(renderToStaticMarkup(<><ViewerNavigation label="Note views" leading={<button>Contents</button>} trailing={<button>Expand</button>}><TabLink href="/note" aria-current="page">A note</TabLink></ViewerNavigation><ViewerHeadingNavigation id="headings" label="Contents" open={false}><a href="#intro">Introduction</a></ViewerHeadingNavigation></>)).window.document;
    expect(document.querySelector(".material-tabs .tab-scroll a")?.getAttribute("aria-current")).toBe("page");
    expect(document.querySelector("#headings")?.hasAttribute("hidden")).toBe(true);
    expect(document.querySelectorAll('[role="tab"]')).toHaveLength(0);
  });
  it("preserves disabled paging and optional live announcements", () => {
    const document = new JSDOM(renderToStaticMarkup(<ViewerPager label="Sections" announce previous={{ disabled: true, children: "Previous" }} next={{ children: "Next" }}>1 / 3</ViewerPager>)).window.document;
    expect(document.querySelector("button")?.disabled).toBe(true);
    expect(document.querySelector("button")?.type).toBe("button");
    expect(document.querySelector("span[aria-live]")?.textContent).toBe("1 / 3");
  });
  it("uses the same card and section anatomy without owning application routes", () => {
    const document = new JSDOM(renderToStaticMarkup(<LibrarySection title="Recent" count={0} more="/history"><LibraryCard href="/notes/1" title="<script>not executable</script>" metadata="note.md" icon={<svg aria-hidden />} footer="A note" /></LibrarySection>)).window.document;
    expect(document.querySelector("section")?.id).toBe("library-recent");
    expect(document.querySelector("h3")?.textContent).toBe("<script>not executable</script>");
    expect(document.querySelectorAll("script")).toHaveLength(0);
  });
});

describe("extracted design-system components", () => {
  it("uses native action semantics and forwards disabled and submit behavior", () => {
    const html = renderToStaticMarkup(<><Button disabled>Berikutnya</Button><Button type="submit" variant="page">Simpan</Button></>);
    const buttons = new JSDOM(html).window.document.querySelectorAll("button");
    expect(buttons[0]!.type).toBe("button");
    expect(buttons[0]!.disabled).toBe(true);
    expect(buttons[1]!.type).toBe("submit");
    expect(buttons[1]!.classList.contains("horus-button--page")).toBe(true);
  });

  it("preserves the input label, help relation, type and readonly state", () => {
    const html = renderToStaticMarkup(<><label htmlFor="search">Cari</label><TextInput id="search" type="search" aria-describedby="help" readOnly value="Materi" /><p id="help">Judul catatan</p></>);
    const input = new JSDOM(html).window.document.querySelector("input")!;
    expect(input.labels![0]!.textContent).toBe("Cari");
    expect(input.getAttribute("aria-describedby")).toBe("help");
    expect(input.readOnly).toBe(true);
    expect(input.value).toBe("Materi");
    expect(input.type).toBe("search");
  });

  it("retains a native checkbox with switch semantics and a visible label", () => {
    const html = renderToStaticMarkup(<label>Satu header<Switch defaultChecked disabled /></label>);
    const input = new JSDOM(html).window.document.querySelector("input")!;
    expect(input.type).toBe("checkbox");
    expect(input.getAttribute("role")).toBe("switch");
    expect(input.checked).toBe(true);
    expect(input.disabled).toBe(true);
    expect(input.labels![0]!.textContent).toBe("Satu header");
  });

  it("uses native details/summary without hiding the source or adding active markup", () => {
    const html = renderToStaticMarkup(<Disclosure open summaryId="source" summary={<h3>Markdown</h3>}><pre>{"<script>example</script>"}</pre></Disclosure>);
    const details = new JSDOM(html).window.document.querySelector("details")!;
    expect(details.open).toBe(true);
    expect(details.firstElementChild!.tagName).toBe("SUMMARY");
    expect(details.querySelector("summary")!.id).toBe("source");
    expect(details.querySelector("script")).toBeNull();
  });

  it("keeps route links as anchors rather than incomplete ARIA tab widgets", () => {
    const html = renderToStaticMarkup(<TabLink href="/notes" tone="blue" aria-current="page">Materi</TabLink>);
    const anchor = new JSDOM(html).window.document.querySelector("a")!;
    expect(anchor.getAttribute("href")).toBe("/notes");
    expect(anchor.getAttribute("aria-current")).toBe("page");
    expect(anchor.hasAttribute("role")).toBe(false);
    expect(anchor.classList.contains("horus-tab--blue")).toBe(true);
  });
});

describe("extracted tokens", () => {
  const modes = readTokenModes();

  it("resolves all aliases in both themes without cycles or missing values", () => {
    for (const values of Object.values(modes)) for (const name of Object.keys(values)) {
      expect(resolveToken(values, name)).not.toContain("var(");
    }
    for (const file of ["components.css", "reading.css"]) {
      const css = readFileSync(new URL(`../src/design-system/${file}`, import.meta.url), "utf8");
      for (const match of css.matchAll(/var\((--horus-[\w-]+)/g)) expect(modes.light).toHaveProperty(match[1]!);
    }
  });

  it("preserves actual viewer colors, distinct reading accents and component radii", () => {
    expect(resolveToken(modes.light, "--horus-canvas")).toBe("#f0f3f9");
    expect(resolveToken(modes.dark, "--horus-canvas")).toBe("#000000");
    expect(resolveToken(modes.dark, "--horus-reading-surface")).toBe("#000000");
    expect(resolveToken(modes.dark, "--horus-action")).toBe("#498bc4");
    expect(resolveToken(modes.light, "--horus-reading-link")).toBe("#205c4a");
    expect(resolveToken(modes.light, "--horus-button-radius")).toBe("10px");
    expect(resolveToken(modes.light, "--horus-paper-radius")).toBe("20px");
  });

  it("retains sufficient contrast for core text pairs without certifying subtle borders", () => {
    for (const values of Object.values(modes)) for (const [foreground, background] of [
      ["--horus-text", "--horus-surface"],
      ["--horus-text-secondary", "--horus-canvas"],
      ["--horus-action-text", "--horus-action-subtle"],
      ["--horus-reading-text", "--horus-reading-surface"],
      ["--horus-reading-link", "--horus-reading-surface"],
      ["--horus-reading-muted", "--horus-reading-surface"],
      ["--horus-reading-text", "--horus-callout-extra-surface"],
      ["--horus-reading-link", "--horus-callout-extra-surface"],
      ["--horus-callout-extra-title", "--horus-callout-extra-surface"]
    ]) expect(contrastRatio(resolveToken(values, foreground!), resolveToken(values, background!))).toBeGreaterThanOrEqual(4.5);
    for (const values of Object.values(modes)) expect(contrastRatio(resolveToken(values, "--horus-callout-extra"), resolveToken(values, "--horus-reading-surface"))).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(resolveToken(modes.light, "--horus-border"), resolveToken(modes.light, "--horus-surface"))).toBeLessThan(3);
    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
  });
});
