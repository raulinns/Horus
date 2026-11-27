import { parseSources } from "./folder-support";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, ArrowRight, Clock, Eye, FileText, FolderSimple, List, PencilSimple, Tag, UploadSimple, X } from "@phosphor-icons/react";
import { Button, Disclosure, Switch, TabLink, TextInput } from "./design-system";
import { addNotes, changeLibrary, MAX_FILE_BYTES, noteFolderSection, noteH1, parseNote, searchNotes, type Folder, type FolderSection, type Library, type Note } from "./library";
import { buildReaderDocument, ReaderPage, type ReaderDocument } from "./reader-document";
import { bundledAssetResolver, folderDemoRegistry, materialRank, type BundledDemo } from "./bundled-content";
import { demoContext } from "./demo-kit";
import { renderShowcase } from "./showcase-renderer";
import { KnowledgeSwitcher, ViewerActions, ViewerChrome, ViewerNavigation, ViewerPager, ViewerSearch } from "./ViewerChrome";
import { LibraryCard, LibrarySection as Section } from "./library-components";
import "./library.css";

const route = () => `${location.search}${location.hash}`;
const knowledgePath = "/knowledge";
const href = (values: Record<string, string>) => `${knowledgePath}?${new URLSearchParams(values)}`;
const noteHref = (id: string, from?: string, origin?: string) => href({ view: "note", id, ...(from ? { from } : {}), ...(origin ? { origin } : {}) });
const folderHref = (id: string, section?: FolderWorkspaceDestination) => href({ view: "folder", id, ...(section ? { section } : {}) });
const plainClick = (event: MouseEvent) => event.button === 0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
function navigate(url: string) { history.pushState(null, "", url); window.dispatchEvent(new PopStateEvent("popstate")); }

const folderWorkspaceDestinations = ["guide", "sections", "laboratory", "question-map", "gallery", "sources"] as const;
type FolderWorkspaceDestination = typeof folderWorkspaceDestinations[number];
type MaterialNavigationItem = { key: string; label: string; href: string; note?: Note; role?: FolderSection };
const folderWorkspaceLabels: Record<FolderWorkspaceDestination, string> = { guide: "Guide", sections: "Materials", laboratory: "Laboratory", "question-map": "Question Map", gallery: "Gallery", sources: "Sources" };
const destinationForNote = (note: Note, from?: string, origin?: string) => noteHref(note.id, from, origin);

function materialNavigation(notes: Note[], folderId: string, from: string): MaterialNavigationItem[] {
  return folderWorkspaceDestinations.flatMap((destination) => {
    const role: FolderSection = destination === "sections" ? "material" : destination;
    const matches = notes.filter((note) => noteFolderSection(note) === role);
    if (!matches.length) return [{ key: `empty-${destination}`, label: folderWorkspaceLabels[destination], href: folderHref(folderId, destination), role }];
    return matches.map((note, index) => ({ key: note.id, label: role === "material" || index > 0 ? noteH1(note) : folderWorkspaceLabels[destination], href: noteHref(note.id, from), note, role }));
  });
}

const contentsStorageKey = "horus-contents-open";
const isNarrowScreen = () => window.matchMedia("(max-width: 1100px)").matches;

const galleryImages = import.meta.glob<string>("@knowledge-content/if3140-sistem-basis-data/figures/*.jpg", { eager: true, query: "?url", import: "default" });

function NoteCard({ note, from, origin }: { note: Note; from: string; origin?: string }) {
  return <LibraryCard href={destinationForNote(note, from, origin)} metadata={note.filename} title={note.title} icon={<FileText size={56} weight="light" aria-hidden />} footer={note.tags.slice(0, 2).map((tag) => `#${tag}`).join(" · ") || "Markdown note"} />;
}
function ViewToggle({ view, onChange }: { view: "cards" | "list"; onChange: (view: "cards" | "list") => void }) {
  return <div className="library-view-toggle" role="group" aria-label="Collection view"><Button aria-pressed={view === "cards"} onClick={() => onChange("cards")}>Cards</Button><Button aria-pressed={view === "list"} onClick={() => onChange("list")}>List</Button></div>;
}

function resolveNoteLink(library: Library, note: Note, from: string, target: string) {
  const [filename, heading] = target.split("#");
  if (!filename) return target;
  const decoded = decodeFragment(filename);
  const demo = folderDemoRegistry[note.folder]?.find((item) => item.filename.toLowerCase() === decoded.toLowerCase());
  if (demo) return `#${demo.id}`;
  const matches = library.notes.filter((item) => item.filename.toLowerCase() === decoded.toLowerCase() || item.title.toLowerCase() === decoded.toLowerCase() || item.filename.replace(/\.md$/i, "").toLowerCase() === decoded.replace(/\.md$/i, "").toLowerCase());
  const matched = matches.find((item) => item.folder === note.folder) ?? (matches.length === 1 ? matches[0] : undefined);
  return matched ? `${destinationForNote(matched, from, note.id)}${heading ? `#${heading.startsWith("user-content-") ? heading : `user-content-${heading.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-")}`}` : ""}` : `#missing-note-${encodeURIComponent(target)}`;
}

function DemoHost({ demo }: { demo: BundledDemo }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current!;
    const cleanup = demo.module.mount(root, demoContext);
    return () => { if (typeof cleanup === "function") cleanup(); root.replaceChildren(); };
  }, [demo]);
  return <section id={demo.id} className="demo-host" aria-label={demo.title} ref={ref} />;
}

export function GalleryDocument({ note }: { note: Note }) {
  const markdown = note.body;
  if (note.folder !== "if3140-sistem-basis-data") return <>{renderShowcase(markdown, { resolveImage: bundledAssetResolver(note), english: true })}</>;
  let sourceFile = "";
  const figures = markdown.split("\n").flatMap((line) => {
    const group = /^##\s+(.+\.pdf)\s*$/.exec(line);
    if (group) { sourceFile = group[1]!; return []; }
    const item = /^- \[([^\]]+)\]\((.+\.pdf)#page=(\d+)\)\s*$/.exec(line);
    if (!item || !sourceFile) return [];
    const deck = /^(\d+[a-z]?)-/i.exec(sourceFile)?.[1];
    if (!deck) return [];
    const imageFile = `slide-${deck}-${item[3]!.padStart(3, "0")}.jpg`;
    const src = Object.entries(galleryImages).find(([path]) => path.endsWith(`/${imageFile}`))?.[1];
    return src ? [{ title: item[1]!, sourceFile, page: Number(item[3]), imageFile, src }] : [];
  });
  return <div className="sbd-gallery" aria-label={note.folder === "if3140-sistem-basis-data" ? "Original slide gallery" : "Folder image gallery"}>{(note.folder === "if3140-sistem-basis-data" && bundledAssetResolver(note) ? figures : []).map((figure) => <figure key={figure.imageFile}>
    <img src={figure.src} alt={figure.title} loading="lazy" />
    <figcaption><strong>{figure.title}</strong><span>{figure.sourceFile}, page {figure.page}</span><code>{figure.imageFile}</code></figcaption>
  </figure>)}</div>;
}

function SourcesDocument({ markdown }: { markdown: string }) {
  const sources = parseSources(markdown);
  return <ul className="sbd-sources" aria-label="Sources">{sources.map((source) => {
    const external = /^https:\/\//i.test(source.target);
    return <li key={`${source.label}:${source.target}`}><div>{external ? <a href={source.target} target="_blank" rel="noopener noreferrer">{source.label}</a> : <strong>{source.label}</strong>}{source.description && <p>{source.description}</p>}</div><code>{source.target}</code></li>;
  })}</ul>;
}

function FolderWorkspace({ folder, library, requestedSection }: { folder: Folder; library: Library; requestedSection: string }) {
  const notes = library.notes.filter((note) => note.folder === folder.id);
  const materials = notes.filter((note) => noteFolderSection(note) === "material").sort((left, right) => materialRank(folder.id, left.filename) - materialRank(folder.id, right.filename));
  const section: FolderWorkspaceDestination = folderWorkspaceDestinations.includes(requestedSection as FolderWorkspaceDestination) ? requestedSection as FolderWorkspaceDestination : "sections";
  const supportRole = section === "sections" ? undefined : section as FolderSection;
  const supportNotes = supportRole ? notes.filter((note) => noteFolderSection(note) === supportRole) : [];
  const demos = section === "laboratory" ? folderDemoRegistry[folder.id] ?? [] : [];
  const orderedNotes = [...notes].sort((left, right) => materialRank(folder.id, left.filename) - materialRank(folder.id, right.filename) || left.filename.localeCompare(right.filename, undefined, { numeric: true }));
  const latestNote = [...notes].filter((note) => note.openedAt).sort((left, right) => right.openedAt - left.openedAt)[0] ?? materials[0] ?? notes[0];
  const lastChanged = Math.max(0, ...notes.map((note) => Math.max(note.importedAt, note.openedAt)));
  const supportGroups = [
    { title: "Course essentials", description: "Start here for the course overview and learning path.", notes: notes.filter((note) => noteFolderSection(note) === "guide") },
    { title: "Materials", description: "Read the course materials in their folder order.", notes: materials },
    { title: "Practice and reference", description: "Open laboratories, question maps, galleries, and sources as needed.", notes: notes.filter((note) => !["guide", "material"].includes(noteFolderSection(note))) },
  ];
  const resolveFolderLink = (supportNote: Note, target: string) => {
    const [filename] = target.split("#");
    const demo = demos.find((item) => item.filename.toLowerCase() === decodeFragment(filename ?? "").toLowerCase());
    return demo ? `#${demo.id}` : resolveNoteLink(library, supportNote, location.search, target);
  };
  return <>
    <a className="folder-back" href={knowledgePath}><ArrowLeft aria-hidden /> Library</a>
    <header className="folder-header">
      <div className="folder-title"><span className="folder-symbol"><FolderSimple size={28} weight="light" aria-hidden /></span><div><h1>{folder.name}</h1><p>Read the notes stored in this folder.</p><div className="folder-meta"><span><FileText aria-hidden />{notes.length} {notes.length === 1 ? "document" : "documents"}</span>{lastChanged > 0 && <span><Clock aria-hidden />Updated {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(lastChanged)}</span>}</div></div></div>
    </header>
    <nav className="folder-workspace-nav" aria-label="Folder workspace">
      {folderWorkspaceDestinations.map((destination) => <TabLink key={destination} href={folderHref(folder.id, destination)} aria-current={destination === section ? "page" : undefined}>{folderWorkspaceLabels[destination]}</TabLink>)}
    </nav>
    {section === "sections" ? <div className="folder-viewer">
      {latestNote && <a className="folder-continue" href={destinationForNote(latestNote, location.search)}><div><span><Clock aria-hidden />Continue reading</span><h2>{latestNote.title}</h2><p>{latestNote.filename}</p></div><strong>Open note <ArrowRight aria-hidden /></strong></a>}
      {supportGroups.map((group) => <section className="folder-note-group" key={group.title} aria-labelledby={`folder-${group.title.toLowerCase().replace(/\s+/g, "-")}`}><div className="folder-workspace-heading"><div><h2 id={`folder-${group.title.toLowerCase().replace(/\s+/g, "-")}`}>{group.title}</h2><p>{group.description}</p></div><span>{group.notes.length}</span></div>{group.notes.length ? <ol className="folder-note-list">{group.notes.map((note, index) => <li key={note.id}><a href={destinationForNote(note, location.search)}><span className="folder-note-index">{String(index + 1).padStart(2, "0")}</span><span><strong>{note.title}</strong><small>{note.filename}</small></span><span className="folder-open-note">Open note <ArrowRight aria-hidden /></span></a></li>)}</ol> : <p className="folder-group-empty">No notes in this group.</p>}</section>)}
    </div> : supportNotes.length ? <>
      {supportNotes.map((supportNote) => <article key={supportNote.id} className="reference-viewer horus-reading folder-workspace-document">{section === "gallery" ? <GalleryDocument note={supportNote} /> : section === "sources" ? <SourcesDocument markdown={supportNote.body} /> : renderShowcase(supportNote.body, { resolveLink: (target) => resolveFolderLink(supportNote, target), resolveImage: bundledAssetResolver(supportNote), english: true })}</article>)}
      {!!demos.length && <section className="folder-demo-stack" aria-labelledby="folder-demo-heading"><h2 id="folder-demo-heading">Interactive demonstrations</h2>{demos.map((demo) => <DemoHost key={demo.id} demo={demo} />)}</section>}
    </> : <section className="folder-workspace-empty" aria-labelledby="folder-workspace-empty-title">
      <h2 id="folder-workspace-empty-title">No {folderWorkspaceLabels[section].toLowerCase()} page is set up</h2>
      <p>Add a Markdown file to this folder with <code>folder_section: {section}</code> in its YAML frontmatter, directly in the folder on disk.</p>
    </section>}
  </>;
}


export function KnowledgeApp() {
  const [library, setLibrary] = useState<Library>();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [current, setCurrent] = useState(route);
  const [theme, setTheme] = useState<"light" | "dark">(() => { try { return localStorage.getItem("horus-theme") === "dark" ? "dark" : "light"; } catch { return "light"; } });
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [saving, setSaving] = useState(false);
  const [paged, setPaged] = useState(true);
  const [readingWidth, setReadingWidth] = useState(1040);
  const [widthInput, setWidthInput] = useState("1040");
  const [collectionView, setCollectionView] = useState<"cards" | "list">("cards");
  const [focus, setFocus] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(() => { try { return !isNarrowScreen() && sessionStorage.getItem(contentsStorageKey) === "1"; } catch { return false; } });
  const searchRef = useRef<HTMLInputElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const searchContainer = useRef<HTMLDivElement>(null);
  const parameters = new URLSearchParams(current.split("#")[0]);
  const view = parameters.get("view") ?? "home";
  const id = parameters.get("id") ?? "";
  const from = parameters.get("from") ?? "";
  const origin = parameters.get("origin") ?? "";
  const requestedFolderSection = parameters.get("section") ?? "";
  const previousView = useRef(location.search);
  const load = () => { setError(""); void changeLibrary().then(setLibrary).catch(() => setError("Your browser storage could not be opened. Allow site storage, then try again. No files have been changed.")); };
  useEffect(load, []);
  useEffect(() => {
    const pop = () => { setCurrent(route()); setSearch(""); setSearchOpen(false); setStatus(""); setFolderName(""); };
    window.addEventListener("popstate", pop);
    window.addEventListener("hashchange", pop);
    const shortcut = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]"))) { event.preventDefault(); searchRef.current?.focus(); }
      if (event.key === "Escape") { setSearchOpen(false); setFocus(false); setContentsOpen(false); searchRef.current?.blur(); }
    };
    const dismiss = (event: PointerEvent) => { if (!searchContainer.current?.contains(event.target as Node)) setSearchOpen(false); };
    const refresh = () => { if (document.visibilityState === "visible") void changeLibrary().then(setLibrary).catch(() => {}); };
    document.addEventListener("keydown", shortcut);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.removeEventListener("popstate", pop); window.removeEventListener("hashchange", pop); document.removeEventListener("keydown", shortcut); document.removeEventListener("pointerdown", dismiss); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  useEffect(() => { document.documentElement.style.colorScheme = theme; try { localStorage.setItem("horus-theme", theme); } catch {} }, [theme]);
  useLayoutEffect(() => {
    if (previousView.current !== location.search) { mainRef.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); previousView.current = location.search; }
  }, [current]);
  const activeNote = library?.notes.find((note) => note.id === id);
  const documentModel = useMemo(() => view === "note" && activeNote && library ? buildReaderDocument(renderShowcase(activeNote.body, { resolveLink: (target) => resolveNoteLink(library, activeNote, from, target), resolveImage: bundledAssetResolver(activeNote), english: true }), { english: true }) : undefined, [view, activeNote?.id, activeNote?.body, library?.notes, from]);
  const fragment = decodeFragment(current.split("#")[1] ?? "");
  const source = view === "note" && fragment.startsWith("note-source");
  const readingPosition = useRef({ id: "", target: "" });
  if (readingPosition.current.id !== id) readingPosition.current = { id, target: "" };
  if (!source) readingPosition.current.target = fragment;
  // On a wide screen Contents is a side column: keep it as the reader left it. On a narrow screen it is an overlay and closes after navigation.
  useEffect(() => { setFocus(false); if (isNarrowScreen()) setContentsOpen(false); }, [view, id]);
  useEffect(() => { if (!isNarrowScreen()) try { sessionStorage.setItem(contentsStorageKey, contentsOpen ? "1" : "0"); } catch { /* storage unavailable: state stays in memory */ } }, [contentsOpen]);
  useLayoutEffect(() => {
    if (view === "note" || !fragment) return;
    const target = document.getElementById(fragment);
    if (target) { target.scrollIntoView({ block: "start", behavior: "instant" }); target.tabIndex = -1; target.focus({ preventScroll: true }); }
  }, [view, fragment, !!library]);
  useEffect(() => {
    if (view !== "note" || !activeNote) return;
    document.title = `${activeNote.title} · Horus`;
    void changeLibrary((state) => ({ ...state, notes: state.notes.map((note) => note.id === id ? { ...note, openedAt: Date.now() } : note) })).then(setLibrary).catch(() => setError("Reading history could not be saved. The note is still available."));
  }, [view, id, !!activeNote]);
  useEffect(() => { if (view !== "note") document.title = `${view === "home" ? "Your library" : "Library"} · Horus`; }, [view]);
  async function save(change: (state: Library) => Library): Promise<boolean> {
    setSaving(true); setError("");
    try { setLibrary(await changeLibrary(change)); return true; }
    catch (failure) { setError(failure instanceof Error && !/quota|storage/i.test(failure.message) ? failure.message : "Your changes could not be saved. Browser storage may be full or unavailable. Keep your original files and try again."); return false; }
    finally { setSaving(false); }
  }
  const results = library ? searchNotes(library, search) : [];
  const materialNotes = library?.notes.filter((note) => noteFolderSection(note) === "material") ?? [];
  const recent = materialNotes.filter((note) => note.openedAt).sort((left, right) => right.openedAt - left.openedAt);
  const unfiled = materialNotes.filter((note) => !note.folder);
  const tags = [...new Set(materialNotes.flatMap((note) => note.tags))].sort();
  const back = from && /^\?(view=folder|view=tag|view=all|view=recent)(?:&|$)/.test(from) ? `${knowledgePath}${from}` : knowledgePath;
  const originNote = library?.notes.find((note) => note.id === origin);
  const folder = library?.folders.find((item) => item.id === id);
  const collectionNotes = view === "recent" ? recent : view === "tag" ? materialNotes.filter((note) => note.tags.includes(id)) : materialNotes;
  const contextTitle = activeNote && view === "note" ? activeNote.title : view === "folder" ? folder?.name ?? "Folder" : view === "tag" ? `#${id}` : ({ home: "Library", all: "All notes", recent: "Recently opened", folders: "Folders", tags: "Tags" }[view] ?? "Library");
  const readerBase = noteHref(id, from, origin || undefined);
  const activeReaderPage = documentModel?.targets.get(fragment) ?? documentModel?.pages[0]?.id;
  const activePage = documentModel?.pages.find((page) => page.id === activeReaderPage);
  const activeFolderNotes = activeNote && library ? library.notes.filter((note) => note.folder === activeNote.folder) : [];
  const materialItems: MaterialNavigationItem[] = activeNote ? activeNote.folder ? materialNavigation(activeFolderNotes, activeNote.folder, from) : activeFolderNotes.map((note) => ({ key: note.id, label: noteH1(note), href: noteHref(note.id, from), note })) : [];
  const contentsLinks = documentModel?.headings ?? [];
  const activeContentsTarget = source ? undefined : fragment || activePage?.headings[0]?.id;
  const librarySectionLinks = ["Recent", "Folders", "Notes", "Tags"].map((title) => ({ id: `library-${title.toLowerCase()}`, title }));
  function intercept(event: MouseEvent<HTMLDivElement>) {
    if (!plainClick(event)) return;
    const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
    const url = new URL(anchor.href);
    if (url.origin === location.origin && url.pathname === knowledgePath) { event.preventDefault(); navigate(`${url.pathname}${url.search}${url.hash}`); }
  }
  return <div className={`app ${contentsOpen && documentModel ? "" : "toc-closed"} library-app horus-theme${focus ? " library-focus" : ""}`} data-theme={theme} style={{ "--horus-reading-max": `${readingWidth}px` } as CSSProperties} onClick={intercept}>
    <a className="skip-link" href="#library-main">Skip to content</a>
    <ViewerChrome contextTitle={contextTitle} brandHref={knowledgePath} brandLabel="Horus library" brandControl={<KnowledgeSwitcher />}
      search={<ViewerSearch id="library-search" label="Search notes" ref={searchContainer} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }} onClear={search ? () => { setSearch(""); searchRef.current?.focus(); } : undefined} inputProps={{ ref: searchRef, placeholder: "Search notes…", value: search, onFocus: () => setSearchOpen(true), onChange: (event) => { setSearch(event.target.value); setSearchOpen(true); }, "aria-controls": searchOpen && search.trim() ? "library-search-results" : undefined, autoComplete: "off" }}>
        {searchOpen && search.trim() && <div className="search-results library-results" id="library-search-results"><p role="status">{results.length ? `${results.length} matching ${results.length === 1 ? "note" : "notes"}` : `No notes match “${search}”. Try a title, phrase or tag.`}</p>{results.slice(0, 30).map((note) => <a key={note.id} href={destinationForNote(note, view === "note" ? from : location.search)}>{note.title}<small>{note.filename} · {noteFolderSection(note) === "material" ? note.tags.join(", ") || "No tags" : folderWorkspaceLabels[noteFolderSection(note) as FolderWorkspaceDestination]}</small></a>)}{results.length > 30 && <p>Showing the first 30 matches. Add another word to narrow your search.</p>}</div>}
      </ViewerSearch>}
      actions={<ViewerActions theme={theme} themeInDisplay showPrint={!!documentModel} onThemeToggle={() => setTheme(theme === "light" ? "dark" : "light")} settings={<><label className="reading-width"><span>Reading width <small id="reading-width-help">480–1300 px</small></span><TextInput type="number" min={480} max={1300} step={1} inputMode="numeric" value={widthInput} aria-describedby="reading-width-help" onChange={(event) => { const value = event.target.value; setWidthInput(value); if (value && Number.isFinite(Number(value))) setReadingWidth(Math.max(480, Math.min(1300, Math.round(Number(value))))); }} onBlur={() => setWidthInput(String(readingWidth))} /></label>{activeNote && noteFolderSection(activeNote) === "material" ? <label className="page-mode"><span>One section per page</span><Switch checked={paged} onChange={(event) => setPaged(event.target.checked)} /></label> : activeNote && noteFolderSection(activeNote) === "laboratory" ? <p>Each interactive demo opens on its own page.</p> : activeNote ? <p>This page uses a continuous layout.</p> : <p>Reading preferences apply when you open a note.</p>}{documentModel && <Button onClick={() => { setContentsOpen(false); setFocus(true); }}>Focus mode</Button>}</>} />}>
      {documentModel && activeNote ? <ViewerNavigation label="Material navigation"
        leading={documentModel ? <Button className="toc-toggle" onClick={() => setContentsOpen(!contentsOpen)} aria-label={contentsOpen ? "Hide contents" : "Show contents"} aria-controls="note-contents" aria-expanded={contentsOpen}><List aria-hidden /><span>Contents</span></Button> : <TabLink className="toc-toggle" href={knowledgePath} aria-label="Return to library"><List aria-hidden /><span>Library</span></TabLink>}
        trailing={<span />}>
        {materialItems.map((item) => <TabLink className="route-tab" key={item.key} tone={item.role === "material" || !item.role ? "blue" : "neutral"} href={item.note?.id === activeNote.id ? `${readerBase}${readingPosition.current.target ? `#${readingPosition.current.target}` : ""}` : item.href} aria-current={item.note?.id === activeNote.id ? "page" : undefined}>{item.label}</TabLink>)}
      </ViewerNavigation> : view !== "home" && view !== "folder" && <ViewerNavigation label="Library navigation"
        leading={<TabLink className="toc-toggle" href={knowledgePath} aria-label="Return to library"><List aria-hidden /><span>Library</span></TabLink>}
        trailing={<span />}>{librarySectionLinks.map((section) => <TabLink className="route-tab" key={section.id} tone="blue" href={`${knowledgePath}#${section.id}`} aria-current={fragment === section.id ? "location" : undefined}>{section.title}</TabLink>)}</ViewerNavigation>}
    </ViewerChrome>
    {documentModel && <><aside id="note-contents" className={`package-rail${contentsOpen ? " open" : ""}`} aria-label="Contents" inert={!contentsOpen ? true : undefined}>
      <div className="rail-heading"><h2>Contents</h2><button type="button" onClick={() => setContentsOpen(false)} aria-label="Close contents"><X aria-hidden /></button></div>
      <h3 className="rail-group">Daftar isi</h3>
      <nav className="rail-outline" aria-label="Note contents">{contentsLinks.length ? contentsLinks.map((section) => <a key={section.id} className={section.level > 1 ? "rail-subheading" : undefined} data-level={section.level} href={`${readerBase}#${section.id}`} aria-current={section.id === activeContentsTarget ? "location" : undefined} onClick={() => { if (window.matchMedia("(max-width: 1100px)").matches) setContentsOpen(false); }}>{section.title}</a>) : <p className="rail-empty">No headings in this note.</p>}</nav>
      {materialItems.length > 1 && <><h3 className="rail-group">Daftar halaman</h3><nav className="rail-outline rail-pages" aria-label="Folder pages">{materialItems.map((item) => <a key={item.key} href={item.href} aria-current={item.note?.id === activeNote?.id ? "page" : undefined} onClick={() => { if (window.matchMedia("(max-width: 1100px)").matches) setContentsOpen(false); }}>{item.label}</a>)}</nav></>}
    </aside>{contentsOpen && <button className="scrim" onClick={() => setContentsOpen(false)} aria-label="Close contents overlay" />}</>}
    <main className="viewer library-main" id="library-main" ref={mainRef} tabIndex={-1}>
      {focus && <Button className="library-exit-focus" onClick={() => setFocus(false)}>Exit focus mode</Button>}
      {error && <div className="library-notice" role="alert"><p>{error}</p><Button onClick={() => library ? setError("") : load()}>{library ? "Dismiss" : "Try again"}</Button></div>}
      <div role="status">{status && <p className="library-notice">{status}</p>}</div>
      {!library ? !error && <p role="status">Opening your library…</p> : view === "home" ? <>
        <h1>Your library</h1><p className="library-description">A quiet place for your notes. Pick up where you left off, or bring something new.</p>
        <Section title="Recent" count={recent.length} more={href({ view: "recent" })}>{recent.length ? <div className="library-grid">{recent.slice(0, 3).map((note) => <NoteCard key={note.id} note={note} from="" />)}</div> : <div className="library-empty"><p>No reading history yet. Open a note to find it here next time.</p><a href={href({ view: "folder", id: "examples" })}>Explore the included example →</a></div>}</Section>
        <Section title="Folders" count={library.folders.length} more={href({ view: "folders" })}><div className="library-grid">{library.folders.slice(0, 5).map((item) => <LibraryCard key={item.id} href={href({ view: "folder", id: item.id })} metadata="Folder" title={item.name} icon={<FolderSimple size={64} weight="light" aria-hidden />} footer={`${library.notes.filter((note) => note.folder === item.id).length} notes`} />)}</div></Section>
        <Section title="Notes" count={unfiled.length} more={href({ view: "all" })}><p className="library-description">Notes without a folder.</p><div className="library-grid">{unfiled.slice(0, 5).map((note) => <NoteCard key={note.id} note={note} from="" />)}</div></Section>
        <Section title="Tags" count={tags.length} more={tags.length > 6 ? href({ view: "tags" }) : undefined}>{tags.length ? <div className="library-grid">{tags.slice(0, 6).map((tag) => <LibraryCard key={tag} href={href({ view: "tag", id: tag })} metadata="Tag" title={`#${tag}`} icon={<Tag size={52} weight="light" aria-hidden />} footer={`${library.notes.filter((note) => note.tags.includes(tag)).length} notes`} />)}</div> : <p className="library-empty">Tags from your notes’ YAML frontmatter will appear here.</p>}</Section>
      </> : view === "folder" ? folder ? <FolderWorkspace folder={folder} library={library} requestedSection={requestedFolderSection} /> : <Missing /> : view === "note" ? activeNote ? <>
        <div className="library-reader-context"><a href={back}><ArrowLeft aria-hidden /> Back to {back === knowledgePath ? "library" : "collection"}</a><a href={source ? `${readerBase}${readingPosition.current.target ? `#${readingPosition.current.target}` : ""}` : `${readerBase}#note-source`} aria-current={source ? "page" : undefined}>{source ? "Back to note" : "Sources & metadata"}</a>{originNote && <p>Opened from <a href={noteHref(originNote.id, from)}>{originNote.title}</a></p>}</div>
        <NoteReader key={activeNote.id} note={activeNote} library={library} current={current} from={from} paged={paged} documentModel={documentModel!} />
      </> : <Missing /> : view === "folders" ? <>
        <a href={knowledgePath}>← Library</a><h1>Folders</h1>
        <form className="library-form" onSubmit={async (event) => { event.preventDefault(); const name = folderName.trim(); if (!name) return; const folderId = crypto.randomUUID(); if (await save((state) => { if (state.folders.some((item) => item.name.toLowerCase() === name.toLowerCase())) throw new Error("A folder with this name already exists. Choose a different name."); return { ...state, folders: [...state.folders, { id: folderId, name }] }; })) navigate(href({ view: "folder", id: folderId })); }}><label htmlFor="folder-name">New folder name</label><div className="library-actions"><TextInput id="folder-name" required maxLength={100} value={folderName} onChange={(event) => setFolderName(event.target.value)} /><Button type="submit" disabled={saving || !folderName.trim()}>Create folder</Button></div></form>
        <ViewToggle view={collectionView} onChange={setCollectionView} /><div className={`library-grid${collectionView === "list" ? " library-list" : ""}`}>{library.folders.map((item) => <LibraryCard key={item.id} href={href({ view: "folder", id: item.id })} metadata="Folder" title={item.name} icon={<FolderSimple size={64} weight="light" aria-hidden />} footer={`${library.notes.filter((note) => note.folder === item.id).length} notes`} />)}</div>
      </> : view === "tags" ? <>
        <a href={knowledgePath}>← Library</a><h1>Tags</h1><div className="library-grid">{tags.map((tag) => <LibraryCard key={tag} href={href({ view: "tag", id: tag })} metadata="Tag" title={`#${tag}`} icon={<Tag size={52} weight="light" aria-hidden />} footer={`${library.notes.filter((note) => note.tags.includes(tag)).length} notes`} />)}</div>{!tags.length && <p>No tags yet. Add tags to your Markdown frontmatter before uploading.</p>}
      </> : ["all", "recent", "tag"].includes(view) ? <>
        <a href={knowledgePath}>← Library</a><h1>{view === "all" ? "All notes" : view === "recent" ? "Recently opened" : `#${id}`}</h1><p className="library-description">{collectionNotes.length} {collectionNotes.length === 1 ? "note" : "notes"}{view === "recent" ? " · Most recently opened first" : ""}</p>
        <ViewToggle view={collectionView} onChange={setCollectionView} /><div className={`library-grid${collectionView === "list" ? " library-list" : ""}`}>{collectionNotes.map((note) => <NoteCard key={note.id} note={note} from={location.search} />)}</div>{!collectionNotes.length && <p className="library-empty">{view === "recent" ? "Open a note to start your reading history." : view === "tag" ? "No notes use this tag." : "No notes here yet. Upload a Markdown file to get started."}</p>}
      </> : <Missing />}
    </main>
  </div>;
}

function Missing() { return <><h1>We couldn’t find that page</h1><p>The note or folder may not be stored in this browser.</p><a href={knowledgePath}>Return to your library</a></>; }

function NoteReader({ note, library, current, from, paged, documentModel }: { note: Note; library: Library; current: string; from: string; paged: boolean; documentModel: ReaderDocument }) {
  const [missing, setMissing] = useState("");
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => { window.removeEventListener("beforeprint", before); window.removeEventListener("afterprint", after); };
  }, []);
  const rawFragment = decodeFragment(current.split("#")[1] ?? "");
  const fragment = !documentModel.targets.has(rawFragment) && documentModel.targets.has(`user-content-${rawFragment}`) ? `user-content-${rawFragment}` : rawFragment;
  const source = fragment.startsWith("note-source");
  const readerRef = useRef<HTMLDivElement>(null);
  const section = noteFolderSection(note);
  const effectivePaged = section === "laboratory" || ((section === "material" || section === "question-map") && paged);
  const demos = section === "laboratory" ? folderDemoRegistry[note.folder] ?? [] : [];
  const demoIndex = demos.findIndex((demo) => demo.id === fragment);
  const activePage = demoIndex >= 0 ? documentModel.pages[demoIndex + 1] ?? documentModel.pages[0]! : documentModel.pages.find((page) => page.id === documentModel.targets.get(fragment)) ?? documentModel.pages[0]!;
  const pageIndex = documentModel.pages.indexOf(activePage);
  const base = noteHref(note.id, from, new URLSearchParams(location.search).get("origin") ?? undefined);
  useLayoutEffect(() => {
    if (!fragment || source) return;
    const target = document.getElementById(fragment);
    if (target) {
      let parent: HTMLElement | null = target;
      while (parent) { if (parent instanceof HTMLDetailsElement) parent.open = true; parent = parent.parentElement; }
      target.scrollIntoView({ block: "start", behavior: "instant" }); target.tabIndex = -1; target.focus({ preventScroll: true });
    }
  }, [fragment, source, effectivePaged]);
  function handleContentLink(event: MouseEvent<HTMLDivElement>) {
    if (!plainClick(event)) return;
    const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!anchor) return;
    const link = anchor.getAttribute("href") ?? "";
    if (!link.startsWith("#")) return;
    event.preventDefault(); event.stopPropagation();
    if (link.startsWith("#missing-note-")) { setMissing(decodeFragment(link.slice(14))); return; }
    const raw = decodeFragment(link.slice(1));
    const target = !documentModel.targets.has(raw) && documentModel.targets.has(`user-content-${raw}`) ? `user-content-${raw}` : raw;
    if (!documentModel.targets.has(target) && !demos.some((demo) => demo.id === target)) { setMissing("This section is not available in the imported note."); return; }
    setMissing(""); navigate(`${base}${target === raw ? link : `#${target}`}`);
  }
  return <div className="library-print-content" ref={readerRef}>
    {missing && <div className="library-notice" role="alert">{missing}. Check the link, or add the target note to the content folder.<Button onClick={() => setMissing("")}>Dismiss</Button></div>}
    <article className="reference-viewer horus-reading" onClick={handleContentLink}>
      {source && !printing ? <><h2>Sources & metadata</h2><p>Original file: {note.filename}. This is a read-only browser copy.</p>{note.sourceUrl ? <p><a href={note.sourceUrl} target="_blank" rel="noopener noreferrer">Open original source ↗</a></p> : <p>No external source link was provided. Add a trusted HTTPS or Obsidian URL as <code>source_url</code> in the note frontmatter.</p>}<p>External synchronization is not connected. Changes to the original file are not imported automatically.</p><Disclosure summary="Frontmatter"><pre tabIndex={0}>{note.frontmatter || "No frontmatter in this note."}</pre></Disclosure><Disclosure summary="Original Markdown"><pre tabIndex={0}>{note.markdown}</pre></Disclosure><a href={`data:text/markdown;charset=utf-8,${encodeURIComponent(note.markdown)}`} download={note.filename}>Download original Markdown</a></> : section === "gallery" ? (note.folder === "if3140-sistem-basis-data" ? <>{renderShowcase(note.body, { resolveImage: bundledAssetResolver(note), english: true })}<GalleryDocument note={note} /></> : <GalleryDocument note={note} />) : section === "sources" ? <SourcesDocument markdown={note.body} /> : <>
        <div className="material-content" data-reading-mode={effectivePaged ? "pages" : "all"}>
        {(effectivePaged && !printing ? [activePage] : documentModel.pages).map((page) => <Fragment key={page.id}>
          <ReaderPage page={page} memoryKey={`${note.id}:${page.id}`} />
          {demos.filter((_, demoPosition) => documentModel.pages[demoPosition + 1]?.id === page.id).map((demo) => <DemoHost key={demo.id} demo={demo} />)}
        </Fragment>)}
        {effectivePaged && !printing && <ViewerPager label={section === "laboratory" ? "Laboratory navigation" : "Section navigation"} announce previous={{ disabled: pageIndex === 0, onClick: () => navigate(`${base}#${documentModel.pages[pageIndex - 1]!.id}`), children: "← Previous" }} next={{ disabled: pageIndex === documentModel.pages.length - 1, onClick: () => navigate(`${base}#${documentModel.pages[pageIndex + 1]!.id}`), children: "Next →" }}>Page {pageIndex + 1} of {documentModel.pages.length}　 {section === "laboratory" ? "Demo" : "Chapter"} {activePage.title}</ViewerPager>}
        </div>
      </>}
    </article>
  </div>;
}

function decodeFragment(value: string) { try { return decodeURIComponent(value); } catch { return value; } }
