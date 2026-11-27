export const meta = { title: "kNN pada feature numeric" };

const PRESETS = {
  clusters: { label: "Dua kelompok", pts: "1,1,A; 1,2,A; 2,1,A; 2,2,A; 6,6,B; 6,7,B; 7,6,B; 7,7,B", q: "3,3", k: "3", metric: "euclid" },
  mixed: { label: "Kelas bercampur", pts: "1,1,A; 2,2,B; 3,1,A; 4,3,B; 5,1,A; 5,4,B; 6,2,A; 7,5,B; 8,3,A", q: "4,2", k: "3", metric: "euclid" },
  metric: { label: "Euclidean berbeda dari Manhattan", pts: "0,3,A; 2,2,B; 3,0,A; 4,4,B", q: "0,0", k: "1", metric: "euclid" },
};
const fmt = (x) => (Math.round(x * 1000) / 1000).toFixed(3).replace(".", ",");
const num = (x) => String(Math.round(x * 1e6) / 1e6).replace(".", ",");
const toNumber = (t) => Number(String(t).trim().replace(",", "."));

function parsePoints(raw) {
  const items = raw.split(";").map((t) => t.trim()).filter(Boolean);
  if (items.length < 2 || items.length > 20) throw new Error("Masukkan 2–20 titik dipisahkan titik koma.");
  return items.map((token, i) => {
    const parts = token.split(",").map((t) => t.trim());
    const labelOk = parts.length === 3 && /^[A-Za-z0-9_]{1,12}$/.test(parts[2]);
    const x = toNumber(parts[0]), y = toNumber(parts[1]);
    if (!labelOk || parts[0] === "" || parts[1] === "" || !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1000 || Math.abs(y) > 1000)
      throw new Error(`Titik ke-${i + 1} (${token}) harus berbentuk x,y,kelas dengan x dan y antara -1000 dan 1000.`);
    return { id: i + 1, x, y, label: parts[2] };
  });
}
const dist = (metric, a, b) => (metric === "euclid" ? Math.hypot(a.x - b.x, a.y - b.y) : Math.abs(a.x - b.x) + Math.abs(a.y - b.y));
function vote(neighbors) {
  const c = {};
  for (const p of neighbors) c[p.label] = (c[p.label] || 0) + 1;
  const sorted = Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const tie = sorted.length > 1 && sorted[0][1] === sorted[1][1];
  return { counts: sorted, label: tie ? null : sorted[0][0] };
}
const neighborsOf = (points, q, k, metric) =>
  points.map((p, order) => ({ ...p, order, d: dist(metric, p, q) })).sort((a, b) => a.d - b.d || a.order - b.order).slice(0, k);

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "kNN pada feature numeric",
    summary: "Ubah titik data, query, jarak, dan k untuk melihat tetangga serta prediksinya pada bidang dua dimensi.",
    purpose: "Memahami bahwa pilihan distance dan nilai k memengaruhi tetangga dan prediksi, dan bahwa k dipilih lewat validasi (di sini leave-one-out), bukan lewat aturan ganjil atau genap.",
    algorithm: [
      "Hitung distance query ke setiap titik: Euclidean = akar((x1-x2)^2 + (y1-y2)^2) atau Manhattan = |x1-x2| + |y1-y2|.",
      "Urutkan menurut distance; bila sama, titik yang diketik lebih awal didahulukan.",
      "Ambil k titik pertama dan tentukan kelas mayoritas; bila suara imbang, tidak ada prediksi.",
      "Untuk memilih k, uji setiap k dari 1 sampai n-1 dengan leave-one-out: setiap titik diklasifikasikan memakai titik lain, lalu akurasinya dihitung.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi semua kontrol dan langsung menghitung."],
      ["Titik data", "2–20 titik berbentuk x,y,kelas dipisahkan titik koma; x dan y antara -1000 dan 1000; kelas 1–12 huruf, angka, atau garis bawah."],
      ["Query", "x,y, masing-masing antara -1000 dan 1000."],
      ["k", "bilangan bulat dari 1 sampai jumlah titik."],
      ["Distance", "Euclidean atau Manhattan."],
    ],
    assumptions: [
      "Semua feature berbobot sama dan tidak dinormalisasi; skala yang berbeda akan memengaruhi distance.",
      "Tie distance dipecahkan dengan urutan input; suara imbang tidak menghasilkan prediksi dan dihitung salah pada leave-one-out.",
      "Leave-one-out menguji k dari 1 sampai n-1 (paling banyak 19) dan tidak bergantung pada k yang diketik.",
      "Data buatan penulis; hasil pada data nyata dapat berbeda.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const pts = h("input", { type: "text", value: PRESETS.clusters.pts });
  const query = h("input", { type: "text", value: PRESETS.clusters.q });
  const kInput = h("input", { type: "text", inputmode: "numeric", value: "3" });
  const metric = h("select", null, h("option", { value: "euclid", text: "Euclidean", selected: true }), h("option", { value: "manhattan", text: "Manhattan" }));
  const error = ctx.errorBox();
  const status = ctx.status();
  const results = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");

  const draw = (points, q, nb, kk, m) => {
    const radius = nb[nb.length - 1].d;
    const xs = [...points.map((p) => p.x), q.x, q.x - radius, q.x + radius], ys = [...points.map((p) => p.y), q.y, q.y - radius, q.y + radius];
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const W = 520, H = 340, pad = 30, sx = (maxX - minX) || 1, sy = (maxY - minY) || 1, scale = Math.min((W - 2 * pad) / sx, (H - 2 * pad) / sy);
    const px = (x) => pad + (x - minX) * scale, py = (y) => H - pad - (y - minY) * scale;
    const labels = [...new Set(points.map((p) => p.label))].sort();
    const parts = [s("rect", { x: 0.5, y: 0.5, width: W - 1, height: H - 1, fill: "none", stroke: "currentColor", "stroke-opacity": 0.3 })];
    if (m === "euclid") parts.push(s("circle", { cx: px(q.x), cy: py(q.y), r: radius * scale, fill: "none", stroke: "currentColor", "stroke-dasharray": "5 3" }));
    else parts.push(s("polygon", { points: [[q.x - radius, q.y], [q.x, q.y + radius], [q.x + radius, q.y], [q.x, q.y - radius]].map(([x, y]) => `${px(x)},${py(y)}`).join(" "), fill: "none", stroke: "currentColor", "stroke-dasharray": "5 3" }));
    for (const p of points) {
      const picked = nb.some((n) => n.id === p.id);
      const i = labels.indexOf(p.label);
      const shape = i % 3 === 0 ? s("circle", { cx: px(p.x), cy: py(p.y), r: 7, fill: "none", stroke: "currentColor", "stroke-width": picked ? 3 : 1.2 })
        : i % 3 === 1 ? s("rect", { x: px(p.x) - 7, y: py(p.y) - 7, width: 14, height: 14, fill: "currentColor", "fill-opacity": 0.25, stroke: "currentColor", "stroke-width": picked ? 3 : 1.2 })
          : s("polygon", { points: `${px(p.x)},${py(p.y) - 8} ${px(p.x) + 8},${py(p.y) + 7} ${px(p.x) - 8},${py(p.y) + 7}`, fill: "none", stroke: "currentColor", "stroke-width": picked ? 3 : 1.2 });
      parts.push(shape, s("text", { x: px(p.x) + 10, y: py(p.y) - 8, "font-size": 12, fill: "currentColor", text: `${p.label}${p.id}` }));
    }
    parts.push(s("path", { d: `M${px(q.x) - 7} ${py(q.y) - 7} l14 14 M${px(q.x) + 7} ${py(q.y) - 7} l-14 14`, stroke: "currentColor", "stroke-width": 3 }), s("text", { x: px(q.x) + 10, y: py(q.y) + 20, "font-size": 12, "font-weight": "700", fill: "currentColor", text: "q" }));
    const text = `Query q = (${num(q.x)}, ${num(q.y)}) ditandai silang. Tetangga terpilih (bergaris tebal): ${nb.map((n) => `${n.label}${n.id}`).join(", ")}. Garis putus-putus melingkupi ${kk} tetangga.`;
    return [s("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Bidang dua dimensi berisi titik data, query, dan batas k tetangga. Rincian ada pada teks di bawah gambar." }, ...parts), text];
  };

  const clear = (text) => { error.hide(); status.set(text); results.replaceChildren(); diagram.set(empty(), ""); };
  const run = () => ctx.guard(error, () => {
    const points = parsePoints(pts.value);
    const qp = query.value.split(",").map(toNumber);
    if (qp.length !== 2 || query.value.split(",").some((t) => t.trim() === "") || !qp.every((v) => Number.isFinite(v) && Math.abs(v) <= 1000)) throw new Error("Query harus berbentuk x,y dengan nilai antara -1000 dan 1000.");
    const q = { x: qp[0], y: qp[1] };
    const k = Number(kInput.value);
    if (kInput.value.trim() === "" || !Number.isInteger(k) || k < 1 || k > points.length) throw new Error(`Masukkan k bilangan bulat 1–${points.length}.`);
    const nb = neighborsOf(points, q, k, metric.value);
    const v = vote(nb);
    status.set(`Tetangga: ${nb.map((n) => `${n.label}${n.id}`).join(", ")}. Suara: ${v.counts.map(([l, c]) => `${l} ${c}`).join(", ")}. ${v.label ? `Prediksi: ${v.label}.` : "Suara imbang: tidak ada prediksi."}`);
    const loo = [];
    for (let kk = 1; kk <= Math.min(points.length - 1, 19); kk += 1) {
      let correct = 0;
      points.forEach((p) => { const rest = points.filter((o) => o.id !== p.id); if (vote(neighborsOf(rest, p, kk, metric.value)).label === p.label) correct += 1; });
      loo.push([kk, `${correct} dari ${points.length}`, fmt(correct / points.length), kk === k ? "k saat ini" : ""]);
    }
    results.replaceChildren(
      ctx.table(["Titik", "Kelas", "x", "y", "Distance", "Tetangga"], points.map((p) => [`${p.label}${p.id}`, p.label, num(p.x), num(p.y), fmt(dist(metric.value, p, q)), nb.some((n) => n.id === p.id) ? `Ya (urutan ${nb.findIndex((n) => n.id === p.id) + 1})` : "Tidak"])),
      h("h4", { text: "Leave-one-out menurut k" }),
      ctx.table(["k", "Benar", "Akurasi", "Keterangan"], loo),
    );
    const [svg, text] = draw(points, q, nb, k, metric.value);
    diagram.set(svg, text);
  });
  preset.addEventListener("change", () => {
    const p = PRESETS[preset.value];
    pts.value = p.pts; query.value = p.q; kInput.value = p.k; metric.value = p.metric;
    run();
  });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Titik data x,y,kelas (2–20, pisahkan dengan titik koma)", pts), ctx.field("Query x,y", query), ctx.field("Jumlah tetangga k", kInput), ctx.field("Distance", metric)),
    ctx.actions("Klasifikasikan", () => { form.reset(); preset.value = "clusters"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, results, diagram.el));
}
