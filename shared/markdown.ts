export function maskFencedCode(markdown: string): string {
  const characters = markdown.split("");
  let open: { marker: string; length: number; start: number } | undefined;
  const mask = (start: number, end: number) => {
    for (let index = start; index < end; index++) if (characters[index] !== "\n" && characters[index] !== "\r") characters[index] = " ";
  };
  for (const line of markdown.matchAll(/^.*(?:\n|$)/gm)) {
    if (!line[0]) continue;
    const text = line[0].replace(/\r?\n$/, "");
    const fence = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text);
    if (!fence) continue;
    const marker = fence[1]!;
    if (!open && !(marker[0] === "`" && fence[2]!.includes("`"))) open = { marker: marker[0]!, length: marker.length, start: line.index! };
    else if (open && marker[0] === open.marker && marker.length >= open.length && !fence[2]!.trim()) {
      mask(open.start, line.index! + line[0].length);
      open = undefined;
    }
  }
  if (open) mask(open.start, markdown.length);
  return characters.join("");
}
