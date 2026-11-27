import type { FolderSection } from "./library";
import type { DemoModule } from "./demo-kit";
import { orderByManifest } from "./folder-support";

type FolderManifest = {
  id: string;
  name: string;
  version: number;
  noteIdPrefix?: string;
  order?: { materials?: string[]; demos?: string[] };
};

export type BundledNote = {
  folderId: string;
  folderName: string;
  folderVersion: number;
  id: string;
  filename: string;
  markdown: string;
  section: FolderSection;
};

export type BundledDemo = {
  id: string;
  filename: string;
  title: string;
  module: DemoModule;
};

const manifests = import.meta.glob<FolderManifest>("@knowledge-content/*/folder.json", { eager: true, import: "default" });
const supportFiles = import.meta.glob<string>("@knowledge-content/*/{guide,laboratory,question-map,gallery,sources}.md", { eager: true, query: "?raw", import: "default" });
const materialFiles = import.meta.glob<string>("@knowledge-content/*/materials/*.md", { eager: true, query: "?raw", import: "default" });
const demoFiles = import.meta.glob<DemoModule>("@knowledge-content/*/demos/*.js", { eager: true });
const assetFiles = import.meta.glob<string>("@knowledge-content/*/{diagrams,sources}/**/*.{svg,png,jpg,jpeg,gif,webp}", { eager: true, query: "?no-inline", import: "default" });
const svgFiles = import.meta.glob<string>("@knowledge-content/*/{diagrams,sources}/**/*.svg", { eager: true, query: "?raw", import: "default" });

const folderFromPath = (path: string) => /\/knowledge\/([^/]+)\//.exec(path)?.[1] ?? "";
const filenameFromPath = (path: string) => path.split("/").at(-1) ?? "";
const stem = (filename: string) => filename.replace(/\.[^.]+$/, "");
const supportSections: Record<string, FolderSection> = {
  "guide.md": "guide",
  "laboratory.md": "laboratory",
  "question-map.md": "question-map",
  "gallery.md": "gallery",
  "sources.md": "sources",
};
const supportOrder: FolderSection[] = ["guide", "material", "laboratory", "question-map", "gallery", "sources"];

const manifestByFolder = new Map(
  Object.entries(manifests)
    .map(([path, manifest]) => [folderFromPath(path), manifest] as const)
    .filter(([folderId, manifest]) => folderId && !folderId.startsWith("_") && manifest.id === folderId),
);

function noteId(manifest: FolderManifest, filename: string) {
  return `${manifest.noteIdPrefix ?? manifest.id}-${stem(filename)}`;
}

export const bundledFolders = [...manifestByFolder.values()]
  .map(({ id, name, version }) => ({ id, name, version }))
  .sort((left, right) => left.id.localeCompare(right.id));

const materialOrder = new Map<string, Map<string, number>>();
export const bundledOrderWarnings: string[] = [];
for (const [folderId, manifest] of manifestByFolder) {
  const names = Object.keys(materialFiles).filter((path) => folderFromPath(path) === folderId).map(filenameFromPath);
  const { ordered, warnings } = orderByManifest(names, manifest.order?.materials, folderId, "materials");
  materialOrder.set(folderId, new Map(ordered.map((name, index) => [name, index])));
  bundledOrderWarnings.push(...warnings);
}
export const materialRank = (folderId: string, filename: string) => materialOrder.get(folderId)?.get(filename) ?? Number.MAX_SAFE_INTEGER;

export const bundledNotes: BundledNote[] = [...Object.entries(supportFiles), ...Object.entries(materialFiles)]
  .flatMap(([path, markdown]) => {
    const folderId = folderFromPath(path);
    const manifest = manifestByFolder.get(folderId);
    if (!manifest) return [];
    const filename = filenameFromPath(path);
    const section = supportSections[filename] ?? "material";
    return [{ folderId, folderName: manifest.name, folderVersion: manifest.version, id: noteId(manifest, filename), filename, markdown, section }];
  })
  .sort((left, right) => left.folderId.localeCompare(right.folderId)
    || supportOrder.indexOf(left.section) - supportOrder.indexOf(right.section)
    || materialRank(left.folderId, left.filename) - materialRank(right.folderId, right.filename)
    || left.filename.localeCompare(right.filename));

export function safeBundledSvg(svg: string) {
  return !/[\\&]/.test(svg)
    && !/<\s*(?:script|foreignObject|iframe|object|embed|audio|video|animate|animateMotion|animateTransform|set)\b/i.test(svg)
    && !/\son[a-z]+\s*=/i.test(svg)
    && !/\b(?:href|src)\s*=/i.test(svg.replace(/\b(?:href|src)\s*=\s*(["'])#[\w:.-]+\1/gi, ""))
    && !/@import|url\s*\(\s*["']?\s*(?!#)/i.test(svg)
    && !/<!/i.test(svg);
}

export const folderAssetRegistry = Object.entries(assetFiles).flatMap(([path, url]) => {
  const folderId = folderFromPath(path);
  const relativePath = path.split(`/knowledge/${folderId}/`)[1];
  if (!manifestByFolder.has(folderId) || !relativePath || (/\.svg$/i.test(path) && (!svgFiles[path] || !safeBundledSvg(svgFiles[path])))) return [];
  return [{ folderId, path: relativePath, url }];
});

export function bundledAssetResolver(note: { id: string; folder: string; filename: string; markdown: string; body: string }) {
  const body = /^\uFEFF?---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(note.markdown)?.[1] ?? note.markdown;
  if (note.body !== body || !bundledNotes.some((item) => item.id === note.id && item.folderId === note.folder && item.filename === note.filename && item.markdown === note.markdown)) return undefined;
  return (target: string) => {
    if (!target || /[\\%?#:]/.test(target) || target.startsWith("/") || target.split("/").some((part) => !part || part === "." || part === "..")) return undefined;
    return folderAssetRegistry.find((asset) => asset.folderId === note.folder && asset.path === target)?.url;
  };
}

const demoRank = new Map<string, Map<string, number>>();
for (const [folderId, manifest] of manifestByFolder) {
  const names = Object.keys(demoFiles).filter((path) => folderFromPath(path) === folderId).map(filenameFromPath);
  const { ordered, warnings } = orderByManifest(names, manifest.order?.demos, folderId, "demos");
  demoRank.set(folderId, new Map(ordered.map((name, index) => [name, index])));
  bundledOrderWarnings.push(...warnings);
}
if (bundledOrderWarnings.length) console.warn(`[bundled-content]\n${bundledOrderWarnings.join("\n")}`);

export const folderDemoRegistry: Record<string, BundledDemo[]> = Object.entries(demoFiles)
  .sort(([left], [right]) => (demoRank.get(folderFromPath(left))?.get(filenameFromPath(left)) ?? 0) - (demoRank.get(folderFromPath(right))?.get(filenameFromPath(right)) ?? 0) || left.localeCompare(right))
  .reduce<Record<string, BundledDemo[]>>((registry, [path, module]) => {
    const folderId = folderFromPath(path);
    if (!manifestByFolder.has(folderId)) return registry;
    const filename = filenameFromPath(path);
    const demoStem = stem(filename);
    if (typeof module.mount !== "function") return registry;
    const documentTitle = module.meta?.title?.trim() || demoStem;
    const title = /^simulator\b/i.test(documentTitle) ? documentTitle : `Simulator ${documentTitle}`;
    (registry[folderId] ??= []).push({ id: `folder-demo-${demoStem}`, filename, title, module });
    return registry;
  }, {});
