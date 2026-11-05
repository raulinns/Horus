import { readFileSync } from "node:fs";

export function readTokenModes() {
  const css = readFileSync(new URL("../src/design-system/tokens.css", import.meta.url), "utf8");
  const scopes = [...css.matchAll(/([^{}]+)\{([^{}]+)\}/g)].map((match) => ({
    selector: match[1]!.trim(),
    values: Object.fromEntries([...match[2]!.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((value) => [value[1]!, value[2]!.trim()]))
  }));
  const primitives = scopes.find((scope) => scope.selector === ":root")!.values;
  const light = scopes.find((scope) => scope.selector === ".horus-theme, .app")!.values;
  const dark = scopes.find((scope) => scope.selector.includes('[data-theme="dark"]'))!.values;
  return { light: { ...primitives, ...light }, dark: { ...primitives, ...light, ...dark } };
}

export function resolveToken(values: Record<string, string>, name: string, chain: string[] = []): string {
  if (chain.includes(name)) throw new Error(`Circular token alias: ${[...chain, name].join(" → ")}`);
  const value = values[name];
  if (value === undefined) throw new Error(`Unknown token: ${name}`);
  return value.replace(/var\((--[\w-]+)\)/g, (_match, reference: string) => resolveToken(values, reference, [...chain, name]));
}

export function contrastRatio(foreground: string, background: string) {
  const luminance = (hex: string) => {
    if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error(`Contrast requires an opaque six-digit hex: ${hex}`);
    const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
      .map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
    return channels[0]! * .2126 + channels[1]! * .7152 + channels[2]! * .0722;
  };
  const values = [luminance(foreground), luminance(background)].sort((first, second) => second - first);
  return (values[0]! + .05) / (values[1]! + .05);
}
