export const meta = { title: "Threshold attribute continuous" };

const PRESETS = {
  slide: { label: "Temperature dari slide", pairs: "40:No, 48:No, 60:Yes, 72:Yes, 80:Yes, 90:No" },
  three: { label: "Tiga perubahan kelas", pairs: "10:A, 20:A, 30:B, 40:B, 50:A, 60:A, 70:B" },
  mixed: { label: "Nilai sama, kelas berbeda", pairs: "1:Yes, 2:No, 2:Yes, 3:No, 4:No" },
};
const fmt = (x) => (Math.round(x * 1000) / 1000).toFixed(3).replace(".", ",");
const num = (x) => String(Math.round(x * 1e6) / 1e6).replace(".", ",");

function entropy(labels) {
  const n = labels.length;
  if (n === 0) return 0;
  const c = {};
  for (const l of labels) c[l] = (c[l] || 0) + 1;
  return -Object.values(c).reduce((sum, v) => sum + (v / n) * Math.log2(v / n), 0);
}
const countText = (labels, classes) => classes.map((k) => `${labels.filter((l) => l === k).length} ${k}`).join(", ");

function parse(raw) {
  const items = raw.split(/[,;\n]+/).map((t) => t.trim()).filter(Boolean);
  if (items.length < 2 || items.length > 20) throw new Error("Masukkan 2–20 pasangan nilai:kelas dipisahkan koma.");
  const pairs = items.map((token, i) => {
    const m = /^(-?\d+(?:[.,]\d+)?)\s*:\s*([A-Za-z0-9_]{1,12})$/.exec(token);
    if (!m) throw new Error(`Pasangan ke-${i + 1} (${token}) harus berbentuk nilai:kelas, misalnya 48:No.`);
    const value = Number(m[1].replace(",", "."));
    if (Math.abs(value) > 1e6) throw new Error(`Nilai pasangan ke-${i + 1} harus berada di antara -1000000 dan 1000000.`);
    return { value, label: m[2] };
  });
  if (new Set(pairs.map((p) => p.label)).size < 2) throw new Error("Perlu minimal dua kelas berbeda.");
  return pairs.sort((a, b) => a.value - b.value);
}

function analyse(pairs, all) {
  const labels = pairs.map((p) => p.label);
  const classes = [...new Set(labels)].sort();
  const base = entropy(labels);
  const groups = [];
  for (const p of pairs) {
    const last = groups[groups.length - 1];
    if (last && last.value === p.value) last.labels.push(p.label); else groups.push({ value: p.value, labels: [p.label] });
  }
  const candidates = [];
  for (let i = 0; i < groups.length - 1; i += 1) {
    const a = groups[i], b = groups[i + 1];
    const pure = new Set([...a.labels, ...b.labels]).size === 1;
    const boundary = !(new Set(a.labels).size === 1 && new Set(b.labels).size === 1 && a.labels[0] === b.labels[0]);
    if (all || (boundary && !pure)) candidates.push((a.value + b.value) / 2);
  }
  const rows = candidates.map((c) => {
    const left = pairs.filter((p) => p.value < c).map((p) => p.label);
    const right = pairs.filter((p) => p.value >= c).map((p) => p.label);
    const gain = base - (left.length / pairs.length) * entropy(left) - (right.length / pairs.length) * entropy(right);
    return { c, left, right, gain };
  });
  let best = null;
  for (const r of rows) if (!best || r.gain > best.gain + 1e-12) best = r;
  return { base, classes, groups, rows, best };
}

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "Threshold attribute continuous",
    summary: "Cari threshold terbaik untuk mengubah attribute continuous menjadi pengujian boolean.",
    purpose: "Memahami bahwa kandidat threshold hanya perlu dicari di titik tengah antara contoh bersebelahan yang kelasnya berbeda, lalu dipilih lewat information gain.",
    algorithm: [
      "Urutkan contoh menurut nilai attribute.",
      "Ambil titik tengah setiap pasangan nilai bersebelahan yang kelasnya berbeda sebagai kandidat c.",
      "Untuk setiap c, bagi contoh menjadi A < c dan A >= c, lalu hitung Gain = H(S) - jumlah (|Sv|/|S|) H(Sv).",
      "Pilih c dengan gain terbesar.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi daftar dan langsung menghitung."],
      ["Daftar nilai:kelas", "2–20 pasangan dipisahkan koma; nilai bilangan antara -1000000 dan 1000000 (koma atau titik desimal), kelas 1–12 huruf, angka, atau garis bawah; minimal dua kelas."],
      ["Semua titik tengah", "Bila dicentang, semua titik tengah antar-nilai berbeda dihitung, bukan hanya perubahan kelas."],
    ],
    assumptions: [
      "Pengujian memakai A < c (cabang kiri) dan A >= c (cabang kanan); konvensi lain memberi hasil setara selama konsisten.",
      "Dua contoh yang bernilai sama selalu berada di sisi yang sama; bila kelasnya berbeda, batas di sekitar nilai itu tetap menjadi kandidat.",
      "Bila gain dua kandidat sama, kandidat dengan c lebih kecil dipilih.",
      "Hanya satu attribute yang dihitung; perbandingan dengan attribute discrete tidak dilakukan di sini.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const pairsInput = h("input", { type: "text", value: PRESETS.slide.pairs });
  const all = h("input", { type: "checkbox" });
  const error = ctx.errorBox();
  const status = ctx.status();
  const results = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");

  const draw = (pairs, info) => {
    const lo = pairs[0].value, hi = pairs[pairs.length - 1].value;
    const span = hi - lo || 1, width = 640, left = 30, usable = width - 60;
    const px = (v) => left + ((v - lo) / span) * usable;
    const palette = info.classes;
    const parts = [s("line", { x1: left, y1: 70, x2: left + usable, y2: 70, stroke: "currentColor", "stroke-width": 1.2 })];
    pairs.forEach((p, i) => {
      const row = palette.indexOf(p.label);
      const y = 48 - row * 0 - (i % 2) * 0;
      parts.push(s("circle", { cx: px(p.value), cy: y, r: 7, fill: row === 0 ? "none" : "currentColor", stroke: "currentColor", "stroke-width": 1.5 }));
      parts.push(s("text", { x: px(p.value), y: y - 12, "text-anchor": "middle", "font-size": 12, fill: "currentColor", text: p.label }));
      parts.push(s("text", { x: px(p.value), y: 88, "text-anchor": "middle", "font-size": 12, fill: "currentColor", text: num(p.value) }));
    });
    for (const r of info.rows) {
      const best = info.best && r.c === info.best.c;
      parts.push(s("line", { x1: px(r.c), y1: 24, x2: px(r.c), y2: 70, stroke: "currentColor", "stroke-width": best ? 3 : 1.2, "stroke-dasharray": best ? null : "5 3" }));
      parts.push(s("text", { x: px(r.c), y: 106, "text-anchor": "middle", "font-size": 12, fill: "currentColor", text: `c=${num(r.c)}` }));
    }
    const text = `Titik data terurut: ${pairs.map((p) => `${num(p.value)} (${p.label})`).join(", ")}. Kandidat: ${info.rows.map((r) => num(r.c)).join(", ") || "tidak ada"}. Terbaik: ${info.best ? num(info.best.c) : "tidak ada"}.`;
    return [s("svg", { viewBox: `0 0 ${width} 116`, width, height: 116, role: "img", "aria-label": "Garis bilangan berisi titik data dan kandidat threshold. Rincian ada pada teks di bawah gambar." }, ...parts), text];
  };

  const clear = (text) => { error.hide(); status.set(text); results.replaceChildren(); diagram.set(empty(), ""); };
  const run = () => ctx.guard(error, () => {
    const pairs = parse(pairsInput.value);
    const info = analyse(pairs, all.checked);
    if (info.rows.length === 0) throw new Error("Tidak ada kandidat threshold: semua nilai sama atau tidak ada perubahan kelas.");
    status.set(`H(S) = ${fmt(info.base)}. ${info.rows.length} kandidat. Terbaik: c = ${num(info.best.c)} dengan gain ${fmt(info.best.gain)}.`);
    results.replaceChildren(ctx.table(["Kandidat c", "A < c", "A >= c", "Gain", "Keputusan"], info.rows.map((r) => [
      num(r.c), countText(r.left, info.classes), countText(r.right, info.classes), fmt(r.gain), r === info.best ? "Terbaik" : "",
    ])));
    const [svg, text] = draw(pairs, info);
    diagram.set(svg, text);
  });
  preset.addEventListener("change", () => { pairsInput.value = PRESETS[preset.value].pairs; run(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Daftar nilai:kelas (2–20 pasangan)", pairsInput), ctx.field("Tampilkan semua titik tengah", all)),
    ctx.actions("Cari threshold", () => { form.reset(); preset.value = "slide"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, results, diagram.el));
}
