---
title: Panduan
---

## Identitas mata kuliah

| Atribut | Keterangan |
| --- | --- |
| Kode | IF3140 |
| Mata kuliah | Sistem Basis Data |
| Beban | 3 SKS |
| Semester | Semester I 2026/2027 |
| Dosen | Tricya Esterina Widagdo, S.T., M.Sc.; Latifa Dwiyanti, S.T., M.T., Ph.D.; Dr. Maya Nabila, S.Si., M.Si. |
| Ujian | UTS dan UAS |

## Ringkasan

Catatan ini mencakup seluruh materi UTS dan UAS IF3140. Bagian UTS membahas struktur DBMS, storage dan indeks, performance tuning, query processing dan optimization, transaksi, serta lock-based concurrency control. Bagian UAS melanjutkan concurrency control dengan protokol berbasis timestamp, validasi, multiversion, dan snapshot isolation, lalu membahas recovery system dan database security.

## Outline

1. Introduction to Database System: DBMS, storage manager, query processor, transaction management, arsitektur aplikasi, pengguna dan DBA.
2. Storage and File Structure; Indexing: media dan page, organisasi record dan file, klasifikasi indeks, B+-tree, hash, bitmap.
3. Database Performance Tuning: workload, level tuning, RAID, denormalisasi, materialized view, indeks.
4. Query Processing, Optimization, dan SQL Tuning: selection, sort, join, equivalence, statistics, join order, sargability.
5. Transaction: ACID, schedule, conflict dan view serializability, recoverability, isolation phenomena.
6. Concurrency Control: Lock-Based Protocol: S/X lock, 2PL, deadlock, tree protocol, multiple granularity.
7. Timestamp-Based dan Validation-Based Protocol: timestamp ordering, Thomas' Write Rule, validation test.
8. Multiversion, Snapshot Isolation, dan Phantom: MVTO, MV2PL, snapshot isolation, write skew, phantom, isolation level.
9. Recovery System: kegagalan, log, undo dan redo, checkpoint, WAL, shadow paging, remote backup.
10. Database Security: DAC, MAC, RBAC, grant dan revoke, authorization-grant graph, encryption, application security.
11. Cheat Sheet SQL PostgreSQL: DDL, DML, query, index, view, transaksi, locking, security, dan integrity, dengan contoh teruji.

Materi 1–6 adalah cakupan UTS, dan materi 6–10 adalah cakupan UAS, sedangkan materi 11 adalah rujukan sintaks untuk keduanya.

## Hal yang perlu diperhatikan pada praktikum transaksi dan concurrency control

Praktikum ini menguji tiga kemampuan, yaitu siklus transaksi dasar beserta sifat ACID, perilaku isolation level, dan lock-based protocol. Karena itu, bagian ini disusun dari persiapan teknis yang membuat praktikum dapat berjalan, lalu konsep yang paling sering diuji, dan terakhir jebakan pada PostgreSQL.

### Aturan teknis dan pengumpulan

Aturan teknis menentukan apakah pekerjaan dinilai sah, sehingga perlu diperiksa sebelum mengerjakan soal.

| Aspek | Ketentuan |
| --- | --- |
| Waktu | 100 menit. Pembacaan instruksi pukul 15.00–15.05, setup Docker dan VPN 15.05–15.10, pengerjaan 15.10–16.50, batas pengumpulan 16.55. Tidak ada tambahan waktu bagi yang terlambat. |
| Kelompok | Dua orang, duduk bersebelahan. Dua komputer boleh menyala, tetapi hanya satu yang boleh mengeksekusi query. |
| Alat | DBMS wajib dioperasikan lewat terminal. Pengoperasian di luar terminal dianggap indikasi kecurangan. |
| Akses yang diizinkan | Terminal, LibreOffice, KWrite, dan browser dengan tab Google Docs lembar kerja, dokumentasi PostgreSQL, serta folder Google Drive praktikan. |
| Setup | Unduh `docker-compose.yml`, taruh sendirian di sebuah direktori, lalu jalankan `docker compose pull` dan `docker compose up -d`. Tunggu hingga pembuatan database selesai. |
| Koneksi | `psql -U [USER] -d [DATABASE_NAME] -h [HOST] -p [PORT]`. Kredensial dan nama database pada contoh dokumen (`postgres`, `airport`, kata sandi `praktikum`) dapat berbeda dari berkas compose, sehingga cocokkan dengan berkas yang dibagikan asisten. |
| Pengumpulan | `pg_dump -U postgres -d airport -h localhost -p 5432 > P03_G<no-kelompok>_<NIM1>_<NIM2>.sql`, lalu kompres menjadi `.zip` berisi hanya berkas `.sql`. |
| Lembar kerja | Dikumpulkan sebagai link Google Docs dengan akses anyone with link as editor, bukan berkas `.docx`. Satu kelompok mengisi Forms Pengumpulan satu kali. |
| Penutup | Jalankan `docker compose down`, lalu pastikan dengan `docker ps` bahwa tidak ada container yang berjalan. |

### Persiapan dua sesi psql

Hampir semua soal isolation dan locking memerlukan dua transaksi yang berjalan bersamaan, padahal hanya satu komputer yang boleh mengeksekusi query. Oleh karena itu, buka dua tab atau dua jendela terminal pada komputer yang sama, lalu hubungkan keduanya ke database yang sama dan sebut sebagai sesi A dan sesi B. Catat setiap langkah dengan urutan nyata, misalnya A1, B1, A2, karena hasil sering bergantung pada urutan, dan lembar kerja biasanya meminta urutan itu beserta output-nya. Gunakan `\timing` bila diminta waktu eksekusi.

### Konsep yang perlu dikuasai

1. **Siklus transaksi dan ACID.** `BEGIN`, `COMMIT`, dan `ROLLBACK` mendefinisikan satu unit kerja. Peragakan atomicity dengan `ROLLBACK` yang membatalkan semua perubahan, dan durability dengan data commit yang tetap ada setelah sesi ditutup. Bedakan transaksi eksplisit dari autocommit, karena statement di luar `BEGIN` langsung commit.
2. **Isolation level dan anomali.** Untuk setiap level, tentukan anomali yang mungkin muncul, yaitu dirty read, non-repeatable read, dan phantom read, lalu buktikan dengan dua sesi.
3. **Lock-based protocol.** `SELECT ... FOR UPDATE` mengambil lock eksklusif pada baris yang terbaca, sedangkan `SELECT ... FOR SHARE` mengambil lock bersama. Hubungkan keduanya dengan lock-X dan lock-S pada materi concurrency control, termasuk kompatibilitasnya: S dengan S diizinkan, sedangkan S dengan X dan X dengan X saling memblokir.

### Perilaku PostgreSQL yang berbeda dari teori

Perbedaan berikut mudah menyebabkan jawaban yang tampak benar menurut slide tetapi salah menurut hasil nyata.

| Topik | Perilaku di PostgreSQL |
| --- | --- |
| Level default | `READ COMMITTED`. |
| `READ UNCOMMITTED` | Diterima sebagai sintaks, tetapi berperilaku sebagai `READ COMMITTED`, sehingga dirty read tidak pernah terjadi. |
| `REPEATABLE READ` | Memakai snapshot yang diambil pada statement pertama selain pengendali transaksi. Phantom read tidak terjadi, lebih ketat daripada standar SQL. Update pada baris yang sudah diubah transaksi lain menghasilkan error `could not serialize access due to concurrent update`. |
| `SERIALIZABLE` | Menjaga hasil setara eksekusi serial dan dapat membatalkan transaksi dengan SQLSTATE `40001`. Aplikasi harus siap mengulang transaksi tersebut. |
| Menentukan level | `BEGIN ISOLATION LEVEL REPEATABLE READ;` atau `SET TRANSACTION ISOLATION LEVEL ...` sebagai perintah pertama dalam transaksi, sebelum query apa pun. |
| `FOR UPDATE` pada `READ COMMITTED` | Setelah lock diperoleh, baris dibaca ulang dalam versi terbaru yang sudah commit, sehingga hasilnya dapat berbeda dari `SELECT` biasa. |
| Pelepasan lock | Lock baris dilepas saat `COMMIT` atau `ROLLBACK`, bukan saat statement selesai. |
| Opsi tunggu | `NOWAIT` langsung gagal bila baris terkunci, dan `SKIP LOCKED` melewati baris terkunci. Tanpa opsi tersebut, sesi menunggu tanpa pesan. |
| Deadlock | Dideteksi setelah `deadlock_timeout` (bawaan 1 detik). Satu transaksi dibatalkan dengan SQLSTATE `40P01`. |

### Jebakan umum

- **Transaksi dalam status aborted.** Setelah satu error, PostgreSQL menolak perintah berikutnya dengan pesan `current transaction is aborted, commands ignored until end of transaction block`. Jalankan `ROLLBACK` dahulu, lalu mulai lagi.
- **Sesi yang menggantung.** Tampilan terminal yang diam bukan kerusakan, karena sesi sedang menunggu lock. Selesaikan sesi lain dengan `COMMIT` atau `ROLLBACK`, jangan menutup paksa terminal.
- **Transaksi yang lupa ditutup.** Perubahan yang belum di-`COMMIT` tidak ikut masuk ke `pg_dump`. Pastikan kedua sesi telah menutup transaksi sebelum membuat dump.
- **Sisa data antar percobaan.** Setiap percobaan yang di-commit mengubah keadaan awal percobaan berikutnya. Catat nilai awal, atau gunakan `ROLLBACK` agar data kembali ke kondisi semula.
- **Kesimpulan tanpa bukti.** Jelaskan anomali berdasarkan output nyata di kedua sesi, bukan hanya berdasarkan teori slide, karena beberapa anomali di slide memang tidak dapat terjadi di PostgreSQL.
- **Penamaan berkas.** Kesalahan format nama, seperti `P03_G..._NIM1_NIM2`, dan kelalaian membuka akses link adalah kesalahan administratif yang mudah dihindari.

### Cakupan sumber

Bagian ini dirangkum dari tiga dokumen teknis praktikum, yaitu aturan praktikum, panduan instalasi PostgreSQL, dan petunjuk penggunaan PostgreSQL, serta dari materi transaksi dan concurrency control yang sudah ada di folder ini. Perilaku PostgreSQL pada tabel di atas bersumber dari dokumentasi resmi PostgreSQL tentang transaction isolation dan explicit locking. Google Docs lembar kerja dan folder Google Drive praktikan tidak dapat dibuka, sehingga isi soal dan skema spesifik praktikum belum tercakup; periksa kembali begitu berkasnya tersedia.
