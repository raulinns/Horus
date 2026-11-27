export const meta = { title: "Snapshot isolation" };

const PRESETS = {
  latihan: { label: "Latihan tiga transaksi", schedule: "R1(A); R2(A); R3(B); R1(B); W3(C); W2(C); R1(C); C1; R2(D); W3(B); C3; W2(D); C2" },
  slide: { label: "Contoh slide 10d halaman 12", schedule: "W1(Y); C1; R2(X); R2(Y); W3(X); W3(Z); C3; R2(Z); R2(Y); W2(X); C2" },
  skew: { label: "Write skew slide 10d halaman 15", schedule: "R1(A); R1(B); R2(A); R2(B); W1(A); W2(B); C1; C2" },
};

const MAX_OPS = 40;

function parseSchedule(raw) {
  const tokens = raw.split(/[\s;,]+/).filter(Boolean);
  if (tokens.length < 1 || tokens.length > MAX_OPS) throw new Error(`Schedule harus berisi 1–${MAX_OPS} operasi.`);
  const ops = tokens.map((token, index) => {
    const match = /^([RWC])([1-9])(?:\(([A-Z])\))?$/.exec(token.toUpperCase());
    if (!match) throw new Error(`Operasi ke-${index + 1} (${token}) tidak dikenali. Pakai R1(A), W2(B), atau C1.`);
    const [, kind, tx, item] = match;
    if (kind === "C" ? item : !item) throw new Error(`Operasi ke-${index + 1} (${token}): R dan W perlu item, C tanpa item.`);
    return { kind, tx: Number(tx), item: item || "", pos: index + 1 };
  });
  const committed = new Set();
  for (const op of ops) {
    if (committed.has(op.tx)) throw new Error(`T${op.tx} masih memiliki operasi setelah commit.`);
    if (op.kind === "C") committed.add(op.tx);
  }
  return ops;
}

function label(op) { return op.kind === "C" ? `C${op.tx}` : `${op.kind}${op.tx}(${op.item})`; }

function simulate(ops) {
  const versions = {}; // item -> [{value, commit}]
  const start = {}, local = {}, status = {};
  const latest = (item, time) => (versions[item] || []).filter((v) => v.commit < time).reduce((a, b) => (!a || b.commit > a.commit ? b : a), null);
  const show = (v, item) => (v ? v.value : `${item}0`);
  const frames = [{ text: "Awal: setiap item hanya memiliki versi awal Q0.", versions: {}, status: {} }];
  for (const op of ops) {
    if (start[op.tx] === undefined) { start[op.tx] = op.pos; local[op.tx] = {}; status[op.tx] = "aktif"; }
    let text;
    if (status[op.tx] === "abort") { text = `${label(op)} diabaikan karena T${op.tx} sudah abort.`; }
    else if (op.kind === "R") {
      const own = local[op.tx][op.item];
      text = own ? `${label(op)}: T${op.tx} membaca write miliknya sendiri, ${own}.` : `${label(op)}: snapshot T${op.tx} (mulai pada waktu ${start[op.tx]}) berisi ${show(latest(op.item, start[op.tx]), op.item)}.`;
    } else if (op.kind === "W") {
      local[op.tx][op.item] = `${op.item}(T${op.tx})`;
      text = `${label(op)}: nilai baru ${op.item}(T${op.tx}) hanya disimpan di snapshot T${op.tx}.`;
    } else {
      const items = Object.keys(local[op.tx]);
      const conflict = items.filter((item) => (versions[item] || []).some((v) => v.commit > start[op.tx]));
      if (!items.length) { status[op.tx] = "commit"; text = `${label(op)}: T${op.tx} tidak menulis apa pun, commit tanpa membuat versi.`; }
      else if (conflict.length) { status[op.tx] = "abort"; text = `${label(op)}: transaksi konkuren sudah commit lebih dahulu dengan menulis ${conflict.join(", ")}. T${op.tx} bukan first committer, sehingga abort dan write lokalnya dibuang.`; }
      else {
        status[op.tx] = "commit";
        for (const item of items) (versions[item] = versions[item] || []).push({ value: local[op.tx][item], commit: op.pos });
        text = `${label(op)}: tidak ada write konkuren yang sudah commit pada ${items.join(", ")}; T${op.tx} commit dan membuat versi baru.`;
      }
    }
    const snap = {}; for (const [item, list] of Object.entries(versions)) snap[item] = list.map((v) => `${v.value} commit ${v.commit}`);
    frames.push({ text, versions: snap, status: { ...status } });
  }
  return frames;
}

export function mount(root, ctx) {
  const { h } = ctx;
  const body = ctx.shell(root, {
    title: "Snapshot isolation",
    summary: "Telusuri snapshot read, write lokal, dan aturan first-committer-wins.",
    purpose: "Memahami nilai yang dibaca setiap transaksi dari snapshot-nya dan transaksi mana yang abort saat commit.",
    algorithm: [
      "Transaksi mulai pada operasi pertamanya dan memakai snapshot data yang sudah commit sebelum waktu itu.",
      "Read mengembalikan write milik transaksi sendiri bila ada; selain itu versi commit terbaru sebelum waktu mulai.",
      "Write hanya disimpan di snapshot transaksi.",
      "Saat commit, jika ada transaksi konkuren yang sudah commit dengan menulis item yang juga ditulis, transaksi abort; selain itu write menjadi versi baru.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi schedule dan langsung menghitung."],
      ["Schedule", `operasi seperti R1(A); W2(B); C1. Transaksi 1–9, item satu huruf A–Z, paling banyak ${MAX_OPS} operasi.`],
      ["Posisi langkah", "tombol Sebelumnya/Berikutnya, slider, atau panah kiri/kanan."],
    ],
    assumptions: [
      "Nilai write ditulis simbolik, misalnya C(T3) berarti nilai C yang ditulis T3; perhitungan aritmetika dikerjakan sendiri.",
      "Waktu adalah posisi operasi pada schedule.",
      "Varian yang dipakai adalah first-committer-wins; transaksi yang abort tidak di-restart.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const schedule = h("input", { type: "text", value: PRESETS.latihan.schedule });
  const status = ctx.status();
  const error = ctx.errorBox();
  const output = h("div");

  const render = (frame) => {
    status.set(frame.text);
    const items = Object.keys(frame.versions).sort();
    output.replaceChildren(
      items.length ? ctx.table(["Item", "Versi commit (selain versi awal)"], items.map((item) => [item, frame.versions[item].join("; ")])) : h("p", { class: "demo-small", text: "Belum ada versi baru yang commit." }),
      h("p", { text: `Status transaksi: ${Object.entries(frame.status).map(([t, v]) => `T${t} ${v}`).join(", ") || "belum ada"}.` }),
    );
  };
  const stepper = ctx.stepper(render);
  const clear = (text) => { stepper.clear(); error.hide(); output.replaceChildren(); status.set(text); };
  const run = () => ctx.guard(error, () => stepper.load(simulate(parseSchedule(schedule.value))));

  preset.addEventListener("change", () => { schedule.value = PRESETS[preset.value].schedule; run(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Schedule", schedule)),
    ctx.actions("Telusuri", () => { form.reset(); preset.value = "latihan"; schedule.value = PRESETS.latihan.schedule; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Telusuri kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, output));
}
