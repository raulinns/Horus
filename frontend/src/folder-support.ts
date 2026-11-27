export function orderByManifest(filenames: string[], order: string[] | undefined, folderId: string, kind: "materials" | "demos") {
  const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });
  if (!order) return { ordered: [...filenames].sort(natural), warnings: [] as string[] };
  const warnings: string[] = [];
  const stem = (name: string) => name.replace(/\.[^.]+$/, "");
  const byStem = new Map(filenames.map((name) => [stem(name), name]));
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const entry of order) {
    if (seen.has(entry)) { warnings.push(`${folderId}: duplicate order.${kind} entry "${entry}"`); continue; }
    seen.add(entry);
    const file = byStem.get(entry);
    if (!file) { warnings.push(`${folderId}: order.${kind} entry "${entry}" has no matching file`); continue; }
    ordered.push(file);
  }
  for (const name of [...filenames].sort(natural)) {
    if (seen.has(stem(name))) continue;
    warnings.push(`${folderId}: ${name} is missing from order.${kind}`);
    ordered.push(name);
  }
  return { ordered, warnings };
}

export type SourceEntry = { label: string; target: string; description?: string };

const decode = (value: string) => { try { return decodeURIComponent(value); } catch { return value; } };

export function parseSources(markdown: string): SourceEntry[] {
  return markdown.split("\n").flatMap((line): SourceEntry[] => {
    const item = /^- \[([^\]]+)\]\(([^)]+)\)(?:\s*(?:[—-]|:)\s+(.+))?\s*$/.exec(line);
    if (item) return [{ label: item[1]!, target: decode(item[2]!), description: item[3] }];
    const row = /^\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|(.*)\|\s*$/.exec(line);
    if (!row) return [];
    const description = row[3]!.replace(/\\\|/g, "\u0000").trim().replace(/\u0000/g, "|");
    return [{ label: row[1]!, target: decode(row[2]!), description: description || undefined }];
  });
}
