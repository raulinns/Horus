// Authorization grant graph: GRANT ... WITH GRANT OPTION, then REVOKE ... CASCADE or RESTRICT.
export const meta = { title: "Authorization grant graph" };

const ROOT = "DBA";
const MAX_USERS = 10;
const MAX_GRANTS = 16;
const MAX_REVOKES = 6;

const PRESETS = {
  ganda: { label: "Jalur ganda, CASCADE", grants: "DBA>U1, DBA>U2, U1>U3, U2>U3, U3>U4, U1>U5", revokes: "DBA>U1", mode: "CASCADE" },
  restrict: { label: "Jalur ganda, RESTRICT", grants: "DBA>U1, DBA>U2, U1>U3, U2>U3, U3>U4, U1>U5", revokes: "DBA>U1", mode: "RESTRICT" },
  siklus: { label: "Siklus tanpa akar", grants: "DBA>U1, U1>U2, U2>U3, U3>U2", revokes: "U1>U2", mode: "CASCADE" },
  dua: { label: "Cabut dua pemberi", grants: "DBA>U1, DBA>U2, U1>U3, U2>U3, U3>U4, U1>U5", revokes: "DBA>U1, DBA>U2", mode: "CASCADE" },
};

function parseEdges(raw, what, max, min) {
  const items = raw.split(/[\s,;]+/).filter(Boolean);
  if (items.length < min || items.length > max) throw new Error(`${what}: masukkan ${min}–${max} pasangan seperti DBA>U1, dipisahkan koma.`);
  return items.map((token, i) => {
    const m = /^([A-Za-z][A-Za-z0-9]{0,5})>([A-Za-z][A-Za-z0-9]{0,5})$/.exec(token);
    if (!m) throw new Error(`${what} ke-${i + 1} (${token}) harus berbentuk Pemberi>Penerima, nama 1–6 huruf atau angka diawali huruf.`);
    const [from, to] = [m[1].toUpperCase(), m[2].toUpperCase()];
    if (from === to) throw new Error(`${what} ke-${i + 1} (${token}): pemberi dan penerima tidak boleh sama.`);
    if (to === ROOT) throw new Error(`${what} ke-${i + 1} (${token}): ${ROOT} adalah akar dan tidak dapat menerima privilege.`);
    return { from, to };
  });
}

const key = (e) => `${e.from}>${e.to}`;

// Users that still hold the privilege: reachable from ROOT through the remaining edges.
function holders(edges) {
  const held = new Set([ROOT]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const e of edges) if (held.has(e.from) && !held.has(e.to)) { held.add(e.to); grew = true; }
  }
  return held;
}

// Remove one edge, then every edge whose grantor no longer holds the privilege, until stable.
function cascade(edges, target) {
  let rest = edges.filter((e) => key(e) !== key(target));
  for (;;) {
    const held = holders(rest);
    const next = rest.filter((e) => held.has(e.from));
    if (next.length === rest.length) return rest;
    rest = next;
  }
}

export function simulate(grantText, revokeText, mode) {
  const grants = parseEdges(grantText, "Grant", MAX_GRANTS, 1);
  const revokes = revokeText.trim() ? parseEdges(revokeText, "Revoke", MAX_REVOKES, 1) : [];
  if (mode !== "CASCADE" && mode !== "RESTRICT") throw new Error("Mode harus CASCADE atau RESTRICT.");
  const users = new Set([ROOT]);
  const edges = [];
  grants.forEach((g, i) => {
    if (!holders(edges).has(g.from)) throw new Error(`Grant ke-${i + 1} (${key(g)}): ${g.from} belum memegang privilege saat memberi, jadi GRANT ditolak.`);
    if (edges.some((e) => key(e) === key(g))) throw new Error(`Grant ke-${i + 1} (${key(g)}) sudah ada sebelumnya.`);
    edges.push(g); users.add(g.from); users.add(g.to);
  });
  if (users.size - 1 > MAX_USERS) throw new Error(`Paling banyak ${MAX_USERS} pengguna selain ${ROOT}.`);
  const levels = {};
  const order = [ROOT];
  levels[ROOT] = 0;
  for (let i = 0; i < order.length; i++) for (const e of edges) if (e.from === order[i] && levels[e.to] === undefined) { levels[e.to] = levels[e.from] + 1; order.push(e.to); }
  const snap = (list, text, lost) => ({ text, edges: list.slice(), held: holders(list), lost, users: [...users], levels });
  const frames = [snap(edges, `Awal: ${edges.length} grant. Semua pengguna terhubung ke ${ROOT}, sehingga semuanya memegang SELECT.`, [])];
  let current = edges;
  revokes.forEach((r, i) => {
    const label = `REVOKE ke-${i + 1} (${key(r)}, ${mode})`;
    if (!current.some((e) => key(e) === key(r))) throw new Error(`Revoke ke-${i + 1} (${key(r)}): grant ini tidak ada pada graf saat itu.`);
    const before = holders(current);
    const after = cascade(current, r);
    const removed = current.length - after.length - 1;
    if (mode === "RESTRICT" && removed > 0) {
      frames.push(snap(current, `${label}: ditolak, karena ${removed} grant lain bergantung padanya (pesan PostgreSQL: dependent privileges exist). Graf tidak berubah.`, []));
      return;
    }
    const held = holders(after);
    const lost = [...before].filter((u) => !held.has(u));
    const kept = held.has(r.to) ? ` ${r.to} tetap memegang SELECT melalui jalur lain.` : "";
    frames.push(snap(after, `${label}: ${1 + removed} grant dihapus. ${lost.length ? `Kehilangan SELECT: ${lost.join(", ")}.` : "Tidak ada yang kehilangan SELECT."}${kept}`, lost));
    current = after;
  });
  return frames;
}

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "Authorization grant graph",
    summary: "Telusuri siapa yang masih memegang privilege setelah GRANT WITH GRANT OPTION dan REVOKE CASCADE atau RESTRICT.",
    purpose: "Memahami bahwa privilege bertahan selama ada jalur dari DBA, sehingga mencabut satu grant tidak selalu menghapus privilege penerima.",
    algorithm: [
      "Proses daftar grant sesuai urutan. Grant hanya sah bila pemberi sudah memegang privilege, yaitu terhubung ke DBA.",
      "Untuk setiap revoke, hapus sisi pemberi ke penerima.",
      "Hitung ulang pengguna yang masih terhubung ke DBA. Hapus semua sisi yang pemberinya tidak lagi terhubung, lalu ulangi sampai tidak ada perubahan.",
      "Pada mode RESTRICT, bila langkah 3 akan menghapus sisi lain, revoke ditolak dan graf tidak berubah.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi semua input dan langsung menghitung."],
      ["Daftar grant", `pasangan Pemberi>Penerima seperti DBA>U1, dipisahkan koma; 1–${MAX_GRANTS} pasangan, paling banyak ${MAX_USERS} pengguna selain DBA.`],
      ["Daftar revoke", `pasangan Pemberi>Penerima yang dicabut sesuai urutan; 0–${MAX_REVOKES} pasangan.`],
      ["Mode", "CASCADE ikut mencabut privilege turunan; RESTRICT menolak bila ada privilege turunan."],
      ["Posisi langkah", "tombol Sebelumnya/Berikutnya, slider, atau panah kiri/kanan."],
    ],
    assumptions: [
      "Satu privilege pada satu objek, misalnya SELECT pada film, dan setiap grant memakai WITH GRANT OPTION.",
      "DBA adalah pemilik objek dan akar graf; DBA tidak dapat menerima atau kehilangan privilege.",
      "RESTRICT ditolak bila pencabutan akan menghapus grant lain. PostgreSQL menolak RESTRICT setiap kali penerima pernah meneruskan privilege, sehingga hasilnya dapat berbeda bila penerima masih memegang privilege dari pemberi lain.",
      "Posisi simpul ditentukan oleh jarak terpendek dari DBA pada graf awal.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const grants = h("input", { type: "text", value: PRESETS.ganda.grants });
  const revokes = h("input", { type: "text", value: PRESETS.ganda.revokes });
  const mode = h("select", null, h("option", { value: "CASCADE", text: "CASCADE" }), h("option", { value: "RESTRICT", text: "RESTRICT" }));
  const status = ctx.status();
  const error = ctx.errorBox();
  const empty = () => s("svg", { viewBox: "0 0 640 40", role: "img", "aria-label": "Graf belum dihitung." });
  const diagram = ctx.diagram(empty(), "");
  const output = h("div");

  const draw = (frame) => {
    const rows = {};
    for (const u of frame.users) (rows[frame.levels[u]] = rows[frame.levels[u]] || []).push(u);
    const depth = Object.keys(rows).length;
    const W = 640, H = depth * 90 + 10, pos = {};
    Object.entries(rows).forEach(([lvl, list]) => list.forEach((u, i) => { pos[u] = { x: ((i + 1) * W) / (list.length + 1), y: Number(lvl) * 90 + 40 }; }));
    const marker = s("defs", null, s("marker", { id: "gg-arr", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto" }, s("path", { d: "M0 0L10 5L0 10z", fill: "currentColor" })));
    const lines = frame.edges.map((e) => {
      const a = pos[e.from], b = pos[e.to];
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      return s("line", { x1: a.x + (dx / len) * 26, y1: a.y + (dy / len) * 26, x2: b.x - (dx / len) * 30, y2: b.y - (dy / len) * 30, stroke: "currentColor", "stroke-width": "1.5", "marker-end": "url(#gg-arr)" });
    });
    const nodes = frame.users.map((u) => {
      const on = frame.held.has(u);
      return s("g", null,
        s("circle", { cx: pos[u].x, cy: pos[u].y, r: "26", fill: "none", stroke: "currentColor", "stroke-width": on ? "3" : "1", "stroke-dasharray": on ? null : "4 3" }),
        s("text", { x: pos[u].x, y: pos[u].y + 5, "text-anchor": "middle", "font-size": "14", "font-weight": on ? "700" : "400", fill: "currentColor", text: u }),
        s("text", { x: pos[u].x, y: pos[u].y + 42, "text-anchor": "middle", "font-size": "12", fill: "currentColor", text: u === ROOT ? "pemilik" : on ? "memegang" : "tanpa hak" }));
    });
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Authorization graph. Rincian ada pada teks di bawah gambar." }, marker, ...lines, ...nodes);
    const holdersText = frame.users.filter((u) => u !== ROOT && frame.held.has(u));
    const text = `Sisi grant: ${frame.edges.map(key).join(", ") || "tidak ada"}. Memegang SELECT: ${holdersText.join(", ") || "tidak ada"}.`;
    diagram.set(svg, text);
  };

  const render = (frame) => {
    status.set(frame.text);
    draw(frame);
    output.replaceChildren(ctx.table(["Pengguna", "Status", "Menerima dari"], frame.users.filter((u) => u !== ROOT).map((u) => [
      u,
      frame.held.has(u) ? "memegang SELECT" : "tanpa SELECT",
      frame.edges.filter((e) => e.to === u).map((e) => e.from).join(", ") || "tidak ada",
    ])));
  };
  const stepper = ctx.stepper(render);
  const clear = (text) => { stepper.clear(); error.hide(); output.replaceChildren(); diagram.set(empty(), ""); status.set(text); };
  const run = () => ctx.guard(error, () => stepper.load(simulate(grants.value, revokes.value, mode.value)));
  const fill = (p) => { grants.value = p.grants; revokes.value = p.revokes; mode.value = p.mode; };

  preset.addEventListener("change", () => { fill(PRESETS[preset.value]); run(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" },
      ctx.field("Contoh", preset),
      ctx.field("Daftar grant (Pemberi>Penerima)", grants),
      ctx.field("Daftar revoke (Pemberi>Penerima)", revokes),
      ctx.field("Mode", mode)),
    ctx.actions("Telusuri", () => { form.reset(); preset.value = "ganda"; fill(PRESETS.ganda); clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Telusuri kembali."); });
  form.addEventListener("change", (event) => { if (event.target === mode) clear("Input berubah. Telusuri kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, diagram.el, output));
}
