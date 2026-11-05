import { readFile, writeFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import type { CSSProperties } from "react";
import { Button, Disclosure, Switch, TabLink, TextInput } from "../src/design-system";
import { contrastRatio, readTokenModes, resolveToken } from "./design-system-tokens";

const modes = readTokenModes();
const palette = [
  ["Canvas", "--horus-canvas"], ["Surface", "--horus-surface"],
  ["Text", "--horus-text"], ["Secondary", "--horus-text-secondary"],
  ["Action", "--horus-action"], ["Selected", "--horus-action-subtle"],
  ["Reading link", "--horus-reading-link"], ["Border", "--horus-border"]
] as const;
const pairs = [
  ["UI text / surface", "--horus-text", "--horus-surface", 4.5],
  ["Secondary / canvas", "--horus-text-secondary", "--horus-canvas", 4.5],
  ["Placeholder / input", "--horus-text-tertiary", "--horus-surface-subtle", 4.5],
  ["Selected label", "--horus-action-text", "--horus-action-subtle", 4.5],
  ["Reading text", "--horus-reading-text", "--horus-reading-surface", 4.5],
  ["Reading link", "--horus-reading-link", "--horus-reading-surface", 4.5],
  ["Control border", "--horus-border", "--horus-surface", 3]
] as const;

function ThemeReference({ mode }: { mode: "light" | "dark" }) {
  const values = modes[mode];
  return <section className="horus-theme mode-panel" data-theme={mode}>
    <h2>{mode === "light" ? "Light" : "Dark"}</h2>
    <div className="swatches">{palette.map(([label, token]) => <div key={token}>
      <span className="swatch" style={{ background: `var(${token})` } as CSSProperties} />
      <strong>{label}</strong><code>{resolveToken(values, token)}</code>
    </div>)}</div>
    <h3>Kontrol yang dipakai viewer</h3>
    <div className="example-row"><Button>Tampilan</Button><Button variant="page">Selanjutnya →</Button><Button disabled>Tidak tersedia</Button></div>
    <label className="example-field" htmlFor={`${mode}-search`}>Cari bagian catatan<TextInput id={`${mode}-search`} type="search" placeholder="Cari bagian catatan…" /></label>
    <label className="example-row">Satu header per halaman<Switch defaultChecked /></label>
    <nav className="example-row" aria-label={`Contoh navigasi ${mode}`}><TabLink href="#reading" tone="blue" aria-current="page">Materi</TabLink><TabLink href="#sources">Sumber</TabLink></nav>
    <Disclosure summary="Frontmatter · contoh" summaryId={`${mode}-frontmatter`}><pre>{'title: "Contoh materi"\nstatus: draft'}</pre></Disclosure>
    <div className="type-sample"><strong>Inter · UI 12–14px</strong><p>Plus Jakarta Sans · heading</p><code>JetBrains Mono · kode</code></div>
  </section>;
}

const markup = renderToStaticMarkup(<>
  <h1>Horus · design system hasil ekstraksi</h1>
  <p>Snapshot 5 November 2026. Nilai diambil dari viewer yang berjalan, bukan rancangan ulang Figma. Kontrol di bawah adalah contoh dokumentasi; tidak menyimpan data.</p>
  <div className="mode-grid"><ThemeReference mode="light" /><ThemeReference mode="dark" /></div>
  <section className="horus-theme mode-panel" data-theme="light" id="reading">
    <h2>Pola bacaan</h2>
    <article className="horus-reading reading-example"><h2>Judul materi</h2><p>Konten belajar mendapat ruang utama. <a href="#sources">Tautan sumber</a> memakai aksen hijau, berbeda dari aksi navigasi biru.</p><pre><code>const materi = "Markdown Extended Syntax Test";</code></pre></article>
  </section>
  <section id="sources"><h2>Pengukuran kontras</h2><p>Rasio dihitung dari token opaque; bukan sertifikasi aksesibilitas runtime. Batas kontrol yang halus tetap memiliki kekurangan dan tidak diubah dalam ekstraksi ini.</p>
    <div className="table-scroll"><table><thead><tr><th>Mode</th><th>Pasangan</th><th>Rasio</th><th>Target</th><th>Hasil</th></tr></thead><tbody>{Object.entries(modes).flatMap(([mode, values]) => pairs.map(([label, foreground, background, target]) => {
      const ratio = contrastRatio(resolveToken(values, foreground), resolveToken(values, background));
      return <tr key={`${mode}-${label}`}><td>{mode}</td><td>{label}</td><td>{ratio.toFixed(2)}:1</td><td>{target}:1</td><td>{ratio >= target ? "Memenuhi pasangan ini" : "Belum memenuhi"}</td></tr>;
    }))}</tbody></table></div>
  </section>
  <section><h2>Aturan pemakaian</h2><ul><li>Import satu stylesheet dan lima komponen dari frontend/src/design-system.</li><li>Bungkus permukaan dengan horus-theme dan data-theme="light" atau "dark".</li><li>Gunakan horus-reading untuk tipografi konten; shell dan routing bukan bagian komponen fondasi.</li><li>Radius diwarisi per fungsi: 8px pager, 10px kontrol, 12px input/tab, 16px popover, 20px kertas.</li><li>Label wajib untuk input/switch; gunakan aria-current pada link navigasi, bukan role tab.</li></ul><p>Native details/switch dapat dicoba. Komponen tidak menyertakan parser, API, penyimpanan tema atau fokus drawer.</p></section>
</>);

const css = (await Promise.all(["reference-fonts.css", "design-system/tokens.css", "design-system/components.css", "design-system/reading.css"].map((file) => readFile(new URL(`../src/${file}`, import.meta.url), "utf8")))).join("\n");
const layout = `
body { margin: 0; font: 15px/1.6 Inter, sans-serif; color: var(--foreground, #18212f); }
main { max-width: 1100px; margin: 0 auto; }
h1 { font: 650 28px/1.3 'Plus Jakarta Sans', sans-serif; margin: 0 0 16px; }
h2 { font-size: 20px; margin: 0 0 16px; } h3 { font-size: 15px; margin: 24px 0 12px; }
p { margin: 0 0 24px; } section { margin: 24px 0; }
.mode-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.mode-panel { padding: 16px; border-radius: var(--horus-radius-lg); background: var(--horus-canvas); min-width: 0; }
.mode-grid > section { margin: 0; }
.swatches { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.swatches > div { display: grid; gap: 4px; min-width: 0; font-size: 11px; }
.swatch { display: block; height: 40px; border: 1px solid var(--border); border-radius: 8px; }
.swatches code { font: 10px/1.5 'JetBrains Mono', monospace; }
.example-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin: 16px 0; }
.example-field { display: grid; gap: 8px; margin: 16px 0; }
.mode-panel pre { overflow: auto; font-family: 'JetBrains Mono', monospace; font-size: 12px; }
.type-sample { margin-top: 24px; }.type-sample p { font: 650 20px/1.4 'Plus Jakarta Sans', sans-serif; margin: 12px 0; }
.reading-example { padding: 24px; }.reading-example h2 { margin-top: 0; }
.table-scroll { overflow-x: auto; } table { border-collapse: collapse; width: 100%; font-size: 13px; }
th, td { padding: 10px; text-align: left; border-bottom: 1px solid var(--border, #dce2e9); }
@media(max-width:640px) { .mode-grid { grid-template-columns: minmax(0, 1fr); } .swatches { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
`;
await writeFile(new URL("../../docs/design-system.html", import.meta.url), `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Horus design system</title><style>${css}\n${layout}</style></head><body><main>${markup}</main></body></html>\n`);
console.log("Generated docs/design-system.html from actual tokens and reusable components.");
