import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { CaretDown, List, X } from "@phosphor-icons/react";
import { parse as parseYaml } from "yaml";
import showcase from "./showcase.md?raw";
import { renderShowcase } from "./showcase-renderer";
import { buildReaderDocument, ReaderPage, readerHeadingIds } from "./reader-document";

import { Button, Disclosure, Switch, TabLink } from "./design-system";
import { ViewerActions, ViewerChrome, ViewerHeadingNavigation, ViewerNavigation, ViewerPager, ViewerSearch } from "./ViewerChrome";

const showcaseParts = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/.exec(showcase)!;
const showcaseMetadata = parseYaml(showcaseParts[1]!) as Record<string, unknown>;
function SourceSection() {
  return <section className="source-section" aria-labelledby="viewer-sumber">
    <h2 id="viewer-sumber">Sumber</h2>
    <h3 id="viewer-references">Daftar sumber</h3>
    <p>Belum ada sumber yang dicatat.</p>
    <Disclosure className="source-disclosure" summaryId="viewer-frontmatter" summary={<h3>Frontmatter</h3>}><pre tabIndex={0} aria-labelledby="viewer-frontmatter">{showcaseParts[1]}</pre></Disclosure>
    <Disclosure className="source-disclosure" summaryId="viewer-markdown-source" summary={<h3>Markdown</h3>}><pre tabIndex={0} aria-labelledby="viewer-markdown-source">{showcase}</pre></Disclosure>
  </section>;
}

const sourceIds = new Set(["viewer-sumber", "viewer-references", "viewer-frontmatter", "viewer-markdown-source"]);
const viewForHash = () => sourceIds.has(location.hash.slice(1)) ? "sumber" : "materi";

function revealTarget(target: HTMLElement) {
  for (let ancestor: HTMLElement | null = target; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor instanceof HTMLDetailsElement) ancestor.open = true;
  }
  target.scrollIntoView({ block: "start", behavior: "instant" });
  if (!target.matches("a[href], button, input, select, textarea, summary, [tabindex]")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

export function App() {
  const selected = "showcase";
  const [paged, setPaged] = useState(() => new URLSearchParams(location.search).get("mode") !== "all");
  const [view, setView] = useState<"materi" | "sumber">(viewForHash);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [navOpen, setNavOpen] = useState(false);
  const [desktopNavOpen, setDesktopNavOpen] = useState(true);
  const [isNarrow, setIsNarrow] = useState(() => window.matchMedia("(max-width: 1100px)").matches);
  const [tabsOpen, setTabsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(() => decodeURIComponent(location.hash.slice(1)) || "main");
  const [position, setPosition] = useState(activeSection);
  const [search, setSearch] = useState("");
  const [railWidth, setRailWidth] = useState(260);
  const searchRef = useRef<HTMLInputElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const lastPages = useRef(new Map<string, string>());
  const detailsMemory = useRef(new Map<string, boolean[]>());
  const documentModel = useMemo(() => buildReaderDocument(<>{renderShowcase(showcaseParts[2]!)}<h2 id="dashboard-permanent-link">Dashboard · Permanent Link</h2><p>Contoh catatan lokal untuk menguji tautan dan embed.</p></>), []);
  const activePage = documentModel?.pages.find((page) => page.id === documentModel.targets.get(activeSection)) ?? documentModel?.pages[0];
  const pageIndex = documentModel?.pages.indexOf(activePage!) ?? 0;
  const sections = useMemo(() => documentModel?.pages.flatMap((page) => page.headings) ?? [], [documentModel]);
  const sourceSections = [{ id: "viewer-references", title: "Daftar sumber", level: 2 }, { id: "viewer-frontmatter", title: "Frontmatter", level: 2 }, { id: "viewer-markdown-source", title: "Markdown", level: 2 }];
  const railSections = sections;
  const title = String(showcaseMetadata.title || "Catatan");
  const materials = [{ key: selected, title }];
  const contextTitle = title;
  const searchResults = search.trim() ? sections.filter((section) => section.title.toLowerCase().includes(search.trim().toLowerCase())) : [];
  const navExpanded = isNarrow ? navOpen : desktopNavOpen;
  const toggleNavigation = () => { if (isNarrow) setNavOpen(!navOpen); else setDesktopNavOpen(!desktopNavOpen); };
  const urlFor = (_material: string, target = "main", single = paged) => `${single ? "/" : "/?mode=all"}${target === "main" ? "" : `#${encodeURIComponent(target)}`}`;
  const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  const navigateSection = (event: MouseEvent, nextView: "materi" | "sumber", target: string) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (location.hash.slice(1) !== encodeURIComponent(target)) history.pushState(null, "", urlFor(selected, target));
    setView(nextView); setActiveSection(target); setPosition(target); setNavOpen(false); setSearch("");
    if (nextView === "materi" && documentModel?.targets.has(target)) lastPages.current.set(selected, documentModel.targets.get(target)!);
    const element = document.getElementById(target);
    if (view === nextView && activeSection === target && element) revealTarget(element);
  };
  const navigateMaterial = (event: MouseEvent, key: string) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    const target = key === selected && view === "materi" ? activePage?.id ?? "main" : lastPages.current.get(key) ?? "main";
    history.pushState(null, "", urlFor(key, target));
    setView("materi"); setActiveSection(target); setPosition(target); setNavOpen(false); setSearch("");
  };
  const changeMode = () => {
    const target = documentModel?.targets.has(position) ? position : activePage?.id ?? "main";
    history.replaceState(null, "", urlFor(selected, view === "sumber" ? activeSection : target, !paged));
    setPaged(!paged);
    if (view === "materi") { setActiveSection(target); setPosition(target); }
  };
  useEffect(() => {
    const syncLocation = () => {
      const query = new URLSearchParams(location.search);
      const target = decodeURIComponent(location.hash.slice(1)) || "main";
      setPaged(query.get("mode") !== "all");
      setView(viewForHash()); setActiveSection(target); setPosition(target); setNavOpen(false);
    };
    window.addEventListener("popstate", syncLocation); window.addEventListener("hashchange", syncLocation);
    return () => { window.removeEventListener("popstate", syncLocation); window.removeEventListener("hashchange", syncLocation); };
  }, []);
  useLayoutEffect(() => {
    if (activePage && view === "materi") lastPages.current.set(selected, activePage.id);
    const target = document.getElementById(activeSection);
    const material = document.querySelector<HTMLElement>(".material-content");
    const footnoteTarget = view === "materi" && target && (target.closest("[data-footnotes]") || target.matches("[data-footnote-ref]"));
    if (material) material.style.paddingBottom = footnoteTarget ? "calc(100dvh - var(--reader-nav-height))" : "";
    if (target && footnoteTarget && material) {
      const observer = new ResizeObserver(() => revealTarget(target));
      observer.observe(material, { box: "border-box" }); revealTarget(target);
      return () => observer.disconnect();
    }
    if (target && activeSection !== "main") revealTarget(target);
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [view, selected, activeSection, paged, activePage]);
  useEffect(() => {
    if (view !== "materi" || !documentModel) return;
    let frame = 0;
    const updatePosition = () => {
      frame = 0;
      const edge = (shellRef.current?.getBoundingClientRect().bottom ?? 120) + 36;
      const headings = sections.map((section) => document.getElementById(section.id)).filter((element): element is HTMLElement => !!element);
      const current = headings.filter((element) => element.getBoundingClientRect().top <= edge).at(-1) ?? headings[0];
      if (current) { setPosition(current.id); lastPages.current.set(selected, documentModel.targets.get(current.id)!); }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(updatePosition); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [view, selected, documentModel, paged, activePage, sections]);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1100px)");
    const updateViewport = () => setIsNarrow(media.matches);
    media.addEventListener("change", updateViewport);
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && target && !target.isContentEditable && !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) { event.preventDefault(); searchRef.current?.focus(); }
      if (event.key === "Escape") { setSearch(""); setNavOpen(false); }
    };
    document.addEventListener("keydown", handleShortcut);
    return () => { document.removeEventListener("keydown", handleShortcut); media.removeEventListener("change", updateViewport); };
  }, []);
  const currentHeading = sections.some((section) => section.id === position) ? position : activePage?.id;
  return <div className={`app horus-theme ${desktopNavOpen ? "" : "toc-closed"}`} data-theme={theme} data-material={selected} style={{ "--rail-width": `${railWidth}px` } as CSSProperties} onClick={(event) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    const target = anchor?.getAttribute("href")?.slice(1);
    if (target && (target === "main" || sourceIds.has(target) || documentModel?.targets.has(target))) navigateSection(event, sourceIds.has(target) ? "sumber" : "materi", target);
  }}>
    <a className="skip-link" href="#main">Skip to content</a>
    <ViewerChrome ref={shellRef} contextTitle={contextTitle} brandHref={urlFor(selected)} onBrandClick={(event) => navigateMaterial(event, selected)}
      search={<ViewerSearch id="section-search" label="Cari bagian catatan" inputProps={{ ref: searchRef, placeholder: "Cari bagian catatan…", value: search, onChange: (event) => setSearch(event.target.value), autoComplete: "off" }}>{search.trim() && <div className="search-results" aria-live="polite">{searchResults.length ? searchResults.map((section) => <a key={section.id} href={`#${section.id}`}>{section.title}</a>) : <p>Tidak ada bagian yang cocok.</p>}</div>}</ViewerSearch>}
      actions={<ViewerActions theme={theme} onThemeToggle={() => setTheme(theme === "light" ? "dark" : "light")} settingsLabel="Tampilan" darkLabel="Tema Gelap" lightLabel="Tema Terang" printLabel="Cetak" themeAriaLabel={`Switch to ${theme === "light" ? "dark" : "light"} theme - ${theme === "light" ? "Tema Gelap" : "Tema Terang"}`} settings={<label className="page-mode"><span>Satu header per halaman</span><Switch checked={paged} onChange={changeMode} /></label>} />}>
      <ViewerNavigation label="Navigasi materi" leading={<Button className="toc-toggle" onClick={toggleNavigation} aria-label={navExpanded ? "Tutup Daftar Konten" : "Buka Daftar Konten"} aria-controls="package-navigation" aria-expanded={navExpanded}><List aria-hidden /><span>Daftar Konten</span></Button>} trailing={<button className="nav-fold" onClick={() => setTabsOpen(!tabsOpen)} aria-expanded={tabsOpen} aria-label={tabsOpen ? "Sembunyikan heading" : "Tampilkan heading"}><CaretDown aria-hidden /></button>}>{materials.map((material) => <TabLink key={material.key} className="route-tab" tone="blue" href={urlFor(material.key, lastPages.current.get(material.key))} aria-current={view === "materi" && selected === material.key ? "page" : undefined} onClick={(event) => navigateMaterial(event, material.key)}>{material.title}</TabLink>)}{documentModel && <TabLink className="route-tab" href="#viewer-sumber" aria-current={view === "sumber" ? "page" : undefined}>Sumber</TabLink>}</ViewerNavigation>
      {tabsOpen && <ViewerHeadingNavigation label="Heading materi" open>{(view === "materi" ? documentModel?.pages ?? [] : sourceSections).map((section) => <a key={section.id} href={`#${section.id}`} aria-current={section.id === (view === "materi" ? activePage?.id : activeSection) ? "location" : undefined}>{section.title}</a>)}</ViewerHeadingNavigation>}
    </ViewerChrome>
    <aside id="package-navigation" className={`package-rail ${navOpen ? "open" : ""}`} aria-label="Daftar Konten" inert={isNarrow && !navOpen ? true : undefined}>
      <div className="rail-heading"><h2>Daftar Isi</h2><button onClick={() => { if (isNarrow) setNavOpen(false); else setDesktopNavOpen(false); }} aria-label="Tutup panel Daftar Konten"><X aria-hidden /></button></div>
      <nav className="rail-outline" aria-label="Daftar Isi">{railSections.length ? railSections.map((section) => <a key={section.id} className={section.level === 3 ? "rail-subheading" : undefined} aria-current={section.id === (view === "materi" ? currentHeading : activeSection) ? "location" : undefined} href={`#${section.id}`}>{section.title}</a>) : <p className="rail-empty">Belum ada header.</p>}</nav>
      <h2 className="fixture-heading">Daftar Materi</h2><nav className="rail-outline material-list" aria-label="Daftar Materi">{materials.map((material) => <a key={material.key} href={urlFor(material.key, lastPages.current.get(material.key))} aria-current={selected === material.key ? "page" : undefined} onClick={(event) => navigateMaterial(event, material.key)}>{material.title}</a>)}</nav>
      {!isNarrow && <div className="rail-resize" role="separator" aria-label="Lebar daftar isi" aria-orientation="vertical" aria-valuemin={180} aria-valuemax={440} aria-valuenow={railWidth} tabIndex={0} onKeyDown={(event) => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); setRailWidth((width) => Math.min(440, Math.max(180, width + (event.key === "ArrowRight" ? 10 : -10)))); } }} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) setRailWidth(Math.min(440, Math.max(180, event.clientX))); }} />}
    </aside>
    {navOpen && <button className="scrim" onClick={() => setNavOpen(false)} aria-label="Tutup overlay Daftar Konten" />}
    <main className="viewer" id="main" tabIndex={-1}><article className="reference-viewer horus-reading">
      {view === "materi" ? <div className="material-content" data-reading-mode={paged ? "pages" : "all"}>
        <div >{(paged && activePage ? [activePage] : documentModel.pages).map((page) => <ReaderPage key={`${selected}:${page.id}`} page={page} memory={detailsMemory.current} memoryKey={`${selected}:${page.id}`} />)}</div>
        {paged && activePage && <ViewerPager label="Navigasi header" announce previous={{ disabled: pageIndex === 0, onClick: (event) => navigateSection(event, "materi", documentModel.pages[pageIndex - 1]!.id), children: "← Sebelumnya" }} next={{ disabled: pageIndex === documentModel.pages.length - 1, onClick: (event) => navigateSection(event, "materi", documentModel.pages[pageIndex + 1]!.id), children: "Selanjutnya →" }}>{pageIndex + 1} / {documentModel.pages.length} · {activePage.title}</ViewerPager>}
      </div> : <div ><SourceSection /></div>}
    </article></main>
  </div>;
}
