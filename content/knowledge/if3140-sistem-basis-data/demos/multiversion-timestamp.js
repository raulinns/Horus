export const meta = { title: "Multiversion timestamp ordering" };

const PRESETS = {
  latihan: { label: "Latihan tanpa abort", schedule: "R1(A); R2(A); R3(B); R1(B); W3(C); W2(C); R1(C); C1; R2(D); W3(B); C3; W2(D); C2", ts: "1,2,3" },
  uas2021: { label: "UAS 2021/2022 no. 2", schedule: "R1(A); R2(C); R3(A); R2(B); W1(A); R3(C); W2(C); R1(C); W1(C); C1; R2(D); W2(D); C2; R3(D); C3", ts: "1,2,3" },
  uas2017: { label: "UAS 2017/2018 no. 1b", schedule: "R1(X); R1(Y); W1(X); W3(Y); R2(Y); W1(Z); R2(X)", ts: "10,20,30" },
  uas2020: { label: "UAS 2020/2021 no. 1b (w,x,y,z = 1,2,3,4)", schedule: "R1(A); R2(A); R3(E); R1(B); R4(B); W3(C); W2(C); R1(C); R4(A); R2(D); W3(E); W2(D); W4(B)", ts: "1,2,3,4" },
};

const MAX_OPS = 40;
const MAX_STEPS = 120;

function parseSchedule(raw, txCount) {
  const tokens = raw.split(/[\s;,]+/).filter(Boolean);
  if (tokens.length < 1 || tokens.length > MAX_OPS) throw new Error(`Schedule harus berisi 1–${MAX_OPS} operasi.`);
  return tokens.map((token, index) => {
    const match = /^([RWC])([1-9])(?:\(([A-Z])\))?$/.exec(token.toUpperCase());
    if (!match) throw new Error(`Operasi ke-${index + 1} (${token}) tidak dikenali. Pakai R1(A), W2(B), atau C1.`);
    const [, kind, tx, item] = match;
    if (kind === "C" ? item : !item) throw new Error(`Operasi ke-${index + 1} (${token}): R dan W perlu item, C tanpa item.`);
    if (Number(tx) > txCount) throw new Error(`Operasi ke-${index + 1} (${token}) memakai T${tx}, tetapi timestamp hanya diberikan untuk ${txCount} transaksi.`);
    return { kind, tx: Number(tx), item: item || "" };
  });
}

function label(op) { return op.kind === "C" ? `C${op.tx}` : `${op.kind}${op.tx}(${op.item})`; }
function name(item, v) { return `${item}${v.w}`; }
function snapshot(versions) {
  const copy = {};
  for (const [item, list] of Object.entries(versions)) copy[item] = list.map((v) => ({ ...v }));
  return copy;
}

function simulate(ops, initialTs) {
  const ts = {}; initialTs.forEach((value, index) => { ts[index + 1] = value; });
  const versions = {}, done = {}, schedule = [];
  const queue = ops.slice();
  const frames = [{ text: "Awal: setiap item hanya memiliki versi 0 dengan W-TS = 0 dan R-TS = 0.", versions: {}, ts: { ...ts }, schedule: [] }];
  while (queue.length) {
    if (frames.length > MAX_STEPS) throw new Error(`Trace melebihi ${MAX_STEPS} langkah; sederhanakan schedule.`);
    const op = queue.shift();
    const t = ts[op.tx];
    let text;
    if (op.kind === "C") { schedule.push(label(op)); text = `${label(op)}: T${op.tx} commit.`; }
    else {
      const list = versions[op.item] = versions[op.item] || [{ w: 0, r: 0, by: 0 }];
      const qk = list.filter((v) => v.w <= t).reduce((a, b) => (b.w > a.w ? b : a));
      if (op.kind === "R") {
        qk.r = Math.max(qk.r, t);
        schedule.push(label(op));
        (done[op.tx] = done[op.tx] || []).push(op);
        text = `${label(op)}: versi dengan W-TS terbesar ≤ ${t} adalah ${name(op.item, qk)}; T${op.tx} membacanya dan R-TS(${name(op.item, qk)}) = ${qk.r}.`;
      } else if (t < qk.r) {
        const fresh = Math.max(...Object.values(ts)) + 1;
        text = `${label(op)} ditolak: Qk = ${name(op.item, qk)} dan TS(T${op.tx}) = ${t} < R-TS(${name(op.item, qk)}) = ${qk.r}. T${op.tx} di-rollback, versi buatannya dihapus, timestamp baru ${fresh}, lalu instruksinya dieksekusi ulang lebih dahulu.`;
        for (const item of Object.keys(versions)) versions[item] = versions[item].filter((v) => v.by !== op.tx || v.w === 0);
        ts[op.tx] = fresh;
        schedule.push(`A${op.tx}`);
        queue.unshift(...(done[op.tx] || []), op);
        done[op.tx] = [];
      } else if (t === qk.w) {
        schedule.push(label(op));
        (done[op.tx] = done[op.tx] || []).push(op);
        text = `${label(op)}: TS(T${op.tx}) = W-TS(${name(op.item, qk)}), isi versi ditimpa.`;
      } else {
        list.push({ w: t, r: t, by: op.tx });
        list.sort((a, b) => a.w - b.w);
        schedule.push(label(op));
        (done[op.tx] = done[op.tx] || []).push(op);
        text = `${label(op)}: Qk = ${name(op.item, qk)} dengan R-TS ${qk.r} ≤ ${t}; versi baru ${op.item}${t} dibuat.`;
      }
    }
    frames.push({ text, versions: snapshot(versions), ts: { ...ts }, schedule: schedule.slice() });
  }
  return frames;
}

export function mount(root, ctx) {
  const { h } = ctx;
  const body = ctx.shell(root, {
    title: "Multiversion timestamp ordering",
    summary: "Telusuri pemilihan versi, pembuatan versi baru, dan rollback pada multiversion timestamp ordering.",
    purpose: "Memahami versi mana yang dibaca setiap transaksi dan kapan write ditolak pada MVTO.",
    algorithm: [
      "Untuk setiap R atau W oleh Ti pada Q, cari Qk: versi Q dengan W-TS terbesar yang ≤ TS(Ti).",
      "Read selalu berhasil: kembalikan Qk dan naikkan R-TS(Qk) menjadi TS(Ti) bila lebih besar.",
      "Write ditolak jika TS(Ti) < R-TS(Qk); jika TS(Ti) = W-TS(Qk), isi Qk ditimpa; selain itu, versi baru dibuat dengan W-TS = R-TS = TS(Ti).",
      "Transaksi yang ditolak di-rollback, versinya dihapus, mendapat timestamp baru, lalu instruksinya dieksekusi ulang lebih dahulu.",
    ],
    controls: [
      ["Contoh", "preset soal yang mengisi input dan langsung menghitung."],
      ["Schedule", `urutan kedatangan operasi seperti R1(A); W2(B); C1. Transaksi 1–9, item satu huruf A–Z, paling banyak ${MAX_OPS} operasi.`],
      ["Timestamp", "timestamp awal T1, T2, dan seterusnya; bilangan bulat 1–999, unik, 1–9 transaksi."],
      ["Posisi langkah", "tombol Sebelumnya/Berikutnya, slider, atau panah kiri/kanan."],
    ],
    assumptions: [
      "Versi awal setiap item bernama Q0 dengan W-TS = R-TS = 0.",
      "Timestamp baru setelah rollback adalah timestamp terbesar saat itu ditambah 1.",
      "Commit selalu berhasil; demo tidak memeriksa recoverability.",
      `Trace dibatasi ${MAX_STEPS} langkah.`,
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const schedule = h("input", { type: "text", value: PRESETS.latihan.schedule });
  const ts = h("input", { type: "text", value: PRESETS.latihan.ts });
  const status = ctx.status();
  const error = ctx.errorBox();
  const output = h("div");

  const render = (frame) => {
    status.set(frame.text);
    const items = Object.keys(frame.versions).sort();
    output.replaceChildren(
      h("p", { class: "demo-small", text: `Timestamp transaksi: ${Object.entries(frame.ts).map(([t, v]) => `T${t} = ${v}`).join(", ")}.` }),
      items.length ? ctx.table(["Item", "Versi (W-TS, R-TS)"], items.map((item) => [item, frame.versions[item].map((v) => `${item}${v.w} (${v.w}, ${v.r})`).join("; ")])) : h("p", { class: "demo-small", text: "Belum ada item yang diakses." }),
      h("p", { text: `Schedule sejauh ini: ${frame.schedule.join("; ") || "kosong"}.` }),
    );
  };
  const stepper = ctx.stepper(render);
  const clear = (text) => { stepper.clear(); error.hide(); output.replaceChildren(); status.set(text); };
  const run = () => ctx.guard(error, () => {
    const stamps = ctx.integers(ts.value, 1, 999, [1, 9]);
    if (new Set(stamps).size !== stamps.length) throw new Error("Timestamp harus unik untuk setiap transaksi.");
    stepper.load(simulate(parseSchedule(schedule.value, stamps.length), stamps));
  });
  const fill = (key) => { schedule.value = PRESETS[key].schedule; ts.value = PRESETS[key].ts; };

  preset.addEventListener("change", () => { fill(preset.value); run(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Schedule", schedule), ctx.field("Timestamp T1, T2, ...", ts)),
    ctx.actions("Telusuri", () => { form.reset(); preset.value = "latihan"; fill("latihan"); clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Telusuri kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, output));
}
