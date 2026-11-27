export const meta = { title: "Linear regression: least squares" };

const PRESETS = {
  small: { label: "Lima titik (hitungan tangan)", pts: "1,2; 2,3; 3,5; 4,4; 5,6", mode: "exact", eta: "0,05", iter: "100", x: "6" },
  descent: { label: "Gradient descent", pts: "1,2; 2,3; 3,5; 4,4; 5,6", mode: "descent", eta: "0,05", iter: "60", x: "6" },
  outlier: { label: "Satu titik pencilan", pts: "1,1; 2,2; 3,3; 4,4; 5,15", mode: "exact", eta: "0,05", iter: "100", x: "6" },
};
const fmt = (x) => (Math.round(x * 10000) / 10000).toFixed(4).replace(".", ",");
const num = (x) => String(Math.round(x * 1e6) / 1e6).replace(".", ",");
const toNumber = (t) => Number(String(t).trim().replace(",", "."));

function parse(raw) {
  const items = raw.split(";").map((t) => t.trim()).filter(Boolean);
  if (items.length < 3 || items.length > 20) throw new Error("Masukkan 3–20 titik x,y dipisahkan titik koma.");
  const pts = items.map((token, i) => {
    const parts = token.split(",").map((t) => t.trim());
    const x = toNumber(parts[0]), y = toNumber(parts[1]);
    if (parts.length !== 2 || parts[0] === "" || parts[1] === "" || !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1000 || Math.abs(y) > 1000)
      throw new Error(`Titik ke-${i + 1} (${token}) harus berbentuk x,y dengan nilai antara -1000 dan 1000.`);
    return { x, y };
  });
  if (new Set(pts.map((p) => p.x)).size < 2) throw new Error("Nilai x harus bervariasi; semua x sama tidak menentukan slope.");
  if (new Set(pts.map((p) => p.y)).size < 2) throw new Error("Nilai y harus bervariasi agar R^2 terdefinisi.");
  return pts;
}
function exact(pts) {
  const n = pts.length, mx = pts.reduce((a, p) => a + p.x, 0) / n, my = pts.reduce((a, p) => a + p.y, 0) / n;
  const sxy = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0), sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  const b1 = sxy / sxx;
  return { b0: my - b1 * mx, b1 };
}
function metrics(pts, b0, b1) {
  const n = pts.length, my = pts.reduce((a, p) => a + p.y, 0) / n;
  const err = pts.map((p) => p.y - (b0 + b1 * p.x));
  const sse = err.reduce((a, e) => a + e * e, 0), sst = pts.reduce((a, p) => a + (p.y - my) ** 2, 0);
  return { mae: err.reduce((a, e) => a + Math.abs(e), 0) / n, mse: sse / n, sse, r2: 1 - sse / sst };
}
function descent(pts, eta, iterations) {
  const n = pts.length;
  let b0 = 0, b1 = 0;
  const frames = [{ t: 0, b0, b1 }];
  for (let t = 1; t <= iterations; t += 1) {
    const g0 = pts.reduce((a, p) => a - (2 / n) * (p.y - b0 - b1 * p.x), 0);
    const g1 = pts.reduce((a, p) => a - (2 / n) * (p.y - b0 - b1 * p.x) * p.x, 0);
    b0 -= eta * g0; b1 -= eta * g1;
    if (!Number.isFinite(b0) || !Number.isFinite(b1) || Math.abs(b0) > 1e9 || Math.abs(b1) > 1e9) throw new Error(`Pembaruan divergen pada iterasi ${t}. Kecilkan learning rate.`);
    frames.push({ t, b0, b1 });
  }
  return frames;
}

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "Linear regression: least squares",
    summary: "Cocokkan garis lurus ke titik data dengan rumus least squares atau dengan gradient descent.",
    purpose: "Memahami bahwa garis least squares meminimalkan jumlah kuadrat residual, membaca MAE, MSE, dan R^2, dan melihat gradient descent mendekati solusi analitik.",
    algorithm: [
      "Mode analitik: slope b1 = jumlah (x-rata x)(y-rata y) dibagi jumlah (x-rata x)^2, dan intercept b0 = rata y - b1 * rata x.",
      "Mode gradient descent: mulai dari b0 = b1 = 0, lalu ulangi b = b - eta * gradien J, dengan J = rata-rata (y - b0 - b1 x)^2.",
      "Hitung residual e = y - prediksi, lalu MAE = rata |e|, MSE = rata e^2, dan R^2 = 1 - SSE/SST.",
      "Prediksi nilai y untuk x yang dimasukkan: y = b0 + b1 x.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi semua kontrol dan langsung menghitung."],
      ["Titik data", "3–20 titik x,y dipisahkan titik koma; nilai antara -1000 dan 1000; x dan y harus bervariasi."],
      ["Metode", "analitik (least squares) atau gradient descent."],
      ["eta", "learning rate, bilangan 0,0001–1 (hanya gradient descent)."],
      ["Iterasi", "bilangan bulat 1–200 (hanya gradient descent)."],
      ["x prediksi", "nilai x yang diprediksi, antara -1000 dan 1000."],
    ],
    assumptions: [
      "Satu feature (simple linear regression); data buatan penulis, bukan data emisi pada slide.",
      "Gradient descent memakai seluruh data pada setiap iterasi (batch) dan fungsi tujuan MSE.",
      "Pembaruan yang menjadi tak hingga atau lebih dari 1e9 dianggap divergen dan ditolak.",
      "Metrik dihitung pada data yang sama dengan data latih, sehingga tidak mengukur kinerja pada data baru.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const pts = h("input", { type: "text", value: PRESETS.small.pts });
  const mode = h("select", null, h("option", { value: "exact", text: "Analitik (least squares)", selected: true }), h("option", { value: "descent", text: "Gradient descent" }));
  const eta = h("input", { type: "text", inputmode: "decimal", value: "0,05" });
  const iter = h("input", { type: "text", inputmode: "numeric", value: "100" });
  const xq = h("input", { type: "text", inputmode: "decimal", value: "6" });
  const error = ctx.errorBox();
  const status = ctx.status();
  const detail = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");
  let state = null;

  const draw = (points, b0, b1) => {
    const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const lineYs = [b0 + b1 * minX, b0 + b1 * maxX];
    const lo = Math.min(...ys, ...lineYs), hi = Math.max(...ys, ...lineYs);
    const W = 520, H = 320, pad = 34, sx = (maxX - minX) || 1, sy = (hi - lo) || 1;
    const px = (x) => pad + ((x - minX) / sx) * (W - 2 * pad), py = (y) => H - pad - ((y - lo) / sy) * (H - 2 * pad);
    const parts = [s("rect", { x: 0.5, y: 0.5, width: W - 1, height: H - 1, fill: "none", stroke: "currentColor", "stroke-opacity": 0.3 })];
    for (const p of points) parts.push(s("line", { x1: px(p.x), y1: py(p.y), x2: px(p.x), y2: py(b0 + b1 * p.x), stroke: "currentColor", "stroke-dasharray": "3 3", "stroke-opacity": 0.7 }));
    parts.push(s("line", { x1: px(minX), y1: py(lineYs[0]), x2: px(maxX), y2: py(lineYs[1]), stroke: "currentColor", "stroke-width": 2.5 }));
    for (const p of points) parts.push(s("circle", { cx: px(p.x), cy: py(p.y), r: 5, fill: "currentColor" }));
    parts.push(s("text", { x: pad, y: 18, "font-size": 12, fill: "currentColor", text: `y = ${num(b0)} + ${num(b1)} x` }));
    const text = `Garis y = ${fmt(b0)} + ${fmt(b1)} x. Garis putus-putus adalah residual setiap titik.`;
    return [s("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Diagram sebar titik data, garis regresi, dan residual. Rincian ada pada teks di bawah gambar." }, ...parts), text];
  };

  const stepper = ctx.stepper((frame, index, total) => {
    const m = metrics(state.points, frame.b0, frame.b1);
    const prediction = frame.b0 + frame.b1 * state.x;
    status.set(`${state.mode === "exact" ? "Solusi analitik" : `Iterasi ${frame.t} dari ${total - 1}`}: b0 = ${fmt(frame.b0)}, b1 = ${fmt(frame.b1)}. MAE ${fmt(m.mae)}, MSE ${fmt(m.mse)}, R^2 ${fmt(m.r2)}. Prediksi pada x = ${num(state.x)}: ${fmt(prediction)}.${state.mode === "descent" ? ` Solusi analitik: b0 = ${fmt(state.ref.b0)}, b1 = ${fmt(state.ref.b1)}.` : ""}`);
    detail.replaceChildren(ctx.table(["x", "y", "Prediksi", "Residual"], state.points.map((p) => [num(p.x), num(p.y), fmt(frame.b0 + frame.b1 * p.x), fmt(p.y - frame.b0 - frame.b1 * p.x)])));
    const [svg, text] = draw(state.points, frame.b0, frame.b1);
    diagram.set(svg, text);
  });
  const clear = (text) => { stepper.clear(); error.hide(); status.set(text); detail.replaceChildren(); diagram.set(empty(), ""); state = null; };
  const run = () => ctx.guard(error, () => {
    const points = parse(pts.value);
    const x = toNumber(xq.value);
    if (xq.value.trim() === "" || !Number.isFinite(x) || Math.abs(x) > 1000) throw new Error("Masukkan x prediksi antara -1000 dan 1000.");
    const ref = exact(points);
    let frames;
    if (mode.value === "exact") frames = [{ t: 0, ...ref }];
    else {
      const e = toNumber(eta.value), n = Number(iter.value);
      if (eta.value.trim() === "" || !Number.isFinite(e) || e < 0.0001 || e > 1) throw new Error("Masukkan eta antara 0,0001 dan 1.");
      if (iter.value.trim() === "" || !Number.isInteger(n) || n < 1 || n > 200) throw new Error("Masukkan iterasi bilangan bulat 1–200.");
      frames = descent(points, e, n);
    }
    state = { points, x, mode: mode.value, ref };
    stepper.load(frames, frames.length - 1);
  });
  preset.addEventListener("change", () => {
    const p = PRESETS[preset.value];
    pts.value = p.pts; mode.value = p.mode; eta.value = p.eta; iter.value = p.iter; xq.value = p.x;
    run();
  });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Titik data x,y (3–20, pisahkan dengan titik koma)", pts), ctx.field("Metode", mode), ctx.field("eta (0,0001–1)", eta), ctx.field("Iterasi (1–200)", iter), ctx.field("x prediksi", xq)),
    ctx.actions("Cocokkan garis", () => { form.reset(); preset.value = "small"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, detail, diagram.el));
}
