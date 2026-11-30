---
title: Frontend
---

## Gambaran besar

Antarmuka Tocatdz harus menampilkan pekerjaan yang berlangsung lama tanpa membuat pengguna menunggu di halaman kosong. Karena itu frontend dibangun sebagai Single Page Application (SPA), yaitu aplikasi yang memuat satu halaman lalu memperbarui tampilan lewat API. Kelompok ini membahas tujuh konsep: pilihan SPA dibanding SSR, routing sisi klien, pengelolaan state server, klien API, desain responsif, pemisahan kode, dan cache HTTP aset.

## SPA dibanding SSR

Pilihan arsitektur tampilan menentukan seberapa halus pengalaman pengguna dan seberapa rumit penyajiannya.

### Konsep

Pada Server-Side Rendering (SSR), server mengirim HTML utuh untuk setiap navigasi. Pada SPA, browser memuat kerangka sekali, lalu mengambil data lewat API dan menggambar ulang bagian yang berubah (Mesbah dan van Deursen, 2007). SPA unggul pada interaksi dinamis, termasuk loading state, tetapi membebani browser dengan JavaScript awal yang lebih besar.

### Implementasi di Tocatdz

SPA di repo adalah React 19 dengan Vite. Hasil build ditanam ke binary Go melalui `//go:embed all:dist` (`spa/spa.go:19-20`), sehingga satu proses melayani API dan antarmuka. Jalur `api`, `healthz`, dan `metrics` dicadangkan agar tidak dijawab halaman SPA (`spa/spa.go:33-34`). Semua halaman, termasuk login dan admin, berada dalam satu aplikasi (`web/src/App.tsx:29-66`). Menurut dokumen konsep, tampilan Milestone 1 memakai Go template (SSR), dan Milestone 2 menggantinya seluruhnya dengan SPA.

> [!example] Contoh
> Dari dokumen konsep Milestone 2.
> Migration berjalan puluhan detik. Pada SPA, halaman monitor job tetap hidup dan memperbarui status tanpa muat ulang, sedangkan pada SSR pengguna harus menekan refresh berkali-kali.

### Alternatif yang tidak dipilih

SSR murni lebih sederhana untuk SEO dan beban awal, tetapi kurang cocok untuk pemantauan langsung. Menjalankan SPA dan API pada proses terpisah menambah komponen yang harus dideploy.

### Risiko jika salah

SPA yang tidak mencadangkan jalur API akan menjawab permintaan API yang salah ketik dengan halaman HTML, sehingga klien menerima respons yang tidak dapat diurai.

## Routing sisi klien

Tanpa muat ulang, peralihan halaman harus diatur di browser.

### Konsep

Routing sisi klien memetakan URL ke komponen tanpa meminta halaman baru ke server, memakai History API. React Router menyediakan rute bersarang dan layout bersama.

### Implementasi di Tocatdz

`web/src/App.tsx:29-66` mendefinisikan rute bersarang: `GuestOnly` membungkus `/login`, `RequireAuth` membungkus aplikasi, `DatabaseLayout` membungkus rute per database, dan `RequireAdmin` membungkus rute admin. Rute `*` menampilkan `ErrorPage` berstatus 404.

### Alternatif yang tidak dipilih

Satu halaman HTML per rute lebih sederhana tetapi memuat ulang seluruh aplikasi. Guard yang hanya di server tidak dapat mengarahkan pengguna tanpa muat ulang.

### Risiko jika salah

Guard di klien bukan keamanan sebenarnya, karena kode klien dapat diubah. Penegakan izin tetap harus ada di server.

## State server dan polling

Data dari server berbeda sifatnya dari state lokal: ia dimiliki pihak lain dan dapat usang.

### Konsep

Pustaka seperti TanStack Query memperlakukan data server sebagai cache dengan masa segar, invalidasi, dan pengambilan ulang otomatis. Polling mengambil ulang data pada interval tertentu untuk memantau proses berjalan.

### Implementasi di Tocatdz

Halaman monitor job memakai `useQuery` dengan `refetchInterval` yang bergantung pada status job (`web/src/pages/jobs/JobMonitorPage.tsx:39`). Setelah aksi, cache diinvalidasi dengan `invalidateQueries`, misalnya pada daftar attempt dan change request (`web/src/pages/jobs/JobMonitorPage.tsx:52-55`) dan daftar migration (`web/src/pages/migrations/MigrationNewPage.tsx:29`).

### Alternatif yang tidak dipilih

Menyimpan data server di state global manual memerlukan penanganan cache dan duplikasi sendiri. WebSocket memberi pembaruan langsung tetapi menambah kerumitan server.

### Risiko jika salah

Interval polling terlalu rapat membebani server. Tanpa invalidasi, layar menampilkan data lama setelah pengguna bertindak.

## Klien API

Semua halaman memerlukan cara seragam memanggil server.

### Konsep

Klien API terpusat mengelola kredensial, header keamanan, dan bentuk galat. CSRF (Cross-Site Request Forgery) dicegah dengan token yang harus menyertai permintaan yang mengubah data.

### Implementasi di Tocatdz

`ApiClient` memakai cookie sesi same-origin, header `X-CSRF-Token` untuk mutasi, dan galat terstruktur (`web/src/api/client.ts:51-89`).

### Alternatif yang tidak dipilih

Memanggil `fetch` langsung di tiap halaman menggandakan logika dan mudah melupakan token CSRF.

### Risiko jika salah

Mutasi tanpa token CSRF dapat dipicu situs lain atas nama pengguna yang sedang masuk.

## Desain responsif

Pengguna membuka aplikasi dari layar yang ukurannya beragam.

### Konsep

Responsive web design menyesuaikan tata letak dengan lebar layar memakai grid fleksibel dan media query (Marcotte, 2010). Tujuannya, satu basis kode melayani semua ukuran tanpa gulir horizontal.

### Implementasi di Tocatdz

Titik patah 768 piksel mengubah sidebar menjadi offcanvas (`web/src/components/layout/AppLayout.tsx:9`, `web/src/styles/shell.css:24`). Pengujian E2E mengukur gulir horizontal pada lebar 360 dan 1440 (`web/e2e/real-responsive.spec.ts`), tetapi menurut dokumen konsep pengujian itu tidak dijalankan pada sesi verifikasi, sehingga statusnya belum diverifikasi.

> [!warning] Miskonsepsi umum
> Buatan penulis.
> Keyakinan yang keliru: "Responsif berarti hanya mengecilkan tampilan desktop." Pernyataan yang benar: tata letak harus berubah, misalnya sidebar menjadi offcanvas, agar konten tetap terbaca dan dapat dioperasikan.

### Alternatif yang tidak dipilih

Situs mobile terpisah menggandakan pemeliharaan. Lebar tetap memaksa gulir horizontal pada ponsel.

### Risiko jika salah

Titik patah yang tidak diuji menyembunyikan tombol penting pada layar kecil.

## Pemisahan kode

Bundel JavaScript besar memperlambat muat awal.

### Konsep

Code splitting memecah bundel menjadi bagian yang dimuat saat diperlukan (web.dev). Pada React, `lazy` dan `import()` dinamis memuat komponen berat hanya ketika dirender.

### Implementasi di Tocatdz

Hanya editor SQL yang dimuat malas: `const SqlEditor = lazy(() => import('./SqlEditor.tsx'))` (`web/src/components/ui/SqlField.tsx:4`). Rute halaman tidak dimuat malas; pencarian pemakaian `lazy` pada rute tidak menemukannya, sehingga bundel awal lebih besar. Hal ini bukan syarat spesifikasi.

### Alternatif yang tidak dipilih

Memuat semua rute malas mengecilkan bundel awal tetapi menambah jeda saat berpindah halaman.

### Risiko jika salah

Editor kode yang dimuat di awal menambah ukuran bundel awal bagi pengguna yang hanya membuka halaman daftar.

## Cache HTTP aset

Aset statis jarang berubah, tetapi berkas masuk harus selalu segar.

### Konsep

Cache HTTP (RFC 9111) mengatur penyimpanan respons. Direktif `immutable` (RFC 8246) menyatakan isi tidak berubah selama masa simpan, sehingga browser tidak perlu memvalidasi. Nama berkas yang memuat hash isi memungkinkan masa simpan panjang tanpa risiko usang.

### Implementasi di Tocatdz

Aset berhash di `assets/` dikirim `public, max-age=31536000, immutable`, `index.html` tidak pernah di-cache, dan berkas lain memakai ETag dari hash isi (`spa/spa.go:23-27`, `:105-113`).

### Alternatif yang tidak dipilih

Cache pendek untuk semua berkas menyederhanakan pembaruan tetapi memboroskan transfer.

### Risiko jika salah

Meng-cache `index.html` lama membuat pengguna memuat aset yang sudah dihapus.

Sampai di sini, sistem sudah dapat dipakai. Pertanyaan berikutnya adalah bagaimana kita mengetahui apa yang terjadi di dalamnya saat berjalan.
