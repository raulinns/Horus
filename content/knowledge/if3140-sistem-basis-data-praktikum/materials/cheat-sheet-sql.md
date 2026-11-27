---
title: Cheat Sheet SQL
---

## Cara memakai

Cheat sheet ini merangkum sintaks yang paling sering dipakai pada praktikum, disusun dari dokumentasi PostgreSQL, slide kuliah, dan petunjuk praktikum. Setiap tabel memuat tiga kolom: sintaks SQL, penjelasan, dan contoh sintaks. Seluruh contoh berbentuk satu baris dan dapat disalin langsung ke `psql`; contoh SQL telah dijalankan pada PostgreSQL 18 dengan skema airport buatan, sedangkan perintah `psql` dan shell tidak dijalankan. Bagian Sling dan DuckDB berbeda: perintahnya dijalankan di container `elt-runner` starter kit Praktikum 5 dengan Sling 1.6.7 dan DuckDB 1.1.3.

Kata pada huruf kecil seperti `nama`, `tabel`, `level`, dan `role` adalah tempat pengganti yang perlu diganti dengan nilai nyata. Contoh yang memakai angka seperti `12345` hanya ilustrasi, sehingga ganti dengan PID atau ID dari database sendiri.

## Transaksi dasar

Perintah pada bagian ini membuka, menutup, dan membagi transaksi. Pakai bagian ini saat mengerjakan soal siklus transaksi dan atomicity.

| Sintaks SQL | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `BEGIN;` atau `START TRANSACTION;` | Membuka blok transaksi eksplisit. Setelah itu perubahan bersifat sementara sampai `COMMIT` atau `ROLLBACK`. | `BEGIN; UPDATE employee SET salary = 2100 WHERE employee_id = 1; COMMIT;` |
| `COMMIT;` atau `END;` | Menyimpan semua perubahan transaksi secara permanen dan melepas semua lock. Pada transaksi aborted, `COMMIT` berakhir sebagai rollback. | `BEGIN; INSERT INTO airport VALUES (3, 'SUB', 'WARR', 'Juanda'); COMMIT;` |
| `ROLLBACK;` atau `ABORT;` | Membatalkan semua perubahan sejak `BEGIN` dan melepas semua lock. Wajib dijalankan setelah error agar transaksi dapat dipakai lagi. | `BEGIN; DELETE FROM booking; ROLLBACK;` |
| `SAVEPOINT nama;` | Menandai titik di dalam transaksi supaya sebagian langkah dapat dibatalkan tanpa membatalkan seluruh transaksi. | `BEGIN; SAVEPOINT sp1; UPDATE employee SET salary = 1 WHERE employee_id = 1; ROLLBACK TO SAVEPOINT sp1; COMMIT;` |
| `ROLLBACK TO SAVEPOINT nama;` | Membatalkan perubahan sejak savepoint dan memulihkan transaksi dari status aborted, tetapi transaksi tetap terbuka. | `BEGIN; SAVEPOINT sp1; SELECT 1/0; ROLLBACK TO SAVEPOINT sp1; SELECT 1; COMMIT;` |
| `RELEASE SAVEPOINT nama;` | Menghapus savepoint tanpa membatalkan perubahan di dalamnya. | `BEGIN; SAVEPOINT sp1; RELEASE SAVEPOINT sp1; COMMIT;` |
| `BEGIN TRANSACTION READ ONLY;` | Membuka transaksi yang menolak perintah tulis, berguna untuk pembacaan yang konsisten. | `BEGIN TRANSACTION READ ONLY; SELECT count(*) FROM booking; COMMIT;` |
| `\set AUTOCOMMIT off` | Perintah `psql` yang membuat setiap statement membuka transaksi otomatis sampai `COMMIT`. Bawaannya `on`, yaitu setiap statement di luar blok langsung commit. | `\set AUTOCOMMIT off` |
| `SELECT pg_current_xact_id();` | Menampilkan ID transaksi yang sedang berjalan. Berguna untuk mencocokkan pesan `ShareLock on transaction` pada deadlock. | `BEGIN; SELECT pg_current_xact_id(); COMMIT;` |

## Isolation level

Isolation level ditetapkan sebagai bagian dari awal transaksi. Pakai bagian ini untuk soal anomali pada `READ COMMITTED`, `REPEATABLE READ`, dan `SERIALIZABLE`.

| Sintaks SQL | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `BEGIN ISOLATION LEVEL level;` | Membuka transaksi sekaligus menetapkan isolation level: `READ COMMITTED`, `REPEATABLE READ`, atau `SERIALIZABLE`. Penulisan `COMMITED` dengan satu T adalah syntax error. | `BEGIN ISOLATION LEVEL REPEATABLE READ; SELECT count(*) FROM booking; COMMIT;` |
| `START TRANSACTION ISOLATION LEVEL level;` | Bentuk setara `BEGIN ISOLATION LEVEL`, seperti yang dipakai pada lembar kerja. | `START TRANSACTION ISOLATION LEVEL SERIALIZABLE; SELECT 1; COMMIT;` |
| `SET TRANSACTION ISOLATION LEVEL level;` | Menetapkan level untuk transaksi yang sedang berjalan. Harus dijalankan sebelum query pertama dalam transaksi. | `BEGIN; SET TRANSACTION ISOLATION LEVEL REPEATABLE READ; SELECT 1; COMMIT;` |
| `SHOW transaction_isolation;` | Menampilkan isolation level transaksi saat ini. `READ UNCOMMITTED` ditampilkan sebagai `read committed`. | `BEGIN ISOLATION LEVEL READ UNCOMMITTED; SHOW transaction_isolation; COMMIT;` |
| `SET default_transaction_isolation = 'level';` | Mengubah level bawaan untuk semua transaksi berikutnya pada sesi ini. Bawaan server adalah `read committed`. | `SET default_transaction_isolation = 'serializable';` |
| `BEGIN ISOLATION LEVEL SERIALIZABLE READ ONLY DEFERRABLE;` | Transaksi baca saja yang menunggu snapshot bebas konflik, sehingga tidak pernah dibatalkan dengan `40001`. | `BEGIN ISOLATION LEVEL SERIALIZABLE READ ONLY DEFERRABLE; SELECT count(*) FROM booking; COMMIT;` |

## Locking baris dan tabel

Lock eksplisit mengendalikan akses bersamaan secara langsung. Pakai bagian ini untuk soal lock-based protocol, lost update, dan deadlock.

| Sintaks SQL | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `SELECT ... FOR UPDATE;` | Mengambil lock eksklusif (setara lock-X) pada baris yang terbaca. Transaksi lain yang meminta lock atau mengubah baris itu menunggu sampai commit atau rollback. | `BEGIN; SELECT price FROM booking WHERE booking_id = 9001 FOR UPDATE; COMMIT;` |
| `SELECT ... FOR SHARE;` | Mengambil lock bersama (setara lock-S). Banyak transaksi dapat memegangnya sekaligus, tetapi `UPDATE`, `DELETE`, dan `FOR UPDATE` menunggu. | `BEGIN; SELECT departure FROM flight WHERE flight_id = 404 FOR SHARE; COMMIT;` |
| `SELECT ... FOR NO KEY UPDATE;` | Lock eksklusif yang lebih lemah daripada `FOR UPDATE`: tidak memblokir `FOR KEY SHARE`. Dipakai otomatis oleh `UPDATE` yang tidak mengubah kunci. | `BEGIN; SELECT * FROM employee WHERE employee_id = 1 FOR NO KEY UPDATE; COMMIT;` |
| `SELECT ... FOR KEY SHARE;` | Lock paling lemah. Hanya memblokir `FOR UPDATE` serta perubahan atau penghapusan kunci. Dipakai internal untuk pemeriksaan foreign key. | `BEGIN; SELECT * FROM airline WHERE airline_id = 1 FOR KEY SHARE; COMMIT;` |
| `... FOR UPDATE NOWAIT;` | Langsung gagal dengan SQLSTATE `55P03` bila baris sedang terkunci, tidak menunggu. | `BEGIN; SELECT * FROM employee WHERE employee_id = 1 FOR UPDATE NOWAIT; COMMIT;` |
| `... FOR UPDATE SKIP LOCKED;` | Melewati baris yang sedang terkunci. Cocok untuk antrean tugas, tetapi hasilnya tidak lengkap dan tidak konsisten. | `BEGIN; SELECT booking_id FROM booking ORDER BY booking_id LIMIT 3 FOR UPDATE SKIP LOCKED; COMMIT;` |
| `... FOR UPDATE OF tabel;` | Membatasi lock pada baris dari tabel tertentu saat query memakai `JOIN`. | `BEGIN; SELECT f.flight_id, a.capacity FROM flight f JOIN airplane a ON a.airplane_id = f.airplane_id WHERE f.flight_id = 404 FOR UPDATE OF f; COMMIT;` |
| `LOCK TABLE tabel IN mode MODE;` | Mengunci seluruh tabel sampai akhir transaksi. Mode dari paling lemah: `ACCESS SHARE`, `ROW SHARE`, `ROW EXCLUSIVE`, `SHARE UPDATE EXCLUSIVE`, `SHARE`, `SHARE ROW EXCLUSIVE`, `EXCLUSIVE`, `ACCESS EXCLUSIVE`. | `BEGIN; LOCK TABLE booking IN SHARE MODE; COMMIT;` |
| `SELECT pg_advisory_xact_lock(kunci);` | Mengambil lock aplikasi berbasis angka yang dilepas saat transaksi selesai. Tidak terkait baris atau tabel tertentu. | `BEGIN; SELECT pg_advisory_xact_lock(42); COMMIT;` |
| `SET lock_timeout = 'durasi';` | Membatalkan statement yang menunggu lock lebih lama dari durasi, dengan SQLSTATE `55P03`. Bawaannya `0`, yaitu menunggu tanpa batas. | `SET lock_timeout = '2s';` |
| `SET statement_timeout = 'durasi';` | Membatalkan statement yang berjalan lebih lama dari durasi, termasuk statement yang menunggu lock. | `SET statement_timeout = '5s';` |
| `SHOW deadlock_timeout;` | Menampilkan lama menunggu lock sebelum PostgreSQL memeriksa deadlock. Bawaannya `1s`. | `SHOW deadlock_timeout;` |

## Memantau lock dan sesi

Katalog sistem memperlihatkan siapa yang menunggu siapa. Pakai bagian ini saat satu terminal terlihat diam dan penyebabnya perlu dicari.

| Sintaks SQL | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `SELECT ... FROM pg_stat_activity;` | Menampilkan semua sesi, statusnya, dan apa yang ditunggu. `wait_event_type` bernilai `Lock` bila sesi menunggu lock. | `SELECT pid, state, wait_event_type, wait_event, query FROM pg_stat_activity WHERE datname = 'airport';` |
| `SELECT ... FROM pg_locks;` | Menampilkan lock yang dipegang dan yang ditunggu. Baris dengan `granted = false` adalah permintaan yang tertahan. Lock baris tidak muncul sebagai baris tersendiri. | `SELECT locktype, mode, granted, pid FROM pg_locks WHERE NOT granted;` |
| `pg_blocking_pids(pid)` | Mengembalikan daftar PID yang memblokir sesi tertentu, sehingga pemegang lock mudah ditemukan. | `SELECT pid, pg_blocking_pids(pid) FROM pg_stat_activity WHERE cardinality(pg_blocking_pids(pid)) > 0;` |
| `SELECT pg_backend_pid();` | Menampilkan PID sesi sendiri, berguna untuk dicocokkan dengan `pg_stat_activity`. | `SELECT pg_backend_pid();` |
| `SELECT pg_cancel_backend(pid);` | Membatalkan query yang sedang berjalan pada sesi lain tanpa memutus koneksi. | `SELECT pg_cancel_backend(12345);` |
| `SELECT pg_terminate_backend(pid);` | Memutus sesi lain sepenuhnya, sehingga transaksinya di-rollback. Gunakan hanya bila sesi tidak dapat diselesaikan dengan `COMMIT` atau `ROLLBACK`. | `SELECT pg_terminate_backend(12345);` |

## Kode error penting

Kode SQLSTATE membedakan jenis kegagalan dan menentukan penanganannya. Catat kodenya pada lembar kerja bersama pesan lengkapnya.

| Sintaks SQL | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `SQLSTATE 40001` | Serialization failure pada `REPEATABLE READ` atau `SERIALIZABLE`. Pesannya antara lain `could not serialize access due to concurrent update` atau `due to read/write dependencies among transactions`. Jalankan `ROLLBACK`, lalu ulangi seluruh transaksi. | `ROLLBACK; BEGIN ISOLATION LEVEL SERIALIZABLE;` |
| `SQLSTATE 40P01` | Deadlock terdeteksi. Satu transaksi dibatalkan sebagai korban. Jalankan `ROLLBACK` pada sesi korban lalu ulangi, dan samakan urutan akses agar tidak terulang. | `ROLLBACK;` |
| `SQLSTATE 55P03` | Lock tidak tersedia karena `NOWAIT` atau `lock_timeout`. | `SELECT * FROM employee WHERE employee_id = 1 FOR UPDATE NOWAIT;` |
| `SQLSTATE 25P02` | Transaksi berstatus aborted. Pesannya `current transaction is aborted, commands ignored until end of transaction block`. Satu-satunya jalan keluar adalah `ROLLBACK`. | `ROLLBACK;` |
| `SQLSTATE 23503` | Pelanggaran foreign key, misalnya `airline_id` yang tidak ada di tabel induk. | `INSERT INTO flight VALUES (24056, 'QZ102', 1, 2, now(), now(), 9999, 2);` |
| `SQLSTATE 23505` | Pelanggaran primary key atau unique constraint, misalnya menyisipkan `booking_id` yang sudah ada. | `INSERT INTO booking VALUES (9001, 1001, '5A', 1, 1, 'x');` |
| `\set VERBOSITY verbose` | Perintah `psql` agar setiap pesan error menampilkan SQLSTATE, sehingga kode error mudah dicatat di lembar kerja. | `\set VERBOSITY verbose` |

## Perintah psql dan administrasi

Perintah ini berasal dari petunjuk penggunaan PostgreSQL dan aturan praktikum. Perintah berawalan garis miring terbalik hanya berlaku di `psql`, bukan SQL standar.

| Sintaks SQL | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `psql -U user -d database -h host -p port` | Membuka sesi `psql` ke database. Buka dua terminal untuk skenario dua transaksi. | `psql -U postgres -d airport -h localhost -p 5432` |
| `\l` | Menampilkan daftar database. | `\l` |
| `\c database` | Berpindah ke database lain. | `\c airport` |
| `\dt` | Menampilkan daftar tabel. `\dv` untuk view dan `\di` untuk index. | `\dt` |
| `\d tabel` | Menampilkan kolom, tipe, constraint, dan index sebuah tabel. | `\d booking` |
| `\timing` | Menyalakan atau mematikan penampilan waktu eksekusi setiap query. | `\timing` |
| `\x` | Mengganti tampilan hasil menjadi satu kolom per baris, berguna untuk hasil lebar seperti `pg_stat_activity`. | `\x` |
| `\i berkas.sql` | Menjalankan perintah dari berkas SQL di dalam `psql`. | `\i data.sql` |
| `\q` | Keluar dari `psql`. | `\q` |
| `CREATE DATABASE nama;` | Membuat database baru. Opsi `WITH TEMPLATE sumber OWNER user` menyalin database yang ada. | `CREATE DATABASE airport_copy WITH TEMPLATE airport;` |
| `DROP DATABASE nama;` | Menghapus database secara permanen. Tidak dapat dilakukan bila masih ada sesi yang terhubung ke database itu. | `DROP DATABASE airport_copy;` |
| `pg_dump -U user -d database > berkas.sql` | Membuat dump database ke berkas teks. Hanya data yang sudah di-commit yang ikut, sehingga tutup semua transaksi lebih dulu. | `pg_dump -U postgres -d airport -h localhost -p 5432 > P03_G01_13524000_13524001.sql` |
| `psql -U user -d database < berkas.sql` | Memulihkan database dari berkas dump. Database tujuan harus sudah ada. | `psql -U postgres -d airport -h localhost < P03_G01_13524000_13524001.sql` |
| `docker compose up -d` | Menjalankan container database dari `docker-compose.yml` di latar belakang. Jalankan `docker compose pull` lebih dulu. | `docker compose pull && docker compose up -d` |
| `docker compose down` | Menghentikan dan menghapus container. Periksa dengan `docker ps` bahwa tidak ada container yang berjalan. | `docker compose down && docker ps` |

## DML dan DDL dasar

Perintah dasar yang dipakai pada soal, dari menyiapkan data sampai memeriksa hasil. Skema contoh mengikuti database airport.

| Sintaks SQL | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `CREATE TABLE ...;` | Membuat tabel dengan tipe kolom, primary key, dan foreign key. | `CREATE TABLE tiket (id int PRIMARY KEY, booking_id int REFERENCES booking(booking_id), catatan text DEFAULT '-');` |
| `ALTER TABLE ... ADD ...;` | Mengubah struktur tabel, misalnya menambah kolom atau constraint. | `ALTER TABLE employee ADD COLUMN catatan varchar(20);` |
| `INSERT INTO ... VALUES ...;` | Menyisipkan satu atau banyak baris. | `INSERT INTO airport VALUES (3, 'SUB', 'WARR', 'Juanda'), (4, 'UPG', 'WAAA', 'Hasanuddin');` |
| `INSERT ... ON CONFLICT ... DO UPDATE;` | Menyisipkan baris, atau mengubah baris yang sudah ada bila kunci bentrok (upsert). Dipakai pada soal untuk menyiapkan `booking_id` `9001`. | `INSERT INTO booking (booking_id, flight_id, seat, passenger_id, price, status) VALUES (9001, 1001, '5A', 12345, 2000000, 'Not Checked In') ON CONFLICT (booking_id) DO UPDATE SET price = 2000000;` |
| `INSERT ... ON CONFLICT DO NOTHING;` | Melewati baris yang bentrok tanpa error. | `INSERT INTO airport VALUES (1, 'CGK', 'WIII', 'x') ON CONFLICT (airport_id) DO NOTHING;` |
| `UPDATE ... SET ... WHERE ...;` | Mengubah baris yang memenuhi kondisi dan mengambil lock eksklusif pada baris itu. Ekspresi relatif seperti `price * 1.1` dihitung terhadap nilai commit terbaru. | `UPDATE booking SET price = price * 1.1 WHERE booking_id = 9001;` |
| `UPDATE ... RETURNING ...;` | Mengubah baris sekaligus menampilkan nilai barunya. | `UPDATE booking SET status = 'Cancelled' WHERE booking_id = 63014 RETURNING booking_id, status;` |
| `DELETE FROM ... WHERE ...;` | Menghapus baris yang memenuhi kondisi. Tanpa `WHERE`, semua baris terhapus. | `DELETE FROM booking WHERE booking_id = 63015;` |
| `SELECT count(*) ... WHERE ...;` | Menghitung baris. Dipakai untuk memeriksa aturan seperti kuota minimum booking. | `SELECT count(*) FROM booking WHERE flight_id = 53090 AND status = 'Not Checked In';` |
| `SELECT ... GROUP BY ... HAVING ...;` | Mengelompokkan baris lalu menyaring kelompok dengan fungsi agregat. | `SELECT flight_id, count(*) FROM booking GROUP BY flight_id HAVING count(*) > 5;` |
| `CREATE FUNCTION ... RETURNS trigger ...;` | Membuat fungsi trigger. `RAISE EXCEPTION` membatalkan statement dan membuat transaksi aborted. | `CREATE OR REPLACE FUNCTION time_error() RETURNS trigger AS $$ BEGIN IF NEW.departure IS NULL THEN RAISE EXCEPTION 'Departure cannot be NULL'; END IF; RETURN NEW; END; $$ LANGUAGE plpgsql;` |
| `CREATE TRIGGER ... EXECUTE FUNCTION ...;` | Memasang fungsi trigger pada tabel agar berjalan sebelum atau sesudah perubahan. | `CREATE TRIGGER trg_departure BEFORE INSERT ON flight FOR EACH ROW EXECUTE FUNCTION time_error();` |
| `CREATE INDEX ... ON ... USING ...;` | Membuat index untuk mempercepat pencarian. `USING` memilih jenis index, bawaannya `btree`. | `CREATE INDEX idx_booking_flight ON booking USING btree (flight_id);` |
| `DROP INDEX nama;` | Menghapus index. | `DROP INDEX IF EXISTS idx_booking_flight;` |
| `EXPLAIN ANALYZE ...;` | Menjalankan query dan menampilkan rencana eksekusi beserta waktu sebenarnya. Query benar-benar dijalankan, jadi bungkus dengan `BEGIN` dan `ROLLBACK` bila mengubah data. | `EXPLAIN ANALYZE SELECT * FROM booking WHERE flight_id = 94062;` |

## Akses dan role

Perintah pengelolaan akses untuk Praktikum 4. Lima baris pertama memakai role bernama `staf_a` pada skema airport, sedangkan baris berikutnya memakai skema tiruan dvdrental seperti soal praktikum tahun lalu. Penjelasan lengkap ada pada halaman Otorisasi SQL di PostgreSQL serta Function, Procedure, dan Trigger untuk Kontrol Akses.

| Sintaks SQL | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `CREATE ROLE nama LOGIN PASSWORD '...';` | Membuat role yang dapat login. Dipakai untuk pengujian akses berganti akun. | `CREATE ROLE staf_a LOGIN PASSWORD 'rahasia';` |
| `GRANT hak ON tabel TO role;` | Memberi hak akses seperti `SELECT`, `INSERT`, `UPDATE`, atau `DELETE`. | `GRANT SELECT, UPDATE ON booking TO staf_a;` |
| `GRANT ... WITH GRANT OPTION;` | Memberi hak sekaligus hak untuk meneruskannya ke role lain. | `GRANT SELECT ON booking TO staf_a WITH GRANT OPTION;` |
| `REVOKE hak ON tabel FROM role;` | Mencabut hak akses yang sudah diberikan. | `REVOKE UPDATE ON booking FROM staf_a;` |
| `SET ROLE nama;` | Berganti identitas sesi menjadi role lain untuk menguji hak akses. `RESET ROLE` mengembalikannya. | `SET ROLE staf_a; RESET ROLE;` |
| `CREATE USER nama PASSWORD '...' IN ROLE role;` | Membuat user login sekaligus memasukkannya ke role group. `CREATE USER` sama dengan `CREATE ROLE ... LOGIN`. | `CREATE USER mike PASSWORD '12345678' IN ROLE staff_marketing;` |
| `GRANT role TO user;` | Memasukkan user ke role sehingga user mewarisi semua privilege role. | `GRANT staff_rental TO bu_kanzy;` |
| `CREATE USER ... VALID UNTIL '...';` | Membatasi masa berlaku password user login. Tidak berpengaruh bila dipasang pada role group. | `CREATE USER ms_daniel PASSWORD '12345678' VALID UNTIL '2027-05-20' IN ROLE customer_service;` |
| `GRANT hak (kolom, ...) ON tabel TO role;` | Memberi privilege hanya pada kolom tertentu. `UPDATE` dengan `WHERE` juga memerlukan `SELECT` pada kolom di `WHERE`. | `GRANT UPDATE (return_date, last_update) ON rental TO staff_rental;` |
| `GRANT USAGE ON SEQUENCE nama TO role;` | Mengizinkan `nextval` pada sequence kolom serial. Tanpa ini `INSERT` gagal dengan `permission denied for sequence`. | `GRANT USAGE ON SEQUENCE rental_rental_id_seq TO staff_rental;` |
| `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;` | Mencabut semua privilege `PUBLIC` pada tabel dan view di schema `public`. | `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;` |
| `REVOKE ... CASCADE;` | Mencabut privilege beserta privilege turunan yang diberikan penerima. Tanpa `CASCADE` muncul `dependent privileges exist`. | `REVOKE SELECT ON film FROM amit CASCADE;` |
| `REVOKE GRANT OPTION FOR hak ON tabel FROM role CASCADE;` | Mencabut kemampuan meneruskan privilege tanpa mencabut privilege itu sendiri. | `REVOKE GRANT OPTION FOR SELECT ON film FROM amit CASCADE;` |
| `CREATE VIEW ... WITH CHECK OPTION;` | View satu tabel yang dapat diisi, dengan syarat baris baru tetap memenuhi `WHERE` view. | `CREATE VIEW view_bahasa_jerman AS SELECT language_id, name FROM language WHERE name = 'German' WITH CHECK OPTION;` |
| `ALTER VIEW nama SET (security_invoker = true);` | Membuat view memeriksa privilege tabel dasar dengan identitas pemanggil, bukan pemilik view. | `ALTER VIEW view_hr_staff SET (security_invoker = false);` |
| `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` | Mengaktifkan row-level security. Setelah aktif, role tanpa policy tidak melihat baris apa pun. | `ALTER TABLE customer ENABLE ROW LEVEL SECURITY;` |
| `CREATE POLICY ... USING (...);` | Menambahkan syarat baris otomatis untuk role tertentu. | `CREATE POLICY pelanggan_toko ON customer FOR SELECT TO staff_marketing USING (store_id = 1);` |
| `\c - user` | Membuka koneksi baru sebagai user lain pada database yang sama. Password dan `LOGIN` ikut diuji. | `\c - bu_kanzy` |
| `SELECT current_user, session_user;` | Menampilkan role aktif dan user login. Keduanya berbeda setelah `SET ROLE` atau di dalam function `SECURITY DEFINER`. | `SELECT current_user, session_user;` |
| `\du`, `\drg`, `\dp tabel` | Menampilkan atribut role, keanggotaan role, dan privilege tabel atau view beserta privilege kolom. | `\dp rental` |
| `has_table_privilege(role, tabel, hak)` | Memeriksa privilege efektif termasuk warisan role. Bernilai `false` bila hanya ada privilege kolom. | `SELECT has_table_privilege('bu_kanzy', 'rental', 'INSERT');` |
| `has_column_privilege(role, tabel, kolom, hak)` | Memeriksa privilege pada satu kolom. | `SELECT has_column_privilege('bu_kanzy', 'rental', 'return_date', 'UPDATE');` |
| `REVOKE EXECUTE ON FUNCTION f(tipe) FROM PUBLIC;` | Mencabut hak bawaan `PUBLIC` untuk menjalankan function. Tulis tipe argumen di dalam kurung. | `REVOKE EXECUTE ON FUNCTION jumlah_rental(int) FROM PUBLIC;` |
| `CREATE FUNCTION ... SECURITY DEFINER SET search_path = ...;` | Function yang berjalan dengan hak pemiliknya. `SET search_path` wajib untuk mencegah pembajakan objek. | `CREATE FUNCTION jml(p int) RETURNS bigint LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$ SELECT count(*) FROM rental WHERE customer_id = p $$;` |
| `CREATE PROCEDURE ...; CALL nama(...);` | Procedure dipanggil dengan `CALL`, bukan `SELECT`, dan hak menjalankannya diatur dengan `GRANT EXECUTE ON PROCEDURE`. | `GRANT EXECUTE ON PROCEDURE kembalikan_film(int) TO customer_service;` |
| `REASSIGN OWNED BY role TO postgres; DROP OWNED BY role; DROP ROLE role;` | Urutan menghapus role yang masih memiliki objek atau privilege. | `DROP OWNED BY staff_hr; DROP ROLE staff_hr;` |

## Sling dan DuckDB

Perintah pada bagian ini dipakai di Praktikum 5 dan dijalankan dari shell container `elt-runner`. Perintah `sling` dijalankan di shell, sedangkan perintah SQL dan perintah bertitik dijalankan di dalam DuckDB CLI atau lewat opsi `-c`.

| Sintaks | Penjelasan | Contoh sintaks |
| --- | --- | --- |
| `sling conns list` | Menampilkan koneksi yang dikenali Sling, termasuk yang dibaca dari environment variable. | `sling conns list` |
| `sling conns test NAMA` | Menguji koneksi ke satu sumber atau target. Output yang benar diakhiri `success!`. | `sling conns test POSTGRES_OLTP` |
| `sling run -r berkas.yaml` | Menjalankan semua stream dalam replication file. | `sling run -r el/praprak_inc.yaml` |
| `sling run -r berkas.yaml --streams nama` | Menjalankan stream tertentu saja dari replication file. | `sling run -r el/praprak_inc.yaml --streams public.orders` |
| `mode: incremental` dan `update_key: kolom` | Kunci YAML untuk delta: hanya baris dengan nilai `update_key` di atas maksimum di target yang ditarik. | `update_key: updated_at` |
| `primary_key: [kolom, ...]` | Kunci YAML untuk upsert. Key composite ditulis sebagai list. Tanpa kunci ini, incremental hanya append. | `primary_key: [order_id, order_date]` |
| `duckdb berkas` | Membuka DuckDB CLI pada berkas database. Selama terbuka, proses lain tidak dapat menulis ke berkas itu. | `duckdb "$DWH_DUCKDB_FILE"` |
| `duckdb -readonly berkas` | Membuka berkas hanya untuk membaca, sehingga tidak menahan lock tulis. | `duckdb -readonly "$DWH_DUCKDB_FILE"` |
| `duckdb berkas -c "perintah"` | Menjalankan satu perintah lalu keluar. | `duckdb "$DWH_DUCKDB_FILE" -c ".read transform/praprak_transform.sql"` |
| `.tables` | Menampilkan nama tabel di semua schema tanpa nama schema-nya. | `.tables` |
| `SHOW ALL TABLES;` | Menampilkan tabel beserta schema, kolom, dan tipe kolom. | `SHOW ALL TABLES;` |
| `DESCRIBE schema.tabel;` | Menampilkan kolom dan tipe satu tabel. | `DESCRIBE raw.orders;` |
| `SUMMARIZE schema.tabel;` | Profil cepat setiap kolom: minimum, maksimum, jumlah nilai unik, dan persentase null. | `SUMMARIZE raw.customers;` |
| `count(DISTINCT (a, b))` | Menghitung pasangan key yang unik untuk memeriksa duplikat pada key composite. | `SELECT count(*), count(DISTINCT (order_id, order_date)) FROM raw.orders;` |
| `CREATE OR REPLACE TABLE t AS SELECT ...;` | Membuat ulang tabel dari query, sehingga transformasi idempotent. | `CREATE OR REPLACE TABLE mart.dim_customer AS SELECT * FROM raw.customers;` |
| `.quit` | Keluar dari DuckDB CLI dan melepas lock berkas. | `.quit` |
| `SELECT tableoid::regclass, count(*) FROM tabel GROUP BY 1;` | Perintah PostgreSQL untuk menghitung baris per partisi. | `SELECT tableoid::regclass, count(*) FROM orders GROUP BY 1 ORDER BY 1;` |
