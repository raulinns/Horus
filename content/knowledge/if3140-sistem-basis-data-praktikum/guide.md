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
| Kegiatan | Praktikum 3: Transactions dan Concurrency Control; Praktikum 4: Database Security; Praktikum 5: Data Integration (ELT) |

## Ringkasan Praktikum 3

Praktikum ini menguji tiga kemampuan: menjalankan siklus transaksi dasar dengan `BEGIN`, `COMMIT`, dan `ROLLBACK`; membaca perilaku serta anomali pada tiap isolation level; dan memakai lock-based protocol melalui `FOR UPDATE` dan `FOR SHARE`. Ketiganya dikerjakan pada PostgreSQL dengan dua sesi terminal yang berjalan bersamaan, sehingga hasil nyata di terminal menjadi bukti utama. Karena itu, catatan ini menghubungkan teori slide transaksi dan concurrency control dengan perilaku PostgreSQL yang terverifikasi.

Soal latihan berasal dari lembar kerja Praktikum 5 mata kuliah II2250 Manajemen Basis Data semester II 2025/2026. Soal itu memakai skema airport yang sama dan topik yang sejajar dengan Praktikum 3 IF3140, tetapi bukan soal resmi IF3140. Jawaban pada berkas aslinya dibuat peserta dan tidak selalu benar, sehingga setiap jawaban di Peta Soal dihitung ulang dan dijalankan pada PostgreSQL 18.

## Outline Praktikum 3

1. Siklus Transaksi dan ACID: autocommit, `BEGIN`, `COMMIT`, `ROLLBACK`, atomicity, status transaksi aborted, constraint dan trigger.
2. Isolation Level dan Anomali: dirty read, non-repeatable read, phantom, snapshot, write skew, serialization failure.
3. Lock-Based Protocol: lock S dan X, `FOR SHARE`, `FOR UPDATE`, 2PL, lock conversion, deadlock, wait-die, wound-wait.

## Aturan teknis praktikum

Aturan teknis menentukan apakah pekerjaan dinilai sah, sehingga perlu diperiksa sebelum mengerjakan soal.

| Aspek | Ketentuan |
| --- | --- |
| Jadwal | Jumat pukul 15.00–17.00. Pembacaan instruksi 15.00–15.05, setup Docker dan VPN 15.05–15.10, pengerjaan 15.10–16.50, batas pengumpulan 16.55. Peserta yang terlambat tidak mendapat tambahan waktu. |
| Kelompok | Dua orang, duduk bersebelahan. Dua komputer boleh menyala, tetapi hanya satu yang boleh mengeksekusi query. |
| Alat | DBMS wajib dioperasikan lewat terminal. Pengoperasian di luar terminal dianggap indikasi kecurangan. |
| Akses yang diizinkan | Terminal, LibreOffice, KWrite, serta browser dengan tab Google Docs lembar kerja, dokumentasi PostgreSQL, dan folder Google Drive praktikan. |
| Setup | Unduh `docker-compose.yml` dan letakkan sendirian di satu direktori. Jalankan `docker compose pull`, lalu `docker compose up -d`, dan tunggu hingga database selesai dibuat. |
| Koneksi | `psql -U [USER] -d [DATABASE_NAME] -h [HOST] -p [PORT]`. Panduan memberi contoh `psql -U postgres -d airport -h localhost -p 5432`; cocokkan nilai itu dengan berkas yang dibagikan asisten. |
| Pengumpulan | `pg_dump -U postgres -d airport -h localhost -p 5432 > P03_G<no-kelompok>_<NIM1>_<NIM2>.sql`, lalu kompres menjadi `.zip` yang hanya berisi berkas `.sql`. Dokumen aturan hanya menyebut format nama untuk Praktikum 1, 2, dan 3; untuk Praktikum 4, ikuti pola yang sama dengan kode `P04` kecuali asisten menetapkan lain, dan sesuaikan nama database dengan soal. |
| Lembar kerja | Dikumpulkan sebagai link Google Docs dengan akses anyone with link as editor, bukan berkas `.docx`. Satu kelompok mengisi Forms Pengumpulan satu kali. |
| Penutup | Jalankan `docker compose down`, lalu pastikan dengan `docker ps` bahwa tidak ada container yang berjalan. |

Lembar kerja tahun lalu meminta tiga isi untuk setiap soal: perintah atau langkah yang dilakukan, query pengecekan bila diminta, dan output eksekusinya. Kode harus ditulis sebagai teks, bukan hanya sebagai gambar.

## Persiapan dua sesi psql

Hampir semua soal isolation dan locking memerlukan dua transaksi yang berjalan bersamaan, padahal hanya satu komputer yang boleh mengeksekusi query. Oleh karena itu, buka dua tab terminal pada komputer yang sama, hubungkan keduanya ke database yang sama, lalu sebut sebagai sesi A dan sesi B. Catat setiap langkah menurut urutan nyata, misalnya T1 sampai T7, karena hasil bergantung pada urutan dan lembar kerja meminta output tiap langkah. Gunakan `\timing` bila diminta waktu eksekusi.

## Hal yang perlu diperhatikan

Perbedaan antara teori slide dan PostgreSQL mudah menghasilkan jawaban yang tampak benar tetapi salah menurut hasil nyata. Karena itu, periksa daftar berikut sebelum menulis kesimpulan.

| Topik | Perilaku di PostgreSQL |
| --- | --- |
| Level default | `READ COMMITTED`. |
| `READ UNCOMMITTED` | Diterima sebagai sintaks, tetapi berperilaku sebagai `READ COMMITTED`, sehingga dirty read tidak pernah terjadi. |
| `REPEATABLE READ` | Memakai snapshot yang diambil pada statement pertama selain pengendali transaksi. Phantom read tidak terjadi. Update pada baris yang sudah diubah dan di-commit transaksi lain menghasilkan error `could not serialize access due to concurrent update`. |
| `SERIALIZABLE` | Menjaga hasil setara eksekusi serial dan dapat membatalkan transaksi dengan SQLSTATE `40001`. Aplikasi harus siap mengulang transaksi tersebut. |
| Menentukan level | `BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;` atau `SET TRANSACTION ISOLATION LEVEL ...` sebagai perintah pertama dalam transaksi. Penulisan `COMMITED` dengan satu huruf T menghasilkan syntax error. |
| Pelepasan lock | Lock baris dilepas saat `COMMIT` atau `ROLLBACK`, bukan saat statement selesai. |
| Lock conversion | `FOR SHARE` dapat naik menjadi `FOR UPDATE` setelah transaksi lain melepas lock-nya, tetapi lock `FOR UPDATE` tidak turun menjadi `FOR SHARE`. |
| Deadlock | Dideteksi setelah `deadlock_timeout` (bawaan 1 detik). Satu transaksi dibatalkan dengan SQLSTATE `40P01`. |

## Jebakan umum

- **Transaksi dalam status aborted.** Setelah satu error, PostgreSQL menolak perintah berikutnya dengan pesan `current transaction is aborted, commands ignored until end of transaction block`. Jalankan `ROLLBACK` dahulu, lalu mulai lagi.
- **Sesi yang menggantung.** Terminal yang diam bukan kerusakan, karena sesi sedang menunggu lock. Selesaikan sesi lain dengan `COMMIT` atau `ROLLBACK`, jangan menutup paksa terminal.
- **Transaksi yang lupa ditutup.** Perubahan yang belum di-`COMMIT` tidak ikut masuk ke `pg_dump`, dan transaksi menggantung dapat menahan lock sesi lain. Tutup kedua sesi sebelum membuat dump.
- **Sisa data antar percobaan.** Setiap percobaan yang di-commit mengubah keadaan awal percobaan berikutnya. Catat nilai awal, atau kembalikan data sebelum mengulang skenario.
- **Kesimpulan tanpa bukti.** Jelaskan anomali berdasarkan output nyata di kedua sesi, bukan hanya teori slide, karena beberapa anomali di slide memang tidak dapat terjadi di PostgreSQL.
- **Penamaan berkas.** Kesalahan format nama `P03_G..._NIM1_NIM2` dan lupa membuka akses link adalah kesalahan administratif yang mudah dihindari.

## Ringkasan Praktikum 4

Praktikum 4 menguji empat kemampuan: memahami tipe akses yang sesuai dengan business rule, memberikan akses pada PostgreSQL dan mengujinya dengan berganti akun, menyusun Access Control Matrix dari solusi akses, serta membuat function, procedure, dan trigger yang berkaitan dengan kontrol akses. Keempatnya saling bergantung, karena matriks harus diturunkan dari `GRANT` yang benar-benar dijalankan dan setiap `GRANT` harus dibuktikan dengan login sebagai pegawai yang bersangkutan. Karena itu, catatan ini menghubungkan slide Database Security dengan perilaku PostgreSQL 18 yang terverifikasi.

Soal latihan berasal dari naskah praktikum Database Security IF3140 tahun 2025 yang memakai database dvdrental. Jawaban pada berkas aslinya dibuat peserta dan sebagian keliru, sehingga solusi di Peta Soal disusun ulang dan diuji pada skema tiruan dvdrental. Naskah 2025 belum memuat function, procedure, dan trigger, sehingga latihan topik itu dibuat penulis.

## Outline Praktikum 4

1. Konsep Keamanan dan Kontrol Akses: ancaman, langkah pengendalian, DAC, MAC, Bell-LaPadula, RBAC, dan pemetaan business rule ke tipe akses.
2. Otorisasi SQL di PostgreSQL: privilege, `GRANT`, `REVOKE`, role dan user, `VALID UNTIL`, privilege kolom dan sequence, view, grant option, row-level security, berganti akun, dan pemeriksaan katalog.
3. Access Control Matrix: struktur, notasi R, W, U, D, langkah penyusunan, dan query katalog.
4. Function, Procedure, dan Trigger untuk Kontrol Akses: `EXECUTE`, `SECURITY DEFINER`, procedure, audit trail, dan trigger business rule.
5. Keamanan Statistik, Enkripsi, dan Aplikasi: statistical database, flow control, enkripsi, SQL injection, dan autentikasi.

## Persiapan Praktikum 4

Pekerjaan Praktikum 4 dilakukan sebagai `postgres`, sedangkan pengujiannya dilakukan sebagai setiap user baru. Karena itu, siapkan alur kerja berikut sebelum menulis solusi.

1. Jalankan `\dt`, `\d nama_tabel`, dan `SELECT username FROM staff;` atau query sejenis untuk mengenali tabel, kolom, sequence, dan data identitas pegawai.
2. Tulis solusi per kebutuhan dengan urutan view, role, `GRANT` ke role, lalu user dan keanggotaan.
3. Uji setiap user dengan `\c - nama_user`, tulis satu uji positif dan satu uji negatif, lalu bungkus uji tulis dengan `BEGIN` dan `ROLLBACK`.
4. Kembali ke administrator dengan `\c - postgres`, periksa `\du`, `\drg`, dan `\dp`, lalu isi Access Control Matrix dari hasil pemeriksaan.
5. Pastikan tidak ada transaksi terbuka sebelum `pg_dump`. Dump database menyimpan view, function, trigger, dan privilege sebagai perintah `GRANT`, tetapi tidak menyimpan `CREATE ROLE` atau `CREATE USER`, karena role berlaku untuk seluruh server, bukan satu database. Oleh sebab itu, tulis seluruh query pembuatan role dan user pada lembar kerja.

Password `12345678` pada naskah 2025 hanya contoh latihan. Bila soal meminta tabel daftar user, tuliskan password yang benar-benar dipakai agar asisten dapat mencoba login.

## Hal yang perlu diperhatikan pada Praktikum 4

Kesalahan Praktikum 4 jarang berupa syntax error; kesalahan yang umum adalah solusi yang tampak benar tetapi memberi hak terlalu luas atau gagal saat diuji. Periksa daftar berikut sebelum mengumpulkan.

| Topik | Perilaku di PostgreSQL |
| --- | --- |
| `CREATE USER` | Sama dengan `CREATE ROLE ... LOGIN`. Role tanpa `LOGIN` tidak dapat dipakai untuk login. |
| `INSERT` pada kolom serial | Memerlukan `USAGE` pada sequence, misalnya `rental_rental_id_seq`, selain `INSERT` pada tabel. |
| `UPDATE` kolom dengan `WHERE` | Memerlukan `SELECT` pada kolom yang dibaca di `WHERE`. |
| `VALID UNTIL` | Membatasi password user login. Tidak berpengaruh bila dipasang pada role group. |
| View | Berjalan dengan privilege pemilik view, sehingga pengguna cukup menerima privilege pada view. |
| `current_user` di view | Mengembalikan pengguna yang menjalankan query. Nama role tersimpan dalam huruf kecil. |
| `REVOKE` bawaan | Bersifat `RESTRICT` dan gagal dengan `dependent privileges exist` bila penerima sudah meneruskan privilege. |
| Function baru | `PUBLIC` langsung memperoleh `EXECUTE`, sehingga cabut dengan `REVOKE EXECUTE ... FROM PUBLIC`. |
| `SECURITY DEFINER` | `current_user` menjadi pemilik function; catat pengguna dengan `session_user` dan selalu tetapkan `search_path`. |
| `SET ROLE` | Tidak menguji password dan tidak mengubah `session_user`; pakai `\c - user` untuk pengujian akhir. |
| `\du` pada PostgreSQL 16 ke atas | Tidak lagi menampilkan keanggotaan role; pakai `\drg`. |
| `pg_dump` | Menyimpan `GRANT` tetapi tidak menyimpan `CREATE ROLE`, karena role adalah objek tingkat server. |

## Ringkasan Praktikum 5

Praktikum 5 menguji kemampuan membangun pipeline Data Integration berbasis ELT secara utuh. Sumbernya adalah database transaksional PostgreSQL (OLTP) yang tabel `orders` dan `order_items`-nya dipartisi per bulan, sedangkan targetnya adalah data warehouse (OLAP) berbentuk star schema di DuckDB. Sling CLI mengerjakan Extract dan Load ke schema `raw`, lalu SQL di DuckDB mengerjakan Transform ke schema `mart`. Karena itu, catatan ini menghubungkan slide Data Integration and Interoperability dengan langkah worksheet yang sudah dijalankan dan dicatat output-nya.

Praktikum ini terdiri atas dua tahap. Bagian I worksheet adalah prapraktikum yang dikerjakan individu sebelum hari praktikum; Bagian II dibagikan saat praktikum pada Jumat, 27 November 2026, pukul 15.00–17.00, dan merupakan lanjutan Bagian I. Oleh sebab itu, starter kit dan hasil Bagian I perlu sudah berjalan di laptop sebelum praktikum dimulai.

## Outline Praktikum 5

1. Integrasi Data, ETL, dan ELT: DII, OLTP dan OLAP, replication dan partitioning, tiga tahap ETL, tantangan desain ETL, ELT, data mapping, dan star schema.
2. Latency, Batch Processing, dan CDC: spektrum latency, synchronous dan asynchronous, snapshot dan delta, serta Change Data Capture.
3. Interaction Model dan Arsitektur DII: point-to-point, hub-and-spoke, publish-and-subscribe, coupling, orchestration, EAI, ESB, SOA, CEP, dan data exchange standard.
4. Pipeline ELT dengan Sling dan DuckDB: lingkungan Docker, data profiling sumber terpartisi, Sling CLI dan replication file, mode `full-refresh` dan `incremental`, DuckDB CLI, transformasi, serta peta output acuan Bagian I.

## Aturan teknis Praktikum 5

Aturan Praktikum 5 berbeda dari praktikum sebelumnya, karena praktikum berlangsung di ruang kelas dengan laptop masing-masing. Periksa perbedaan berikut agar persiapan tidak keliru.

| Aspek | Ketentuan |
| --- | --- |
| Jadwal | Jumat, 27 November 2026, pukul 15.00–17.00, sekitar dua jam pengerjaan. |
| Kelompok | Berpasangan dengan laptop masing-masing. Satu kelompok melanjutkan prapraktikum dan mengumpulkan worksheet dari salah satu anggota. |
| Bahan | Tautan drive berisi soal lanjutan dan kebutuhan praktikum lainnya dibagikan saat praktikum. |
| Referensi yang diizinkan | Dokumen prapraktikum, drive praktikum hari itu, dokumentasi Sling (docs.slingdata.io), dokumentasi DuckDB (duckdb.org/docs), dan dokumentasi PostgreSQL (postgresql.org/docs). |
| Larangan | Tidak boleh memakai AI atau LLM dan tidak boleh berkomunikasi antarkelompok. |
| Perangkat | Pastikan baterai laptop cukup untuk dua jam dan Docker sudah berjalan. |
| Pertanyaan prapraktikum | Diajukan melalui sheet QNA. |

## Persiapan Praktikum 5

Docker memerlukan internet saat membangun image `elt-runner`, karena Sling dan DuckDB diunduh ketika image dibuat. Karena itu, selesaikan persiapan berikut sebelum hari praktikum.

1. Clone repositori starter kit, lalu jalankan `docker compose up -d --build` sampai kedua container berjalan dan `postgres-oltp` berstatus healthy.
2. Masuk dengan `docker compose exec -it elt-runner bash`, lalu jalankan seluruh Bagian I sampai query top 5 provinsi memberi hasil yang sama dengan peta output acuan pada halaman Pipeline ELT dengan Sling dan DuckDB.
3. Simpan ketiga berkas yang diedit, yaitu `el/praprak_full.yaml`, `el/praprak_inc.yaml`, dan `transform/praprak_transform.sql`, karena isinya disalin ke bagian Rangkuman worksheet.
4. Simpan query bukti dalam berkas SQL agar dapat dijalankan ulang saat output diminta lagi di Bagian II.
5. Buka sekali halaman dokumentasi replication dan mode Sling, karena dokumentasi itu satu-satunya rujukan Sling yang diizinkan saat praktikum.

## Hal yang perlu diperhatikan pada Praktikum 5

Kesalahan Praktikum 5 umumnya tidak berupa syntax error, melainkan keadaan data yang tidak sesuai harapan. Periksa daftar berikut ketika output berbeda dari acuan.

| Topik | Perilaku |
| --- | --- |
| Host database di container | `postgres-oltp:5432`. Port `5434` hanya untuk akses dari luar container. |
| Primary key tabel terpartisi | Harus memuat kolom kunci partisi, sehingga key `orders` adalah `(order_id, order_date)`. |
| Incremental tanpa `primary_key` | Hanya append, sehingga baris yang berubah menjadi duplikat. |
| Watermark | Sling mengambil `max(update_key)` dari tabel target dan menarik baris yang nilainya lebih besar, bukan sama dengan. |
| Delete di sumber | Tidak tertangkap oleh incremental berbasis `updated_at`. |
| Lock berkas DuckDB | Selama DuckDB CLI terbuka, `sling run` dan `.read` dari proses lain gagal dengan `Could not set lock on file`. Keluar dengan `.quit` atau buka dengan `-readonly`. |
| Top 5 provinsi | Sembilan provinsi seri pada 5.000; tambahkan `province` sebagai kunci urut kedua. |
| Mengulang dari awal | Jalankan `bash scripts/seed_oltp.sh` dan hapus `data/basdat_dwh.duckdb` sebelum `full-refresh`. |

## Batas cakupan

Google Docs lembar kerja Praktikum 3 dan folder Google Drive praktikan tidak dapat dibuka saat catatan ini disusun. Karena itu, isi soal dan skema resmi Praktikum 3 belum tercakup. Latihan di Peta Soal memakai lembar kerja tahun lalu sebagai pengganti dan harus dibandingkan dengan soal resmi begitu soal itu tersedia. Untuk Praktikum 4, lembar kerja resmi, skema database, dan nama database belum tersedia, sehingga latihan memakai naskah 2025 dengan dvdrental dan verifikasi memakai skema tiruan dengan nama tabel dan kolom yang sama.

Untuk Praktikum 5, hanya Bagian I worksheet yang tersedia. Seluruh output acuan Bagian I berasal dari starter kit yang dijalankan pada database baru, sedangkan pembahasan Bagian II hanya dugaan dari isi starter kit dan harus disesuaikan dengan soal resmi saat praktikum.
