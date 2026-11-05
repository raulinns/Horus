# Horus viewer design system

Ekstraksi implementasi aktual, 5 November 2026, dengan revisi dark mode setelahnya.
Ini bukan sinkronisasi library Figma sebelumnya. Sumber kebenaran adalah CSS serta kontrol
viewer Markdown Extended Syntax Test pada snapshot ini, bukan warna dari PRD
atau usulan brand terdahulu. Halaman produk lain tidak dihidupkan kembali.

## Hasil dan sumber kebenaran

| Artefak | Fungsi |
| --- | --- |
| `frontend/src/design-system/tokens.css` | Nilai dasar, light/dark semantic tokens, component aliases |
| `frontend/src/design-system/components.tsx` | Lima komponen React dengan native HTML props |
| `frontend/src/design-system/components.css` | Visual kontrol tanpa ketergantungan `.app` atau shell viewer |
| `frontend/src/design-system/reading.css` | Tipografi dan elemen konten melalui `.horus-reading` |
| `frontend/src/design-system/index.css` | Satu import stylesheet, termasuk font lokal berlisensi |
| `docs/design-system.html` | Katalog visual mandiri, dihasilkan dari CSS dan komponen yang sama |

Katalog bukan route aplikasi. Buka file HTML secara lokal; native switch,
input, dan disclosure dapat dicoba, sedangkan tombol tindakan hanya contoh.
Regenerasi dengan `npm run design-system:reference --workspace=@horus/frontend`.
Jangan mengedit file HTML hasil generasi untuk mengubah sistem.

## Arsitektur token

1. **Primitive**: nilai fisik seperti `--horus-blue-700: #1d5c9b`,
   `--horus-space-6: 24px`, `--horus-radius-control: 10px`.
2. **Semantic**: tujuan seperti `--horus-action`, `--horus-surface`,
   `--horus-text-secondary`, dan `--horus-reading-link`. Nilai berubah menurut mode.
3. **Component**: `--horus-button-radius`, `--horus-input-radius`,
   `--horus-tab-radius`, `--horus-paper-radius`. Mengacu ke primitive, bukan
   menyalin angka ke setiap halaman.

Properti lama `--bg`, `--surface`, `--text`, `--accent`, dan sejenisnya tetap
menjadi compatibility aliases. Kontrol dan shell lama menggunakannya, tetapi
nilai dasarnya kini hanya didefinisikan dalam token system. Jangan membuat
palet baru dengan menimpa aliases di setiap halaman.

### Warna aktual

Dark mode diperbarui setelah ekstraksi awal: canvas dan kertas bacaan kini
hitam murni, dengan aksen biru yang lebih dalam. Light mode tidak berubah.

| Peran | Light | Dark |
| --- | --- | --- |
| Canvas | `#f0f3f9` | `#000000` |
| Surface | `#ffffff` | `#000000` |
| Surface subtle / input | `#f8fafc` | `#141414` |
| Teks utama UI | `#18212f` | `#edf2f7` |
| Teks sekunder UI | `#526174` | `#b6c1cf` |
| Border | `#dce2e9` | `#666666` |
| Action / focus UI | `#1d5c9b` | `#498bc4` |
| Selected / action subtle | `#e9f1fc` | `#10253b` |
| Kertas bacaan | `#ffffff` | `#000000` |
| Teks bacaan | `#202832` | `#e6ecf0` |
| Tautan bacaan | `#205c4a` | `#91bce8` |

Aksen biru menandai navigasi/aksi UI; tautan konten berwarna hijau pada light
mode dan biru pada dark mode. Feedback callout juga diekstrak sebagai
token, termasuk perilaku dark mode yang diwarisi; bukan status form baru.

### Tipografi

| Peran | Font | Ukuran / weight / line-height |
| --- | --- | --- |
| Label kontrol | Inter | 12px / 600 / 1.5 |
| Input | Inter | 13px; mengikuti konteks form untuk line-height |
| Teks bacaan | Inter | 17px desktop, 16px mobile / 400 / 1.85 |
| H1 bacaan | Plus Jakarta Sans | clamp(36px, 4vw, 52px) / 750 / 1.16 |
| H2 bacaan | Plus Jakarta Sans | 34px desktop, 28px mobile / 650 / 1.3 |
| H3 bacaan | Plus Jakarta Sans | 24px desktop, 22px mobile / 650 / 1.3 |
| Kode inline | JetBrains Mono | .84em / 400 / 1.65 |

Font sudah self-hosted sebagai data WOFF2 dalam `reference-fonts.css`, berikut
teks lisensinya. Heading bukan Inter-only: dokumentasi sengaja mengikuti
implementasi, bukan menggantinya dengan keputusan desain historis lain.
Paragraf dibatasi 72ch; alignment justify tetap dipertahankan sebagai perilaku
lama, bukan klaim bahwa itu optimal untuk semua bahasa/konten.

### Spacing, bentuk dan kedalaman

- Skala utama: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96px.
- Offset kontrol 7/10/14px yang sudah ada tetap dipertahankan untuk kesetaraan visual;
  tidak dipaksakan masuk grid baru.
- Radius: kode inline 3px; kode/callout 6px; pager 8px; toolbar 10px;
  input/tab 12px; popover 16px; kertas bacaan 20px.
- Border 1px. Focus outline 3px dengan offset 3px; warna mengikuti konteks UI/bacaan.
- Shadow hanya untuk hasil pencarian dan drawer; paper memakai border, bukan shadow baru.
- Drawer memakai .22s ease-out dan menghormati reduced motion.

**Tidak semua sudut dijadikan 16px.** Permintaan ini mengekstrak website yang
ada. Menyatukan semua radius atau memperbesar target kontrol adalah revisi
desain tersendiri, bukan perubahan diam-diam dalam ekstraksi.

## Komponen publik

### Button

`<Button variant="toolbar" />` adalah default: tinggi minimum 36px, radius
10px. `variant="page"` memakai tinggi minimum 40px, radius 8px, dan warna aksi.
Mendukung native `disabled`, `type`, event handlers, ARIA dan `ref`.
Default `type="button"`; gunakan `type="submit"` secara eksplisit pada form.
Jangan memakai tombol untuk navigasi URL. Tidak ada loading API atau varian
primary/destructive yang dikarang karena viewer belum memilikinya.

### TextInput

Input native, lebar 100%, radius 12px. Mendukung label terhubung dengan `id`,
`aria-describedby`, `readOnly`, `disabled`, `aria-invalid`, serta native ref
React 19. Label/help/error tetap tanggung jawab komposisi form. Placeholder
bukan label. Visual validasi error belum didesain; `aria-invalid` tidak otomatis
menghasilkan border/error text. Padding ikon/shortcut adalah concern layout,
bukan bawaan semua input.

### Switch

Checkbox native dengan `role="switch"`, 38×22px, thumb 16px. Mendukung
`checked/onChange` atau `defaultChecked`, label dan `disabled`. Gunakan label
yang menyatakan kondisi ketika aktif; Space tetap perilaku native. Tidak
menyimpan preference atau mengganti tema sendiri. Area hit visualnya tetap
kecil seperti viewer; perlu review target sentuh sebelum aplikasi baru.

### Disclosure

Native `details/summary`: props `summary`, `summaryId`, `summaryClassName`,
`summaryLabel`, serta native `open`/`onToggle`. Dapat menerima heading sebagai
summary, seperti frontmatter/Markdown viewer. Enter/Space memakai perilaku
browser, tanpa state React duplikat. Bukan dialog, tooltip atau dropdown menu
dengan focus trap. Fokus popup/drawer tidak otomatis diselesaikan komponen ini.

### TabLink

Anchor navigasi dengan `tone="neutral"` atau `tone="blue"`.
Gunakan `aria-current="page"` atau `"location"` untuk penanda aktif. Komponen
sengaja tidak memakai `role="tab"`: ini navigasi link, bukan ARIA tab widget
dengan roving focus. Routing/no-reload tetap milik pemanggil.

## Cara memakai pada halaman lain

Tambahkan stylesheet sekali di entry aplikasi, bukan menyalin CSS viewer:

```tsx
import "./design-system/index.css";
```

Contoh komposisi konseptual dalam `frontend/src/ExamplePage.tsx` (file ini tidak
dibuat sebagai halaman aplikasi):

```tsx
import { Button, Disclosure, Switch, TabLink, TextInput } from "./design-system";

export function ExamplePage() {
  return <div className="horus-theme" data-theme="light">
    <nav aria-label="Navigasi halaman">
      <TabLink href="/notes" tone="blue" aria-current="page">Catatan</TabLink>
    </nav>
    <label htmlFor="title">Judul</label>
    <TextInput id="title" name="title" />
    <label>Tampilkan detail<Switch defaultChecked /></label>
    <Button>Terapkan</Button>
    <article className="horus-reading">
      <h1>Judul halaman</h1>
      <p>Konten memakai skala bacaan dan tema yang sama.</p>
      <Disclosure summary="Lihat sumber"><pre>Metadata sumber</pre></Disclosure>
    </article>
  </div>;
}
```

`data-theme` ditentukan aplikasi; tidak ada global storage atau auto-detection
baru. Untuk permukaan umum, gunakan semantic token dalam CSS lokal:

```css
.page-content {
  max-width: var(--horus-page-max);
  margin-inline: auto;
  padding: var(--horus-space-6);
  background: var(--horus-canvas);
  color: var(--horus-text);
}
```

Untuk tabel konten, gunakan `.horus-reading` dan bungkus tabel dalam
`.table-wrap` agar overflow berada pada tabel. Styles konten juga mencakup
code, formula, figure, blockquote dan callout yang sudah didukung renderer.
Sanitization, Markdown parsing dan demo isolation bukan tanggung jawab CSS.

## Layout dan batas ekstraksi

Layout viewer tetap berada di `shell.css`: topbar 64px, material navigation
dengan kontrol kiri dan link centered, rail awal 260px, page maximum 1300px,
paper maximum 1040px. Rail berubah menjadi drawer pada ≤1100px; topbar
berkomposisi ulang pada ≤760px; penyempitan navigation sides pada ≤1320px.
Breakpoint tetap literal media queries; custom properties bukan pengganti
yang valid untuk kondisi media query native.

Shell tidak dipaksa menjadi satu komponen generik: focus handling, resize,
scroll position, fragment navigation dan routing memang khusus reader.
Halaman lain boleh memakai token dan kontrol tanpa membuat elemen `.app`,
sidebar, parser atau seluruh CSS shell. Katalog mandiri menguji batas ini.

## Verifikasi dan kekurangan yang dipertahankan

- Sebelum refactor, direkam 12 screenshot: desktop/mobile × light/dark ×
  reading/settings/source. Pengujian setelah ekstraksi membandingkan dengan
  golden tersebut menggunakan `maxDiffPixels: 0` dan sensitivitas per-pixel
  default Playwright (0.2), tanpa memperbarui baseline. Ini bukan perbandingan
  byte PNG atau klaim semua kemungkinan state identik. Ini bukti historis
  sebelum perubahan dark mode; baseline dark diperbarui untuk palet baru.
- Unit menguji native semantics, labels, disabled, aliases, warna/radius,
  dan pasangan kontras inti. Browser menguji viewer dan komponen tanpa shell.
- `npm test`, `npm run build`, dan `npm run test:e2e` adalah perintah acceptance.
- Katalog HTML menghitung rasio dari token opaque dengan relative luminance
  sRGB. Target internal 4.5:1 untuk teks dan 3:1 untuk batas kontrol; hasil
  rinci ada di tabel katalog. Pasangan teks inti memenuhi target tersebut.
- **Border input light belum memenuhi 3:1 terhadap surface.** Nilai dark telah
  direvisi, tetapi seluruh kombinasi batas kontrol belum diaudit menyeluruh.
- Target toolbar mobile 32px dan switch visual 38×22px diwarisi; belum menjadi
  standar hit area 44px. Disabled opacity, callout gradient, seluruh kombinasi
  status, zoom dan screen reader belum diaudit tuntas.
- Mechanical detector mencatat empat warning bawaan: tiga border satu sisi
  pada blockquote/callout/embed dan satu gradient judul callout. Ini dicatat,
  bukan dianggap lulus atau diperbaiki diam-diam karena scope bukan redesign.
- Percobaan pertama generator katalog gagal karena JSX default membutuhkan
  `React`; perintah diperbaiki dengan `tsx --tsconfig tsconfig.node.json` dan
  regenerasi serta pengujian katalog mandiri kemudian lulus.
- Tidak menambah Selector, Card, modal, task/meeting screen atau komponen yang
  tidak punya contoh aktif. Jadikan itu pekerjaan desain berikutnya bila diperlukan.

Klaimnya adalah reusable foundation dan kesetaraan pada kasus teruji, bukan
sertifikasi aksesibilitas, usability, performa atau kesiapan produksi.
