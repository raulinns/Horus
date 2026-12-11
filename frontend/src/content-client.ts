import type { FolderNode, Manifest, NoteData, NoteEntry, SearchEntry } from "./content-types";
import type { KnowledgeMapData } from "./knowledge-map-model";
import { fixedTopFolders } from "./content-types";

const base = (import.meta.env.VITE_CONTENT_BASE as string | undefined) ?? "/content";
export const LARGE_SOURCE_BYTES = 10 * 1024 * 1024;

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${base}/${path}`);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json() as Promise<T>;
}
// A failed request is forgotten so a retry can run again.
function once<T>(cache: Map<string, Promise<T>>, key: string, load: () => Promise<T>) {
  let promise = cache.get(key);
  if (!promise) { promise = load(); cache.set(key, promise); promise.catch(() => cache.delete(key)); }
  return promise;
}
const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
/** Semester 1-8 and Extracurricular are always listed, even when the build wrote no folder for them. */
export function withFixedFolders(folders: FolderNode[]): FolderNode[] {
  const byName = new Map(folders.map((folder) => [folder.name, folder]));
  const fixed = fixedTopFolders.map((name) => byName.get(name) ?? { id: slug(name), name, kind: name === "Extracurricular" ? "extracurricular" as const : "semester" as const, noteCount: 0, children: [] });
  return [...fixed, ...folders.filter((folder) => !fixedTopFolders.includes(folder.name as typeof fixedTopFolders[number]))];
}

const manifests = new Map<string, Promise<Manifest>>();
export const loadManifest = () => once(manifests, "m", async () => { const manifest = await getJson<Manifest>("manifest.json"); return { ...manifest, folders: withFixedFolders(manifest.folders) }; });
const notes = new Map<string, Promise<NoteData>>();
export const loadNote = (entry: NoteEntry) => once(notes, entry.id, () => getJson<NoteData>(entry.file));
const indexes = new Map<string, Promise<SearchEntry[]>>();
export const loadSearchIndex = () => once(indexes, "s", () => getJson<SearchEntry[]>("search-index.json"));
const maps = new Map<string, Promise<KnowledgeMapData | null>>();
/** The knowledge map is optional: a content tree without _knowledge-map/graph.json has none (null). */
export const loadKnowledgeMap = () => once(maps, "k", () => getJson<KnowledgeMapData>("knowledge-map.json").then((map) => Array.isArray(map?.courses) ? map : null, () => null));

export function findFolder(folders: FolderNode[], id: string, trail: FolderNode[] = []): FolderNode[] | undefined {
  for (const folder of folders) {
    const here = [...trail, folder];
    if (folder.id === id) return here;
    const found = findFolder(folder.children, id, here);
    if (found) return found;
  }
}

export function searchIndex(index: SearchEntry[], query: string): SearchEntry[] {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return index.filter((entry) => { const haystack = [entry.title, ...entry.headings, ...entry.tags, entry.text].join(" ").toLocaleLowerCase(); return terms.every((term) => haystack.includes(term)); });
}

export const formatSize = (bytes: number) => bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} kB`;

/** Heading id rule shared with the Go build; shared/link-contract.json holds the cases. */
export const headingSlug = (value: string) => value.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-");
/** Link names compare by base name without `.md`, in lower case, as the Go build does. */
export const linkKey = (target: string) => (target.split("/").at(-1) ?? target).replace(/\.md$/i, "").toLowerCase();
