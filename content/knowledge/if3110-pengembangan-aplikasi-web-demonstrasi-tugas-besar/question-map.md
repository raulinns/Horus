---
title: Peta Soal
---

## UTS

Cakupan dan soal belum diberikan.

## UAS

Cakupan dan soal belum diberikan.

## Latihan Approval

### Soal pemahaman

Mengapa pemohon change request tidak boleh menyetujui permintaannya sendiri, dan di lapisan mana aturan itu ditegakkan?

> [!example]- Jawaban
> Aturan itu menerapkan separation of duties: perubahan berisiko harus dilihat oleh orang lain selain pengusulnya.
>
> Aturan ditegakkan di service pada `migration/workflow_service.go:242` dan di transaksi database pada `postgres/m2_workflow.go:261`.
>
> Pemeriksaan di transaksi penting karena pemanggil yang melewati service tetap ditolak.

Apa yang dijawab server bila editor non-leader menyetujui, dan apa bila ia mengeksekusi sebelum approval lengkap?

> [!example]- Jawaban
> Persetujuan oleh non-leader dijawab 403 karena pelakunya tidak berwenang.
>
> Eksekusi sebelum approval lengkap dijawab 409 karena status change request belum `approved`.

## Latihan Database dan Integritas Data

### Soal pemahaman

Mengapa aturan satu migration `pending` per database dijaga indeks unik parsial, bukan hanya pemeriksaan di aplikasi?

> [!example]- Jawaban
> Pemeriksaan di aplikasi rentan race condition: dua request paralel sama-sama lolos lalu sama-sama menyisipkan.
>
> Indeks unik parsial `migrations_one_pending_idx` dievaluasi database pada setiap penulisan, sehingga hanya satu baris `pending` yang dapat ada.

Mengapa validator SQL menolak perintah transaksi dan `CONCURRENTLY`?

> [!example]- Jawaban
> Runner sudah membungkus SQL dalam transaksinya sendiri bersama receipt.
>
> `COMMIT` atau `BEGIN` dari pengguna dapat memecah batas transaksi itu, sedangkan `CONCURRENTLY` tidak boleh berjalan di dalam transaksi.

Mengapa tabel receipt berada di skema yang dimiliki role `NOLOGIN`?

> [!example]- Jawaban
> Receipt adalah bukti eksekusi. Bila SQL migration dapat menulisnya, bukti itu dapat dipalsukan.
>
> Role `NOLOGIN` tidak dapat dipakai masuk, sehingga hanya jalur yang dirancang menulis receipt yang dapat mengubahnya.

## Latihan Asinkron dan Konkurensi

### Soal pemahaman

Mengapa API mengembalikan 202 dan bukan menunggu SQL selesai?

> [!example]- Jawaban
> Eksekusi dapat berlangsung lama. API hanya mengantre job dan mengembalikan ID job, lalu SPA memantau statusnya.

Bagaimana job tidak berjalan dua kali walaupun antrean dapat mengirim ulang?

> [!example]- Jawaban
> Transaksi target memuat SQL dan receipt per `execution_id` dan checksum.
>
> Runner memeriksa receipt sebelum menjalankan SQL, sehingga pengiriman ulang setelah commit tidak mengulang SQL.

Apa yang terjadi bila worker mati saat memegang lock?

> [!example]- Jawaban
> Koneksi putus, sehingga PostgreSQL melepas advisory lock sesi dan membatalkan transaksi yang belum commit.
>
> Lease habis, lalu loop rekonsiliasi membaca bukti di target tanpa menjalankan SQL ulang.

Apa arti status `uncertain`?

> [!example]- Jawaban
> Hasil commit tidak dapat dibuktikan dari receipt.
>
> Database ditahan sampai ada bukti, agar tidak terjadi double commit atau migration berikutnya di atas kondisi yang tidak jelas.

### Soal perhitungan

Hitung rentang jeda retry nyata untuk percobaan ke-1 sampai ke-6 pada `DefaultBackoff`.

> [!example]- Jawaban
> **(a)**
>
> Rumus jeda dasar, dengan batas 60 detik:
>
> $$
> d_a = \min\left(2\cdot 2^{\min(a-1,5)},\ 60\right)
> $$
>
> Jeda nyata dipilih acak antara $d_a/2$ dan $d_a$.
>
> **(b)**
>
> Hasil jeda dasar untuk $a=1,\dots,6$:
>
> $$
> d = 2,\ 4,\ 8,\ 16,\ 32,\ 60
> $$
>
> Rentang jeda nyata:
>
> $$
> [1,2],\ [2,4],\ [4,8],\ [8,16],\ [16,32],\ [30,60]
> $$

## Latihan API dan Arsitektur Backend

### Soal pemahaman

Apa itu optimistic concurrency dan di mana dipakai pada Tocatdz?

> [!example]- Jawaban
> Aksi menyertakan `revision` yang dilihat pengguna. Bila revisi sudah berubah, server menolak dengan 409.
>
> Dipakai pada sesi, change request, dan migration, misalnya pemeriksaan revisi pada `EnqueueApproved`.

Mengapa penyaringan hide rollback diterapkan sebelum pagination?

> [!example]- Jawaban
> Bila disaring setelah dipotong, halaman dapat berisi sedikit atau nol entri padahal data masih ada di halaman berikutnya.

## Latihan Frontend

### Soal pemahaman

Mengapa Tocatdz memilih SPA dibanding SSR, dan bagaimana ia tetap dilayani satu proses?

> [!example]- Jawaban
> Migration berlangsung lama, sehingga pembaruan tanpa muat ulang dan loading state penting.
>
> Hasil build SPA ditanam ke binary Go lewat `go:embed`, sehingga satu proses melayani API dan antarmuka.

Mengapa aset berhash dapat dikirim `immutable` setahun, sedangkan `index.html` tidak pernah di-cache?

> [!example]- Jawaban
> Nama aset memuat hash isi, sehingga perubahan isi menghasilkan nama baru.
>
> `index.html` mengacu pada nama aset terbaru, sehingga harus selalu diambil segar.

## Latihan Observability

### Soal pemahaman

Bagaimana trace menembus antrean?

> [!example]- Jawaban
> Konteks W3C disimpan di `jobs.trace_context` saat enqueue lalu dipulihkan worker, sehingga span API dan worker berada dalam satu trace.

Mengapa label metrik dibatasi?

> [!example]- Jawaban
> ID pengguna, job, dan SQL menghasilkan kardinalitas tinggi yang membebani Prometheus.
>
> Hanya status, kind, mode, direction, dan pool yang dipakai; detail per job ada di log dan trace.

## Latihan Pengujian dan Pengiriman

### Soal pemahaman

Apa yang ditemukan stress test pada Tocatdz dan bagaimana perbaikannya?

> [!example]- Jawaban
> Penulisan sesi pada setiap request memicu konflik compare-and-swap pada `revision`, sehingga 25% request gagal dengan 409.
>
> Perbaikannya menulis sesi hanya saat rotasi, kenaikan hak, atau `last_seen` lebih tua dari 30 detik.

Mengapa integration test pada database nyata diperlukan walaupun ada unit test?

> [!example]- Jawaban
> Banyak invariant hidup di trigger, indeks unik, dan constraint. Unit test dengan fake tidak menjalankannya.
