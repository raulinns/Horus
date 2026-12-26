import { describe, expect, it } from "vitest";
import { LAYER_FOLD_SELECTOR, setLayerFolds } from "../src/reader-document";
import { readFileSync } from "node:fs";

describe("Mode lengkap", () => {
  it("targets only the layer folds and sets their open state", () => {
    const folds = [{ open: false }, { open: true }];
    const queried: string[] = [];
    const root = { querySelectorAll: (selector: string) => { queried.push(selector); return folds; } } as unknown as ParentNode;
    setLayerFolds(root, true);
    expect(folds.map((fold) => fold.open)).toEqual([true, true]);
    setLayerFolds(root, false);
    expect(folds.map((fold) => fold.open)).toEqual([false, false]);
    expect(queried[0]).toBe(LAYER_FOLD_SELECTOR);
    expect(LAYER_FOLD_SELECTOR.split(", ")).toEqual(["details.callout-note", "details.callout-abstract", "details.callout-tip", "details.callout-extra"]);
    expect(LAYER_FOLD_SELECTOR).not.toContain("callout-example"); // answers in a question map
  });

  it("defaults to ringkas and persists per device like One section per page", () => {
    const source = readFileSync("src/KnowledgeApp.tsx", "utf8");
    expect(source).toContain("const DEFAULT_FULL_MODE = false;");
    expect(source).toContain('localStorage.setItem(FULL_MODE_KEY, fullMode ? "on" : "off")');
    expect(source).toContain("<span>Mode lengkap</span>");
  });

  it("styles strong and mark with tokens for light and dark", () => {
    const reading = readFileSync("src/design-system/reading.css", "utf8");
    const tokens = readFileSync("src/design-system/tokens.css", "utf8");
    expect(reading).toMatch(/\.horus-reading mark \{[^}]*var\(--horus-reading-mark\)/);
    expect(reading).toMatch(/\.horus-reading strong \{/);
    expect(tokens.match(/--horus-reading-mark:/g)).toHaveLength(2);
  });
});
