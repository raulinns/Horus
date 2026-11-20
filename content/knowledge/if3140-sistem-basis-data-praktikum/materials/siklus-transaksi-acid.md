---
title: Siklus Transaksi dan ACID
---

## Gambaran besar

Sebuah tugas bisnis sering memerlukan beberapa perubahan data yang harus berhasil bersama atau gagal bersama. Transaksi menjawab kebutuhan itu dengan membungkus perubahan tersebut menjadi satu unit kerja. Unit kerja ini dibatasi oleh `BEGIN`, lalu diakhiri oleh `COMMIT` untuk menyimpan atau `ROLLBACK` untuk membatalkan. Halaman berikutnya menjelaskan batas transaksi di PostgreSQL, perilaku ketika terjadi error, dan hubungan siklus ini dengan sifat ACID.

## Siklus BEGIN, COMMIT, dan ROLLBACK

Pertanyaan pertama adalah kapan sebuah transaksi dimulai. Di PostgreSQL, setiap statement yang dijalankan di luar blok transaksi diperlakukan sebagai transaksi sendiri dan langsung di-commit. Mode ini disebut **autocommit**. Akibatnya, dua statement berurutan belum otomatis menjadi satu unit kerja. Untuk menyatukannya, tulis `BEGIN;` atau `START TRANSACTION;` sebelum statement pertama.

Setelah blok dibuka, semua perubahan bersifat sementara dan hanya terlihat oleh sesi sendiri. `COMMIT;` membuat perubahan permanen dan terlihat oleh sesi lain. Sebaliknya, `ROLLBACK;` membuang semua perubahan sejak `BEGIN`, sehingga database kembali ke keadaan sebelum transaksi dimulai. Prompt `psql` membantu membaca status ini: tanda `*` pada `airport=*#` berarti transaksi sedang terbuka, sedangkan tanda `!` pada `airport=!#` berarti transaksi berada dalam status aborted.

Karena autocommit dan transaksi eksplisit berbeda, urutan langkah di lembar kerja harus ditulis lengkap. Sebagai contoh, sebuah penambahan data penerbangan dan jadwalnya hanya menjadi satu kesatuan bila keduanya berada di antara `BEGIN` dan `COMMIT`.

```sql
BEGIN;
INSERT INTO flight VALUES (24040, 'QZ101', 1, 2,
  '2025-06-10 08:00:00+07', '2025-06-10 10:00:00+07', 1, 2);
INSERT INTO flightschedule VALUES ('QZ101', 1, 2,
  '2025-06-10 08:00:00+07', '2025-06-10 10:00:00+07', 1);
COMMIT;
```

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa `INSERT` di `psql` baru tersimpan setelah `COMMIT` tanpa `BEGIN`. Yang benar, di luar blok transaksi setiap statement langsung di-commit karena autocommit, sehingga `ROLLBACK` sesudahnya tidak membatalkan apa pun dan hanya menampilkan peringatan `there is no transaction in progress`.

## Atomicity dan error di dalam transaksi

Setelah batas transaksi jelas, pertanyaan berikutnya adalah apa yang terjadi bila satu langkah gagal. **Atomicity** (semua atau tidak sama sekali) menyatakan bahwa efek transaksi tidak boleh tersimpan sebagian. Jika langkah kedua gagal, langkah pertama juga harus tidak berlaku.

PostgreSQL menegakkan aturan ini dengan cara yang perlu diingat. Ketika sebuah statement dalam transaksi menghasilkan error, misalnya pelanggaran foreign key karena `airline_id = 9999` tidak ada di tabel `airline`, transaksi masuk ke status **aborted**. Pada status ini, semua statement berikutnya ditolak dengan pesan `current transaction is aborted, commands ignored until end of transaction block`. Satu-satunya jalan keluar adalah `ROLLBACK;`, dan `COMMIT;` pada status aborted pun berakhir sebagai rollback. Jadi, seluruh transaksi dibatalkan dari awal, bukan hanya statement yang error.

Error juga dapat berasal dari logika bisnis. Sebuah trigger dapat memanggil `RAISE EXCEPTION` untuk menolak data yang tidak valid, misalnya departure yang `NULL`. Efeknya sama dengan error constraint: statement gagal dan transaksi menjadi aborted. Karena itu, cara membuktikan atomicity adalah dengan membuat satu langkah gagal, menjalankan `ROLLBACK`, lalu memeriksa bahwa langkah sebelumnya juga tidak tersimpan.

```sql
SELECT count(*) FROM flight WHERE flight_id IN (24040, 24056);
```

Hasil `0` setelah `ROLLBACK` menunjukkan bahwa kedua baris tidak tersimpan, termasuk baris yang valid.

> [!example] Contoh
> Adaptasi dari soal praktikum tahun lalu, diverifikasi pada PostgreSQL 18. Transaksi menyisipkan `flight` `24040` yang valid, lalu `flight` `24056` dengan `airline_id = 9999`. Insert kedua gagal dengan `violates foreign key constraint`, prompt berubah menjadi `airport=!#`, dan statement berikutnya ditolak. Setelah `ROLLBACK`, hitungan baris untuk kedua `flight_id` adalah `0`. Hasil ini menunjukkan bahwa insert pertama yang sebenarnya valid ikut dibatalkan.

## Peran ACID dalam siklus transaksi

Keempat sifat ACID menjawab pertanyaan yang berbeda, sehingga masing-masing perlu dikaitkan dengan perilaku yang dapat diamati. Atomicity terlihat dari `ROLLBACK` yang membatalkan seluruh unit kerja. **Consistency** berarti transaksi yang benar membawa database dari keadaan konsisten ke keadaan konsisten; constraint seperti primary key dan foreign key serta trigger menegakkannya, tetapi aturan bisnis yang tidak dinyatakan tetap tanggung jawab pembuat transaksi. **Isolation** mengatur interaksi antartransaksi yang berjalan bersamaan, dan pembahasannya ada pada halaman Isolation Level dan Anomali. **Durability** menjamin bahwa hasil yang sudah di-commit bertahan setelah crash; PostgreSQL menulis catatan perubahan ke write-ahead log sebelum mengakui `COMMIT`.

Hubungan ini juga menjelaskan pertanyaan lembar kerja yang lazim muncul. Fungsi `COMMIT` adalah menyimpan perubahan secara permanen, fungsi `ROLLBACK` adalah mengembalikan keadaan ke sebelum transaksi, dan kegagalan satu proses di dalam transaksi menyebabkan seluruh transaksi dibatalkan lalu diulang dari awal bila masih diperlukan.

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa seluruh ACID dijamin DBMS tanpa peran pembuat transaksi. Yang benar, DBMS menegakkan atomicity, isolation sesuai level, dan durability, serta constraint yang dideklarasikan. Transaksi yang logikanya salah, misalnya memotong stok tanpa memeriksa nilainya, tetap dapat melanggar aturan bisnis meskipun ACID berjalan.

Setelah satu transaksi dipahami, langkah berikutnya adalah melihat apa yang terjadi bila dua transaksi berjalan bersamaan, yaitu pokok bahasan isolation level.
