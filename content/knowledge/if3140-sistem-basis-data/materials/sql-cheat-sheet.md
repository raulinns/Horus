---
title: Cheat Sheet SQL PostgreSQL
---

## Cara memakai cheat sheet

Cheat sheet ini merangkum sintaks SQL yang dipakai sepanjang mata kuliah, mulai dari DDL dan query sampai index, transaksi, locking, dan security. Setiap baris berisi bentuk umum sintaks, penjelasan singkat, dan satu contoh yang sudah dijalankan pada PostgreSQL 18. Contoh memakai skema `department`, `instructor`, `takes`, dan `pelanggan` dari slide dan soal latihan, sehingga contoh pada satu kelompok dapat bergantung pada tabel yang dibuat di kelompok DDL.

Dalam kolom sintaks, `t` berarti nama tabel, `k` nama kolom, `r` nama role, dan `p` nama privilege. Bagian di dalam kurung siku bersifat opsional, sedangkan garis miring memisahkan beberapa varian.


### Daftar isi

| Bagian | Isi | Jumlah sintaks |
| --- | --- | --- |
| [DDL](#user-content-ddl) | CREATE TABLE, constraint, ALTER TABLE, DROP, TRUNCATE | 11 |
| [DML](#user-content-dml) | INSERT, upsert, UPDATE, DELETE, MERGE | 9 |
| [Query](#user-content-query) | SELECT, filter, agregasi, join, subquery, CTE, window function | 19 |
| [Index dan tuning](#user-content-index-dan-tuning) | jenis index, CLUSTER, EXPLAIN, ANALYZE, VACUUM | 14 |
| [View](#user-content-view) | view, WITH CHECK OPTION, materialized view | 6 |
| [Transaksi](#user-content-transaksi) | BEGIN, COMMIT, ROLLBACK, SAVEPOINT, isolation level | 10 |
| [Locking](#user-content-locking) | FOR UPDATE, FOR SHARE, NOWAIT, SKIP LOCKED, LOCK TABLE | 4 |
| [Security](#user-content-security) | role, GRANT, REVOKE, row-level security, prepared statement | 27 |
| [Integrity](#user-content-integrity) | trigger, deferrable constraint | 2 |
| [CASCADE dan RESTRICT](#user-content-cascade-dan-restrict) | aksi foreign key, DROP, TRUNCATE, dan REVOKE dengan CASCADE atau RESTRICT | 17 |

## DDL

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `CREATE TABLE t (kolom tipe [constraint], ...)` | Membuat tabel baru beserta tipe kolom dan constraint. | `CREATE TABLE department (dept_name VARCHAR(20) PRIMARY KEY, building VARCHAR(15), budget NUMERIC(12,2) CHECK (budget > 0));` |
| `PRIMARY KEY / FOREIGN KEY ... REFERENCES t(k)` | Primary key menjamin unik dan tidak NULL; foreign key menjamin nilai ada di tabel rujukan. | `CREATE TABLE instructor (id VARCHAR(5) PRIMARY KEY, name VARCHAR(20) NOT NULL, dept_name VARCHAR(20) REFERENCES department(dept_name), salary NUMERIC(8,2));` |
| `FOREIGN KEY ... ON DELETE CASCADE / SET NULL / RESTRICT` | Menentukan aksi pada baris anak saat baris induk dihapus. | `CREATE TABLE takes (id VARCHAR(5) REFERENCES instructor(id) ON DELETE CASCADE, course_id VARCHAR(8), grade VARCHAR(2), PRIMARY KEY (id, course_id));` |
| `UNIQUE (kolom)` | Melarang nilai kembar pada kolom atau kombinasi kolom; NULL boleh lebih dari satu. | `CREATE TABLE pelanggan (id_pelanggan INT PRIMARY KEY, nama TEXT NOT NULL, no_kartu_kredit VARCHAR(16) UNIQUE NOT NULL, jenis_kelamin CHAR(1));` |
| `CHECK (kondisi)` | Menolak baris yang tidak memenuhi kondisi. | `ALTER TABLE pelanggan ADD CONSTRAINT ck_jk CHECK (jenis_kelamin IN ('L', 'P'));` |
| `ALTER TABLE t ADD COLUMN k tipe` | Menambah kolom baru. | `ALTER TABLE instructor ADD COLUMN email TEXT;` |
| `ALTER TABLE t DROP COLUMN k` | Menghapus kolom. | `ALTER TABLE instructor DROP COLUMN email;` |
| `ALTER TABLE t ALTER COLUMN k TYPE tipe` | Mengubah tipe kolom. | `ALTER TABLE instructor ALTER COLUMN salary TYPE NUMERIC(10,2);` |
| `ALTER TABLE t RENAME COLUMN a TO b` | Mengganti nama kolom. | `ALTER TABLE pelanggan RENAME COLUMN nama TO nama_lengkap;` |
| `DROP TABLE t [CASCADE]` | Menghapus tabel; CASCADE ikut menghapus objek yang bergantung, misalnya view. | `CREATE TABLE coba (x INT); DROP TABLE coba;` |
| `TRUNCATE t` | Mengosongkan seluruh isi tabel tanpa memindai baris satu per satu. | `CREATE TABLE log_sementara (x INT); TRUNCATE log_sementara;` |

## DML

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `INSERT INTO t (kolom) VALUES (...), (...)` | Menyisipkan satu atau beberapa baris. | `INSERT INTO department VALUES ('Physics', 'Watson', 70000), ('Comp. Sci.', 'Taylor', 100000), ('Finance', 'Painter', 120000);` |
| `INSERT INTO t SELECT ...` | Menyisipkan hasil query. | `INSERT INTO instructor (id, name, dept_name, salary) SELECT '10101', 'Srinivasan', 'Comp. Sci.', 65000 UNION ALL SELECT '22222', 'Einstein', 'Physics', 95000 UNION ALL SELECT '12121', 'Wu', 'Finance', 90000;` |
| `INSERT ... ON CONFLICT (k) DO UPDATE / DO NOTHING` | Upsert: jika key sudah ada, ubah atau abaikan baris itu. | `INSERT INTO department VALUES ('Physics', 'Watson', 80000) ON CONFLICT (dept_name) DO UPDATE SET budget = EXCLUDED.budget;` |
| `INSERT ... RETURNING kolom` | Mengembalikan nilai baris yang baru disisipkan. | `INSERT INTO takes VALUES ('10101', 'CS-101', 'A') RETURNING id, course_id;` |
| `UPDATE t SET k = ekspresi WHERE kondisi` | Mengubah baris yang memenuhi kondisi; tanpa WHERE semua baris berubah. | `UPDATE instructor SET salary = salary * 1.05 WHERE salary < 70000;` |
| `UPDATE t SET ... FROM t2 WHERE join` | Mengubah baris memakai nilai dari tabel lain. | `UPDATE instructor i SET salary = salary + 1000 FROM department d WHERE i.dept_name = d.dept_name AND d.building = 'Watson';` |
| `DELETE FROM t WHERE kondisi` | Menghapus baris yang memenuhi kondisi. | `DELETE FROM takes WHERE grade = 'F';` |
| `DELETE FROM t USING t2 WHERE join` | Menghapus baris berdasarkan tabel lain. | `DELETE FROM takes t USING instructor i WHERE t.id = i.id AND i.dept_name = 'History';` |
| `MERGE INTO t USING s ON k WHEN MATCHED ... WHEN NOT MATCHED ...` | Menggabungkan data sumber ke tabel target dalam satu perintah. | `MERGE INTO department d USING (VALUES ('Biology', 'Watson', 90000)) s(n, b, bud) ON d.dept_name = s.n WHEN MATCHED THEN UPDATE SET budget = s.bud WHEN NOT MATCHED THEN INSERT VALUES (s.n, s.b, s.bud);` |

## Query

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `SELECT DISTINCT k FROM t` | Mengambil nilai unik. | `SELECT DISTINCT dept_name FROM instructor;` |
| `WHERE k BETWEEN a AND b / IN (...) / LIKE 'pola%' / IS NULL` | Predikat rentang, keanggotaan, pola teks, dan NULL. | `SELECT name FROM instructor WHERE salary BETWEEN 60000 AND 100000 AND dept_name IN ('Physics', 'Finance') AND name LIKE 'E%' AND id IS NOT NULL;` |
| `ORDER BY k [ASC\|DESC] LIMIT n OFFSET m` | Mengurutkan lalu mengambil sebagian baris. | `SELECT name, salary FROM instructor ORDER BY salary DESC LIMIT 2 OFFSET 0;` |
| `GROUP BY k HAVING agregat` | Mengelompokkan baris; HAVING menyaring kelompok, WHERE menyaring baris. | `SELECT dept_name, AVG(salary) AS rata FROM instructor GROUP BY dept_name HAVING AVG(salary) > 42000;` |
| `COUNT(*) / COUNT(k) / SUM / AVG / MIN / MAX` | Fungsi agregat; COUNT(k) tidak menghitung NULL. | `SELECT COUNT(*), COUNT(dept_name), SUM(salary), MIN(salary), MAX(salary) FROM instructor;` |
| `a INNER JOIN b ON kondisi` | Hanya pasangan baris yang cocok. | `SELECT i.name, d.building FROM instructor i JOIN department d ON i.dept_name = d.dept_name;` |
| `a LEFT / RIGHT / FULL OUTER JOIN b ON kondisi` | Mempertahankan baris tanpa pasangan dari sisi kiri, kanan, atau keduanya dengan NULL. | `SELECT d.dept_name, i.name FROM department d LEFT JOIN instructor i ON i.dept_name = d.dept_name;` |
| `a NATURAL JOIN b / JOIN ... USING (k)` | Join pada kolom bernama sama. | `SELECT name, building FROM instructor JOIN department USING (dept_name);` |
| `a CROSS JOIN b` | Cartesian product. | `SELECT COUNT(*) FROM instructor CROSS JOIN department;` |
| `UNION / INTERSECT / EXCEPT [ALL]` | Operasi himpunan; tanpa ALL duplikat dihapus. | `SELECT dept_name FROM department EXCEPT SELECT dept_name FROM instructor;` |
| `WHERE k IN (subquery) / NOT IN` | Subquery yang menghasilkan himpunan nilai. | `SELECT name FROM instructor WHERE id IN (SELECT id FROM takes);` |
| `WHERE EXISTS (subquery berkorelasi)` | Benar jika subquery menghasilkan minimal satu baris. | `SELECT d.dept_name FROM department d WHERE EXISTS (SELECT 1 FROM instructor i WHERE i.dept_name = d.dept_name);` |
| `k > ALL (subquery) / k > ANY (subquery)` | Membandingkan dengan semua atau salah satu nilai subquery. | `SELECT name FROM instructor WHERE salary > ALL (SELECT salary FROM instructor WHERE dept_name = 'Comp. Sci.');` |
| `subquery skalar di SELECT` | Subquery yang menghasilkan satu nilai per baris. | `SELECT d.dept_name, (SELECT COUNT(*) FROM instructor i WHERE i.dept_name = d.dept_name) AS jumlah FROM department d;` |
| `WITH nama AS (query) SELECT ...` | Common table expression untuk memberi nama hasil antara. | `WITH rata AS (SELECT dept_name, AVG(salary) AS r FROM instructor GROUP BY dept_name) SELECT * FROM rata WHERE r > 50000;` |
| `WITH RECURSIVE ...` | CTE rekursif, misalnya untuk hierarki atau deret. | `WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 5) SELECT SUM(x) FROM n;` |
| `CASE WHEN kondisi THEN a ELSE b END` | Ekspresi kondisional. | `SELECT name, CASE WHEN salary >= 90000 THEN 'tinggi' ELSE 'normal' END AS kelas FROM instructor;` |
| `COALESCE(a, b) / NULLIF(a, b)` | COALESCE mengambil nilai bukan NULL pertama; NULLIF menghasilkan NULL jika a = b. | `SELECT COALESCE(dept_name, 'tanpa departemen'), NULLIF(salary, 0) FROM instructor;` |
| `fungsi OVER (PARTITION BY k ORDER BY k)` | Window function: hitungan per kelompok tanpa meringkas baris. | `SELECT name, dept_name, salary, RANK() OVER (PARTITION BY dept_name ORDER BY salary DESC) FROM instructor;` |

## Index dan tuning

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `CREATE INDEX nama ON t (k)` | Membuat index B-tree, tipe default. | `CREATE INDEX idx_instr_dept ON instructor (dept_name);` |
| `CREATE UNIQUE INDEX nama ON t (k)` | Index yang sekaligus melarang nilai kembar. | `CREATE UNIQUE INDEX idx_pel_kartu ON pelanggan (no_kartu_kredit);` |
| `CREATE INDEX ... ON t (a, b)` | Composite index; efektif untuk predikat pada prefiks kolom a, atau a dan b. | `CREATE INDEX idx_instr_dept_sal ON instructor (dept_name, salary);` |
| `CREATE INDEX ... USING HASH (k)` | Hash index, hanya untuk perbandingan sama dengan. | `CREATE INDEX idx_takes_course_hash ON takes USING HASH (course_id);` |
| `CREATE INDEX ... ON t (ekspresi)` | Expression index; query harus memakai ekspresi yang sama agar index terpakai. | `CREATE INDEX idx_instr_lower_name ON instructor (LOWER(name));` |
| `CREATE INDEX ... WHERE kondisi` | Partial index, hanya untuk baris yang memenuhi kondisi. | `CREATE INDEX idx_takes_lulus ON takes (id) WHERE grade IN ('A', 'B');` |
| `CREATE INDEX ... (k) INCLUDE (k2)` | Covering index; kolom tambahan memungkinkan index-only scan. | `CREATE INDEX idx_instr_id_inc ON instructor (id) INCLUDE (salary);` |
| `CREATE INDEX CONCURRENTLY ...` | Membangun index tanpa mengunci tabel terhadap write; tidak boleh di dalam transaksi. | `CREATE INDEX CONCURRENTLY idx_takes_grade ON takes (grade);` |
| `DROP INDEX nama` | Menghapus index. | `DROP INDEX idx_takes_grade;` |
| `CLUSTER t USING idx` | Menyusun ulang urutan fisik tabel sesuai index, sekali jalan. | `CLUSTER instructor USING instructor_pkey;` |
| `EXPLAIN query` | Menampilkan rencana eksekusi dan perkiraan cost tanpa menjalankan query. | `EXPLAIN SELECT * FROM instructor WHERE dept_name = 'Physics';` |
| `EXPLAIN (ANALYZE, BUFFERS) query` | Menjalankan query lalu menampilkan waktu, jumlah baris aktual, dan akses buffer. | `EXPLAIN (ANALYZE, BUFFERS) SELECT i.name FROM instructor i JOIN department d USING (dept_name);` |
| `ANALYZE t` | Memperbarui statistik tabel yang dipakai optimizer. | `ANALYZE instructor;` |
| `VACUUM [FULL] [ANALYZE] t` | Membersihkan versi tuple mati; FULL menulis ulang tabel dan mengunci eksklusif. | `VACUUM ANALYZE instructor;` |

## View

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `CREATE VIEW v AS SELECT ...` | Tabel virtual; hasilnya dihitung ulang setiap diakses. | `CREATE VIEW geo_instructor AS SELECT * FROM instructor WHERE dept_name = 'Physics';` |
| `CREATE VIEW ... WITH CHECK OPTION` | Menolak insert atau update lewat view yang menghasilkan baris di luar kondisi view. | `CREATE VIEW fin_instructor AS SELECT id, name, dept_name, salary FROM instructor WHERE dept_name = 'Finance' WITH CHECK OPTION;` |
| `CREATE OR REPLACE VIEW v AS ...` | Mengganti definisi view tanpa menghapusnya. | `CREATE OR REPLACE VIEW geo_instructor AS SELECT * FROM instructor WHERE dept_name = 'Physics' AND salary > 0;` |
| `CREATE MATERIALIZED VIEW mv AS SELECT ...` | Menyimpan hasil query secara fisik. | `CREATE MATERIALIZED VIEW dept_stat AS SELECT dept_name, COUNT(*) AS n, AVG(salary) AS rata FROM instructor GROUP BY dept_name;` |
| `REFRESH MATERIALIZED VIEW mv` | Menghitung ulang isi materialized view. | `REFRESH MATERIALIZED VIEW dept_stat;` |
| `DROP VIEW v / DROP MATERIALIZED VIEW mv` | Menghapus view. | `CREATE VIEW v_coba AS SELECT 1; DROP VIEW v_coba;` |

## Transaksi

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `BEGIN; ... COMMIT;` | Menjalankan beberapa perintah sebagai satu transaksi atomik. | `BEGIN; UPDATE department SET budget = budget - 50 WHERE dept_name = 'Physics'; UPDATE department SET budget = budget + 50 WHERE dept_name = 'Finance'; COMMIT;` |
| `ROLLBACK` | Membatalkan semua perubahan transaksi. | `BEGIN; DELETE FROM takes; ROLLBACK;` |
| `SAVEPOINT s; ROLLBACK TO SAVEPOINT s; RELEASE SAVEPOINT s` | Membatalkan sebagian transaksi sampai titik tertentu. | `BEGIN; INSERT INTO takes VALUES ('22222', 'PHY-101', 'B'); SAVEPOINT s1; DELETE FROM takes; ROLLBACK TO SAVEPOINT s1; RELEASE SAVEPOINT s1; COMMIT;` |
| `BEGIN ISOLATION LEVEL READ UNCOMMITTED` | Diterima sintaksnya, tetapi PostgreSQL menjalankannya seperti READ COMMITTED; dirty read tidak pernah terjadi. | `BEGIN ISOLATION LEVEL READ UNCOMMITTED; SELECT COUNT(*) FROM takes; COMMIT;` |
| `BEGIN ISOLATION LEVEL READ COMMITTED` | Default PostgreSQL: setiap statement melihat data commit terbaru saat statement mulai. | `BEGIN ISOLATION LEVEL READ COMMITTED; SELECT COUNT(*) FROM takes; COMMIT;` |
| `BEGIN ISOLATION LEVEL REPEATABLE READ` | Satu snapshot untuk seluruh transaksi (snapshot isolation); update konkuren yang bentrok gagal dengan serialization error. | `BEGIN ISOLATION LEVEL REPEATABLE READ; SELECT COUNT(*) FROM takes; COMMIT;` |
| `BEGIN ISOLATION LEVEL SERIALIZABLE` | Serializable snapshot isolation; transaksi yang dapat membentuk anomali seperti write skew di-rollback. | `BEGIN ISOLATION LEVEL SERIALIZABLE; SELECT SUM(budget) FROM department; COMMIT;` |
| `SET TRANSACTION ISOLATION LEVEL ...` | Mengatur isolation level; harus sebelum query pertama transaksi. | `BEGIN; SET TRANSACTION ISOLATION LEVEL SERIALIZABLE; SELECT 1; COMMIT;` |
| `SET TRANSACTION READ ONLY` | Transaksi tidak boleh mengubah data. | `BEGIN; SET TRANSACTION READ ONLY; SELECT COUNT(*) FROM instructor; COMMIT;` |
| `SET SESSION CHARACTERISTICS AS TRANSACTION ISOLATION LEVEL ...` | Mengatur isolation level default untuk sesi. | `SET SESSION CHARACTERISTICS AS TRANSACTION ISOLATION LEVEL READ COMMITTED;` |

## Locking

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `SELECT ... FOR UPDATE` | Mengunci baris hasil query secara eksklusif sampai transaksi selesai. | `BEGIN; SELECT * FROM department WHERE dept_name = 'Physics' FOR UPDATE; COMMIT;` |
| `SELECT ... FOR SHARE` | Shared row lock: transaksi lain boleh membaca dan FOR SHARE, tetapi tidak boleh mengubah. | `BEGIN; SELECT * FROM department WHERE dept_name = 'Finance' FOR SHARE; COMMIT;` |
| `SELECT ... FOR UPDATE NOWAIT / SKIP LOCKED` | NOWAIT langsung gagal jika baris terkunci; SKIP LOCKED melewati baris terkunci. | `BEGIN; SELECT * FROM takes FOR UPDATE SKIP LOCKED; COMMIT;` |
| `LOCK TABLE t IN mode MODE` | Table lock eksplisit, misalnya SHARE atau ACCESS EXCLUSIVE. | `BEGIN; LOCK TABLE takes IN SHARE MODE; COMMIT;` |

## Security

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `CREATE ROLE r [LOGIN PASSWORD '...']` | Membuat role; dengan LOGIN, role berfungsi sebagai user. | `CREATE ROLE kasir; CREATE ROLE lisa LOGIN PASSWORD 'rahasia';` |
| `GRANT r TO user` | Memasukkan user ke role sehingga mewarisi privilege role. | `GRANT kasir TO lisa;` |
| `GRANT SELECT ON t TO r` | Hak membaca tabel atau view. | `GRANT SELECT ON instructor TO kasir;` |
| `GRANT INSERT, UPDATE ON t TO r` | Hak menambah dan mengubah baris, tanpa menghapus. | `GRANT INSERT, UPDATE ON takes TO kasir;` |
| `GRANT DELETE ON t TO r` | Hak menghapus baris. | `CREATE ROLE admin_data; GRANT DELETE ON takes TO admin_data;` |
| `GRANT SELECT (k1, k2) ON t TO r` | Privilege tingkat kolom: hanya kolom tertentu yang boleh dibaca. | `CREATE ROLE staf; GRANT SELECT (id, name, dept_name) ON instructor TO staf;` |
| `GRANT UPDATE (k) ON t TO r` | Hanya kolom tertentu yang boleh diubah. | `GRANT UPDATE (salary) ON instructor TO admin_data;` |
| `GRANT REFERENCES (k) ON t TO r` | Hak membuat foreign key yang merujuk kolom tersebut. | `GRANT REFERENCES (dept_name) ON department TO staf;` |
| `GRANT ALL PRIVILEGES ON t TO r` | Semua privilege tabel: SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER. | `GRANT ALL PRIVILEGES ON department TO admin_data;` |
| `GRANT ... ON ALL TABLES IN SCHEMA s TO r` | Memberi privilege untuk semua tabel yang sudah ada di schema. | `GRANT SELECT ON ALL TABLES IN SCHEMA public TO staf;` |
| `GRANT ... TO r WITH GRANT OPTION` | Penerima boleh meneruskan privilege tersebut ke role lain. | `CREATE ROLE jennie; GRANT INSERT, UPDATE, DELETE ON pelanggan TO jennie WITH GRANT OPTION;` |
| `GRANT ... TO PUBLIC` | Memberi privilege ke semua role. | `GRANT SELECT ON department TO PUBLIC;` |
| `GRANT USAGE ON SCHEMA s TO r / GRANT CREATE ON SCHEMA s TO r` | Hak memakai objek di schema / membuat objek di schema. | `GRANT USAGE, CREATE ON SCHEMA public TO staf;` |
| `GRANT CONNECT ON DATABASE db TO r` | Hak terhubung ke database. | `GRANT CONNECT ON DATABASE postgres TO lisa;` |
| `GRANT EXECUTE ON FUNCTION f(...) TO r` | Hak memanggil function. | `CREATE FUNCTION gaji_rata() RETURNS NUMERIC LANGUAGE sql AS $$ SELECT AVG(salary) FROM instructor $$; GRANT EXECUTE ON FUNCTION gaji_rata() TO staf;` |
| `GRANT SELECT ON view TO r` | Membatasi baris atau kolom lewat view tanpa memberi akses ke tabel dasar. | `CREATE ROLE jisoo; GRANT SELECT ON geo_instructor TO jisoo;` |
| `ALTER DEFAULT PRIVILEGES ... GRANT ... ON TABLES TO r` | Privilege otomatis untuk tabel yang dibuat kemudian. | `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO staf;` |
| `REVOKE UPDATE ON t FROM r` | Mencabut satu privilege tertentu. | `REVOKE UPDATE ON takes FROM kasir;` |
| `REVOKE SELECT (k) ON t FROM r` | Mencabut privilege kolom. | `REVOKE SELECT (dept_name) ON instructor FROM staf;` |
| `REVOKE GRANT OPTION FOR p ON t FROM r [CASCADE]` | Mencabut hanya hak meneruskan, privilege-nya tetap. | `REVOKE GRANT OPTION FOR DELETE ON pelanggan FROM jennie CASCADE;` |
| `REVOKE p ON t FROM r CASCADE` | Mencabut privilege beserta privilege yang diteruskan penerima ke role lain. | `REVOKE INSERT, UPDATE, DELETE ON pelanggan FROM jennie CASCADE;` |
| `REVOKE p ON t FROM r RESTRICT` | Gagal jika ada privilege turunan yang ikut tercabut; default di PostgreSQL. | `REVOKE SELECT ON department FROM PUBLIC RESTRICT;` |
| `REVOKE ALL PRIVILEGES ON t FROM r` | Mencabut semua privilege tabel. | `REVOKE ALL PRIVILEGES ON department FROM admin_data;` |
| `REVOKE r FROM user` | Mengeluarkan user dari role. | `REVOKE kasir FROM lisa;` |
| `ALTER TABLE t ENABLE ROW LEVEL SECURITY; CREATE POLICY ...` | Row-level security: setiap query otomatis disaring predikat policy. | `ALTER TABLE takes ENABLE ROW LEVEL SECURITY; CREATE POLICY own_takes ON takes FOR SELECT USING (id = current_user);` |
| `PREPARE nama(tipe) AS ...; EXECUTE nama(nilai)` | Prepared statement: nilai dikirim sebagai parameter sehingga mencegah SQL injection. | `PREPARE cari(TEXT) AS SELECT * FROM instructor WHERE name = $1; EXECUTE cari('X'' OR ''Y'' = ''Y');` |
| `DROP ROLE r` | Menghapus role; privilege yang dimilikinya harus dicabut dulu. | `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM jisoo; DROP ROLE jisoo;` |

## Integrity

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `CREATE FUNCTION ... RETURNS trigger + CREATE TRIGGER ... BEFORE/AFTER INSERT OR UPDATE ... FOR EACH ROW` | Trigger menjalankan function setiap kali event terjadi pada tabel. | `CREATE FUNCTION cek_gaji() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.salary < 0 THEN RAISE EXCEPTION 'gaji negatif'; END IF; RETURN NEW; END $$; CREATE TRIGGER trg_cek_gaji BEFORE INSERT OR UPDATE ON instructor FOR EACH ROW EXECUTE FUNCTION cek_gaji();` |
| `ALTER TABLE t ADD CONSTRAINT ... FOREIGN KEY ... DEFERRABLE INITIALLY DEFERRED` | Pemeriksaan constraint ditunda sampai commit. | `ALTER TABLE takes ADD CONSTRAINT fk_takes_instr FOREIGN KEY (id) REFERENCES instructor(id) DEFERRABLE INITIALLY DEFERRED;` |

## CASCADE dan RESTRICT

CASCADE berarti perubahan ikut merambat ke objek atau baris yang bergantung, sedangkan RESTRICT berarti perintah ditolak selama masih ada ketergantungan. Pada foreign key, aksi default adalah NO ACTION, yang menolak seperti RESTRICT tetapi pemeriksaannya dapat ditunda sampai commit. Pada DROP, TRUNCATE, dan REVOKE, default PostgreSQL adalah RESTRICT.

| Sintaks SQL | Penjelasan | Contoh Sintaks |
| --- | --- | --- |
| `FOREIGN KEY ... ON DELETE CASCADE` | Saat baris induk dihapus, semua baris anak yang merujuknya ikut terhapus. | `CREATE TABLE advisor (s_id TEXT, dept_name TEXT REFERENCES department(dept_name) ON DELETE CASCADE); INSERT INTO advisor VALUES ('S1', 'Physics'); DELETE FROM department WHERE dept_name = 'Physics';` |
| `FOREIGN KEY ... ON DELETE SET NULL` | Saat baris induk dihapus, kolom foreign key pada baris anak diisi NULL. | `CREATE TABLE course (course_id TEXT, dept_name TEXT REFERENCES department(dept_name) ON DELETE SET NULL); INSERT INTO course VALUES ('FIN-201', 'Finance'); DELETE FROM department WHERE dept_name = 'Finance';` |
| `FOREIGN KEY ... ON DELETE SET DEFAULT` | Saat baris induk dihapus, kolom foreign key diisi nilai DEFAULT; nilai default itu harus ada di tabel induk. | `CREATE TABLE lab (lab_id TEXT, dept_name TEXT DEFAULT 'Comp. Sci.' REFERENCES department(dept_name) ON DELETE SET DEFAULT); INSERT INTO lab VALUES ('L1', 'Biology'); DELETE FROM department WHERE dept_name = 'Biology';` |
| `FOREIGN KEY ... ON DELETE RESTRICT` | Menolak penghapusan induk yang masih dirujuk, dan langsung diperiksa walaupun constraint dibuat DEFERRABLE. | `CREATE TABLE room (room_no TEXT, dept_name TEXT REFERENCES department(dept_name) ON DELETE RESTRICT); INSERT INTO room VALUES ('R1', 'History');` |
| `FOREIGN KEY ... ON DELETE NO ACTION` | Aksi default: penghapusan induk yang masih dirujuk ditolak, tetapi pemeriksaannya dapat ditunda sampai commit jika constraint DEFERRABLE. | `CREATE TABLE budget_plan (plan_id TEXT, dept_name TEXT REFERENCES department(dept_name) ON DELETE NO ACTION DEFERRABLE INITIALLY DEFERRED); INSERT INTO budget_plan VALUES ('P1', 'Music'); BEGIN; DELETE FROM department WHERE dept_name = 'Music'; INSERT INTO department VALUES ('Music', 1); COMMIT;` |
| `FOREIGN KEY ... ON UPDATE CASCADE` | Saat nilai key induk diubah, nilai foreign key pada baris anak ikut berubah. | `CREATE TABLE section (sec_id TEXT, dept_name TEXT REFERENCES department(dept_name) ON UPDATE CASCADE); INSERT INTO section VALUES ('S1', 'Art'); UPDATE department SET dept_name = 'Fine Arts' WHERE dept_name = 'Art';` |
| `DROP TABLE t [RESTRICT]` | Default RESTRICT: DROP gagal jika masih ada objek yang bergantung, misalnya view. | `CREATE TABLE arsip_nilai (x INT); DROP TABLE arsip_nilai RESTRICT;` |
| `DROP TABLE t CASCADE` | Menghapus tabel beserta objek yang bergantung, misalnya view; constraint foreign key di tabel lain ikut dihapus, tetapi tabel lainnya tetap ada. | `CREATE TABLE nilai (x INT); CREATE VIEW v_nilai AS SELECT * FROM nilai; DROP TABLE nilai CASCADE;` |
| `DROP VIEW v CASCADE` | Menghapus view beserta view lain yang dibangun di atasnya. | `CREATE VIEW v_dept AS SELECT * FROM department; CREATE VIEW v_dept_kaya AS SELECT * FROM v_dept WHERE budget > 0; DROP VIEW v_dept CASCADE;` |
| `ALTER TABLE t DROP COLUMN k CASCADE` | Menghapus kolom beserta view, index, atau constraint yang memakai kolom itu; tanpa CASCADE perintah gagal jika ada ketergantungan. | `CREATE VIEW v_gaji AS SELECT name, salary FROM instructor; ALTER TABLE instructor DROP COLUMN salary CASCADE;` |
| `TRUNCATE t CASCADE` | Mengosongkan tabel beserta semua tabel yang merujuknya lewat foreign key; tanpa CASCADE, TRUNCATE tabel yang dirujuk ditolak. | `CREATE TABLE pesanan (id INT PRIMARY KEY); CREATE TABLE detil_pesanan (id INT REFERENCES pesanan(id)); INSERT INTO pesanan VALUES (1); INSERT INTO detil_pesanan VALUES (1); TRUNCATE pesanan CASCADE;` |
| `TRUNCATE t RESTRICT` | Default: menolak jika ada tabel lain yang merujuk tabel ini lewat foreign key. | `CREATE TABLE log_akses (x INT); TRUNCATE log_akses RESTRICT;` |
| `DROP SCHEMA s CASCADE` | Menghapus schema beserta seluruh tabel, view, dan objek lain di dalamnya. | `CREATE SCHEMA arsip; CREATE TABLE arsip.t (x INT); DROP SCHEMA arsip CASCADE;` |
| `DROP FUNCTION f() CASCADE` | Menghapus function beserta trigger yang memakainya. | `CREATE TABLE audit (x INT); CREATE FUNCTION f_audit() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NEW; END $$; CREATE TRIGGER trg_audit BEFORE INSERT ON audit FOR EACH ROW EXECUTE FUNCTION f_audit(); DROP FUNCTION f_audit() CASCADE;` |
| `REVOKE p ON t FROM r CASCADE` | Mencabut privilege beserta privilege yang sudah diteruskan r ke role lain lewat WITH GRANT OPTION. | `GRANT SELECT ON department TO jennie WITH GRANT OPTION; SET ROLE jennie; GRANT SELECT ON department TO rose; RESET ROLE; REVOKE SELECT ON department FROM jennie CASCADE;` |
| `REVOKE p ON t FROM r [RESTRICT]` | Default RESTRICT: pencabutan gagal dengan pesan dependent privileges exist jika r sudah meneruskan privilege tersebut. | `GRANT UPDATE ON department TO jennie; REVOKE UPDATE ON department FROM jennie RESTRICT;` |
| `REVOKE GRANT OPTION FOR p ON t FROM r CASCADE` | Mencabut hak meneruskan saja; privilege r tetap ada, tetapi privilege yang sudah diteruskan r ikut dicabut. | `GRANT DELETE ON department TO jennie WITH GRANT OPTION; SET ROLE jennie; GRANT DELETE ON department TO rose; RESET ROLE; REVOKE GRANT OPTION FOR DELETE ON department FROM jennie CASCADE;` |
