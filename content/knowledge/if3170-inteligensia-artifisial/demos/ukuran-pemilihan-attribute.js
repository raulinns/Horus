export const meta = { title: "Gain ratio dan biaya attribute" };

const NAMES = ["Outlook", "Temperature", "Humidity", "Wind"];
const ROWS = [
  ["Sunny", "Hot", "High", "Weak", "No"], ["Sunny", "Hot", "High", "Strong", "No"], ["Overcast", "Hot", "High", "Weak", "Yes"],
  ["Rain", "Mild", "High", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Strong", "No"],
  ["Overcast", "Cool", "Normal", "Strong", "Yes"], ["Sunny", "Mild", "High", "Weak", "No"], ["Sunny", "Cool", "Normal", "Weak", "Yes"],
  ["Rain", "Mild", "Normal", "Weak", "Yes"], ["Sunny", "Mild", "Normal", "Strong", "Yes"], ["Overcast", "Mild", "High", "Strong", "Yes"],
  ["Overcast", "Hot", "Normal", "Weak", "Yes"], ["Rain", "Mild", "High", "Strong", "No"],
];
const PRESETS = {
  default: { label: "Biaya sama, tanpa Date", date: false, avg: false, w: "0,5", costs: ["1", "1", "1", "1", "1"] },
  date: { label: "Tambah Date (bias gain)", date: true, avg: false, w: "0,5", costs: ["1", "1", "1", "1", "1"] },
  datecost: { label: "Date berbiaya tinggi", date: true, avg: false, w: "0,5", costs: ["1", "1", "1", "1", "20"] },
  cost: { label: "Humidity mahal", date: false, avg: false, w: "1", costs: ["1", "1", "10", "1", "1"] },
};
const fmt = (x) => (Math.round(x * 1000) / 1000).toFixed(3).replace(".", ",");
const parseNum = (raw, label, min, max) => {
  const v = Number(String(raw).trim().replace(",", "."));
  if (String(raw).trim() === "" || !Number.isFinite(v) || v < min || v > max) throw new Error(`${label} harus berupa bilangan ${min}–${max}.`);
  return v;
};

function entropy(labels) {
  const n = labels.length;
  if (n === 0) return 0;
  const c = {};
  for (const l of labels) c[l] = (c[l] || 0) + 1;
  return -Object.values(c).reduce((sum, v) => sum + (v / n) * Math.log2(v / n), 0);
}

function evaluate(useDate, onlyAbove, costs, w) {
  const labels = ROWS.map((r) => r[4]);
  const base = entropy(labels);
  const columns = NAMES.map((name, a) => ({ name, values: ROWS.map((r) => r[a]) }));
  if (useDate) columns.push({ name: "Date", values: ROWS.map((_, i) => `D${i + 1}`) });
  const stats = columns.map((col, i) => {
    let remainder = 0, split = 0;
    for (const v of new Set(col.values)) {
      const idx = col.values.map((x, j) => (x === v ? j : -1)).filter((j) => j >= 0);
      const p = idx.length / ROWS.length;
      remainder += p * entropy(idx.map((j) => labels[j]));
      split -= p * Math.log2(p);
    }
    const gain = base - remainder;
    const cost = costs[i];
    return { name: col.name, gain, split, ratio: split > 1e-12 ? gain / split : 0, cost, s1: (gain * gain) / cost, s2: (2 ** gain - 1) / (cost + 1) ** w, branches: new Set(col.values).size };
  });
  const average = stats.reduce((sum, st) => sum + st.gain, 0) / stats.length;
  for (const st of stats) st.eligible = !onlyAbove || st.gain >= average - 1e-12;
  const pick = (key, onlyEligible) => {
    let best = null;
    for (const st of stats) {
      if (onlyEligible && !st.eligible) continue;
      if (!best || st[key] > best[key] + 1e-12) best = st;
    }
    return best;
  };
  return { base, average, stats, bestGain: pick("gain", false), bestRatio: pick("ratio", true), bestS1: pick("s1", false), bestS2: pick("s2", false) };
}

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "Gain ratio dan biaya attribute",
    summary: "Bandingkan empat ukuran pemilihan attribute pada data Play Tennis, termasuk attribute Date yang bercabang banyak.",
    purpose: "Memahami mengapa information gain bias terhadap attribute dengan banyak nilai, bagaimana gain ratio mengoreksinya, bagaimana gain ratio mengoreksinya (nilai Date turun tajam, tetapi pada data kecil ini Date tetap tertinggi), dan bagaimana biaya attribute mengubah pilihan.",
    algorithm: [
      "Hitung H(S) dan Gain(S,A) untuk setiap attribute pada seluruh 14 contoh.",
      "Hitung SplitInfo(S,A) = -jumlah (|Sv|/|S|) log2(|Sv|/|S|), lalu GainRatio = Gain / SplitInfo.",
      "Hitung dua skor berbiaya: Gain^2 / Cost dan (2^Gain - 1) / (Cost + 1)^w.",
      "Untuk tiap ukuran, pilih attribute dengan skor terbesar (gain ratio dapat dibatasi pada attribute dengan gain di atas rata-rata).",
    ],
    controls: [
      ["Contoh", "preset yang mengisi semua kontrol dan langsung menghitung."],
      ["Tambah attribute Date", "Menambah attribute dengan 14 nilai unik (D1–D14), satu per contoh."],
      ["Gain ratio hanya untuk gain di atas rata-rata", "Heuristik slide: attribute dengan gain di bawah rata-rata tidak dipertimbangkan oleh gain ratio."],
      ["Biaya tiap attribute", "bilangan 0,1–100; untuk Date dipakai bila Date ditambahkan."],
      ["w", "bobot biaya pada skor kedua, bilangan 0–1."],
    ],
    assumptions: [
      "Data Play Tennis 14 contoh (9 Yes, 5 No); biaya adalah nilai buatan penulis.",
      "Bila SplitInfo = 0, gain ratio diberi 0 (tidak terjadi pada data ini).",
      "Tie antar-attribute dipecahkan dengan urutan tabel; rata-rata gain dihitung atas attribute yang sedang ditampilkan.",
      "Dua skor berbiaya adalah contoh pada slide, bukan definisi standar information gain.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const date = h("input", { type: "checkbox" });
  const above = h("input", { type: "checkbox" });
  const wInput = h("input", { type: "text", inputmode: "decimal", value: "0,5" });
  const labels = [...NAMES, "Date"];
  const costInputs = labels.map(() => h("input", { type: "text", inputmode: "decimal", value: "1" }));
  const error = ctx.errorBox();
  const status = ctx.status();
  const results = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");

  const bars = (info) => {
    const keys = [["gain", "Gain"], ["ratio", "Gain ratio"]];
    const top = Math.max(...info.stats.map((st) => Math.max(st.gain, st.ratio)), 1e-9);
    const rowH = 22, groupH = info.stats.length * rowH + 28, width = 520, left = 120;
    const parts = [];
    keys.forEach(([key, title], g) => {
      const y0 = g * groupH;
      parts.push(s("text", { x: 4, y: y0 + 16, "font-size": 13, "font-weight": "700", fill: "currentColor", text: title }));
      info.stats.forEach((st, i) => {
        const y = y0 + 24 + i * rowH, len = (st[key] / top) * (width - left - 60);
        parts.push(s("text", { x: left - 6, y: y + 13, "text-anchor": "end", "font-size": 12, fill: "currentColor", text: st.name }));
        parts.push(s("rect", { x: left, y: y + 2, width: Math.max(1, len), height: 14, fill: "none", stroke: "currentColor", "stroke-width": 1.5 }));
        parts.push(s("text", { x: left + len + 6, y: y + 13, "font-size": 12, fill: "currentColor", text: fmt(st[key]) }));
      });
    });
    const text = info.stats.map((st) => `${st.name}: gain ${fmt(st.gain)}, gain ratio ${fmt(st.ratio)}`).join("; ") + ".";
    return [s("svg", { viewBox: `0 0 ${width} ${groupH * 2}`, width, height: groupH * 2, role: "img", "aria-label": "Diagram batang gain dan gain ratio tiap attribute. Rincian ada pada teks di bawah gambar." }, ...parts), text];
  };

  const clear = (text) => { error.hide(); status.set(text); results.replaceChildren(); diagram.set(empty(), ""); };
  const run = () => ctx.guard(error, () => {
    const w = parseNum(wInput.value, "w", 0, 1);
    const costs = costInputs.map((input, i) => parseNum(input.value, `Biaya ${labels[i]}`, 0.1, 100));
    const info = evaluate(date.checked, above.checked, costs, w);
    status.set(`H(S) = ${fmt(info.base)}. Gain terbesar: ${info.bestGain.name}. Gain ratio terbesar: ${info.bestRatio ? info.bestRatio.name : "tidak ada"}. Gain^2/Cost terbesar: ${info.bestS1.name}. Skor kedua terbesar: ${info.bestS2.name}.`);
    results.replaceChildren(ctx.table(["Attribute", "Cabang", "Gain", "SplitInfo", "Gain ratio", "Biaya", "Gain^2/Cost", "(2^Gain-1)/(Cost+1)^w", "Terpilih oleh"],
      info.stats.map((st) => [st.name, st.branches, fmt(st.gain), fmt(st.split), st.eligible ? fmt(st.ratio) : `${fmt(st.ratio)} (tidak dipertimbangkan)`, fmt(st.cost), fmt(st.s1), fmt(st.s2),
        [info.bestGain === st && "gain", info.bestRatio === st && "gain ratio", info.bestS1 === st && "Gain^2/Cost", info.bestS2 === st && "skor kedua"].filter(Boolean).join(", ")])));
    const [svg, text] = bars(info);
    diagram.set(svg, text);
  });
  const applyPreset = () => {
    const p = PRESETS[preset.value];
    date.checked = p.date; above.checked = p.avg; wInput.value = p.w;
    costInputs.forEach((input, i) => { input.value = p.costs[i]; });
    run();
  };
  preset.addEventListener("change", applyPreset);
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" },
      ctx.field("Contoh", preset), ctx.field("Tambah attribute Date", date), ctx.field("Gain ratio hanya untuk gain di atas rata-rata", above), ctx.field("w (0–1)", wInput),
      ...costInputs.map((input, i) => ctx.field(`Biaya ${labels[i]} (0,1–100)`, input))),
    ctx.actions("Hitung ukuran", () => { form.reset(); preset.value = "default"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, results, diagram.el));
}
