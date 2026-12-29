import type { FolderNode, Manifest, NoteData, NoteEntry, SearchEntry } from "./content-types";
import type { KnowledgeMapData } from "./knowledge-map-model";

const base = (import.meta.env.VITE_CONTENT_BASE as string | undefined) ?? "/content";
export const LARGE_SOURCE_BYTES = 10 * 1024 * 1024;

async function getJson<T>(path: string): Promise<T> {
  let response = await fetch(`${base}/${path}`);
  // Vercel sends the one-year cache header of hashed files with a 404 too, so the browser may repeat an old 404.
  if (response.status === 404) response = await fetch(`${base}/${path}`, { cache: "reload" });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json() as Promise<T>;
}
// A failed request is forgotten so a retry can run again.
function once<T>(cache: Map<string, Promise<T>>, key: string, load: () => Promise<T>) {
  let promise = cache.get(key);
  if (!promise) { promise = load(); cache.set(key, promise); promise.catch(() => cache.delete(key)); }
  return promise;
}
const manifests = new Map<string, Promise<Manifest>>();
export const loadManifest = () => once(manifests, "m", () => getJson<Manifest>("manifest.json"));
const notes = new Map<string, Promise<NoteData>>();
export const loadNote = (entry: NoteEntry) => once(notes, entry.id, () => getJson<NoteData>(entry.file));
const indexes = new Map<string, Promise<SearchEntry[]>>();
export const loadSearchIndex = () => once(indexes, "s", () => getJson<SearchEntry[]>("search-index.json"));
const maps = new Map<string, Promise<KnowledgeMapData | null>>();
/** The knowledge map is optional: a content tree without _knowledge-map/graph.json has none (null). Other failures reject. */
export const loadKnowledgeMap = () => once(maps, "k", async () => {
  const response = await fetch(`${base}/knowledge-map.json`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`knowledge-map.json: HTTP ${response.status}`);
  const map = await response.json().catch(() => null) as KnowledgeMapData | null; // a server may answer with its index page
  return Array.isArray(map?.courses) ? map : null;
});

export function findFolder(folders: FolderNode[], id: string, trail: FolderNode[] = []): FolderNode[] | undefined {
  for (const folder of folders) {
    const here = [...trail, folder];
    if (folder.id === id) return here;
    const found = findFolder(folder.children, id, here);
    if (found) return found;
  }
}

export const formatSize = (bytes: number) => bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} kB`;

/** Heading id rule shared with the Go build; shared/link-contract.json holds the cases. */
export const headingSlug = (value: string) => value.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-");
/** Link names compare by base name without `.md`, in lower case, as the Go build does. */
export const linkKey = (target: string) => (target.split("/").at(-1) ?? target).replace(/\.md$/i, "").toLowerCase();
