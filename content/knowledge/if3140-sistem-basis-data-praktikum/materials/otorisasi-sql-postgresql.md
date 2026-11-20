---
title: Otorisasi SQL di PostgreSQL
---

## Gambaran besar

Model DAC dan RBAC baru bermakna setelah diwujudkan dalam perintah SQL. Halaman ini menghubungkan otorisasi SQL dari slide kuliah dengan perilaku PostgreSQL yang terverifikasi, mulai dari privilege dan perintah `GRANT` serta `REVOKE`, role dan user, privilege kolom dan sequence, otorisasi pada view, grant option dan authorization graph, row-level security, sampai cara berganti akun dan memeriksa hak akses. Semua contoh dijalankan pada PostgreSQL 18 dengan skema tiruan dvdrental yang memuat nama tabel dan kolom yang sama dengan soal praktikum tahun lalu.

## Privilege SQL

Slide kuliah membagi otorisasi menjadi dua kelompok. Kelompok pertama mengatur data: **read** untuk membaca tanpa mengubah, **insert** untuk menambah data baru, **update** untuk mengubah data tanpa menghapus, dan **delete** untuk menghapus data. Kelompok kedua mengatur skema: **index** untuk membuat dan menghapus indeks, **resources** untuk membuat relasi baru, **alteration** untuk menambah atau menghapus atribut, dan **drop** untuk menghapus relasi.

Dalam SQL, kelompok pertama menjadi privilege `SELECT`, `INSERT`, `UPDATE`, dan `DELETE`, sedangkan `ALL PRIVILEGES` adalah singkatan untuk semua privilege yang dapat diberikan. PostgreSQL menambahkan beberapa privilege lain, dan masing-masing ditampilkan sebagai satu huruf pada keluaran `\dp`. Huruf ini perlu dikenali karena menjadi bukti utama saat mengisi Access Control Matrix.

| Huruf pada `\dp` | Privilege | Berlaku untuk |
| --- | --- | --- |
| `r` | `SELECT` | Tabel, view, kolom, sequence |
| `a` | `INSERT` | Tabel, view, kolom |
| `w` | `UPDATE` | Tabel, view, kolom, sequence |
| `d` | `DELETE` | Tabel, view |
| `D` | `TRUNCATE` | Tabel |
| `x` | `REFERENCES` | Tabel, kolom |
| `t` | `TRIGGER` | Tabel |
| `m` | `MAINTAIN` | Tabel dan materialized view, mulai PostgreSQL 17 |
| `U` | `USAGE` | Sequence, schema |
| `X` | `EXECUTE` | Function dan procedure |
| `C` | `CREATE` | Database, schema |
| `*` | Grant option untuk huruf sebelumnya | Semua |

Setiap entri pada `\dp` berbentuk `penerima=huruf/pemberi`. Entri `staff_rental=ar/postgres`, misalnya, berarti role `staff_rental` memiliki `INSERT` dan `SELECT` yang diberikan oleh `postgres`. Penerima yang kosong, seperti `=r/postgres`, berarti privilege diberikan kepada `PUBLIC`.

## GRANT dan REVOKE

Perintah `GRANT` memberikan otorisasi kepada daftar penerima. Penerima dapat berupa user, role, atau `PUBLIC`, yang berarti semua pengguna yang sah.

```sql
GRANT <daftar privilege> ON <nama relasi atau view> TO <daftar user atau role>;
GRANT SELECT ON instructor TO U1, U2, U3;
```

Ada dua aturan dasar yang berlaku pada setiap `GRANT`. Pertama, pemberi privilege harus sudah memegang privilege tersebut dengan grant option, atau merupakan pemilik objek atau DBA. Kedua, privilege pada view tidak berarti privilege pada relasi dasarnya, sehingga pengguna yang hanya menerima `SELECT` pada view tetap ditolak ketika membaca tabel dasar. Pada PostgreSQL, pemilik view selalu memegang semua privilege atas view miliknya sendiri, sehingga aturan pertama berlaku pada view itu, bukan pada tabel dasarnya.

Perintah `REVOKE` mencabut otorisasi dengan bentuk yang sejajar.

```sql
REVOKE <daftar privilege> ON <nama relasi atau view> FROM <daftar user atau role>;
REVOKE SELECT ON branch FROM U1, U2, U3;
```

Pencabutan mempunyai tiga akibat yang perlu diingat. Bila daftar penerima memuat `PUBLIC`, semua pengguna kehilangan privilege itu kecuali yang menerimanya secara eksplisit. Bila privilege yang sama diberikan dua kali oleh pemberi yang berbeda, penerima dapat tetap memegang privilege setelah salah satu pemberi mencabutnya. Terakhir, semua privilege yang bergantung pada privilege yang dicabut ikut dicabut, dan mekanisme ini dibahas pada bagian authorization graph.

### Hak bawaan PUBLIC

PostgreSQL tidak memberikan privilege apa pun pada tabel atau view baru kepada `PUBLIC`; hanya pemilik yang memegang semua privilege. Sebaliknya, `PUBLIC` secara bawaan memperoleh `EXECUTE` pada function dan procedure baru, `CONNECT` dan `TEMPORARY` pada database, serta `USAGE` pada schema `public`. Asumsi lembar kerja tahun lalu, yaitu "akses PUBLIC sudah dihapus", dapat diwujudkan dengan perintah berikut.

```sql
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
```

## Role dan user

Pada PostgreSQL, user dan group adalah satu konsep yang sama, yaitu **role**. Perbedaannya hanya atribut `LOGIN`: role dengan `LOGIN` dapat dipakai untuk masuk ke database dan lazim disebut user, sedangkan role tanpa `LOGIN` berfungsi sebagai group yang menampung privilege. Perintah `CREATE USER` sama persis dengan `CREATE ROLE ... LOGIN`.

```sql
CREATE ROLE staff_rental;                          -- group, tidak dapat login
CREATE USER bu_kanzy PASSWORD '12345678';          -- sama dengan CREATE ROLE ... LOGIN PASSWORD ...
GRANT staff_rental TO bu_kanzy;                    -- bu_kanzy menjadi anggota staff_rental
CREATE USER mike PASSWORD '12345678' IN ROLE staff_marketing;  -- membuat user sekaligus memasukkannya ke role
```

Anggota role mewarisi privilege role tersebut secara otomatis karena atribut bawaan `INHERIT`. Role juga dapat diberikan kepada role lain, sehingga terbentuk rantai. Pada contoh slide, `GRANT teaching_assistant TO instructor` membuat `instructor` mewarisi semua privilege `teaching_assistant`; kemudian `GRANT instructor TO dean` dan `GRANT dean TO Satoshi` membuat Satoshi mewarisi privilege ketiga role tersebut.

Sejak PostgreSQL 16, keanggotaan role ditampilkan oleh `\drg`, bukan lagi kolom "Member of" pada `\du`. Setiap keanggotaan mempunyai opsi `INHERIT` (privilege diwarisi otomatis) dan `SET` (anggota boleh berpindah ke role itu dengan `SET ROLE`), yang keduanya aktif secara bawaan.

### Akses sementara dengan VALID UNTIL

Atribut `VALID UNTIL` menetapkan waktu setelah password sebuah role tidak lagi berlaku. Atribut ini hanya bermakna pada role yang login dengan password, sehingga untuk pegawai dalam masa percobaan ia harus dipasang pada user login, bukan pada role group.

```sql
CREATE USER ms_daniel PASSWORD '12345678' VALID UNTIL '2027-05-20' IN ROLE customer_service;
ALTER ROLE ms_daniel VALID UNTIL '2027-05-20';    -- mengubah batas pada user yang sudah ada
```

Tanggal di atas hanya contoh, yaitu enam bulan setelah 20 November 2026. Pada praktikum, hitung dari tanggal pengerjaan atau tanggal yang ditetapkan soal, lalu tulis asumsinya. Perlu diketahui pula bahwa `VALID UNTIL` hanya memeriksa autentikasi password saat login: sesi yang sudah terbuka tidak diputus, dan metode autentikasi tanpa password seperti `trust` tidak terpengaruh.

> [!warning] Miskonsepsi umum
> Adaptasi dari jawaban praktikum tahun lalu, diverifikasi pada PostgreSQL 18. Jawaban lama menulis `CREATE ROLE customer_service VALID UNTIL '2026-04-27'`, lalu memasukkan `ms_daniel` sebagai anggota. Pengujian dengan batas waktu yang sudah lewat pada role group menunjukkan `ms_daniel` tetap berhasil login, karena `VALID UNTIL` hanya diperiksa pada role yang login. Batas waktu harus dipasang pada user `ms_daniel`.

## Privilege kolom

`SELECT`, `INSERT`, `UPDATE`, dan `REFERENCES` dapat diberikan pada kolom tertentu dengan menuliskan daftar kolom setelah nama privilege. Dengan cara ini, staf dapat mengubah sebagian kolom tanpa mampu mengubah kolom lain pada baris yang sama.

```sql
GRANT UPDATE (return_date, last_update) ON rental TO staff_rental;
GRANT SELECT (customer_id, first_name, last_name, email), UPDATE (email) ON customer TO customer_service;
```

Privilege kolom berinteraksi dengan klausa `WHERE`. PostgreSQL memeriksa `SELECT` pada setiap kolom yang dibaca oleh `UPDATE` atau `DELETE`, termasuk kolom pada `WHERE`. Akibatnya, role yang hanya memiliki `UPDATE (return_date)` ditolak saat menjalankan `UPDATE rental SET return_date = now() WHERE rental_id = 1` dengan pesan `permission denied for table rental`, padahal ia hanya mengubah kolom yang diizinkan.

> [!example] Contoh
> Diverifikasi pada PostgreSQL 18. Role `staff_rental` memiliki `SELECT` dan `INSERT` pada `rental` serta `UPDATE (return_date, last_update)`. Perintah `UPDATE rental SET return_date = now() WHERE rental_id = 1` berhasil, sedangkan `UPDATE rental SET customer_id = 2 WHERE rental_id = 1` dan `DELETE FROM rental WHERE rental_id = 1` ditolak dengan `permission denied for table rental`. Keluaran `\dp rental` menampilkan privilege kolom pada kolom terpisah, yaitu `return_date: staff_rental=w/postgres` dan `last_update: staff_rental=w/postgres`.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi pada PostgreSQL 18. Keyakinan yang keliru adalah bahwa role yang hanya memiliki `UPDATE (return_date)` tidak dapat mengubah banyak baris sekaligus. Yang benar, `UPDATE rental SET return_date = now()` tanpa `WHERE` berhasil mengubah semua baris, karena tidak ada kolom yang perlu dibaca. Privilege kolom membatasi kolom, bukan jumlah baris.

## Sequence untuk INSERT

Kolom `serial` atau `identity` mengambil nilai dari sebuah sequence, misalnya `rental_rental_id_seq`. Ketika baris baru dimasukkan tanpa nilai kunci, PostgreSQL memanggil `nextval` pada sequence tersebut, dan pemanggilan ini memerlukan privilege `USAGE` atau `UPDATE` pada sequence. Tanpa privilege itu, `INSERT` ditolak dengan pesan `permission denied for sequence rental_rental_id_seq` walaupun role sudah memiliki `INSERT` pada tabel.

```sql
GRANT USAGE ON SEQUENCE rental_rental_id_seq TO staff_rental;
```

Nama sequence dapat dilihat pada nilai default kolom di keluaran `\d rental`. Pemeriksaan yang sama juga berlaku ketika baris dimasukkan melalui view yang dapat di-update, karena nilai default tetap diambil dari sequence tabel dasar dengan privilege pengguna yang menjalankan `INSERT`.

## Otorisasi pada view

View adalah alat utama untuk membatasi kolom dan baris sekaligus. Slide kuliah memberi contoh view `geo_instructor` yang hanya memuat instructor departemen Geology, lalu `GRANT SELECT ON geo_instructor TO geo_staff`. Dua pertanyaan pada slide dapat dijawab berdasarkan perilaku PostgreSQL berikut.

1. **Bila `geo_staff` tidak mempunyai privilege pada `instructor`.** Query pada view tetap berhasil. Secara bawaan, PostgreSQL memeriksa privilege pada tabel dasar dengan identitas **pemilik view**, bukan pengguna yang menjalankan query.
2. **Bila pembuat view tidak mempunyai privilege tertentu pada `instructor`.** PostgreSQL tetap mengizinkan view dibuat dan privilege pada view diberikan, tetapi setiap pembacaan view gagal dengan `permission denied for table instructor`, baik oleh pembuat maupun oleh `geo_staff`. Pembacaan baru berhasil setelah pemilik view menerima `SELECT` pada tabel dasar. Karena itu, buat view sebagai pemilik tabel atau superuser, misalnya `postgres`, seperti pada praktikum.

Perilaku pertama dapat diubah dengan opsi `security_invoker` yang tersedia sejak PostgreSQL 15. Bila opsi ini aktif, privilege tabel dasar diperiksa dengan identitas pengguna yang menjalankan query, sehingga view tidak lagi dapat dipakai untuk menyembunyikan tabel dasar. Untuk kebutuhan "akses hanya boleh melalui view", biarkan opsi ini nonaktif seperti bawaannya.

```sql
CREATE VIEW view_hr_staff AS
SELECT s.first_name, s.last_name, s.email, s.store_id, a.address, ci.city
FROM staff s
JOIN store st ON st.store_id = s.store_id
JOIN address a ON a.address_id = st.address_id
JOIN city ci ON ci.city_id = a.city_id;

GRANT SELECT ON view_hr_staff TO staff_hr;
```

Dengan definisi di atas, `staff_hr` dapat membaca `view_hr_staff`, tetapi `SELECT * FROM staff` ditolak dengan `permission denied for table staff`. Bila `ALTER VIEW view_hr_staff SET (security_invoker = true)` dijalankan, pembacaan view ikut ditolak dengan pesan yang sama.

### View yang bergantung pada pengguna login

Fungsi `current_user` di dalam view mengembalikan pengguna yang sedang menjalankan query, bukan pemilik view. Sifat ini memungkinkan satu view menampilkan baris yang berbeda untuk setiap staf, seperti kebutuhan staf marketing yang hanya boleh melihat pelanggan dari tokonya sendiri.

```sql
CREATE VIEW view_marketing_pelanggan AS
SELECT c.first_name, c.last_name, c.email, c.activebool
FROM customer c
JOIN staff s ON s.store_id = c.store_id
WHERE lower(s.username) = current_user;
```

Fungsi `lower` diperlukan karena nama role PostgreSQL yang dibuat tanpa tanda kutip disimpan dalam huruf kecil, sedangkan kolom `staff.username` pada data dapat ditulis dengan huruf kapital, misalnya `Mike`. Periksa isi kolom itu dengan `SELECT username FROM staff;` sebelum menulis kondisi. View ini juga sengaja menggabungkan `customer` dengan `staff` melalui `store_id`, bukan melalui `payment`, karena pelanggan yang belum pernah membayar tetap terdaftar di toko dan join melalui `payment` menghasilkan baris ganda untuk setiap pembayaran.

> [!example] Contoh
> Diverifikasi pada PostgreSQL 18 dengan data tiruan. Staf `Mike` bekerja di toko 1 dan staf `Jon` bekerja di toko 2. Ketika login sebagai `mike`, `SELECT * FROM view_marketing_pelanggan` menampilkan Mary Smith dan Linda Williams dari toko 1, sedangkan login sebagai `jon` hanya menampilkan Patricia Johnson dari toko 2. Ketika query dijalankan dengan `SET ROLE staff_marketing`, hasilnya kosong karena tidak ada staf bernama `staff_marketing`.

### View yang dapat diisi dengan WITH CHECK OPTION

View sederhana yang hanya membaca satu tabel bersifat dapat di-update secara otomatis, sehingga `INSERT`, `UPDATE`, dan `DELETE` pada view diteruskan ke tabel dasar. Klausa `WITH CHECK OPTION` menambahkan syarat bahwa setiap baris baru atau baris hasil perubahan harus tetap memenuhi `WHERE` view. Kombinasi ini membatasi baris yang boleh ditulis tanpa trigger.

```sql
CREATE VIEW view_film_jerman AS
SELECT film_id, title, release_year, language_id
FROM film
WHERE language_id = (SELECT language_id FROM language WHERE name = 'German')
WITH CHECK OPTION;

GRANT SELECT, INSERT ON view_film_jerman TO manager_jerman;
GRANT USAGE ON SEQUENCE film_film_id_seq TO manager_jerman;
```

Setelah privilege di atas diberikan, `INSERT` film berbahasa Jerman melalui view berhasil, sedangkan `INSERT` dengan `language_id` bahasa lain ditolak dengan pesan `new row violates check option for view "view_film_jerman"`. `INSERT` langsung ke `film` juga ditolak karena role tidak memiliki privilege pada tabel dasar.

## Grant option dan authorization graph

Klausa `WITH GRANT OPTION` mengizinkan penerima meneruskan privilege kepada pengguna lain. Pada `\dp`, privilege dengan grant option ditandai bintang, misalnya `amit=r*/postgres`.

```sql
GRANT SELECT ON department TO Amit WITH GRANT OPTION;
```

Penerusan privilege membentuk **authorization graph**. Setiap simpul adalah pengguna, akarnya adalah DBA atau pemilik objek, dan sisi dari $U_i$ ke $U_j$ berarti $U_i$ memberikan privilege kepada $U_j$. Sebuah pengguna memegang privilege selama masih ada jalur dari akar ke simpulnya. Karena itu, mencabut satu sisi tidak selalu menghapus privilege penerima, sebab penerima mungkin masih terhubung ke akar melalui pemberi lain.

![Authorization graph sebelum dan sesudah pencabutan](diagrams/grant-graph-revoke.svg)

Dua pilihan menentukan perilaku pencabutan bila ada privilege yang bergantung. `REVOKE ... CASCADE` ikut mencabut semua privilege yang tidak lagi terhubung ke akar. `REVOKE ... RESTRICT`, yang juga merupakan perilaku bawaan, menolak pencabutan bila ada privilege yang bergantung; PostgreSQL menampilkan pesan `dependent privileges exist` dengan petunjuk `Use CASCADE to revoke them too`. Bila hanya kemampuan meneruskan yang ingin dicabut, gunakan `REVOKE GRANT OPTION FOR SELECT ON ... FROM ... CASCADE`, sehingga penerima tetap dapat membaca tetapi tidak dapat meneruskan.

> [!example] Contoh
> Diverifikasi pada PostgreSQL 18. `postgres` memberikan `SELECT` pada `film` kepada `amit` dengan grant option dan juga langsung kepada `satoshi`; kemudian `amit` memberikan `SELECT` kepada `satoshi`. Keluaran `\dp film` memuat `amit=r*/postgres`, `satoshi=r/postgres`, dan `satoshi=r/amit`. Setelah `REVOKE SELECT ON film FROM amit CASCADE`, entri `satoshi=r/amit` hilang, tetapi `has_table_privilege('satoshi', 'film', 'SELECT')` tetap bernilai `true` karena jalur langsung dari `postgres` masih ada.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi pada PostgreSQL 18. Keyakinan yang keliru adalah bahwa superuser dapat mencabut privilege apa pun dengan satu `REVOKE`. Yang benar, superuser yang menjalankan `REVOKE` bertindak sebagai pemilik objek, sehingga ia hanya mencabut privilege yang diberikan oleh pemilik. Privilege yang diberikan `amit` kepada `mike` tetap ada sampai dicabut oleh `amit` sendiri, misalnya setelah `SET ROLE amit`, atau sampai privilege `amit` dicabut dengan `CASCADE`.

## Row-level security

Slide kuliah mencatat bahwa standar SQL hanya mengatur otorisasi pada tingkat tabel dan kolom, tidak pada baris tertentu. Solusi yang ditawarkan slide adalah view dengan identitas pengguna atau fine-grained authorization seperti Virtual Private Database pada Oracle. PostgreSQL menyediakan mekanisme sejenis yang disebut **row-level security** (RLS).

```sql
ALTER TABLE customer ENABLE ROW LEVEL SECURITY;

CREATE POLICY pelanggan_toko_sendiri ON customer
  FOR SELECT TO staff_marketing
  USING (store_id = (SELECT store_id FROM staff WHERE lower(username) = current_user));
```

Setelah RLS aktif, setiap query pada `customer` oleh `staff_marketing` otomatis mendapat syarat dari `USING`, dan role tanpa policy yang cocok tidak melihat baris apa pun. RLS tetap memerlukan `GRANT` biasa: policy menyaring baris, sedangkan `GRANT SELECT (first_name, last_name, email, activebool)` menyaring kolom. Pemilik tabel dan superuser tidak terkena policy kecuali tabel diberi `FORCE ROW LEVEL SECURITY`. Bila soal secara eksplisit meminta akses melalui view, view tetap menjadi jawaban utama dan RLS menjadi alternatif.

## Berganti akun untuk pengujian

Solusi hak akses baru terbukti setelah diuji dengan akun yang bersangkutan, bukan dengan superuser. Ada tiga cara berganti akun, dan masing-masing menghasilkan identitas yang berbeda.

| Cara | Perintah | Hasil `current_user` | Hasil `session_user` | Syarat |
| --- | --- | --- | --- | --- |
| Koneksi baru dari shell | `psql -U bu_kanzy -d dvdrental -h localhost -p 5432` | `bu_kanzy` | `bu_kanzy` | Role memiliki `LOGIN` dan password |
| Koneksi baru dari dalam psql | `\c - bu_kanzy` | `bu_kanzy` | `bu_kanzy` | Sama dengan di atas; tanda `-` berarti database tetap |
| Berpindah role dalam sesi | `SET ROLE bu_kanzy;` lalu `RESET ROLE;` | `bu_kanzy` | Pengguna login semula | Superuser, atau anggota role dengan opsi `SET` |

Cara pertama dan kedua paling mendekati keadaan nyata karena password dan atribut `LOGIN` ikut diuji. Cara ketiga lebih cepat untuk memeriksa privilege, tetapi tidak menguji password atau `VALID UNTIL`, dan `session_user` tetap menunjuk pengguna semula. Perbedaan ini penting ketika diuji fitur yang mencatat `session_user`, seperti audit trail. Perintah `SET SESSION AUTHORIZATION` juga mengganti `session_user`, tetapi hanya dapat dijalankan oleh superuser. Gunakan `SELECT current_user, session_user;` atau `\conninfo` untuk memastikan identitas aktif sebelum mencatat hasil.

Pengujian yang baik selalu berpasangan. Uji positif menunjukkan operasi yang diizinkan berhasil, sedangkan uji negatif menunjukkan operasi yang dilarang ditolak dengan `permission denied`. Untuk operasi tulis, bungkus pengujian dengan `BEGIN` dan `ROLLBACK` agar data tidak berubah sebelum `pg_dump`.

```sql
\c - bu_kanzy
SELECT current_user, session_user;
BEGIN;
UPDATE rental SET return_date = now(), last_update = now() WHERE rental_id = 1;  -- diharapkan berhasil
UPDATE rental SET customer_id = 2 WHERE rental_id = 1;                           -- diharapkan ditolak
ROLLBACK;
\c - postgres
```

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi pada PostgreSQL 18. Keyakinan yang keliru adalah bahwa `SET ROLE` dapat dipakai untuk berpindah ke akun siapa pun. Yang benar, hanya superuser atau anggota role yang dapat berpindah. Saat login sebagai `mike`, `SET ROLE bu_kanzy` ditolak dengan `permission denied to set role "bu_kanzy"`, sedangkan `SET ROLE staff_marketing` berhasil karena `mike` anggota role tersebut.

## Memeriksa hak akses

Setelah solusi dijalankan, hak akses dapat diperiksa dari katalog tanpa berganti akun. Pemeriksaan ini menghasilkan bukti yang dapat disalin ke lembar kerja dan menjadi sumber Access Control Matrix.

| Perintah | Kegunaan |
| --- | --- |
| `\du` | Daftar role beserta atribut seperti `Cannot login` dan `Password valid until`. |
| `\drg` | Daftar keanggotaan role, yaitu user anggota role mana beserta opsi `INHERIT` dan `SET`. |
| `\dp nama_tabel` atau `\z nama_tabel` | Privilege tabel dan view, termasuk privilege kolom dan policy RLS. |
| `\df+ nama_function` | Pemilik, mode security, dan privilege function. |
| `SELECT has_table_privilege('bu_kanzy', 'rental', 'UPDATE');` | Memeriksa privilege efektif, termasuk yang diwarisi dari role. Bernilai `false` bila hanya ada privilege kolom. |
| `SELECT has_column_privilege('bu_kanzy', 'rental', 'return_date', 'UPDATE');` | Memeriksa privilege pada satu kolom. |
| `SELECT grantee, table_name, privilege_type FROM information_schema.role_table_grants WHERE grantee = 'staff_rental';` | Daftar privilege tingkat tabel per role. |
| `SELECT grantee, table_name, column_name, privilege_type FROM information_schema.column_privileges WHERE grantee = 'staff_rental';` | Daftar privilege kolom per role. |

## Membersihkan role

Role yang masih memiliki objek atau privilege tidak dapat dihapus. Jalankan `REASSIGN OWNED BY nama_role TO postgres;` bila role tersebut memiliki objek, lalu `DROP OWNED BY nama_role;` untuk mencabut semua privilege yang ia terima, dan baru kemudian `DROP ROLE nama_role;`. Urutan ini berguna ketika solusi perlu diulang dari awal selama praktikum.

Soal terkait: Latihan Otorisasi SQL di PostgreSQL pada Peta Soal.
