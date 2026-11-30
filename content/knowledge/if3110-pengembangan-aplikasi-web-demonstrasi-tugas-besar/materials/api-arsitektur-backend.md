---
title: API dan Arsitektur Backend
---

## Gambaran besar

API adalah satu-satunya pintu yang dilalui antarmuka untuk mengubah negara sistem. Karena itu mutu API menentukan apakah aturan di lapisan bawah, seperti approval dan idempotency, benar-benar terjaga. Kelompok ini membahas empat konsep: kontrak dan semantik HTTP, middleware pelindung, optimistic concurrency, dan pagination. Keempatnya menjawab satu pertanyaan, yaitu bagaimana klien dan server saling memahami tanpa salah tafsir, walaupun banyak permintaan datang bersamaan.

## REST, kontrak OpenAPI, dan semantik status HTTP

Klien dan server dikembangkan terpisah, sehingga keduanya memerlukan perjanjian tertulis.

### Konsep

REST adalah gaya arsitektur yang memperlakukan sistem sebagai kumpulan resource yang dimanipulasi melalui antarmuka seragam (Fielding, 2000). Semantik metode dan kode status HTTP didefinisikan pada RFC 9110: 202 berarti permintaan diterima tetapi belum selesai diproses, 401 berarti tidak terautentikasi, 403 berarti dilarang, dan 409 berarti konflik dengan keadaan sumber daya. Kode 429 untuk pembatasan laju didefinisikan pada RFC 6585. Kontrak OpenAPI menuliskan perjanjian ini dalam bentuk yang dapat dibaca mesin.

### Implementasi di Tocatdz

Kontrak berada di `api/openapi.yaml` dengan 39 path menurut dokumen konsep, dan tipe frontend dibangkitkan darinya melalui skrip `gen:api` pada `web/package.json`. Kode status dipakai bermakna: 202 untuk eksekusi yang diterima, 401 tanpa sesi, 403 tanpa izin, 409 untuk konflik status, dan 429 untuk pembatasan laju. Dokumen konsep mencatat bahwa semuanya terukur pada pengujian lokal.

> [!example] Contoh
> Dari dokumen konsep Milestone 2.
> Eksekusi sebelum approval lengkap dijawab 409, bukan 400, karena permintaannya sendiri valid tetapi bertentangan dengan status change request. Eksekusi yang diterima dijawab 202 karena pekerjaannya baru diantrekan.

### Alternatif yang tidak dipilih

Mengembalikan 200 untuk semua hasil dengan pesan galat di badan membuat klien dan alat pemantau tidak dapat membedakan keberhasilan dari kegagalan tanpa membaca badan. Kontrak tanpa generator tipe membuat frontend dan backend mudah bergeser.

### Risiko jika salah

Kode status yang keliru menyesatkan klien: 200 untuk pekerjaan yang belum selesai mendorong klien menganggapnya selesai.

## Middleware, request ID, dan pemulihan panic

Logika lintas-endpoint tidak layak ditulis ulang pada setiap handler.

### Konsep

Middleware adalah lapisan yang membungkus handler untuk menangani urusan bersama seperti identitas request, header keamanan, pencatatan, dan pemulihan dari panic. Pada Go, panic yang tidak ditangani mengakhiri goroutine request, sehingga server perlu memulihkannya agar satu request buruk tidak menjatuhkan layanan.

### Implementasi di Tocatdz

Fungsi pembungkus pada `api/middleware.go:47-110` menetapkan `X-Request-ID`, mengatur `Cache-Control: no-store`, membungkus respons agar status tercatat, dan memulihkan panic tanpa membocorkan nilainya. Bila panic terjadi setelah respons dimulai, koneksi diputus dengan `http.ErrAbortHandler`, bukan ditambah JSON galat yang merusak badan respons (`api/middleware.go:91-102`).

### Alternatif yang tidak dipilih

Menaruh logika yang sama di tiap handler mengundang lupa dan inkonsistensi. Membiarkan panic naik ke server bawaan membuat galat tanpa korelasi.

### Risiko jika salah

Pesan panic yang bocor ke klien dapat membuka rincian internal. Menulis JSON setelah respons dimulai menghasilkan badan rusak.

## Optimistic concurrency pada resource

Dua pengguna dapat membuka resource yang sama dan bertindak berdasarkan tampilan yang sudah usang.

### Konsep

Optimistic concurrency membiarkan banyak pihak bekerja tanpa lock, tetapi memeriksa saat menulis bahwa data belum berubah sejak dibaca, biasanya lewat nomor versi (Fowler, Optimistic Offline Lock). Bila versi berbeda, penulisan ditolak sebagai konflik.

### Implementasi di Tocatdz

Setiap migration dan change request memiliki `revision`, dan aksi seperti setuju atau eksekusi wajib menyertakan revisi yang dilihat pengguna, sebagaimana skema `ApprovalInput` dan `ExecuteInput` pada `api/openapi.yaml`. Contohnya terlihat pada `EnqueueApproved`, yang menolak dengan konflik bila `current.Revision != expectedRevision` (`postgres/m2_workflow.go:295`). Dokumen konsep menyebut uji `TestConcurrentExecuteAndUpdateCAS` untuk balapan eksekusi dan ubah.

> [!warning] Miskonsepsi umum
> Buatan penulis.
> Keyakinan yang keliru: "Konflik revisi adalah bug yang harus disembunyikan dari pengguna." Pernyataan yang benar: 409 adalah hasil yang benar dan sengaja, karena menandakan pengguna bertindak atas data usang. Antarmuka sebaiknya meminta pengguna memuat ulang.

### Alternatif yang tidak dipilih

Pessimistic locking menahan lock selama pengguna berpikir, sehingga tidak cocok untuk web. Last-write-wins menimpa perubahan orang lain secara diam-diam.

### Risiko jika salah

Tanpa revisi, persetujuan dapat berlaku pada SQL yang sudah diubah setelah disetujui.

## Pagination

Daftar riwayat dapat tumbuh tanpa batas.

### Konsep

Pagination membagi hasil menjadi halaman agar respons berukuran terbatas. Penyaringan harus diterapkan sebelum pemotongan halaman, jika tidak halaman dapat tampak bolong.

### Implementasi di Tocatdz

Daftar memakai parameter `page` dan `limit` serta penanda `has_next`. Menurut README bagian Riwayat, penyaringan hide rollback diterapkan sebelum pagination agar halaman tidak bolong.

### Alternatif yang tidak dipilih

Mengembalikan seluruh daftar sederhana tetapi boros. Pagination berbasis kursor menghindari pergeseran saat data bertambah, tetapi lebih rumit.

### Risiko jika salah

Menyaring setelah memotong membuat halaman berisi sedikit atau nol entri padahal data masih ada di halaman berikutnya.

Sisi server kini lengkap. Berikutnya, bagaimana antarmuka di browser mengonsumsi API ini.
