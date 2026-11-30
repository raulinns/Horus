---
title: Pengujian dan Pengiriman
---

## Gambaran besar

Kode yang benar pada mesin pengembang belum tentu benar ketika dikirim, dibebani, atau diserang. Karena itu kelompok terakhir membahas bagaimana Tocatdz dibuktikan dan diantarkan: unit dan integration test, test double, pengujian end-to-end, stress test, analisis statis, kontainerisasi, dan integrasi berkelanjutan. Setiap konsep menjawab satu jenis risiko yang tidak ditangkap oleh yang lain.

## Unit test dibanding integration test

### Konsep

Test pyramid menyarankan banyak unit test yang cepat, lebih sedikit integration test, dan sedikit test end-to-end (Fowler; Vocke). Unit test memeriksa satu bagian secara terisolasi. Integration test memeriksa kerja sama bagian dengan dependensi nyata, misalnya database.

### Implementasi di Tocatdz

Unit test memakai fake dan berjalan tanpa database. Integration test memakai PostgreSQL nyata dengan database sementara per test, dikendalikan variabel `TEST_DATABASE_URL`. Menurut dokumen konsep terdapat 109 berkas `_test.go` Go dan 62 berkas uji frontend, dan seluruh `go test ./... -count=1` lulus pada sesi verifikasi dengan PostgreSQL 17 (paket `postgres` memakan sekitar 120 detik), sedangkan uji MySQL dilewati karena `TEST_MYSQL_TARGET_DSN` tidak diset.

### Alternatif yang tidak dipilih

Hanya unit test dengan mock database tidak menangkap kesalahan SQL, trigger, atau constraint. Hanya integration test lambat dan sulit menunjuk penyebab.

### Risiko jika salah

Banyak invariant Tocatdz hidup di trigger dan indeks. Unit test dengan fake tidak melihatnya, sehingga integration test pada database nyata wajib.

## Test double dan injeksi dependensi

### Konsep

Test double menggantikan dependensi dengan pengganti terkendali, seperti fake dan stub (Fowler, Test Double). Injeksi dependensi memungkinkan penggantian itu karena dependensi diberikan dari luar.

### Implementasi di Tocatdz

Jam (`security.Clock`), sumber entropi, dan hasher disuntikkan, sehingga perilaku waktu dan acak dapat diuji deterministik. Contohnya, `DefaultBackoff` dibungkus oleh `w.cfg.Backoff` dan `w.now()` pada worker (`worker/worker.go:371-387`), sehingga uji dapat memberi jeda nol.

### Alternatif yang tidak dipilih

Memanggil `time.Now()` langsung membuat uji bergantung pada waktu nyata dan sulit diulang.

### Risiko jika salah

Uji yang bergantung pada jam nyata menjadi flaky dan akhirnya diabaikan.

## Pengujian end-to-end

### Konsep

Uji end-to-end menjalankan sistem lengkap lewat antarmukanya seperti pengguna. Playwright mengotomasi browser pada beberapa profil perangkat.

### Implementasi di Tocatdz

Playwright berjalan pada profil desktop dan mobile terhadap server sungguhan (`web/e2e/real*.spec.ts`, termasuk `real-workflow.spec.ts`, `real-batch.spec.ts`, dan `real-responsive.spec.ts`). Menurut dokumen konsep, uji ini tidak dijalankan pada sesi verifikasi, sehingga hasilnya belum terverifikasi.

### Alternatif yang tidak dipilih

Pengujian manual tidak dapat diulang konsisten. Hanya uji komponen tidak menangkap kegagalan integrasi antara SPA dan API.

### Risiko jika salah

Tanpa E2E, perubahan yang memecah alur lintas halaman baru diketahui oleh pengguna.

## Load dan stress testing dengan k6

### Konsep

Stress test menaikkan beban sampai melewati kapasitas normal untuk menemukan titik patah dan perilaku saat gagal. k6 menjalankan skenario beban dari skrip dan mengevaluasi ambang (threshold).

### Implementasi di Tocatdz

Beban naik $1\times$, $2\times$, $4\times$, $8\times$, lalu turun, dan keberhasilan job dihitung dari status akhir, bukan dari respons 202 (`loadtest/k6/stress.js`, `docs/k6/`). Hasilnya perlu perhatian: README mencatat ambang p95 baca 500 ms tidak terpenuhi bahkan pada beban $1\times$ (662 ms), dan ambang kegagalan dilanggar pada $8\times$. Stress test menemukan bahwa penulisan sesi pada setiap request memicu konflik compare-and-swap pada kolom `revision`, sehingga 25% request gagal dengan 409. Perbaikannya menulis sesi hanya saat rotasi, kenaikan hak, atau `last_seen` lebih tua dari 30 detik (`security/auth_service.go:209-210`, `:341`).

> [!example] Contoh
> Dari dokumen konsep Milestone 2.
> Pada beban tinggi, setiap request menulis baris sesi yang sama. Request paralel saling menimpa revisi dan sebagian menerima 409. Setelah penulisan dibatasi, hanya satu dari banyak request dalam 30 detik yang menulis, sehingga konflik hilang.

### Alternatif yang tidak dipilih

Menghitung keberhasilan dari 202 saja menyembunyikan job yang gagal di worker. Beban datar tidak menemukan titik patah.

### Risiko jika salah

Menyembunyikan ambang yang gagal merusak kredibilitas. Cara jujur adalah menunjukkan analisis penyebabnya.

## SAST dengan CodeQL

### Konsep

Static Application Security Testing (SAST) menganalisis kode tanpa menjalankannya untuk menemukan pola kerentanan. CodeQL memperlakukan kode sebagai basis data yang dapat dikueri, dan suite `security-extended` menambah kueri keamanan.

### Implementasi di Tocatdz

Workflow menganalisis Go dan JavaScript/TypeScript dengan `security-extended` (`.github/workflows/codeql.yml`). README mendokumentasikan dua temuan severity tinggi yang diperbaiki (pada password hasher dan skrip diagnostik k6) dan hasil pindai ulang nol temuan.

### Alternatif yang tidak dipilih

Hanya tinjauan manual tidak konsisten. Hanya SAST tidak menangkap cacat logika seperti konflik sesi.

### Risiko jika salah

Mengabaikan temuan tanpa catatan keputusan membuat kerentanan terulang.

## Kontainerisasi

### Konsep

Kontainer mengemas aplikasi dan dependensinya agar berjalan sama di mana pun. Build bertahap (multi-stage) memisahkan lingkungan build dari image akhir yang kecil, dan menjalankan sebagai pengguna non-root mengurangi dampak kompromi.

### Implementasi di Tocatdz

Dockerfile bertahap memakai Node untuk SPA, Go untuk binary, dan Alpine untuk runtime, dengan `CGO_ENABLED=0` dan pengguna non-root. `docker-compose.yml` memuat healthcheck PostgreSQL, `depends_on` dengan kondisi `service_healthy`, dan profil observability.

### Alternatif yang tidak dipilih

Satu image besar membawa kompiler ke produksi. Menjalankan sebagai root memperluas permukaan serangan.

### Risiko jika salah

Tanpa healthcheck, aplikasi dapat mulai sebelum database siap dan gagal saat startup.

## Integrasi berkelanjutan

### Konsep

Continuous integration menjalankan build dan uji otomatis pada setiap perubahan, sehingga cacat terdeteksi cepat (Humble dan Farley, 2010).

### Implementasi di Tocatdz

Workflow `database-integration.yml` menjalankan PostgreSQL 18 dan MySQL 8.4 sebagai service lalu `go test ./...`. Pada sesi verifikasi lokal dipakai PostgreSQL 17 dan MySQL dilewati, sehingga CI mencakup kombinasi yang tidak diuji lokal.

### Alternatif yang tidak dipilih

Uji hanya di mesin pengembang bergantung pada disiplin individu.

### Risiko jika salah

Bila CI tidak memakai database nyata, trigger dan constraint tidak teruji pada setiap perubahan.
