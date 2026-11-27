---
title: Database Security
---

## Gambaran besar

Basis data menyimpan informasi yang bernilai, sehingga akses terhadapnya harus dibatasi pada pihak yang berhak. Database security membahas cara melindungi basis data dari akses, perubahan, dan penghentian layanan yang tidak sah. Materi ini mengikuti urutan slide: pengantar database security, access control (DAC, MAC, RBAC, dan otorisasi SQL), statistical database security, flow control, encryption, dan application security.

## Isu database security

Database security mencakup beragam isu, mulai dari isu hukum dan etika tentang hak mengakses informasi tertentu, isu kebijakan di tingkat pemerintah, institusi, atau perusahaan tentang informasi yang tidak boleh dibuka untuk umum, isu sistem tentang level tempat fungsi keamanan ditegakkan, sampai kebutuhan sebagian organisasi untuk membedakan beberapa security level serta mengklasifikasikan data dan pengguna berdasarkan level tersebut.

### Tiga ancaman

Isu-isu tersebut bermuara pada tiga jenis ancaman terhadap basis data.

| Ancaman | Penjelasan |
| --- | --- |
| Loss of integrity | Integrity menuntut informasi dilindungi dari modifikasi yang tidak semestinya. |
| Loss of availability | Availability berarti objek tersedia bagi pengguna atau program yang memiliki hak sah atasnya. |
| Loss of confidentiality | Confidentiality berarti data dilindungi dari pengungkapan kepada pihak yang tidak berhak. |

> [!example] Contoh
> Diadaptasi dari soal UAS 2018/2019 nomor 3b. Pada situs e-commerce, pelanggan yang mengubah harga barang menjadi lebih murah menyebabkan loss of integrity. Serangan yang membuat situs tidak dapat diakses saat diskon besar menyebabkan loss of availability. Data supplier yang terbaca oleh pengunjung umum menyebabkan loss of confidentiality.

### Empat jenis control measure

Untuk menghadapi ketiga ancaman tersebut, DBMS menyediakan empat jenis control measure.

| Control measure | Fungsi |
| --- | --- |
| Access control | Membatasi akses ke basis data secara keseluruhan, misalnya melalui user account dan password untuk proses login. |
| Inference control | Menangkal masalah statistical database security dengan melarang pengambilan data individual. |
| Flow control | Mencegah informasi mengalir sedemikian rupa sehingga sampai ke pengguna yang tidak berhak. |
| Encryption | Melindungi data sensitif yang dikirim melalui jaringan komunikasi dengan mengodekannya memakai algoritme tertentu. |

### Dua jenis mekanisme keamanan

DBMS biasanya memiliki database security and authorization subsystem yang menjaga bagian basis data dari akses tidak sah. Subsystem ini memakai dua jenis mekanisme. Discretionary security mechanism memberi privilege kepada pengguna, termasuk kemampuan mengakses file, record, atau field tertentu dalam mode tertentu seperti read, insert, delete, atau update. Mandatory security mechanism menegakkan multilevel security dengan mengklasifikasikan data dan pengguna ke dalam security class, lalu menerapkan kebijakan keamanan organisasi.

## Peran DBA

Database administrator (DBA) adalah otoritas pusat dalam mengelola sistem basis data dan bertanggung jawab atas keamanan sistem secara keseluruhan. Tanggung jawab DBA mencakup memberi privilege kepada pengguna yang membutuhkannya serta mengklasifikasikan pengguna dan data sesuai kebijakan organisasi. DBA memiliki DBA account, yang kadang disebut system account atau superuser account, dengan kemampuan berikut.

| Kemampuan | Kelompok mekanisme |
| --- | --- |
| Account creation | Access control |
| Privilege granting | Discretionary |
| Privilege revocation | Discretionary |
| Security level assignment | Mandatory |

### User account dan audit trail

Setiap orang atau kelompok yang perlu mengakses basis data harus mengajukan user account, lalu DBA membuat account id dan password. Pengguna login ke DBMS dengan account id dan password tersebut setiap kali membutuhkan akses. Sistem basis data juga mencatat semua operasi yang dilakukan setiap pengguna selama setiap login session. Catatan ini berguna untuk recovery dari kegagalan transaksi atau system crash, dan juga untuk keamanan.

Log basis data yang dipakai terutama untuk keamanan disebut audit trail. Jika ada dugaan perusakan basis data, dilakukan database audit, yaitu peninjauan log untuk memeriksa semua akses dan operasi yang diterapkan pada basis data selama periode tertentu.

## Discretionary access control

Discretionary access control (DAC) ditegakkan dengan memberi dan mencabut privilege. Privilege ini berada pada dua level.

- **Account level.** Privilege melekat pada account itu sendiri, misalnya CREATE SCHEMA atau CREATE TABLE untuk membuat skema atau relasi, CREATE VIEW, ALTER untuk mengubah skema, DROP untuk menghapus relasi atau view, MODIFY untuk insert, delete, atau update tuple, dan SELECT untuk mengambil informasi.
- **Relation level.** DBA mengatur privilege untuk mengakses setiap relasi atau view, baik base relation maupun virtual relation.

Pemberian dan pencabutan privilege umumnya mengikuti access matrix model. Pada matriks $M$, baris mewakili subject (pengguna, account, atau program), kolom mewakili object (relasi, record, kolom, view, atau operasi), dan $M(i, j)$ adalah jenis privilege yang dimiliki subject $i$ atas object $j$.

> [!example] Contoh
> Dari slide 12 halaman 15. User A memiliki Read pada Relation X serta menjadi Owner Relation Y dan View Z. User B menjadi Owner Relation X dan memiliki Read pada View Z. Program C memiliki Read dan write pada Relation X dan Relation Y.

## Mandatory access control

DAC bersifat all-or-nothing: pengguna memiliki atau tidak memiliki sebuah privilege. Banyak aplikasi membutuhkan kebijakan tambahan yang mengklasifikasikan data dan pengguna berdasarkan security class. Pendekatan ini disebut mandatory access control (MAC) dan biasanya dikombinasikan dengan DAC.

Security class yang lazim adalah top secret (TS), secret (S), confidential (C), dan unclassified (U), dengan urutan

$$
TS \ge S \ge C \ge U.
$$

Model multilevel security yang umum dipakai adalah Bell-LaPadula model. Model ini mengklasifikasikan setiap subject (pengguna, account, program) dan object (relasi, tuple, kolom, view, operasi) ke salah satu class tersebut. Clearance subject $S$ ditulis $class(S)$, dan klasifikasi object $O$ ditulis $class(O)$. Dua batasan akses kemudian ditegakkan.

1. **Simple security property.** Subject $S$ tidak boleh membaca object $O$ kecuali $class(S) \ge class(O)$. Aturan ini dikenal sebagai no read up.
2. **Star property.** Subject $S$ tidak boleh menulis object $O$ kecuali $class(S) \le class(O)$. Aturan ini dikenal sebagai no write down.

Star property mencegah subject berclearance tinggi menyalin informasi rahasia ke object berklasifikasi rendah, tempat informasi itu dapat dibaca subject berclearance rendah.

> [!example] Contoh
> Dari slide 12 halaman 20. Relasi EMPLOYEE berisi tuple Smith (Salary 40000 berklasifikasi C, JobPerformance Fair berklasifikasi S) dan Brown (Salary 80000 berklasifikasi S, JobPerformance Good berklasifikasi C). Pengguna berclearance C melihat Salary Smith tetapi JobPerformance Smith menjadi NULL, dan melihat JobPerformance Brown tetapi Salary Brown menjadi NULL. Pengguna berclearance U hanya melihat nama Smith, dengan Salary dan JobPerformance bernilai NULL.

### Perbandingan DAC dan MAC

| Aspek | DAC | MAC |
| --- | --- | --- |
| Kelebihan | Fleksibel, sehingga cocok untuk banyak domain aplikasi. | Memberi perlindungan tinggi karena mencegah aliran informasi ilegal. |
| Kekurangan | Rentan terhadap serangan seperti Trojan horse yang disisipkan dalam program aplikasi. | Terlalu kaku dan hanya cocok untuk lingkungan terbatas. |

Dalam banyak situasi praktis, DAC lebih dipilih karena memberi trade-off yang lebih baik antara keamanan dan kemudahan penerapan.

> [!warning] Miskonsepsi umum
> Star property sering dibaca terbalik. Subject berclearance S tetap boleh menulis ke object berklasifikasi S atau TS, tetapi tidak boleh menulis ke object berklasifikasi C atau U.

## Role-based access control

Role-based access control (RBAC) berkembang pesat pada 1990-an sebagai teknologi untuk mengelola keamanan pada sistem skala besar. Gagasan dasarnya adalah mengaitkan permission dengan role, lalu memasukkan pengguna ke role yang sesuai. Role dibuat dengan perintah CREATE ROLE dan DESTROY ROLE, sedangkan GRANT dan REVOKE dipakai untuk memberi dan mencabut privilege dari role.

RBAC merupakan alternatif yang layak bagi DAC dan MAC karena memastikan hanya pengguna berhak yang memperoleh akses. Role hierarchy merepresentasikan garis wewenang dan tanggung jawab organisasi secara alami. RBAC juga dapat memuat temporal constraint, misalnya waktu dan durasi aktivasi role atau aktivasi satu role yang dipicu aktivasi role lain. Karena kemampuan ini, RBAC sangat diharapkan untuk memenuhi kebutuhan keamanan aplikasi berbasis web, sedangkan DAC dan MAC kurang mampu memenuhinya.

## Otorisasi dalam SQL

SQL menyediakan beberapa bentuk otorisasi. Untuk data, ada read, insert, update, dan delete. Untuk skema, ada index (membuat dan menghapus index), resources (membuat relasi baru), alteration (menambah atau menghapus atribut), dan drop (menghapus relasi).

### Grant dan revoke

Pernyataan `grant` memberi otorisasi dengan bentuk umum `grant <privilege list> on <relation or view> to <user list>`. Daftar pengguna dapat berisi user-id, `public` (semua pengguna sah), atau role. Privilege yang dapat diberikan antara lain `select`, `insert`, `update`, `delete`, dan `all privileges` sebagai singkatan semua privilege.

Dua aturan penting menyertai `grant`. Pertama, privilege pada view tidak berarti privilege pada relasi dasarnya. Kedua, pemberi privilege harus sudah memegang privilege tersebut, atau merupakan DBA.

Pernyataan `revoke` mencabut otorisasi dengan bentuk `revoke <privilege list> on <relation or view> from <user list>`. Jika daftar berisi `public`, semua pengguna kehilangan privilege kecuali yang menerimanya secara eksplisit. Jika privilege yang sama diberikan dua kali kepada satu pengguna oleh pemberi yang berbeda, pengguna dapat tetap memegang privilege setelah satu pencabutan. Selain itu, semua privilege yang bergantung pada privilege yang dicabut juga ikut dicabut.

```sql
grant select on instructor to U1, U2, U3;
revoke select on branch from U1, U2, U3;
```

### Role

Role mengelompokkan privilege agar tidak perlu diberikan satu per satu kepada setiap pengguna. Privilege dapat diberikan kepada role, dan role dapat diberikan kepada pengguna maupun role lain. Role yang menerima role lain mewarisi semua privilege role tersebut, sehingga terbentuk chain of roles.

```sql
create role instructor;
grant instructor to Amit;
grant select on takes to instructor;
create role teaching_assistant;
grant teaching_assistant to instructor;
create role dean;
grant instructor to dean;
grant dean to Satoshi;
```

### Otorisasi pada view

View memungkinkan pembatasan akses pada baris dan kolom tertentu. Misalnya, view `geo_instructor` hanya memuat instructor dari departemen Geology, lalu `select` pada view tersebut diberikan kepada `geo_staff`. Anggota `geo_staff` dapat membaca view walaupun tidak memiliki privilege pada relasi `instructor`. Namun, pembuat view harus memiliki privilege yang diperlukan pada relasi dasarnya.

```sql
create view geo_instructor as
  (select * from instructor where dept_name = 'Geology');
grant select on geo_instructor to geo_staff;
```

### Fitur otorisasi lain

Privilege `references` diperlukan untuk membuat foreign key yang merujuk relasi lain. Privilege juga dapat diteruskan: klausa `with grant option` mengizinkan penerima memberikan privilege itu kepada pengguna lain. Pencabutan dapat diberi klausa `cascade` atau `restrict`.

```sql
grant references (dept_name) on department to Mariano;
grant select on department to Amit with grant option;
revoke select on department from Amit, Satoshi cascade;
revoke select on department from Amit, Satoshi restrict;
```

## Authorization-grant graph

Ketika privilege dapat diteruskan, sistem perlu mencatat siapa memberi privilege kepada siapa. Buku merepresentasikan catatan ini sebagai authorization-grant graph. Node graph adalah pengguna, dan root-nya adalah DBA. Busur $U_i \rightarrow U_j$ berarti $U_i$ memberi privilege tersebut kepada $U_j$.

![Authorization-grant graph dengan DBA sebagai root dan pengguna U1 sampai U5](diagrams/authorization-grant-graph.svg)

Aturan utamanya adalah: pengguna memiliki otorisasi jika dan hanya jika ada path dari root ke node pengguna tersebut. Aturan ini menentukan efek `revoke`. Ketika sebuah busur dihapus, setiap node yang tidak lagi terjangkau dari root kehilangan privilege. Perilaku ini disebut cascading revocation dan menjadi default pada sebagian besar DBMS. Klausa `restrict` mencegah cascading revocation: sistem mengembalikan error jika pencabutan akan menimbulkan cascading revocation, dan pencabutan tidak dijalankan.

> [!example] Contoh
> Dari buku Silberschatz Gambar 4.11. DBA memberi update pada `teaches` kepada $U_1$, $U_2$, dan $U_3$. $U_1$ meneruskannya ke $U_4$, sedangkan $U_1$ dan $U_2$ sama-sama meneruskannya ke $U_5$. Jika DBA mencabut privilege dari $U_1$, $U_4$ ikut kehilangan privilege karena tidak ada path lain dari DBA. $U_5$ tetap memegang privilege melalui path DBA ke $U_2$ ke $U_5$.

Buku juga membahas upaya mengakali pencabutan. Misalkan DBA memberi privilege kepada $U_2$, $U_2$ meneruskannya ke $U_3$, lalu $U_3$ memberikannya kembali ke $U_2$. Jika DBA mencabut privilege $U_2$, tampaknya $U_2$ masih memegang privilege melalui $U_3$. Namun, setelah busur dari DBA dihapus, tidak ada path dari root ke $U_2$ maupun $U_3$, sehingga keduanya kehilangan privilege.

> [!warning] Miskonsepsi umum
> Memiliki busur masuk belum berarti memiliki privilege. Yang menentukan adalah keberadaan path dari root DBA; siklus antarpengguna tanpa path dari root tidak mempertahankan privilege.

Cascading revocation tidak selalu diinginkan. Misalnya, Satoshi memegang role dean dan memberi role instructor kepada Amit; jika role dean dicabut dari Satoshi, Amit seharusnya tetap menjadi instructor. SQL menangani hal ini dengan klausa `granted by current role`, sehingga pemberi privilege tercatat sebagai role, bukan pengguna. Buku juga menyebut `revoke grant option for select on department from Amit` untuk mencabut grant option saja tanpa mencabut privilege `select`.

## Access control untuk e-commerce dan web

Lingkungan e-commerce membutuhkan kebijakan yang melampaui DBMS tradisional. Sumber daya yang dilindungi tidak hanya data, tetapi juga pengetahuan dan pengalaman, sehingga mekanisme access control harus cukup fleksibel untuk beragam object yang heterogen. Kebutuhan lain adalah content-based access control serta kebijakan berdasarkan karakteristik dan kualifikasi pengguna. Salah satu solusinya adalah credential, yaitu himpunan properti pengguna yang relevan bagi keamanan, misalnya usia atau jabatan dalam organisasi. Slide menyebut bahwa XML diyakini dapat berperan penting dalam access control untuk aplikasi e-commerce.

Soal terkait: Latihan Database Security pada Peta Soal.

## Statistical database security

Statistical database dipakai terutama untuk menghasilkan statistik tentang berbagai populasi. Basis data tersebut dapat memuat data rahasia tentang individu yang harus dilindungi. Populasi adalah himpunan tuple yang memenuhi kondisi seleksi tertentu, dan statistical query menerapkan fungsi statistik pada populasi tersebut. Pengguna boleh mengambil informasi statistik seperti rata-rata, jumlah, cacah, maksimum, minimum, dan simpangan baku, tetapi tidak boleh mengambil data individual, misalnya pendapatan orang tertentu.

Teknik statistical database security harus melarang pengambilan data individual. Salah satu caranya adalah melarang query yang mengambil nilai atribut dan hanya mengizinkan query dengan fungsi agregat seperti COUNT, SUM, MIN, MAX, AVERAGE, dan STANDARD DEVIATION. Meskipun demikian, nilai tuple individual kadang masih dapat disimpulkan dari serangkaian statistical query, terutama jika kondisi seleksi menghasilkan populasi dengan sedikit tuple. DBMS bertanggung jawab menjaga kerahasiaan informasi individu sambil tetap menyediakan ringkasan statistik yang berguna.

> [!example] Contoh
> Dibuat penulis. Sebuah query menghitung rata-rata gaji pegawai perempuan berusia di atas 60 tahun di departemen Riset. Jika populasi tersebut hanya berisi satu pegawai, rata-rata yang dikembalikan sama dengan gaji pegawai tersebut, sehingga data individual bocor walaupun query hanya memakai fungsi agregat.

## Flow control

Flow control mengatur distribusi atau aliran informasi di antara object yang dapat diakses. Aliran dari object $X$ ke object $Y$ terjadi ketika program membaca nilai dari $X$ dan menulis nilai ke $Y$. Flow control memeriksa agar informasi dalam suatu object tidak mengalir, secara eksplisit maupun implisit, ke object yang kurang terlindungi. Flow policy menentukan jalur yang boleh dilalui informasi. Flow policy paling sederhana hanya memiliki dua class, confidential (C) dan nonconfidential (N), dan mengizinkan semua aliran kecuali dari C ke N.

### Covert channel

Covert channel memungkinkan transfer informasi yang melanggar kebijakan keamanan, yaitu informasi berpindah dari level klasifikasi tinggi ke level rendah melalui cara yang tidak semestinya. Covert channel terbagi menjadi dua kategori. Storage channel tidak memerlukan sinkronisasi waktu; informasi disampaikan dengan mengakses informasi sistem atau sesuatu yang seharusnya tidak dapat diakses pengguna. Timing channel menyampaikan informasi melalui waktu terjadinya kejadian atau proses. Sebagian pakar keamanan berpendapat bahwa salah satu cara menghindari covert channel adalah tidak memberi programmer akses ke data sensitif yang diproses program setelah program beroperasi.

## Encryption

Data dapat dienkripsi ketika ketentuan otorisasi basis data tidak memberi perlindungan yang cukup. Teknik enkripsi yang baik memiliki tiga sifat: relatif mudah bagi pengguna berhak untuk mengenkripsi dan mendekripsi, keamanannya bergantung pada kerahasiaan parameter algoritme yang disebut encryption key dan bukan pada kerahasiaan algoritmenya, serta sangat sulit bagi penyusup untuk menentukan encryption key.

Ada dua kelompok enkripsi. Symmetric-key encryption memakai kunci yang sama untuk enkripsi dan dekripsi. Public-key encryption, atau asymmetric-key encryption, memakai kunci berbeda: encryption key dapat dipublikasikan, sedangkan decryption key dirahasiakan.

### Contoh algoritme

Data Encryption Standard (DES) menyubstitusi karakter dan menyusun ulang urutannya berdasarkan encryption key yang diberikan kepada pengguna berhak melalui mekanisme aman. Karena kunci harus dibagi, DES tidak lebih aman daripada mekanisme pengiriman kuncinya. Advanced Encryption Standard (AES) menggantikan DES dan berbasis algoritme Rijndael, tetapi tetap bergantung pada shared secret key.

Public-key encryption memberi setiap pengguna dua kunci. Public key dipublikasikan dan dipakai untuk mengenkripsi, tetapi tidak dapat dipakai untuk mendekripsi. Private key hanya diketahui pemiliknya, dipakai untuk mendekripsi, dan tidak perlu dikirim ke pihak yang mengenkripsi. Skema RSA berbasis sulitnya memfaktorkan bilangan sangat besar (ratusan digit) menjadi faktor primanya. Skema hybrid menggabungkan public-key encryption dan symmetric-key encryption untuk mengenkripsi data berukuran besar secara efisien.

### Salt

Enkripsi nilai kecil seperti identifier atau nama rentan terhadap dictionary attack, terutama jika encryption key tersedia untuk umum. Bahkan tanpa kunci, informasi statistik seperti frekuensi kemunculan dapat mengungkap isi data terenkripsi. Kedua serangan ini dapat dicegah dengan menambahkan bit acak di akhir nilai sebelum enkripsi dan membuangnya setelah dekripsi. Bit tambahan ini disebut salt bits; dengan salt, nilai yang sama menghasilkan bentuk terenkripsi yang berbeda setiap kali dienkripsi.

### Encryption dalam basis data

Basis data mendukung enkripsi pada beberapa level. Pada level disk block, setiap blok dienkripsi dengan kunci yang tersedia bagi perangkat lunak DBMS, sehingga penyerang yang memperoleh data tidak dapat mendekripsinya tanpa kunci. Pada level relasi atau atribut, hanya relasi atau atribut sensitif yang perlu dienkripsi, tetapi atribut yang terlibat dalam primary key atau foreign key constraint tidak dapat dienkripsi. Kunci enkripsi biasanya dilindungi oleh satu master key. Alternatifnya, enkripsi dan dekripsi dilakukan di aplikasi sebelum nilai dikirim ke basis data.

### Encryption dan authentication

Authentication berbasis password banyak dipakai, tetapi rentan terhadap sniffing di jaringan. Challenge-response system menghindari pengiriman password: basis data mengirim challenge string acak, pengguna mengenkripsi string tersebut dan mengembalikan hasilnya, lalu basis data memverifikasi identitas dengan mendekripsi hasil tersebut. Skema ini juga dapat memakai public-key encryption, yaitu basis data mengirim pesan terenkripsi dengan public key pengguna, lalu pengguna mendekripsi dan mengirimkannya kembali.

Digital signature dipakai untuk memverifikasi keaslian data. Pemilik private key memakai kuncinya secara terbalik untuk mengenkripsi data, dan siapa pun dapat memverifikasi keasliannya dengan public key. Karena hanya pemilik private key yang dapat membuat data terenkripsi tersebut, digital signature juga menjamin nonrepudiation: pengirim tidak dapat menyangkal telah membuat data itu.

> [!warning] Miskonsepsi umum
> Public-key encryption tidak memakai kunci yang sama untuk enkripsi dan dekripsi. Kunci yang sama untuk kedua proses adalah ciri symmetric-key encryption seperti DES dan AES.

## Application security

Banyak serangan terhadap basis data datang melalui aplikasi, bukan langsung ke DBMS. Bagian ini membahas enam isu application security dari slide.

### SQL injection

SQL injection terjadi ketika query disusun dengan menggabungkan string masukan pengguna. Misalnya, aplikasi menyusun `"select * from instructor where name = '" + name + "'"`. Jika pengguna memasukkan `X' or 'Y' = 'Y`, pernyataan yang dihasilkan menjadi `select * from instructor where name = 'X' or 'Y' = 'Y'`, yang mengembalikan semua baris. Pengguna bahkan dapat memasukkan `X'; update instructor set salary = salary + 10000; --` untuk mengubah data.

Pertahanannya adalah selalu memakai prepared statement dengan masukan pengguna sebagai parameter. Prepared statement meng-escape karakter khusus, sehingga masukan di atas diperlakukan sebagai nilai string biasa. Namun, prepared statement yang tetap disusun dengan penggabungan string, seperti `conn.prepareStatement("select * from instructor where name = '" + name + "'")`, tidak aman karena injeksi terjadi sebelum statement disiapkan.

### Cross-site scripting dan request forgery

Pada cross-site scripting (XSS) atau cross-site request forgery (XSRF/CSRF), kode HTML di satu halaman menjalankan aksi di halaman lain. Misalnya, sebuah halaman memuat tag gambar yang alamatnya adalah URL transfer uang di situs bank. Jika pengguna yang melihat halaman tersebut sedang login ke bank, transfer dapat berhasil.

Pertahanannya terbagi dua. Untuk mencegah situs sendiri dipakai melancarkan serangan, larang tag HTML pada masukan teks pengguna. Untuk melindungi situs dari serangan yang datang dari situs lain, periksa nilai referer agar link berasal dari halaman situs yang sama, pastikan IP request sama dengan IP saat pengguna diautentikasi untuk mencegah pembajakan cookie, dan jangan pernah memakai metode GET untuk update.

### Password leakage

Password, termasuk password basis data, tidak boleh disimpan sebagai teks biasa di skrip yang dapat diakses pengguna. Web server biasanya menjalankan skrip seperti `file.php` tanpa menampilkan sumbernya, tetapi file cadangan editor seperti `file.jsp~` atau `.file.jsp.swp` dapat tersaji apa adanya. Selain itu, akses ke database server sebaiknya dibatasi hanya dari IP mesin application server.

### Application authentication

Single-factor authentication seperti password terlalu berisiko untuk aplikasi penting karena password dapat ditebak, disadap jika tidak terenkripsi, dipakai ulang di banyak situs, atau ditangkap spyware. Two-factor authentication menambah faktor kedua, misalnya one-time password yang dikirim lewat SMS atau dibangkitkan perangkat khusus setiap menit.

Two-factor authentication pun tidak dapat mencegah man-in-the-middle attack, yaitu situs palsu yang meneruskan request pengguna ke situs asli dan mengembalikan hasilnya. Solusinya adalah mengautentikasi situs kepada pengguna dengan digital certificate dan secure HTTP. Organisasi juga dapat memakai central authentication, misalnya LDAP atau Active Directory, agar password tidak tersebar di banyak aplikasi. Single sign-on memungkinkan pengguna diautentikasi sekali; standar Security Assertion Markup Language (SAML) dipakai untuk bertukar informasi authentication dan authorization lintas domain, sedangkan OpenID memungkinkan authentication dibagi lintas organisasi.

### Application-level authorization

Standar SQL saat ini tidak mendukung fine-grained authorization seperti "mahasiswa boleh melihat nilainya sendiri, tetapi tidak nilai mahasiswa lain". Ada dua masalah: basis data tidak mengetahui siapa pengguna aplikasi, dan otorisasi SQL berada pada level tabel atau kolom, bukan baris. Salah satu solusi adalah view yang memfilter baris berdasarkan identitas pengguna akhir, misalnya `where takes.ID = syscontext.user_id()`, tetapi aplikasi harus memberikan identitas tersebut dan banyaknya view menjadi merepotkan.

Saat ini otorisasi umumnya dilakukan sepenuhnya di aplikasi, sehingga seluruh kode aplikasi memiliki akses ke seluruh basis data dan permukaan serangan menjadi besar. Alternatifnya adalah fine-grained (row-level) authorization. Oracle Virtual Private Database (VPD), misalnya, menambahkan predicate secara transparan ke semua query, seperti `ID = sys_context.user_id()` untuk pengguna berstatus mahasiswa.

### Audit trail

Aplikasi harus mencatat aksi ke audit trail untuk mengetahui siapa yang melakukan update atau mengakses data sensitif. Audit trail dipakai setelah kejadian untuk mendeteksi pelanggaran keamanan, memperbaiki kerusakan akibat pelanggaran, dan melacak pelakunya. Audit trail dibutuhkan pada level basis data dan juga pada level aplikasi.
