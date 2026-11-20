export const meta = { title: "Lock schedule" };

const PRESETS = {
  soal5: { label: "FOR SHARE dan FOR UPDATE tiga transaksi", schedule: "S1(A); S2(A); X1(A); C2; S1(A); S3(A); C1; C3" },
  deadlock: { label: "Deadlock dua baris", schedule: "X1(E); X2(P); X1(P); X2(E); C1" },
  urutan: { label: "Urutan akses sama, tanpa deadlock", schedule: "X1(E); X1(P); X2(E); X2(P); C1; C2" },
  upgrade: { label: "Upgrade S ke X bersamaan", schedule: "S1(A); S2(A); X1(A); X2(A); C1" },
};

const MAX_OPS = 40;

function parseSchedule(raw) {
  const tokens = raw.split(/[\s;,]+/).filter(Boolean);
  if (tokens.length < 1 || tokens.length > MAX_OPS) throw new Error(`Schedule harus berisi 1–${MAX_OPS} operasi.`);
  const ops = tokens.map((token, index) => {
    const match = /^([SXC])([1-9])(?:\(([A-Z])\))?$/.exec(token.toUpperCase());
    if (!match) throw new Error(`Operasi ke-${index + 1} (${token}) tidak dikenali. Pakai S1(A), X2(B), atau C1.`);
    const [, kind, tx, item] = match;
    if (kind === "C" ? item : !item) throw new Error(`Operasi ke-${index + 1} (${token}): S dan X perlu item, C tanpa item.`);
    return { kind, tx: Number(tx), item: item || "" };
  });
  const committed = new Set();
  for (const op of ops) {
    if (committed.has(op.tx)) throw new Error(`T${op.tx} masih memiliki operasi setelah commit.`);
    if (op.kind === "C") committed.add(op.tx);
  }
  return ops;
}

const label = (op) => (op.kind === "C" ? `C${op.tx}` : `${op.kind}${op.tx}(${op.item})`);

function simulate(ops) {
  const holders = {}; // item -> {tx: "S" | "X"}
  const waiting = []; // {tx, item, mode}, urutan mulai menunggu
  const deferred = {}; // tx -> operasi yang tiba saat tx menunggu
  const status = {};
  const conflicts = (item, tx, mode) => Object.entries(holders[item] || {}).filter(([other, held]) => Number(other) !== tx && (mode === "X" || held === "X")).map(([other]) => Number(other));
  const snapshot = () => {
    const items = new Set([...Object.keys(holders), ...waiting.map((w) => w.item)]);
    const rows = {};
    for (const item of [...items].sort()) {
      const held = Object.entries(holders[item] || {}).map(([t, m]) => `T${t} ${m}`).join(", ") || "-";
      const queue = waiting.filter((w) => w.item === item).map((w) => `T${w.tx} minta ${w.mode}`).join(", ") || "-";
      rows[item] = { held, queue };
    }
    return { rows, status: { ...status } };
  };
  const release = (tx) => { for (const item of Object.keys(holders)) { delete holders[item][tx]; if (!Object.keys(holders[item]).length) delete holders[item]; } };
  const cycleThrough = (start) => {
    const edges = (tx) => { const w = waiting.find((x) => x.tx === tx); return w ? conflicts(w.item, tx, w.mode) : []; };
    const seen = new Set();
    const walk = (tx) => { for (const next of edges(tx)) { if (next === start) return true; if (!seen.has(next)) { seen.add(next); if (walk(next)) return true; } } return false; };
    return walk(start);
  };
  const log = [];
  const abort = (tx, why) => { release(tx); const i = waiting.findIndex((w) => w.tx === tx); if (i >= 0) waiting.splice(i, 1); delete deferred[tx]; status[tx] = "abort"; log.push(why); };
  let execute;
  const drain = () => {
    let progress = true;
    while (progress) {
      progress = false;
      for (const w of [...waiting]) {
        if (conflicts(w.item, w.tx, w.mode).length) continue;
        waiting.splice(waiting.indexOf(w), 1);
        (holders[w.item] = holders[w.item] || {})[w.tx] = w.mode;
        status[w.tx] = "aktif";
        log.push(`T${w.tx} akhirnya memperoleh ${w.mode} pada ${w.item}.`);
        const pending = deferred[w.tx] || []; deferred[w.tx] = [];
        for (const op of pending) { if (status[w.tx] === "aktif" || status[w.tx] === undefined) execute(op); else deferred[w.tx].push(op); }
        progress = true; break;
      }
    }
  };
  execute = (op) => {
    const { tx, item, kind } = op;
    if (kind === "C") { release(tx); status[tx] = "commit"; log.push(`${label(op)}: T${tx} commit dan melepas semua lock.`); drain(); return; }
    const mine = (holders[item] || {})[tx];
    if (mine === "X" || mine === kind) { log.push(`${label(op)}: T${tx} sudah memegang ${mine} pada ${item}; lock ${mine === "X" && kind === "S" ? "X tidak diturunkan (tanpa downgrade)" : "tidak berubah"}.`); return; }
    const blockers = conflicts(item, tx, kind);
    if (!blockers.length) { (holders[item] = holders[item] || {})[tx] = kind; status[tx] = "aktif"; log.push(`${label(op)}: ${mine ? `upgrade ${mine} ke ${kind}` : `T${tx} memperoleh ${kind}`} pada ${item}.`); return; }
    waiting.push({ tx, item, mode: kind }); status[tx] = "menunggu";
    log.push(`${label(op)}: konflik dengan ${blockers.map((b) => `T${b}`).join(", ")}; T${tx} menunggu ${kind} pada ${item}.`);
    if (cycleThrough(tx)) { abort(tx, `Wait-for graph memuat siklus; T${tx} menjadi korban deadlock dan abort (ERROR deadlock detected).`); drain(); }
  };
  const frames = [{ text: "Awal: belum ada lock yang dipegang.", ...snapshot() }];
  for (const op of ops) {
    log.length = 0;
    if (status[op.tx] === "commit") throw new Error(`T${op.tx} masih memiliki operasi setelah commit.`);
    if (status[op.tx] === "abort") log.push(`${label(op)} diabaikan karena T${op.tx} sudah abort.`);
    else if (status[op.tx] === "menunggu") { (deferred[op.tx] = deferred[op.tx] || []).push(op); log.push(`${label(op)} ditunda: T${op.tx} masih menunggu lock.`); }
    else execute(op);
    frames.push({ text: log.join(" "), ...snapshot() });
  }
  return frames;
}

export function mount(root, ctx) {
  const { h } = ctx;
  const body = ctx.shell(root, {
    title: "Lock schedule",
    summary: "Telusuri lock S dan X per item, penantian, upgrade, dan deteksi deadlock pada schedule beberapa transaksi.",
    purpose: "Melihat transaksi mana yang menunggu, kapan lock dilepas, dan kapan wait-for graph membentuk siklus.",
    algorithm: [
      "Setiap operasi S atau X meminta lock pada item. Lock diberikan bila tidak konflik dengan pemegang lain; S dengan S kompatibel, selain itu konflik.",
      "Bila konflik, transaksi menunggu dan operasi berikutnya milik transaksi itu ditunda sampai lock diperoleh.",
      "Setelah transaksi menunggu, graf tunggu diperiksa; bila ada siklus melalui transaksi itu, ia menjadi korban dan abort.",
      "Commit melepas semua lock transaksi (strict 2PL), lalu antrean menunggu diperiksa menurut urutan menunggu.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi schedule dan langsung menghitung."],
      ["Schedule", `operasi seperti S1(A); X2(B); C1. Transaksi 1–9, item satu huruf A–Z, paling banyak ${MAX_OPS} operasi.`],
      ["Posisi langkah", "tombol Sebelumnya/Berikutnya, slider, atau panah kiri/kanan."],
    ],
    assumptions: [
      "S meniru SELECT FOR SHARE, X meniru SELECT FOR UPDATE atau UPDATE; lock dilepas hanya saat commit.",
      "Lock X tidak pernah diturunkan menjadi S; S dapat naik menjadi X bila tidak ada pemegang lain.",
      "Korban deadlock adalah transaksi yang permintaannya menutup siklus; deadlock_timeout dan nilai kunci lain tidak dimodelkan.",
      "Antrean dilayani menurut urutan menunggu; transaksi korban tidak di-restart.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const schedule = h("input", { type: "text", value: PRESETS.soal5.schedule });
  const status = ctx.status();
  const error = ctx.errorBox();
  const output = h("div");

  const render = (frame) => {
    status.set(frame.text);
    const items = Object.keys(frame.rows);
    output.replaceChildren(
      items.length ? ctx.table(["Item", "Pemegang lock", "Antrean menunggu"], items.map((item) => [item, frame.rows[item].held, frame.rows[item].queue])) : h("p", { class: "demo-small", text: "Belum ada lock yang dipegang atau ditunggu." }),
      h("p", { text: `Status transaksi: ${Object.entries(frame.status).map(([t, v]) => `T${t} ${v}`).join(", ") || "belum ada"}.` }),
    );
  };
  const stepper = ctx.stepper(render);
  const clear = (text) => { stepper.clear(); error.hide(); output.replaceChildren(); status.set(text); };
  const run = () => ctx.guard(error, () => stepper.load(simulate(parseSchedule(schedule.value))));

  preset.addEventListener("change", () => { schedule.value = PRESETS[preset.value].schedule; run(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Schedule", schedule)),
    ctx.actions("Telusuri", () => { form.reset(); preset.value = "soal5"; schedule.value = PRESETS.soal5.schedule; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Telusuri kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, output));
}
