import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, ArrowRight, Flask, FileText, FolderSimple, List, Tag, UploadSimple, X } from "@phosphor-icons/react";
import { Button, Switch, TabLink, TextInput } from "./design-system";
import { findFolder, formatSize, headingSlug, LARGE_SOURCE_BYTES, linkKey, loadKnowledgeMap, loadManifest, loadNote, loadSearchIndex, searchIndex } from "./content-client";
import type { KnowledgeMapData } from "./knowledge-map-model";
import type { FolderNode, Manifest, NoteData, NoteDemo, NoteEntry, SearchEntry } from "./content-types";
import { addRecent, getLocalNote, getPosition, getRecent, listLocalNotes, setPosition, type LocalNote } from "./device-state";
import { buildReaderDocument, ReaderPage, type ReaderDocument } from "./reader-document";
import type { DemoModule } from "./demo-kit";
import { demoContext } from "./demo-kit";
import { renderShowcase } from "./showcase-renderer";
import { SideNoteArticle } from "./side-notes";
import readingGuide from "./reading-guide.md?raw";

// Demos are static files in /public; the loader in public/demo-loader.js bypasses Vite dev, which rejects them.
const importDemo = (url: string): Promise<DemoModule> => (window as unknown as { __importDemo: (u: string) => Promise<DemoModule> }).__importDemo(url);
import { KnowledgeSwitcher, ViewerActions, ViewerChrome, ViewerNavigation, ViewerPager, ViewerSearch } from "./ViewerChrome";
import { LibraryCard, LibrarySection as Section } from "./library-components";
import "./library.css";

// The map and its graph library load only on the library home page.
const KnowledgeMap = lazy(() => import("./KnowledgeMap"));
const route = () => `${location.search}${location.hash}`;
const knowledgePath = "/knowledge";
const href = (values: Record<string, string>) => `${knowledgePath}?${new URLSearchParams(values)}`;
const ONE_SECTION_PER_PAGE_KEY = "horus-one-section-per-page";
const DEFAULT_ONE_SECTION_PER_PAGE = false;
const FULL_MODE_KEY = "horus-full-mode";
const DEFAULT_FULL_MODE = false;
const noteHref = (id: string, from?: string) => href({ view: "note", id, ...(from ? { from } : {}) });
const folderHref = (id: string) => href({ view: "folder", id });
const plainClick = (event: MouseEvent) => event.button === 0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
function navigate(url: string, replace = false) { history[replace ? "replaceState" : "pushState"](null, "", url); window.dispatchEvent(new PopStateEvent("popstate")); }
const decodeFragment = (value: string) => { try { return decodeURIComponent(value); } catch { return value; } };
const contentsStorageKey = "horus-contents-open";
const isNarrowScreen = () => window.matchMedia("(max-width: 1100px)").matches;
const headingFragment = (heading: string) => heading.startsWith("user-content-") ? heading : `user-content-${headingSlug(heading)}`;

function resolveNoteLink(note: NoteData, from: string, target: string) {
  const [name, heading] = target.split("#");
  if (!name) return target;
  const wanted = linkKey(decodeFragment(name));
  const link = note.links.find((item) => linkKey(decodeFragment(item.target.split("#")[0]!)) === wanted);
  if (link?.demo) return `#${link.demo}`;
  if (!link || link.missing || !link.id) return `#missing-note-${encodeURIComponent(target)}`;
  return `${noteHref(link.id, from)}${heading ? `#${headingFragment(heading)}` : ""}`;
}

function NoteCard({ entry, from }: { entry: NoteEntry; from: string }) {
  return <LibraryCard href={noteHref(entry.id, from)} metadata={entry.type} title={entry.title} icon={<FileText size={56} weight="light" aria-hidden />} footer={entry.tags.slice(0, 2).map((tag) => `#${tag}`).join(" · ") || "Markdown note"} />;
}
function FolderCard({ folder, folders }: { folder: FolderNode; folders: FolderNode[] }) {
  const target = folder.shortcutOf ? findFolder(folders, folder.shortcutOf)?.at(-1) : undefined;
  const count = target?.noteCount ?? folder.noteCount;
  return <LibraryCard href={folderHref(folder.shortcutOf ?? folder.id)} metadata={folder.shortcutOf ? "Shortcut" : "Folder"} title={folder.name} icon={<FolderSimple size={64} weight="light" aria-hidden />} footer={`${count} ${count === 1 ? "note" : "notes"}`} />;
}
function ViewToggle({ view, onChange }: { view: "cards" | "list"; onChange: (view: "cards" | "list") => void }) {
  return <div className="library-view-toggle" role="group" aria-label="Collection view"><Button aria-pressed={view === "cards"} onClick={() => onChange("cards")}>Cards</Button><Button aria-pressed={view === "list"} onClick={() => onChange("list")}>List</Button></div>;
}

// A demo script never runs unasked: it is fetched and mounted only when the reader presses the button.
function DemoHost({ demo, dock }: { demo: NoteDemo; dock?: boolean }) {
  const [started, setStarted] = useState(!!dock);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!started) return;
    const root = ref.current!;
    let cleanup: unknown;
    let stopped = false;
    setFailed(false);
    importDemo(demo.url).then((module: DemoModule) => { if (!stopped) cleanup = module.mount(root, demoContext); }).catch(() => { if (!stopped) { setFailed(true); setStarted(false); } });
    return () => { stopped = true; if (typeof cleanup === "function") cleanup(); root.replaceChildren(); };
  }, [started, demo.url]);
  return <section id={dock ? undefined : demo.id} className="demo-host" aria-label={demo.title} ref={ref}>{!started && <Button onClick={() => setStarted(true)}>Start {demo.title}</Button>}{failed && <p role="alert">This demo could not load.</p>}</section>;
}

const dockStorageKey = "horus-demo-dock";
const dockLimits = { min: 300, max: () => Math.round(window.innerWidth * 0.7) };
const clampDock = (width: number) => Math.min(Math.max(width, dockLimits.min), dockLimits.max());

// Keeps one demo beside the reading column; it stays mounted while the reader moves between pages of the folder.
function DemoDock({ demos, activeId, onSelect, width, setWidth, onClose }: { demos: NoteDemo[]; activeId: string; onSelect: (id: string) => void; width: number; setWidth: (width: number) => void; onClose: () => void }) {
  const demo = demos.find((item) => item.id === activeId) ?? demos[0];
  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault();
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    const move = (e: PointerEvent) => setWidth(clampDock(window.innerWidth - e.clientX));
    const stop = () => { target.removeEventListener("pointermove", move); target.removeEventListener("pointerup", stop); target.removeEventListener("pointercancel", stop); };
    target.addEventListener("pointermove", move); target.addEventListener("pointerup", stop); target.addEventListener("pointercancel", stop);
  }
  function keyResize(event: ReactKeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 80 : 24;
    if (event.key === "ArrowLeft") { event.preventDefault(); setWidth(clampDock(width + step)); }
    if (event.key === "ArrowRight") { event.preventDefault(); setWidth(clampDock(width - step)); }
  }
  if (!demo) return null;
  return <aside id="demo-dock" className="demo-dock" aria-label="Interactive demonstrations">
    <div className="dock-resize" role="separator" aria-orientation="vertical" aria-label="Resize demonstrations panel" aria-valuemin={dockLimits.min} aria-valuenow={width} tabIndex={0} onPointerDown={startDrag} onKeyDown={keyResize} />
    <div className="rail-heading"><h2>Demo interaktif</h2><button type="button" onClick={onClose} aria-label="Close demonstrations"><X aria-hidden /></button></div>
    <label className="dock-select"><span>Demo</span><select value={demo.id} onChange={(event) => onSelect(event.target.value)}>{demos.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
    <div className="dock-body"><DemoHost key={demo.id} demo={demo} dock /></div>
  </aside>;
}

function SourceList({ folder }: { folder: FolderNode }) {
  if (!folder.sources?.length) return null;
  return <Section title="Materi" count={folder.sources.length}><div className="horus-table-wrap"><table className="horus-table" aria-label="Materi"><thead><tr><th>Nama</th><th>Tipe</th><th className="horus-table-end">Ukuran</th></tr></thead><tbody>{folder.sources.map((source) => <tr key={source.url}><td><a href={source.url} target="_blank" rel="noopener noreferrer" onClick={(event) => { if (source.size > LARGE_SOURCE_BYTES && !window.confirm(`${source.name} is ${formatSize(source.size)}. Load it?`)) event.preventDefault(); }}>{source.name}</a></td><td><span className="horus-badge">{source.name.split(".").at(-1)?.toUpperCase()}</span></td><td className="horus-table-end"><code>{formatSize(source.size)}</code></td></tr>)}</tbody></table></div></Section>;
}

function FolderPage({ trail, manifest, collectionView, setCollectionView }: { trail: FolderNode[]; manifest: Manifest; collectionView: "cards" | "list"; setCollectionView: (view: "cards" | "list") => void }) {
  const folder = trail.at(-1)!;
  const notes = manifest.notes.filter((note) => note.folderId === folder.id);
  const empty = !folder.children.length && !notes.length && !folder.sources?.length;
  return <>
    <a className="folder-back" href={trail.length > 1 ? folderHref(trail.at(-2)!.id) : knowledgePath}><ArrowLeft aria-hidden /> {trail.length > 1 ? trail.at(-2)!.name : "Library"}</a>
    <header className="folder-header"><div className="folder-title"><span className="folder-symbol"><FolderSimple size={28} weight="light" aria-hidden /></span><div><h1>{folder.name}</h1><p>{trail.map((item) => item.name).join(" / ")}</p><div className="folder-meta"><span><FileText aria-hidden />{folder.noteCount} {folder.noteCount === 1 ? "note" : "notes"}</span></div></div></div></header>
    {empty && <section className="folder-workspace-empty" aria-labelledby="folder-empty-title"><h2 id="folder-empty-title">This folder is empty</h2><p>Nothing is published here yet.</p></section>}
    {!!folder.children.length && <Section title="Folders" count={folder.children.length}><ViewToggle view={collectionView} onChange={setCollectionView} /><div className={`library-grid${collectionView === "list" ? " library-list" : ""}`}>{folder.children.map((child) => <FolderCard key={child.id} folder={child} folders={manifest.folders} />)}</div></Section>}
    {!!notes.length && <Section title="Notes" count={notes.length}><div className="library-grid">{notes.map((note) => <NoteCard key={note.id} entry={note} from={location.search} />)}</div></Section>}
    <SourceList folder={folder} />
  </>;
}

type LoadState<T> = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; value: T };

export function KnowledgeApp() {
  const [manifest, setManifest] = useState<LoadState<Manifest>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [knowledgeMap, setKnowledgeMap] = useState<KnowledgeMapData | null>(null);
  const [localNotes, setLocalNotes] = useState<LocalNote[]>([]);
  const [noteState, setNoteState] = useState<{ id: string; state: LoadState<NoteData> }>();
  const [index, setIndex] = useState<LoadState<SearchEntry[]>>();
  const [error, setError] = useState("");
  const [current, setCurrent] = useState(route);
  const [theme, setTheme] = useState<"light" | "dark">(() => { try { return localStorage.getItem("horus-theme") === "dark" ? "dark" : "light"; } catch { return "light"; } });
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  // Horus setting "One section per page": off unless this device turned it on (all H2 sections on one page).
  const [paged, setPaged] = useState(() => { try { const stored = localStorage.getItem(ONE_SECTION_PER_PAGE_KEY); return stored === null ? DEFAULT_ONE_SECTION_PER_PAGE : stored === "on"; } catch { return DEFAULT_ONE_SECTION_PER_PAGE; } });
  // Horus setting "Mode lengkap": off (ringkas) unless this device turned it on; on opens every layer fold of a note.
  const [fullMode, setFullMode] = useState(() => { try { const stored = localStorage.getItem(FULL_MODE_KEY); return stored === null ? DEFAULT_FULL_MODE : stored === "on"; } catch { return DEFAULT_FULL_MODE; } });
  const [readingWidth, setReadingWidth] = useState(1040);
  const [widthInput, setWidthInput] = useState("1040");
  const [collectionView, setCollectionView] = useState<"cards" | "list">("cards");
  const [focus, setFocus] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(() => { try { return !isNarrowScreen() && sessionStorage.getItem(contentsStorageKey) === "1"; } catch { return false; } });
  const [dockOpen, setDockOpen] = useState(() => { try { return localStorage.getItem(`${dockStorageKey}-open`) === "1"; } catch { return false; } });
  const [dockWidth, setDockWidthState] = useState(() => { try { return clampDock(Number(localStorage.getItem(`${dockStorageKey}-width`)) || 420); } catch { return 420; } });
  const [dockDemos, setDockDemos] = useState<NoteDemo[]>([]);
  const [dockDemoId, setDockDemoId] = useState("");
  const openDemo = (demoId: string) => { setDockDemoId(demoId); setDockOpen(true); };
  const setDockWidth = (width: number) => { setDockWidthState(width); try { localStorage.setItem(`${dockStorageKey}-width`, String(width)); } catch { /* storage unavailable */ } };
  const searchRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const searchContainer = useRef<HTMLDivElement>(null);
  const parameters = new URLSearchParams(current.split("#")[0]);
  const view = parameters.get("view") ?? "home";
  const id = parameters.get("id") ?? "";
  const from = parameters.get("from") ?? "";
  const previousView = useRef(location.search);
  const library = manifest.status === "ready" ? manifest.value : undefined;

  useEffect(() => {
    let live = true;
    setManifest({ status: "loading" });
    loadManifest().then((value) => { if (live) setManifest({ status: "ready", value }); }).catch(() => { if (live) setManifest({ status: "error", message: "The library could not be loaded. Check your connection, then try again." }); });
    return () => { live = false; };
  }, [attempt]);
  useEffect(() => { void getRecent().then(setRecentIds).catch(() => {}); void listLocalNotes().then(setLocalNotes).catch(() => {}); }, []);
  // The knowledge map belongs to the library home: other views never request it.
  useEffect(() => { if (view === "home" && !knowledgeMap) void loadKnowledgeMap().then(setKnowledgeMap); }, [view]);
  useEffect(() => {
    const pop = () => { setCurrent(route()); setSearch(""); setSearchOpen(false); setError(""); };
    const shortcut = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]"))) { event.preventDefault(); searchRef.current?.focus(); }
      if (event.key === "Escape") { setSearchOpen(false); setFocus(false); setContentsOpen(false); searchRef.current?.blur(); }
    };
    const dismiss = (event: PointerEvent) => { if (!searchContainer.current?.contains(event.target as Node)) setSearchOpen(false); };
    window.addEventListener("popstate", pop);
    window.addEventListener("hashchange", pop);
    document.addEventListener("keydown", shortcut);
    document.addEventListener("pointerdown", dismiss);
    return () => { window.removeEventListener("popstate", pop); window.removeEventListener("hashchange", pop); document.removeEventListener("keydown", shortcut); document.removeEventListener("pointerdown", dismiss); };
  }, []);
  useEffect(() => { try { localStorage.setItem(FULL_MODE_KEY, fullMode ? "on" : "off"); } catch { /* storage unavailable: setting stays in memory */ } }, [fullMode]);
  useEffect(() => { try { localStorage.setItem(ONE_SECTION_PER_PAGE_KEY, paged ? "on" : "off"); } catch { /* storage unavailable: setting stays in memory */ } }, [paged]);
  useEffect(() => { document.documentElement.style.colorScheme = theme; try { localStorage.setItem("horus-theme", theme); } catch { /* storage unavailable: theme stays in memory */ } }, [theme]);
  useLayoutEffect(() => {
    if (previousView.current !== location.search) { mainRef.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); previousView.current = location.search; }
  }, [current]);

  // The search index downloads the first time the search opens.
  const startIndex = () => {
    setIndex({ status: "loading" });
    loadSearchIndex().then((value) => setIndex({ status: "ready", value })).catch(() => setIndex({ status: "error", message: "Search could not load." }));
  };
  useEffect(() => { if (searchOpen && !index) startIndex(); }, [searchOpen]);

  const entry = view === "note" ? library?.notes.find((note) => note.id === id) : undefined;
  const localNote = view === "local" ? localNotes.find((note) => note.id === id) : undefined;
  useEffect(() => {
    if (view !== "local" || localNote || !id) return;
    void getLocalNote(id).then((note) => { if (note) setLocalNotes((notes) => [note, ...notes]); }).catch(() => {});
  }, [view, id]);
  useEffect(() => {
    if (!entry) return;
    let live = true;
    setNoteState({ id: entry.id, state: { status: "loading" } });
    loadNote(entry).then((value) => { if (live) setNoteState({ id: entry.id, state: { status: "ready", value } }); }).catch(() => { if (live) setNoteState({ id: entry.id, state: { status: "error", message: "This note could not be loaded." } }); });
    return () => { live = false; };
  }, [entry?.id, attempt]);
  const activeNote: NoteData | undefined = view === "local" && localNote ? { id: localNote.id, title: localNote.title, frontmatter: {}, body: localNote.body, links: [], assets: {}, demos: [], warnings: [] }
    : noteState?.id === entry?.id && noteState?.state.status === "ready" ? noteState.state.value : undefined;
  const documentModel = useMemo(() => activeNote ? buildReaderDocument(renderShowcase(activeNote.body, { resolveLink: (target) => resolveNoteLink(activeNote, from, target), resolveImage: (target) => activeNote.assets[target], english: true, trustDiagrams: view === "note" }), { english: true }) : undefined, [activeNote, from, view]);
  const fragment = decodeFragment(current.split("#")[1] ?? "");
  // A URL that names a demo of the note opens that demo in the panel.
  useEffect(() => { if (activeNote?.demos.some((demo) => demo.id === fragment)) openDemo(fragment); }, [activeNote, fragment]);

  // Recent notes and the last position live on this device.
  useEffect(() => {
    if (!entry || !activeNote) return;
    document.title = `${activeNote.title} · Horus`;
    void addRecent(entry.id).then(setRecentIds).catch(() => {});
    if (!location.hash) void getPosition(entry.id).then((saved) => { if (saved && !location.hash) navigate(`${location.pathname}${location.search}#${saved}`, true); }).catch(() => {});
  }, [entry?.id, !!activeNote]);
  useEffect(() => { if (entry && activeNote && fragment) void setPosition(entry.id, fragment).catch(() => {}); }, [entry?.id, fragment, !!activeNote]);
  useEffect(() => { if (view !== "note" && view !== "local") document.title = `${view === "home" ? "Your library" : view === "guide" ? "Petunjuk membaca" : "Library"} · Horus`; if (view === "local" && localNote) document.title = `${localNote.title} · Horus`; }, [view, localNote]);
  useEffect(() => { setFocus(false); if (isNarrowScreen()) setContentsOpen(false); }, [view, id]);
  useEffect(() => { if (!isNarrowScreen()) try { sessionStorage.setItem(contentsStorageKey, contentsOpen ? "1" : "0"); } catch { /* storage unavailable: state stays in memory */ } }, [contentsOpen]);
  useLayoutEffect(() => {
    if (view === "note" || view === "local" || !fragment) return;
    const target = document.getElementById(fragment);
    if (target) { target.scrollIntoView({ block: "start", behavior: "instant" }); target.tabIndex = -1; target.focus({ preventScroll: true }); }
  }, [view, fragment, !!library]);

  const results = index?.status === "ready" ? searchIndex(index.value, search) : [];
  const recent = recentIds.flatMap((recentId) => library?.notes.find((note) => note.id === recentId) ?? []);
  const tags = [...new Set((library?.notes ?? []).flatMap((note) => note.tags))].sort();
  const tagCount = (tag: string) => library?.notes.filter((note) => note.tags.includes(tag)).length ?? 0;
  const trail = view === "folder" && library ? findFolder(library.folders, id) : undefined;
  const collectionNotes = view === "recent" ? recent : view === "tag" ? library?.notes.filter((note) => note.tags.includes(id)) ?? [] : library?.notes ?? [];
  const back = from && /^\?(view=folder|view=tag|view=all|view=recent)(?:&|$)/.test(from) ? `${knowledgePath}${from}` : knowledgePath;
  const siblings = entry && library ? library.notes.filter((note) => note.folderId === entry.folderId) : [];
  // Demos of the folder come from its Laboratory page, so they stay reachable from every page.
  const labEntry = siblings.find((note) => note.id.endsWith("/laboratory"));
  useEffect(() => {
    if (!labEntry || !dockOpen) { if (!labEntry) setDockDemos((prev) => prev.length ? [] : prev); return; }
    let live = true;
    loadNote(labEntry).then((lab) => { if (live) setDockDemos((prev) => prev.length === lab.demos.length && prev.every((d, i) => d.id === lab.demos[i]!.id) ? prev : lab.demos); }).catch(() => { if (live) setDockDemos([]); });
    return () => { live = false; };
  }, [labEntry?.id, dockOpen]);
  const dockVisible = dockOpen && !!documentModel && dockDemos.length > 0;
  useEffect(() => { try { localStorage.setItem(`${dockStorageKey}-open`, dockOpen ? "1" : "0"); } catch { /* storage unavailable */ } }, [dockOpen]);
  const contextTitle = view === "note" || view === "local" ? activeNote?.title ?? "Library" : view === "folder" ? trail?.at(-1)?.name ?? "Folder" : view === "tag" ? `#${id}` : ({ home: "Library", all: "All notes", recent: "Recently opened", tags: "Tags", guide: "Petunjuk membaca" }[view] ?? "Library");
  const readerBase = view === "local" ? href({ view: "local", id }) : noteHref(id, from);
  const activeReaderPage = documentModel?.targets.get(fragment) ?? documentModel?.pages[0]?.id;
  const activePage = documentModel?.pages.find((page) => page.id === activeReaderPage);
  const contentsLinks = documentModel?.headings ?? [];
  const activeContentsTarget = fragment || activePage?.headings[0]?.id;
  const librarySectionLinks = [...(knowledgeMap ? ["Knowledge map"] : []), "Recent", "Folders", "Tags"].map((title) => ({ id: `library-${title.toLowerCase().replace(/\s+/g, "-")}`, title }));
  function intercept(event: MouseEvent<HTMLDivElement>) {
    if (!plainClick(event)) return;
    const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
    const url = new URL(anchor.href);
    if (url.origin === location.origin && url.pathname === knowledgePath) { event.preventDefault(); navigate(`${url.pathname}${url.search}${url.hash}`); }
  }
  async function uploadLocal(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      const { saveLocalFile } = await import("./local-upload");
      const localId = await saveLocalFile(file);
      setLocalNotes(await listLocalNotes());
      navigate(href({ view: "local", id: localId }));
    } catch (failure) { setError(failure instanceof Error ? failure.message : "This file could not be added."); }
    if (fileRef.current) fileRef.current.value = "";
  }
  const noteLoading = view === "note" && entry && noteState?.id === entry.id && noteState.state.status === "loading";
  const noteFailed = view === "note" && entry && noteState?.id === entry.id && noteState.state.status === "error";
  return <div className={`app ${contentsOpen && documentModel ? "" : "toc-closed"}${dockVisible ? " dock-open" : ""} library-app horus-theme${focus ? " library-focus" : ""}`} data-theme={theme} style={{ "--horus-reading-max": `${readingWidth}px`, "--horus-reading-measure": "none", "--dock-width": `${dockWidth}px` } as CSSProperties} onClick={intercept}>
    <a className="skip-link" href="#library-main">Skip to content</a>
    <ViewerChrome contextTitle={contextTitle} brandHref={knowledgePath} brandLabel="Horus library" brandControl={<KnowledgeSwitcher />}
      search={<ViewerSearch id="library-search" label="Search notes" ref={searchContainer} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }} onClear={search ? () => { setSearch(""); searchRef.current?.focus(); } : undefined} inputProps={{ ref: searchRef, placeholder: "Search notes…", value: search, onFocus: () => setSearchOpen(true), onChange: (event) => { setSearch(event.target.value); setSearchOpen(true); }, "aria-controls": searchOpen && search.trim() ? "library-search-results" : undefined, autoComplete: "off" }}>
        {searchOpen && search.trim() && <div className="search-results library-results" id="library-search-results">
          {!index || index.status === "loading" ? <p role="status">Loading search…</p> : index.status === "error" ? <p role="alert">{index.message} <Button onClick={startIndex}>Try again</Button></p> : <><p role="status">{results.length ? `${results.length} matching ${results.length === 1 ? "note" : "notes"}` : `No notes match “${search}”. Try a title, phrase or tag.`}</p>{results.slice(0, 30).map((result) => <a key={result.id} href={noteHref(result.id, view === "note" ? from : location.search)}>{result.title}<small>{result.tags.join(", ") || "No tags"}</small></a>)}{results.length > 30 && <p>Showing the first 30 matches. Add another word to narrow your search.</p>}</>}
        </div>}
      </ViewerSearch>}
      actions={<ViewerActions theme={theme} themeInDisplay showPrint={!!documentModel} onThemeToggle={() => setTheme(theme === "light" ? "dark" : "light")} settings={<><label className="reading-width"><span>Reading width <small id="reading-width-help">480–1300 px</small></span><TextInput type="number" min={480} max={1300} step={1} inputMode="numeric" value={widthInput} aria-describedby="reading-width-help" onChange={(event) => { const value = event.target.value; setWidthInput(value); if (value && Number.isFinite(Number(value))) setReadingWidth(Math.max(480, Math.min(1300, Math.round(Number(value))))); }} onBlur={() => setWidthInput(String(readingWidth))} /></label>{activeNote ? <><label className="page-mode"><span>One section per page</span><Switch checked={paged} onChange={(event) => setPaged(event.target.checked)} /></label><label className="page-mode"><span>Mode lengkap</span><Switch checked={fullMode} onChange={(event) => setFullMode(event.target.checked)} /></label></> : <p>Reading preferences apply when you open a note.</p>}{view !== "guide" && <a className="reading-guide-link" href={href({ view: "guide", from: location.search })} onClick={(event) => { event.currentTarget.closest("details")!.open = false; }}>Petunjuk membaca</a>}{documentModel && <Button onClick={() => { setContentsOpen(false); setFocus(true); }}>Focus mode</Button>}</>} />}>
      {documentModel && activeNote ? <ViewerNavigation label="Material navigation"
        leading={<Button className="toc-toggle" onClick={() => setContentsOpen(!contentsOpen)} aria-label={contentsOpen ? "Hide contents" : "Show contents"} aria-controls="note-contents" aria-expanded={contentsOpen}><List aria-hidden /><span>Contents</span></Button>}
        trailing={labEntry ? <Button className="dock-toggle" onClick={() => setDockOpen(!dockOpen)} aria-label={dockOpen ? "Hide demonstrations" : "Show demonstrations"} aria-controls="demo-dock" aria-expanded={dockVisible}><Flask aria-hidden /><span>Demo</span></Button> : <span />}>
        {(siblings.length > 1 ? siblings : []).map((note) => <TabLink className="route-tab" key={note.id} tone="blue" href={note.id === id ? `${readerBase}${fragment ? `#${fragment}` : ""}` : noteHref(note.id, from)} aria-current={note.id === id ? "page" : undefined}>{note.title}</TabLink>)}
      </ViewerNavigation> : view !== "home" && view !== "folder" && <ViewerNavigation label="Library navigation"
        leading={<TabLink className="toc-toggle" href={knowledgePath} aria-label="Return to library"><List aria-hidden /><span>Library</span></TabLink>}
        trailing={<span />}>{librarySectionLinks.map((section) => <TabLink className="route-tab" key={section.id} tone="blue" href={`${knowledgePath}#${section.id}`} aria-current={fragment === section.id ? "location" : undefined}>{section.title}</TabLink>)}</ViewerNavigation>}
    </ViewerChrome>
    {documentModel && <><aside id="note-contents" className={`package-rail${contentsOpen ? " open" : ""}`} aria-label="Contents" inert={!contentsOpen ? true : undefined}>
      <div className="rail-heading"><h2>Contents</h2><button type="button" onClick={() => setContentsOpen(false)} aria-label="Close contents"><X aria-hidden /></button></div>
      <h3 className="rail-group">Daftar isi</h3>
      <nav className="rail-outline" aria-label="Note contents">{contentsLinks.length ? contentsLinks.map((section) => <a key={section.id} className={section.level > 1 ? "rail-subheading" : undefined} data-level={section.level} href={`${readerBase}#${section.id}`} aria-current={section.id === activeContentsTarget ? "location" : undefined} onClick={() => { if (isNarrowScreen()) setContentsOpen(false); }}>{section.title}</a>) : <p className="rail-empty">No headings in this note.</p>}</nav>
      {siblings.length > 1 && <><h3 className="rail-group">Daftar halaman</h3><nav className="rail-outline rail-pages" aria-label="Folder pages">{siblings.map((note) => <a key={note.id} href={noteHref(note.id, from)} aria-current={note.id === id ? "page" : undefined} onClick={() => { if (isNarrowScreen()) setContentsOpen(false); }}>{note.title}</a>)}</nav></>}
    </aside>{contentsOpen && <button className="scrim" onClick={() => setContentsOpen(false)} aria-label="Close contents overlay" />}</>}
    <main className="viewer library-main" id="library-main" ref={mainRef} tabIndex={-1}>
      {focus && <Button className="library-exit-focus" onClick={() => setFocus(false)}>Exit focus mode</Button>}
      {error && <div className="library-notice" role="alert"><p>{error}</p><Button onClick={() => setError("")}>Dismiss</Button></div>}
      {manifest.status === "loading" ? <p role="status">Opening your library…</p> : manifest.status === "error" ? <div className="library-notice" role="alert"><p>{manifest.message}</p><Button onClick={() => setAttempt(attempt + 1)}>Try again</Button></div> : view === "home" ? <>
        <h1>Your library</h1><p className="library-description">A quiet place for your notes. Pick up where you left off.</p>
        {knowledgeMap && <Section title="Knowledge map">
          <Suspense fallback={<p role="status">Loading the knowledge map…</p>}><KnowledgeMap data={knowledgeMap} theme={theme} noteHref={(noteId) => noteHref(noteId)} /></Suspense>
        </Section>}
        <Section title="Recent" count={recent.length} more={recent.length > 3 ? href({ view: "recent" }) : undefined}>{recent.length ? <div className="library-grid">{recent.slice(0, 3).map((note) => <NoteCard key={note.id} entry={note} from="" />)}</div> : <div className="library-empty"><p>No reading history yet. Open a note to find it here next time.</p></div>}</Section>
        <Section title="Folders" count={manifest.value.folders.length}><div className="library-grid">{manifest.value.folders.map((folder) => <FolderCard key={folder.id} folder={folder} folders={manifest.value.folders} />)}</div></Section>
        <Section title="Tags" count={tags.length} more={tags.length > 6 ? href({ view: "tags" }) : undefined}>{tags.length ? <div className="library-grid">{tags.slice(0, 6).map((tag) => <LibraryCard key={tag} href={href({ view: "tag", id: tag })} metadata="Tag" title={`#${tag}`} icon={<Tag size={52} weight="light" aria-hidden />} footer={`${tagCount(tag)} notes`} />)}</div> : <p className="library-empty">Tags from your notes appear here.</p>}</Section>
        <Section title="On this device" subtitle="Private drafts stay in this browser. They are never published or searched."><div className="library-actions"><input ref={fileRef} type="file" accept=".md,text/markdown" hidden aria-label="Choose a Markdown file" onChange={(event) => void uploadLocal(event.target.files?.[0])} /><Button onClick={() => fileRef.current?.click()}><UploadSimple aria-hidden /> Open a Markdown file</Button></div>{!!localNotes.length && <div className="library-grid">{localNotes.map((note) => <LibraryCard key={note.id} href={href({ view: "local", id: note.id })} metadata="On this device" title={note.title} icon={<FileText size={56} weight="light" aria-hidden />} footer={note.filename} />)}</div>}</Section>
      </> : view === "folder" ? trail ? <FolderPage trail={trail} manifest={manifest.value} collectionView={collectionView} setCollectionView={setCollectionView} /> : <Missing /> : view === "note" ? !entry ? <Missing /> : noteLoading ? <p role="status">Opening note…</p> : noteFailed ? <div className="library-notice" role="alert"><p>This note could not be loaded.</p><Button onClick={() => setAttempt(attempt + 1)}>Try again</Button></div> : activeNote && documentModel ? <>
        <div className="library-reader-context"><a href={back}><ArrowLeft aria-hidden /> Back to {back === knowledgePath ? "library" : "collection"}</a></div>
        <NoteReader key={activeNote.id} note={activeNote} current={current} base={readerBase} paged={paged} fullMode={fullMode} documentModel={documentModel} onDemo={openDemo} />
      </> : null : view === "local" ? localNote && activeNote && documentModel ? <>
        <div className="library-reader-context"><a href={knowledgePath}><ArrowLeft aria-hidden /> Back to library</a><p>This note is on this device only.</p></div>
        <NoteReader key={activeNote.id} note={activeNote} current={current} base={readerBase} paged={paged} fullMode={fullMode} documentModel={documentModel} onDemo={openDemo} />
      </> : <Missing /> : view === "guide" ? <ReadingGuide back={`${knowledgePath}${from.startsWith("?") ? from : ""}`} /> : view === "tags" ? <>
        <a href={knowledgePath}>← Library</a><h1>Tags</h1><div className="library-grid">{tags.map((tag) => <LibraryCard key={tag} href={href({ view: "tag", id: tag })} metadata="Tag" title={`#${tag}`} icon={<Tag size={52} weight="light" aria-hidden />} footer={`${tagCount(tag)} notes`} />)}</div>{!tags.length && <p>No tags yet.</p>}
      </> : ["all", "recent", "tag"].includes(view) ? <>
        <a href={knowledgePath}>← Library</a><h1>{view === "all" ? "All notes" : view === "recent" ? "Recently opened" : `#${id}`}</h1><p className="library-description">{collectionNotes.length} {collectionNotes.length === 1 ? "note" : "notes"}{view === "recent" ? " · Most recently opened first" : ""}</p>
        <ViewToggle view={collectionView} onChange={setCollectionView} /><div className={`library-grid${collectionView === "list" ? " library-list" : ""}`}>{collectionNotes.map((note) => <NoteCard key={note.id} entry={note} from={location.search} />)}</div>{!collectionNotes.length && <p className="library-empty">{view === "recent" ? "Open a note to start your reading history." : view === "tag" ? "No notes use this tag." : "No notes here yet."}</p>}
      </> : <Missing />}
    </main>
    {dockVisible && <DemoDock demos={dockDemos} activeId={dockDemoId} onSelect={setDockDemoId} width={dockWidth} setWidth={setDockWidth} onClose={() => setDockOpen(false)} />}
  </div>;
}

function Missing() { return <><h1>We couldn’t find that page</h1><p>The note or folder may not be published.</p><a href={knowledgePath}>Return to your library</a></>; }

function ReadingGuide({ back }: { back: string }) {
  return <><div className="library-reader-context"><a href={back}><ArrowLeft aria-hidden /> Kembali</a></div><SideNoteArticle className="reference-viewer horus-reading" lang="id">{renderShowcase(readingGuide)}</SideNoteArticle></>;
}

function NoteReader({ note, current, base, paged, fullMode, documentModel, onDemo }: { note: NoteData; current: string; base: string; paged: boolean; fullMode: boolean; documentModel: ReaderDocument; onDemo: (id: string) => void }) {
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
  const activePage = documentModel.pages.find((page) => page.id === documentModel.targets.get(fragment)) ?? documentModel.pages[0]!;
  const pageIndex = documentModel.pages.indexOf(activePage);
  useLayoutEffect(() => {
    if (!fragment) return;
    const target = document.getElementById(fragment);
    if (target) {
      let parent: HTMLElement | null = target;
      while (parent) { if (parent instanceof HTMLDetailsElement) parent.open = true; parent = parent.parentElement; }
      target.scrollIntoView({ block: "start", behavior: "instant" }); target.tabIndex = -1; target.focus({ preventScroll: true });
    }
  }, [fragment, paged]);
  function handleContentLink(event: MouseEvent<HTMLDivElement>) {
    if (!plainClick(event)) return;
    const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    const link = anchor?.getAttribute("href") ?? "";
    if (!link.startsWith("#")) return;
    event.preventDefault(); event.stopPropagation();
    if (link.startsWith("#missing-note-")) { setMissing(decodeFragment(link.slice(14))); return; }
    const raw = decodeFragment(link.slice(1));
    const target = !documentModel.targets.has(raw) && documentModel.targets.has(`user-content-${raw}`) ? `user-content-${raw}` : raw;
    // A demo link opens the panel and leaves the reader on the current page.
    if (note.demos.some((demo) => demo.id === target)) { setMissing(""); onDemo(target); return; }
    if (!documentModel.targets.has(target)) { setMissing("This section is not available in the note."); return; }
    setMissing(""); navigate(`${base}${target === raw ? link : `#${target}`}`);
  }
  return <div className="library-print-content">
    {missing && <div className="library-notice" role="alert">{missing}. Check the link, or publish the target note.<Button onClick={() => setMissing("")}>Dismiss</Button></div>}
    {note.warnings.length > 0 && <div className="library-notice" role="status">{note.warnings.join(" ")}</div>}
    <SideNoteArticle className="reference-viewer horus-reading" onClick={handleContentLink}>
      <div className="material-content" data-reading-mode={paged ? "pages" : "all"}>
        {(paged && !printing ? [activePage] : documentModel.pages).map((page) => <Fragment key={page.id}><ReaderPage page={page} memoryKey={`${note.id}:${page.id}`} fullMode={fullMode} /></Fragment>)}
        {paged && !printing && <ViewerPager label="Section navigation" announce previous={{ disabled: pageIndex === 0, onClick: () => navigate(`${base}#${documentModel.pages[pageIndex - 1]!.id}`), children: "← Previous" }} next={{ disabled: pageIndex === documentModel.pages.length - 1, onClick: () => navigate(`${base}#${documentModel.pages[pageIndex + 1]!.id}`), children: "Next →" }}>Page {pageIndex + 1} of {documentModel.pages.length}　 Chapter {activePage.title}</ViewerPager>}
      </div>
    </SideNoteArticle>
  </div>;
}
