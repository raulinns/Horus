export const meta = { title: "B+-Tree" };

// Model B+-tree dari simulator #sim-btree pada HTML sumber: key integer unik, maximum degree n.
class BPlus {
  constructor(n = 5) { this.n = n; this.root = { leaf: true, keys: [] }; this.log = []; }
  min(node) { return node.leaf ? node.keys[0] : this.min(node.children[0]); }
  refresh(node = this.root) { if (!node.leaf) { node.children.forEach((c) => this.refresh(c)); node.keys = node.children.slice(1).map((c) => this.min(c)); } }
  find(k) { let v = this.root; const path = []; while (!v.leaf) { path.push(v); const i = v.keys.findIndex((x) => k < x); v = v.children[i < 0 ? v.children.length - 1 : i]; } path.push(v); return path; }
  insert(k) {
    this.log = [];
    const path = this.find(k), leaf = path.at(-1);
    if (leaf.keys.includes(k)) { this.log.push(`Key ${k} sudah ada; simulator key unik tidak menyisipkan duplikat.`); return; }
    leaf.keys.push(k); leaf.keys.sort((a, b) => a - b);
    this.log.push(`Masukkan ${k} ke leaf [${leaf.keys}].`);
    let node = leaf;
    while ((node.leaf ? node.keys.length : node.children.length) > (node.leaf ? this.n - 1 : this.n)) {
      const isLeaf = node.leaf, cut = Math.ceil((isLeaf ? this.n : this.n + 1) / 2);
      const right = isLeaf ? { leaf: true, keys: node.keys.splice(cut) } : { leaf: false, children: node.children.splice(cut), keys: [] };
      this.refresh(node); this.refresh(right);
      const separator = this.min(right);
      this.log.push(`${isLeaf ? "Leaf" : "Internal"} overflow: split; ${isLeaf ? "salin" : "naikkan"} separator ${separator} ke parent.`);
      path.pop();
      const parent = path.at(-1);
      if (!parent) { this.root = { leaf: false, keys: [separator], children: [node, right] }; this.log.push("Root baru dibuat; tinggi bertambah."); break; }
      parent.children.splice(parent.children.indexOf(node) + 1, 0, right);
      node = parent; this.refresh(node);
    }
    this.refresh(); this.validate();
  }
  delete(k) {
    this.log = [];
    const path = this.find(k), leaf = path.at(-1), i = leaf.keys.indexOf(k);
    if (i < 0) { this.log.push(`Key ${k} tidak ada; struktur tetap.`); return; }
    leaf.keys.splice(i, 1); this.log.push(`Hapus ${k} dari leaf.`);
    let node = leaf;
    while (node !== this.root) {
      const min = node.leaf ? Math.ceil((this.n - 1) / 2) : Math.ceil(this.n / 2), size = (x) => x.leaf ? x.keys.length : x.children.length;
      if (size(node) >= min) break;
      path.pop();
      const parent = path.at(-1), idx = parent.children.indexOf(node), left = parent.children[idx - 1], right = parent.children[idx + 1], field = node.leaf ? "keys" : "children";
      if (left && size(left) > min) { node[field].unshift(left[field].pop()); this.log.push("Underflow: pinjam dari sibling kiri; perbarui separator."); break; }
      if (right && size(right) > min) { node[field].push(right[field].shift()); this.log.push("Underflow: pinjam dari sibling kanan; perbarui separator."); break; }
      if (left) { left[field].push(...node[field]); parent.children.splice(idx, 1); this.log.push("Underflow: merge dengan sibling kiri; hapus satu child parent."); }
      else if (right) { node[field].push(...right[field]); parent.children.splice(idx + 1, 1); this.log.push("Underflow: merge dengan sibling kanan; hapus satu child parent."); }
      node = parent;
    }
    if (!this.root.leaf && this.root.children.length === 1) { this.root = this.root.children[0]; this.log.push("Root hanya satu anak: anak menjadi root; tinggi turun."); }
    this.refresh(); this.validate();
  }
  validate() {
    const depths = new Set(), all = [];
    const walk = (node, depth, isRoot) => {
      if (node.leaf) {
        if (node.keys.length > this.n - 1 || (!isRoot && node.keys.length < Math.ceil((this.n - 1) / 2))) throw new Error("Invariant occupancy leaf gagal.");
        depths.add(depth); all.push(...node.keys);
      } else {
        if (node.children.length > this.n || node.children.length < (isRoot ? 2 : Math.ceil(this.n / 2))) throw new Error("Invariant occupancy internal gagal.");
        if (node.keys.length !== node.children.length - 1) throw new Error("Separator tidak cocok.");
        node.children.forEach((c) => walk(c, depth + 1, false));
      }
    };
    walk(this.root, 0, true);
    if (depths.size !== 1 || all.some((v, i) => i && v <= all[i - 1])) throw new Error("Invariant urutan/kedalaman gagal.");
  }
}

const leavesOf = (n) => n.leaf ? [n] : n.children.flatMap(leavesOf);
const EXAMPLES = {
  practice: { degree: 5, ops: "17,3,2,11,19,7,29,23,31,5", label: "Insert dari Latihan" },
  borrow: { degree: 4, ops: "1,2,5,6,7,-2", label: "Hapus: Borrow" },
  merge: { degree: 4, ops: "1,2,5,6,-2,-1", label: "Hapus: Merge dan Root" },
};

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "B+-Tree: Insert, Delete, dan Range Scan",
    summary: "Ikuti perubahan struktur pohon langkah demi langkah saat key disisipkan atau dihapus.",
    purpose: "Memahami split, borrow, merge, separator, leaf chain, dan range scan pada B+-tree.",
    algorithm: [
      "Cari leaf tujuan dari root dengan membandingkan key terhadap separator.",
      "Insert: sisipkan key terurut; bila leaf melebihi n−1 key, bagi ceil(n/2) key ke kiri dan salin separator ke parent; ulangi ke atas bila perlu.",
      "Delete: hapus key; bila underflow, pinjam dari sibling kiri, lalu kanan, baru merge; susutkan root bila hanya punya satu anak.",
      "Range scan: turun ke leaf batas bawah, lalu ikuti leaf chain sampai key ≥ batas atas.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi degree dan urutan operasi."],
      ["Maksimum pointer n", "bilangan bulat 3 sampai 6."],
      ["Urutan operasi", "1–60 angka 0–999; angka biasa = insert, diawali minus = delete."],
      ["Posisi operasi", "slider atau tombol untuk menelusuri hasil setiap operasi."],
      ["Batas bawah dan atas", "range scan [bawah, atas) pada pohon yang sedang ditampilkan."],
    ],
    assumptions: [
      "Key integer unik; duplikat ditolak agar fokus pada struktur.",
      "Separator dipelihara sebagai minimum subtree kanan.",
      "Leaf overflow dibagi ceil(n/2) key di kiri; delete mencoba borrow kiri, kanan, baru merge. Kebijakan sibling lain dapat menghasilkan pohon valid yang berbeda.",
      "Jumlah node yang dikunjungi bukan otomatis jumlah I/O.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(EXAMPLES).map(([value, e]) => h("option", { value, text: e.label })));
  const degree = h("input", { type: "text", inputmode: "numeric", value: "5" });
  const ops = h("textarea", { "aria-label": "Urutan operasi (angka = insert; −angka = delete)" }, EXAMPLES.practice.ops);
  const error = ctx.errorBox();
  const status = ctx.status();
  const leaves = h("p", { class: "demo-small" });
  const log = h("div", { class: "demo-event", "aria-live": "polite" });
  const rangeResult = h("p", { "aria-live": "polite" });
  const lo = h("input", { type: "text", inputmode: "numeric", value: "7" });
  const hi = h("input", { type: "text", inputmode: "numeric", value: "29" });
  const diagram = ctx.diagram(s("svg", { viewBox: "0 0 400 80" }), "");
  let current = null;

  function treeSvg(rootNode) {
    const flat = []; let maxDepth = 0; const unit = 160;
    (function collect(n, d) { n.depth = d; if (n.leaf) flat.push(n); else n.children.forEach((c) => collect(c, d + 1)); })(rootNode, 0);
    (function place(n) { maxDepth = Math.max(maxDepth, n.depth); if (n.leaf) n.x = flat.indexOf(n) * unit + unit / 2; else { n.children.forEach(place); n.x = (n.children[0].x + n.children.at(-1).x) / 2; } n.y = n.depth * 100 + 35; })(rootNode);
    const w = Math.max(400, flat.length * unit), hgt = maxDepth * 100 + 110;
    const svg = s("svg", { viewBox: `0 0 ${w} ${hgt}`, role: "img", "aria-label": "B+-tree. Isi leaf dirinci di bawah gambar.", style: `min-width:${Math.min(w, 1100)}px` });
    (function draw(n) {
      if (!n.leaf) n.children.forEach((c) => { svg.append(s("path", { d: `M${n.x} ${n.y + 19}L${c.x} ${c.y - 19}`, stroke: "currentColor", opacity: ".55", fill: "none" })); draw(c); });
      const width = Math.max(60, n.keys.length * 28 + 18);
      svg.append(s("rect", { x: n.x - width / 2, y: n.y - 20, width, height: 40, rx: 5, fill: "var(--horus-surface)", stroke: "currentColor" }),
        s("text", { x: n.x, y: n.y + 5, fill: "currentColor", "text-anchor": "middle", "font-family": "monospace", "font-size": 14 }, n.keys.join(" | ") || "kosong"));
    })(rootNode);
    flat.forEach((n, i) => { if (i < flat.length - 1) { const to = flat[i + 1]; svg.append(s("path", { d: `M${n.x + 25} ${n.y + 29}Q${(n.x + to.x) / 2} ${n.y + 60} ${to.x - 28} ${to.y + 29}`, stroke: "var(--horus-blue-700)", fill: "none" })); } });
    return svg;
  }

  const stepper = ctx.stepper((frame) => {
    current = frame.root;
    diagram.set(treeSvg(structuredClone(frame.root)), "Leaf: " + leavesOf(frame.root).map((n) => `[${n.keys.join(", ")}]`).join(" → "));
    log.replaceChildren(...frame.log.map((line) => h("p", { text: line })));
    rangeResult.textContent = "";
    status.set(frame.log.at(-1) ?? "");
  });

  function clear(text) { stepper.clear(); current = null; diagram.set(s("svg", { viewBox: "0 0 400 80" }), ""); log.replaceChildren(); rangeResult.textContent = ""; error.hide(); status.set(text); }

  function build() {
    return ctx.guard(error, () => {
      const n = Number(degree.value);
      if (!Number.isInteger(n) || n < 3 || n > 6) throw new Error("Maksimum pointer harus 3–6.");
      const raw = ops.value.trim().split(/[\s,;]+/).filter(Boolean);
      if (!raw.length || raw.length > 60) throw new Error("Masukkan 1–60 operasi insert/delete.");
      const tree = new BPlus(n);
      const frames = [{ root: structuredClone(tree.root), log: ["Pohon awal kosong. Root leaf boleh kosong."] }];
      for (const token of raw) {
        const m = token.match(/^([+\-−]?)(\d+)$/);
        if (!m || +m[2] > 999) throw new Error("Gunakan angka 0–999; awali minus untuk delete.");
        if (m[1] === "-" || m[1] === "−") tree.delete(+m[2]); else tree.insert(+m[2]);
        frames.push({ root: structuredClone(tree.root), log: tree.log.slice() });
      }
      stepper.load(frames);
    });
  }

  preset.addEventListener("change", () => { const e = EXAMPLES[preset.value]; degree.value = String(e.degree); ops.value = e.ops; build(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Maksimum pointer n (3–6)", degree)),
    ctx.field("Urutan operasi (angka = insert; −angka = delete)", ops),
    ctx.actions("Bangun dan Telusuri", () => { form.reset(); preset.value = "practice"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); build(); });

  const rangeForm = h("div", { class: "demo-controls" }, ctx.field("Batas bawah (inklusif)", lo), ctx.field("Batas atas (eksklusif)", hi),
    h("button", { type: "button", text: "Cari Range pada State Ini", onClick: () => ctx.guard(error, () => {
      if (!current) throw new Error("Bangun pohon dahulu.");
      const a = Number(lo.value), b = Number(hi.value);
      if (!Number.isFinite(a) || !Number.isFinite(b) || a > b) throw new Error("Batas bawah harus ≤ batas atas.");
      let v = current; const path = [];
      while (!v.leaf) { path.push(`internal [${v.keys}]`); const i = v.keys.findIndex((x) => a < x); v = v.children[i < 0 ? v.children.length - 1 : i]; }
      const all = leavesOf(current), visited = [], result = [];
      for (let i = all.indexOf(v); i < all.length; i++) { visited.push(`[${all[i].keys}]`); result.push(...all[i].keys.filter((x) => x >= a && x < b)); if (all[i].keys.some((x) => x >= b)) break; }
      rangeResult.textContent = `Jalur: ${path.join(" → ")}${path.length ? " → " : ""}${visited.join(" → ")}. Hasil [${a},${b}): ${result.join(", ") || "kosong"}. ${path.length + visited.length} node dikunjungi (bukan otomatis I/O).`;
    }) }));
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, diagram.el, leaves, log, rangeForm, rangeResult));
  build();
}
