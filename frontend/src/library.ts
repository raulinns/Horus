import { parseDocument } from "yaml";
import { bundledFolders, bundledNotes } from "./bundled-content";

export const folderSections = ["guide", "material", "laboratory", "question-map", "gallery", "sources"] as const;
export type FolderSection = typeof folderSections[number];

export interface Note {
  id: string;
  title: string;
  filename: string;
  markdown: string;
  body: string;
  frontmatter: string;
  tags: string[];
  folder: string;
  importedAt: number;
  openedAt: number;
  sourceUrl?: string;
  folderSection: FolderSection;
}
export interface Folder { id: string; name: string }
export interface Library { notes: Note[]; folders: Folder[]; bundledOnly?: boolean; sbdVersion?: number; contentVersions?: Record<string, number> }
export const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function safeSource(value: unknown): string | undefined {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "obsidian:") return url.href;
  } catch { return; }
}

export function parseNote(markdown: string, filename: string, folder = "", id: string = crypto.randomUUID()): Note {
  if (!/\.md$/i.test(filename)) throw new Error("Choose a Markdown (.md) file.");
  if (!markdown.trim()) throw new Error("This file is empty. Choose a note with content.");
  if (markdown.includes("\0")) throw new Error("This file contains binary data, not Markdown text.");
  const parts = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(markdown);
  let metadata: Record<string, unknown> = {};
  if (parts) {
    const document = parseDocument(parts[1]!, { uniqueKeys: true });
    if (document.errors.length) throw new Error("Invalid YAML frontmatter. Fix the metadata and upload again.");
    const parsed: unknown = document.toJS({ maxAliasCount: 20 });
    if (parsed !== null && (typeof parsed !== "object" || Array.isArray(parsed))) throw new Error("Frontmatter must contain named fields.");
    metadata = parsed as Record<string, unknown> ?? {};
  } else if (/^\uFEFF?---\r?\n/.test(markdown)) throw new Error("Frontmatter is missing its closing --- line.");
  const body = parts?.[2] ?? markdown;
  const title = typeof metadata.title === "string" && metadata.title.trim() ? metadata.title.trim() : /^#\s+(.+)$/m.exec(body)?.[1]?.trim() || filename.replace(/\.md$/i, "");
  const rawTags = Array.isArray(metadata.tags) ? metadata.tags : typeof metadata.tags === "string" ? metadata.tags.split(/[,\s]+/) : [];
  const tags = [...new Set(rawTags.filter((tag): tag is string => typeof tag === "string").map((tag) => tag.replace(/^#/, "").trim()).filter(Boolean))];
  const folderSection = metadata.folder_section ?? "material";
  if (typeof folderSection !== "string" || !folderSections.includes(folderSection as FolderSection)) throw new Error(`folder_section must be one of: ${folderSections.join(", ")}.`);
  return { id, title, filename, markdown, body, frontmatter: parts?.[1] ?? "", tags, folder, importedAt: Date.now(), openedAt: 0, sourceUrl: safeSource(metadata.source_url ?? metadata.source), folderSection: folderSection as FolderSection };
}

export const noteFolderSection = (note: Note): FolderSection => note.folderSection ?? "material";
export const noteH1 = (note: Note): string => /^#\s+(.+)$/m.exec(note.body)?.[1]?.trim() || note.title;

export function initialLibrary(): Library {
  return addBundledContent({ folders: [], notes: [], bundledOnly: true });
}

// Bundled folders that were renamed; their saved copies would otherwise stay in old browser libraries.
const retiredBundledFolders = new Set(["sbd-if3140", "if3170-decision-tree-knn"]);

export function addBundledContent(library: Library): Library {
  if (!library.bundledOnly) {
    // One-time cleanup: keep only bundled folders and their notes (drops every other folder, such as the retired Examples and Garden, with its notes and tags; unfiled notes stay).
    const bundledIds = new Set(bundledFolders.map((folder) => folder.id));
    library = { ...library, bundledOnly: true, folders: library.folders.filter((folder) => bundledIds.has(folder.id)), notes: library.notes.filter((note) => !note.folder || bundledIds.has(note.folder)) };
  }
  if (library.folders.some((folder) => retiredBundledFolders.has(folder.id)) || library.notes.some((note) => retiredBundledFolders.has(note.folder))) {
    library = { ...library, folders: library.folders.filter((folder) => !retiredBundledFolders.has(folder.id)), notes: library.notes.filter((note) => !retiredBundledFolders.has(note.folder)) };
  }
  const updates = new Set(bundledFolders.filter((folder) => (library.contentVersions?.[folder.id] ?? 0) < folder.version).map((folder) => folder.id));
  if (!updates.size) return library;
  const folders = [...library.folders];
  const notes = [...library.notes];
  const versions = { ...library.contentVersions };
  for (const folder of bundledFolders) {
    if (!updates.has(folder.id)) continue;
    const folderIndex = folders.findIndex((item) => item.id === folder.id);
    if (folderIndex < 0) folders.push({ id: folder.id, name: folder.name });
    else folders[folderIndex] = { ...folders[folderIndex]!, name: folder.name };
    versions[folder.id] = folder.version;
  }
  // Note IDs derive from filenames, so a renamed bundled file would otherwise leave its old note behind.
  const bundledIds = new Set(bundledNotes.map((bundled) => bundled.id));
  for (let index = notes.length - 1; index >= 0; index--) if (updates.has(notes[index]!.folder) && !bundledIds.has(notes[index]!.id)) notes.splice(index, 1);
  for (const bundled of bundledNotes) {
    if (!updates.has(bundled.folderId)) continue;
    const index = notes.findIndex((note) => note.id === bundled.id || (note.folder === bundled.folderId && note.filename === bundled.filename && note.markdown === bundled.markdown));
    if (index < 0) notes.push({ ...parseNote(bundled.markdown, bundled.filename, bundled.folderId, bundled.id), importedAt: 0, folderSection: bundled.section });
    else if (notes[index]!.id === bundled.id) {
      const existing = notes[index]!;
      notes[index] = {
        ...parseNote(bundled.markdown, bundled.filename, bundled.folderId, bundled.id),
        importedAt: existing.importedAt,
        openedAt: existing.openedAt,
        folderSection: bundled.section,
      };
    } else if (notes[index]!.folderSection !== bundled.section) notes[index] = { ...notes[index]!, folderSection: bundled.section };
  }
  return { ...library, folders, notes, contentVersions: versions, sbdVersion: versions["if3140-sistem-basis-data"] ?? library.sbdVersion };
}

export const addSbd = addBundledContent;

export function searchNotes(library: Library, query: string): Note[] {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return library.notes.filter((note) => {
    const haystack = [note.title, note.markdown, note.filename, ...note.tags, library.folders.find((folder) => folder.id === note.folder)?.name ?? ""].join(" ").toLocaleLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

let database: Promise<IDBDatabase> | undefined;
function openDatabase() {
  if (!database) database = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("horus-library", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("library");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { database = undefined; reject(request.error); };
    request.onblocked = () => { database = undefined; reject(new Error("Close other Horus tabs and try again.")); };
  });
  return database;
}

export async function changeLibrary(change: (library: Library) => Library = (library) => library): Promise<Library> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("library", "readwrite");
    const store = transaction.objectStore("library");
    const request = store.get("current");
    let result: Library;
    request.onsuccess = () => {
      try { result = change(request.result ? addBundledContent(request.result) : initialLibrary()); store.put(result, "current"); }
      catch (error) { transaction.abort(); reject(error); }
    };
    transaction.oncomplete = () => resolve(result);
    transaction.onabort = transaction.onerror = () => reject(transaction.error ?? new Error("Storage is unavailable."));
  });
}

export function addNotes(library: Library, notes: Note[]): Library {
  if (notes.some((note) => note.folder && !library.folders.some((folder) => folder.id === note.folder))) throw new Error("The destination folder no longer exists.");
  if (notes.some((note, index) => [...library.notes, ...notes.slice(0, index)].some((existing) => existing.markdown === note.markdown))) throw new Error("A selected note is already in your library. Remove the duplicate and try again.");
  return { ...library, notes: [...library.notes, ...notes] };
}
