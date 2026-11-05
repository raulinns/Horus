import { parseDocument } from "yaml";
import showcase from "./showcase.md?raw";
import readingExample from "./example-reading.md?raw";
import gardenExample from "./example-garden.md?raw";
import sbdIntroduction from "./sbd/01-pengantar.md?raw";
import sbdStorage from "./sbd/02-storage-indeks.md?raw";
import sbdPerformance from "./sbd/03-performance-tuning.md?raw";
import sbdSql from "./sbd/04-query-sql.md?raw";
import sbdTransactions from "./sbd/05-transaksi.md?raw";
import sbdConcurrency from "./sbd/06-concurrency.md?raw";
import sbdGuide from "./sbd/GUIDE.md?raw";
import sbdLabs from "./sbd/LABS.md?raw";
import sbdQuestionMap from "./sbd/QUESTION_MAP.md?raw";
import sbdGallery from "./sbd/GALLERY.md?raw";
import sbdSources from "./sbd/SOURCES.md?raw";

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
export interface Library { notes: Note[]; folders: Folder[]; examplesVersion?: number; sbdVersion?: number }
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
const SBD_VERSION = 6;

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
  return addSbd(addExamples({ folders: [{ id: "examples", name: "Examples" }], notes: [{ ...parseNote(showcase, "markdown-extended-syntax-test.md", "examples", "showcase"), importedAt: 0 }] }));
}

export function addSbd(library: Library): Library {
  if ((library.sbdVersion ?? 0) >= SBD_VERSION) return library;
  const folder = "sbd-if3140";
  const folders = library.folders.some((item) => item.id === folder) ? library.folders : [...library.folders, { id: folder, name: "Sistem Basis Data" }];
  const notes = [...library.notes];
  const seeded: Array<[id: string, filename: string, markdown: string, section: FolderSection]> = [
    ["sbd-01", "01-pengantar.md", sbdIntroduction, "material"],
    ["sbd-02", "02-storage-indeks.md", sbdStorage, "material"],
    ["sbd-03", "03-performance-tuning.md", sbdPerformance, "material"],
    ["sbd-04", "04-query-sql.md", sbdSql, "material"],
    ["sbd-05", "05-transaksi.md", sbdTransactions, "material"],
    ["sbd-06", "06-concurrency.md", sbdConcurrency, "material"],
    ["sbd-guide", "GUIDE.md", sbdGuide, "guide"],
    ["sbd-laboratory", "LABS.md", sbdLabs, "laboratory"],
    ["sbd-question-map", "QUESTION_MAP.md", sbdQuestionMap, "question-map"],
    ["sbd-gallery", "GALLERY.md", sbdGallery, "gallery"],
    ["sbd-sources", "SOURCES.md", sbdSources, "sources"],
  ];
  for (const [id, filename, markdown, section] of seeded) {
    const index = notes.findIndex((note) => note.id === id || (note.folder === folder && note.filename === filename && note.markdown === markdown));
    if (index < 0) notes.push({ ...parseNote(markdown, filename, folder, id), importedAt: 0, folderSection: section });
    else if (notes[index]!.id === id) {
      const existing = notes[index]!;
      notes[index] = {
        ...parseNote(markdown, filename, folder, id),
        importedAt: existing.importedAt,
        openedAt: existing.openedAt,
        folderSection: section,
      };
    } else if (notes[index]!.folderSection !== section) notes[index] = { ...notes[index]!, folderSection: section };
  }
  return { ...library, folders, notes, sbdVersion: SBD_VERSION };
}

export function addExamples(library: Library): Library {
  if (library.examplesVersion === 1) return library;
  const folders = [...library.folders];
  const notes = [...library.notes];
  const examplesFolder = folders.find((folder) => folder.id === "examples");
  let gardenFolder = folders.find((folder) => folder.id === "example-garden-folder");
  if (!gardenFolder) { gardenFolder = { id: "example-garden-folder", name: "Garden" }; folders.push(gardenFolder); }
  const examples = [
    ...(examplesFolder ? [parseNote(readingExample, "reading-notes.md", examplesFolder.id, "example-reading")] : []),
    parseNote(gardenExample, "small-garden.md", gardenFolder.id, "example-garden"),
  ];
  for (const note of examples) if (!notes.some((existing) => existing.id === note.id || existing.markdown === note.markdown)) notes.push({ ...note, importedAt: 0 });
  return { ...library, folders, notes, examplesVersion: 1 };
}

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
      try { result = change(request.result ? addSbd(addExamples(request.result)) : initialLibrary()); store.put(result, "current"); }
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
