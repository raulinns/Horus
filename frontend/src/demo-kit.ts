// Plugin contract for interactive demos (content/knowledge/<folder>/demos/NN-name.js).
// A demo is an ES module: `export const meta = { title }` and `export function mount(root, ctx)`.
// mount may return a cleanup function. Demos are trusted application content and run in the
// application's origin; they must build DOM through ctx (no innerHTML with input, no network).

export type Child = Node | string | number | null | false | undefined;
type Props = Record<string, unknown> | null | undefined;

function apply(el: Element, props: Props, children: Child[]) {
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") el.setAttribute("class", String(value));
    else if (key === "text") el.textContent = String(value);
    else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
    else if (key === "value" && "value" in el) { (el as HTMLInputElement).value = String(value); el.setAttribute("value", String(value)); }
    else el.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of children.flat()) if (child !== null && child !== false && child !== undefined) el.append(child instanceof Node ? child : String(child));
  return el;
}

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props?: Props, ...children: Child[]): HTMLElementTagNameMap[K] {
  return apply(document.createElement(tag), props, children) as HTMLElementTagNameMap[K];
}

export function s<K extends keyof SVGElementTagNameMap>(tag: K, props?: Props, ...children: Child[]): SVGElementTagNameMap[K] {
  return apply(document.createElementNS("http://www.w3.org/2000/svg", tag), props, children) as SVGElementTagNameMap[K];
}

export interface ShellSpec {
  title: string;
  summary: string;
  purpose: string;
  algorithm: string[];
  controls: Array<[name: string, description: string]>;
  assumptions: string[];
}

export interface Stepper<T> {
  el: HTMLElement;
  load(frames: T[], at?: number): void;
  clear(): void;
}

export interface DemoContext {
  h: typeof h;
  s: typeof s;
  /** Renders the standard header (Tujuan, Algoritma, Kontrol dan variabel, Asumsi) and returns the body container. */
  shell(root: HTMLElement, spec: ShellSpec): HTMLElement;
  field(label: string, control: HTMLElement): HTMLElement;
  /** Submit + Reset buttons; Reset is `data-action="reset"`. */
  actions(submitLabel: string, onReset: () => void): HTMLElement;
  status(initial?: string): { el: HTMLElement; set(text: string): void };
  errorBox(): { el: HTMLElement; show(message: string): void; hide(): void };
  /** Runs fn; a thrown Error becomes the alert text. Returns true on success. */
  guard(box: { show(message: string): void; hide(): void }, fn: () => void): boolean;
  table(headers: string[], rows: Child[][]): HTMLElement;
  /** Scrollable diagram wrapper; `text` repeats the diagram content for accessibility. */
  diagram(svg: SVGElement, text: string): { el: HTMLElement; set(svg: SVGElement, text: string): void };
  stepper<T>(onStep: (frame: T, index: number, total: number) => void): Stepper<T>;
  /** Parses a comma/space/semicolon separated list of integers within [min, max]; throws with item number on error. */
  integers(raw: string, min: number, max: number, count: [number, number]): number[];
}

export interface DemoModule {
  meta: { title: string };
  mount(root: HTMLElement, ctx: DemoContext): void | (() => void);
}

export const demoContext: DemoContext = {
  h,
  s,
  shell(root, spec) {
    const section = (title: string, ...content: Child[]) => [h("h3", { text: title }), ...content];
    root.append(
      h("header", { class: "demo-header" },
        h("h2", { text: spec.title }),
        h("p", { class: "demo-summary", text: spec.summary }),
        ...section("Tujuan", h("p", { text: spec.purpose })),
        ...section("Algoritma", h("ol", null, ...spec.algorithm.map((step) => h("li", { text: step })))),
        ...section("Kontrol dan variabel", h("ul", null, ...spec.controls.map(([name, description]) => h("li", null, h("strong", { text: name }), `: ${description}`)))),
        ...section("Asumsi", h("ol", null, ...spec.assumptions.map((item) => h("li", { text: item })))),
      ),
    );
    const body = h("div", { class: "demo-body" });
    root.append(body);
    return body;
  },
  field: (label, control) => h("label", { class: "demo-field" }, h("span", { text: label }), control),
  actions: (submitLabel, onReset) => h("div", { class: "demo-actions" }, h("button", { type: "submit", class: "demo-primary", text: submitLabel }), h("button", { type: "button", "data-action": "reset", onClick: onReset, text: "Reset" })),
  status(initial = "Belum dihitung.") {
    const el = h("p", { class: "demo-status", role: "status", "aria-live": "polite", text: initial });
    return { el, set: (text) => { el.textContent = text; } };
  },
  errorBox() {
    const el = h("p", { class: "demo-error", role: "alert", hidden: true });
    return { el, show: (message) => { el.textContent = message; el.hidden = false; }, hide: () => { el.hidden = true; } };
  },
  guard(box, fn) {
    try { fn(); box.hide(); return true; } catch (error) { box.show(error instanceof Error ? error.message : String(error)); return false; }
  },
  table(headers, rows) {
    return h("div", { class: "demo-table-wrap" }, h("table", null, h("thead", null, h("tr", null, ...headers.map((text) => h("th", { scope: "col", text })))), h("tbody", null, ...rows.map((row) => h("tr", null, ...row.map((cell) => h("td", null, cell)))))));
  },
  diagram(svg, text) {
    const caption = h("p", { class: "demo-small", text });
    const el = h("div", { class: "demo-diagram" }, h("div", { class: "demo-diagram-scroll" }, svg), caption);
    return { el, set(next, nextText) { el.querySelector(".demo-diagram-scroll")!.replaceChildren(next); caption.textContent = nextText; } };
  },
  stepper<T>(onStep: (frame: T, index: number, total: number) => void): Stepper<T> {
    let frames: T[] = [];
    const count = h("output", { "data-role": "count", "aria-live": "polite" });
    const range = h("input", { type: "range", min: "0", max: "0", value: "0", "data-role": "step", "aria-label": "Posisi langkah" });
    const prev = h("button", { type: "button", "data-action": "prev", text: "Sebelumnya" });
    const next = h("button", { type: "button", "data-action": "next", text: "Berikutnya" });
    const el = h("div", { class: "demo-stepper", hidden: true }, h("div", { class: "demo-stepper-row" }, prev, next, count), range);
    const show = (index: number) => {
      const k = Math.max(0, Math.min(frames.length - 1, index));
      range.value = String(k);
      count.textContent = `${k} / ${frames.length - 1} langkah`;
      onStep(frames[k]!, k, frames.length);
    };
    prev.addEventListener("click", () => show(+range.value - 1));
    next.addEventListener("click", () => show(+range.value + 1));
    range.addEventListener("input", () => show(+range.value));
    el.addEventListener("keydown", (event) => {
      if ((event.target as HTMLElement).tagName === "INPUT" && (event.target as HTMLInputElement).type !== "range") return;
      if (event.key === "ArrowRight") { show(+range.value + 1); event.preventDefault(); }
      if (event.key === "ArrowLeft") { show(+range.value - 1); event.preventDefault(); }
    });
    return {
      el,
      load(next, at) { frames = next; range.max = String(Math.max(0, next.length - 1)); el.hidden = false; show(at ?? next.length - 1); },
      clear() { frames = []; el.hidden = true; count.textContent = ""; },
    };
  },
  integers(raw, min, max, [minCount, maxCount]) {
    const items = raw.split(/[\s,;]+/).filter(Boolean);
    if (items.length < minCount || items.length > maxCount) throw new Error(`Masukkan ${minCount}–${maxCount} angka dipisahkan koma.`);
    return items.map((token, index) => {
      const value = Number(token);
      if (!Number.isInteger(value) || value < min || value > max) throw new Error(`Angka ke-${index + 1} (${token}) harus bilangan bulat ${min}–${max}.`);
      return value;
    });
  },
};
