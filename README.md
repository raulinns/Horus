<img src="assets/icon.svg" width="64" height="64" alt="">

# Horus

Library dan note viewer Horus dengan penyimpanan lokal browser. Prototype LoFi
telah diimplementasikan ke React menggunakan design system dan renderer yang
sama. API Go, scanner vault, dan modul domain lain tetap tidak diaktifkan.

```text
frontend/              React + TypeScript + Vite; viewer dan pengujiannya
  scripts/             generator referensi design system
shared/                utilitas Markdown bersama
content/knowledge/     symlink ke A003_Learning (Horus-Content), hanya dibaca; lihat docs/content-format.md
docs/                  kontrak, keputusan, PRD snapshot dan bukti historis
```

## Menjalankan

Prasyarat: Node.js 22.12+ dan npm. Dari root:

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Buka `http://127.0.0.1:5173/knowledge`. Library membutuhkan konten hasil build Go: jalankan
`scripts/clone-content.sh` bila `content/knowledge` belum ada, lalu
`npm run build:content --workspace=@horus/frontend` (Go 1.23 atau lebih baru). Tidak ada backend saat aplikasi berjalan.

## Library dan viewer

- Beranda: Recent → Folders → Notes tanpa folder → Tags; tidak ada sidebar.
- Unggah Markdown ke folder atau Notes; berkas, folder, dan riwayat tersimpan di IndexedDB.
- Search bar mencari judul, isi, metadata, folder dan tag tanpa halaman pencarian terpisah.
- “Show more” pada Notes membuka semua catatan; kartu folder/tag membuka koleksinya.
- Secara bawaan semua H2 tampil dalam satu halaman. Switch *One section per page* di menu Display (mati secara bawaan) memecah catatan menjadi satu H2 per halaman; H3 tetap di halaman induknya.
- Navbar viewer awal digunakan di seluruh halaman: Horus, pemilih modul, search, Display dan Print.
- Contents memakai strip heading; judul note dan Sources berada pada navigasi materi asli, bukan toolbar baru.
- Tautan antarnote menyimpan konteks asal; sumber HTTPS/Obsidian dapat dibuka jika tercantum.
- Contoh asli `frontend/src/showcase.md` tetap tersedia; fixture regresi terisolasi di `/?syntax-test`.
- Konten berada di `content/knowledge/` (symlink ke repositori Horus-Content, hanya dibaca; folder publikasi secara bawaan, `"publish": false` di `folder.json` menyembunyikan); format dan aturan ada di `docs/content-format.md`. Impor pengguna tetap hanya di browser.
- Deployment SPA perlu fallback `/knowledge` ke `index.html`; lihat `docs/knowledge-current-architecture.md`.

## Design system

Fondasi viewer telah diekstrak ke `frontend/src/design-system/` dan dipakai oleh
viewer itu sendiri. Panduan API, token, tema dan contoh pemakaian ulang ada di
`docs/design-system.md`; katalog visual mandiri dihasilkan ke `docs/design-system.html` oleh `npm run design-system:reference` (tidak di-commit).
Regenerasi katalog: `npm run design-system:reference --workspace=@horus/frontend`.
Library dan reader memakai langsung shell viewer awal, bukan hanya token atau
referensi tampilannya, tanpa mengubah desain Figma.

## Verifikasi

```sh
npm test             # renderer, design system dan library
npm run build        # TypeScript + produksi Vite
npm run test:e2e     # library, reader dan regresi design system desktop/mobile di :4173
```

Playwright memerlukan browser binaries. Suite dashboard/multi-fixture dan
perintah backend/live lama telah dihapus. Format paket v1, backend, dan bukti run lama sudah dibuang; riwayat ada di `PROJECT_LOG.md`.

## Batas klaim

Penyimpanan hanya pada browser/origin saat ini, bukan cloud atau backend.
Menghapus site data menghapus catatan lokal; simpan berkas asli atau unduh salinannya.
Tidak ada editing, AI, autentikasi atau sinkronisasi eksternal otomatis. Media
lokal tidak diimpor dan diagram Mermaid arbitrer tetap dibatasi demi keamanan.
Ini bukan bukti kompatibilitas seluruh vault atau sertifikasi kesiapan produksi.
Kontrak, PRD, authoring skill, Figma, dan sumber vault tidak diubah.


---

<!-- merged from docs/project-sources.md -->
## Sumber proyek Quatro

### PRD

- [Quatro: Knowledge Management System — PRD](https://docs.google.com/document/d/1VfSgp_yPn3dtzL5Jkswjk1pqTU-w52u3yQ957UtHtD0/edit?tab=t.lk9365gnacmv)
- Dokumen berstatus draft; gunakan dokumen sumber untuk persyaratan dan keputusan terkini.
