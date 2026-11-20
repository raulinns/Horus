---
title: Keamanan Statistik, Enkripsi, dan Aplikasi
---

## Gambaran besar

Access control menjawab pertanyaan siapa boleh mengakses object apa, tetapi data tetap dapat bocor melalui jalur lain: penyimpulan dari query agregat, aliran informasi ke object yang kurang terlindungi, penyadapan jaringan, atau celah pada aplikasi. Slide kuliah membahas jalur-jalur tersebut setelah access control. Halaman ini merangkumnya secara singkat sebagai pelengkap praktikum, karena praktikum berfokus pada access control tetapi konsep ini membantu menilai batas solusi berbasis `GRANT`.

## Statistical database security

**Statistical database** dipakai untuk menghasilkan statistik tentang suatu populasi, misalnya rata-rata pendapatan atau jumlah individu, padahal database tersebut menyimpan data rahasia setiap individu. **Population** adalah himpunan tuple yang memenuhi suatu kondisi seleksi, dan **statistical query** menerapkan fungsi agregat seperti `COUNT`, `SUM`, `MIN`, `MAX`, `AVG`, dan standar deviasi pada populasi itu. Pengguna statistik boleh menjalankan statistical query, tetapi tidak boleh mengambil data individu, misalnya pendapatan orang tertentu.

Pembatasan hanya pada fungsi agregat ternyata belum cukup. Nilai individu dapat disimpulkan dari serangkaian statistical query, terutama ketika kondisi seleksi menghasilkan populasi yang sangat kecil. Karena itu, DBMS bertanggung jawab menjaga kerahasiaan individu sambil tetap menyediakan ringkasan statistik yang berguna.

> [!example] Contoh
> Buatan penulis. Seorang pengguna hanya boleh menjalankan query agregat pada tabel pegawai. Query `SELECT COUNT(*) FROM pegawai WHERE kota = 'Cirebon' AND jabatan = 'Manajer'` menghasilkan `1`, lalu query `SELECT AVG(gaji) FROM pegawai WHERE kota = 'Cirebon' AND jabatan = 'Manajer'` menghasilkan gaji satu-satunya manajer di Cirebon. Kedua query bersifat agregat, tetapi hasilnya membuka data individu karena populasinya hanya satu tuple.

## Flow control dan covert channel

**Flow control** mengatur distribusi informasi di antara object yang dapat diakses. Aliran dari object $X$ ke object $Y$ terjadi ketika sebuah program membaca nilai dari $X$ dan menulisnya ke $Y$. Flow control memeriksa agar informasi dalam suatu object tidak mengalir, secara eksplisit maupun implisit, ke object yang perlindungannya lebih rendah. **Flow policy** menetapkan jalur yang diizinkan; bentuk paling sederhana hanya mengenal kelas confidential (C) dan nonconfidential (N), lalu mengizinkan semua aliran kecuali dari C ke N.

**Covert channel** adalah jalur yang memindahkan informasi dari tingkat klasifikasi tinggi ke tingkat rendah dengan cara yang melanggar kebijakan. Ada dua jenis covert channel. **Storage channel** menyampaikan informasi melalui akses ke informasi sistem yang seharusnya tidak dapat dijangkau pengguna, tanpa memerlukan sinkronisasi waktu. **Timing channel** menyampaikan informasi melalui waktu terjadinya suatu kejadian atau proses. Salah satu cara menghindarinya adalah tidak memberi programmer akses ke data sensitif yang diproses programnya setelah program beroperasi.

## Enkripsi

Data dienkripsi ketika ketentuan otorisasi database tidak memberi perlindungan yang cukup. Teknik enkripsi yang baik memiliki tiga sifat: mudah dipakai oleh pengguna yang berhak, keamanannya bergantung pada kerahasiaan parameter yang disebut **encryption key** dan bukan pada kerahasiaan algoritma, serta sangat sulit bagi penyusup untuk menebak key tersebut.

Ada dua keluarga enkripsi. **Symmetric-key encryption** memakai key yang sama untuk enkripsi dan dekripsi; DES dan penggantinya, AES yang berbasis algoritma Rijndael, termasuk keluarga ini dan keamanannya bergantung pada mekanisme pengiriman key bersama. **Public-key encryption** atau asymmetric-key encryption memakai dua key: **public key** yang dipublikasikan untuk enkripsi dan **private key** yang hanya diketahui pemiliknya untuk dekripsi. Skema RSA mendasarkan keamanannya pada sulitnya memfaktorkan bilangan sangat besar menjadi faktor prima. Skema hybrid menggabungkan keduanya agar data berukuran besar dapat dienkripsi secara efisien.

Enkripsi nilai kecil seperti identifier atau nama rentan terhadap dictionary attack, dan frekuensi kemunculan nilai terenkripsi pun dapat membuka isinya. Serangan ini dicegah dengan menambahkan bit acak yang disebut **salt** sebelum enkripsi dan membuangnya setelah dekripsi, sehingga nilai yang sama menghasilkan bentuk terenkripsi yang berbeda setiap kali.

### Enkripsi di database dan autentikasi

Database mendukung enkripsi pada beberapa tingkat. Pada tingkat **disk block**, setiap blok dienkripsi dengan key milik perangkat lunak database, sehingga penyerang yang memperoleh berkas data tidak dapat membacanya tanpa key. Pada tingkat **relasi atau atribut**, hanya relasi atau atribut yang sensitif dienkripsi, tetapi atribut yang terlibat dalam primary key atau foreign key tidak dapat dienkripsi. Key biasanya dilindungi oleh satu master key, dan sebagai alternatif, enkripsi dapat dilakukan di aplikasi sebelum nilai dikirim ke database.

Enkripsi juga dipakai untuk autentikasi. Autentikasi berbasis password rentan disadap di jaringan, sehingga **challenge-response** menghindari pengiriman password: database mengirim string acak, pengguna mengenkripsinya, lalu database memverifikasi hasilnya. **Digital signature** memakai private key untuk menandai data, sehingga siapa pun dapat memeriksa keasliannya dengan public key, dan pengirim tidak dapat menyangkal telah membuat data tersebut (nonrepudiation).

## Keamanan aplikasi

Sebagian besar akses ke database terjadi melalui aplikasi, sehingga celah pada aplikasi dapat meniadakan access control yang sudah disusun dengan baik. Slide kuliah membahas lima kelompok ancaman pada tingkat aplikasi.

### SQL injection

**SQL injection** terjadi ketika query disusun dengan menyambung string input pengguna. Bila query dibentuk sebagai `"select * from instructor where name = '" + name + "'"` dan pengguna memasukkan `X' or 'Y' = 'Y`, query yang terbentuk menjadi `select * from instructor where name = 'X' or 'Y' = 'Y'`, yang mengembalikan semua baris. Input yang lebih berbahaya seperti `X'; update instructor set salary = salary + 10000; --` bahkan dapat mengubah data.

Pencegahannya adalah selalu memakai **prepared statement** dengan input sebagai parameter, karena driver memperlakukan parameter sebagai nilai dan meloloskan tanda kutip di dalamnya. Prepared statement yang tetap menyambung input ke teks query, seperti `conn.prepareStatement("select * from instructor where name = '" + name + "'")`, tidak aman karena injeksi sudah terjadi sebelum query disiapkan.

> [!warning] Miskonsepsi umum
> Dari slide kuliah. Keyakinan yang keliru adalah bahwa memakai fungsi `prepareStatement` otomatis mencegah SQL injection. Yang benar, perlindungan hanya diperoleh bila input dikirim sebagai parameter terpisah dengan placeholder, bukan disambung ke teks query.

### Cross-site scripting dan request forgery

**Cross-site scripting** (XSS) dan **cross-site request forgery** (XSRF atau CSRF) memanfaatkan kode HTML pada satu halaman untuk menjalankan aksi pada situs lain tempat pengguna sedang login. Gambar dengan alamat seperti `http://mybank.com/transfermoney?amount=1000&toaccount=14523` dapat memicu transfer bila pengguna masih login ke bank tersebut. Agar situs tidak dipakai melancarkan serangan, tag HTML pada input pengguna perlu dilarang atau dibuang. Agar situs terlindungi dari serangan situs lain, periksa nilai referer, pastikan IP permintaan sama dengan IP saat autentikasi, dan jangan pernah memakai metode GET untuk melakukan perubahan data.

### Password leakage

Password, termasuk password database, tidak boleh disimpan sebagai teks biasa di skrip yang dapat diakses pengguna. Web server biasanya menjalankan berkas seperti `file.php` tanpa menampilkan isinya, tetapi berkas cadangan editor seperti `file.php~` atau `.file.php.swp` dapat terunduh. Akses ke server database juga sebaiknya dibatasi hanya dari alamat IP server aplikasi.

### Autentikasi aplikasi

Autentikasi satu faktor seperti password terlalu berisiko untuk aplikasi penting karena password dapat ditebak, disadap, dipakai ulang di banyak situs, atau direkam spyware. **Two-factor authentication** menambahkan faktor kedua, misalnya one-time password lewat SMS atau perangkat yang menghasilkan bilangan pseudo-random baru setiap menit. Meskipun demikian, two-factor authentication tidak mencegah **man-in-the-middle attack**, yaitu situs palsu yang meneruskan permintaan pengguna ke situs asli; solusinya adalah mengautentikasi situs kepada pengguna dengan digital certificate dan HTTPS.

Organisasi juga dapat memusatkan autentikasi. Aplikasi mengalihkan pengguna ke layanan autentikasi pusat, misalnya LDAP atau Active Directory, sehingga tidak banyak situs yang memegang password pengguna. **Single sign-on** memungkinkan pengguna login sekali, lalu aplikasi lain memverifikasi identitasnya melalui layanan autentikasi. Standar **SAML** dipakai untuk bertukar informasi autentikasi dan otorisasi antar domain keamanan, sedangkan **OpenID** memungkinkan autentikasi dibagi antar organisasi.

### Otorisasi pada tingkat aplikasi

Standar SQL tidak mendukung otorisasi halus seperti "mahasiswa hanya boleh melihat nilainya sendiri". Ada dua penyebabnya: database tidak mengetahui identitas pengguna aplikasi, dan otorisasi SQL hanya bekerja pada tingkat tabel atau kolom, bukan baris. Salah satu jalan keluarnya adalah view dengan kondisi identitas pengguna, seperti `where takes.ID = syscontext.user_id()`, dengan syarat aplikasi memberikan identitas pengguna kepada database. Alternatif lain adalah otorisasi tingkat baris, misalnya Virtual Private Database pada Oracle yang menambahkan predikat secara otomatis ke setiap query.

Pada PostgreSQL, kedua jalan keluar itu tersedia sebagai view dengan `current_user` dan row-level security, yang dibahas pada halaman Otorisasi SQL di PostgreSQL. Bila otorisasi seluruhnya dilakukan di aplikasi, seluruh kode aplikasi memegang akses ke seluruh database, sehingga permukaan serangan menjadi luas dan perlindungan lebih sulit. Audit trail kemudian perlu dijalankan pada tingkat database maupun tingkat aplikasi, seperti dibahas pada halaman Function, Procedure, dan Trigger untuk Kontrol Akses.

Soal terkait: Latihan Keamanan Statistik, Enkripsi, dan Aplikasi pada Peta Soal.
