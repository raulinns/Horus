---
title: Konsep Keamanan dan Kontrol Akses
---

## Gambaran besar

Praktikum 4 meminta praktikan menata ulang hak akses sebuah database berdasarkan business rule, lalu membuktikan hasilnya dengan berganti akun. Pekerjaan itu hanya dapat dilakukan dengan benar bila praktikan lebih dahulu memahami apa yang dilindungi, siapa yang mengakses, dan model kontrol akses yang dipakai. Halaman ini membahas ancaman terhadap database, empat langkah pengendalian, peran DBA, tiga model kontrol akses (DAC, MAC, dan RBAC), serta cara menerjemahkan kalimat business rule menjadi tipe akses SQL.

## Ancaman dan langkah pengendalian

Keamanan database berkaitan dengan isu hukum dan etika tentang hak mengakses informasi, kebijakan lembaga tentang informasi yang tidak boleh dibuka, tingkat sistem tempat fungsi keamanan dijalankan, serta kebutuhan beberapa organisasi untuk mengklasifikasikan data dan pengguna ke dalam beberapa tingkat keamanan. Dari isu tersebut, ancaman terhadap database dapat dikelompokkan menjadi tiga.

| Ancaman | Arti |
| --- | --- |
| Loss of integrity | Data diubah secara tidak sah, sehingga isinya tidak lagi dapat dipercaya. |
| Loss of availability | Data atau objek tidak tersedia bagi pengguna atau program yang sebenarnya berhak. |
| Loss of confidentiality | Data dibuka kepada pihak yang tidak berhak. |

Untuk menghadapi ketiga ancaman itu, DBMS menyediakan empat jenis langkah pengendalian. **Access control** membatasi akses ke database melalui akun dan password. **Inference control** menangani masalah statistical database, yaitu mencegah nilai individu tersimpulkan dari query agregat. **Flow control** mencegah informasi mengalir ke pengguna yang tidak berhak. **Encryption** melindungi data sensitif, terutama ketika data dikirim melalui jaringan. Praktikum 4 berfokus pada access control, sedangkan tiga langkah lain dibahas pada halaman Keamanan Statistik, Enkripsi, dan Aplikasi.

DBMS menjalankan access control melalui subsistem keamanan dan otorisasi. Subsistem ini mengenal dua jenis mekanisme: **discretionary security mechanism**, yang memberikan privilege kepada pengguna untuk mengakses data dalam mode tertentu seperti read, insert, delete, atau update, dan **mandatory security mechanism**, yang mengklasifikasikan data dan pengguna ke dalam beberapa tingkat keamanan lalu menerapkan kebijakan organisasi.

### Peran DBA dan audit trail

Pusat kendali keamanan adalah **database administrator** (DBA), yang memegang akun DBA atau akun superuser. Akun tersebut mempunyai empat kemampuan: membuat akun, memberikan privilege, mencabut privilege, dan menetapkan tingkat keamanan. Dua kemampuan pertama dan ketiga termasuk discretionary access control, sedangkan kemampuan keempat termasuk mandatory security.

Kasus pada praktikum tahun lalu berangkat tepat dari peran ini. Administrator semula memakai satu kredensial superuser untuk semua pegawai, padahal setiap orang yang memerlukan akses seharusnya mempunyai akun sendiri. Akun pribadi juga memungkinkan DBMS mencatat operasi setiap pengguna dalam log keamanan yang disebut **audit trail**. Bila ada dugaan perusakan data, **database audit** dilakukan dengan memeriksa log tersebut untuk melihat semua akses dan operasi dalam suatu periode.

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa satu akun bersama untuk satu divisi sudah cukup aman asalkan password-nya dirahasiakan. Yang benar, akun bersama menghapus kemampuan audit trail untuk menunjuk orang yang melakukan suatu perubahan, sehingga setiap pegawai tetap memerlukan akun sendiri meskipun hak aksesnya sama dan diberikan melalui satu role.

## Discretionary access control

**Discretionary access control** (DAC) adalah model kontrol akses yang paling umum pada database relasional. Pada model ini, akses diatur dengan memberikan dan mencabut privilege, yaitu melalui perintah `GRANT` dan `REVOKE`. Disebut discretionary karena pemilik objek dapat memutuskan sendiri kepada siapa privilege diberikan.

Privilege DAC bekerja pada dua tingkat. Pada **account level**, privilege melekat pada akun itu sendiri, misalnya hak membuat schema atau tabel, membuat view, mengubah struktur relasi (alter), menghapus relasi (drop), mengubah tuple (modify), dan membaca data (select). Pada **relation level**, DBA mengatur privilege untuk setiap relasi atau view secara terpisah. Praktikum 4 hampir seluruhnya bekerja pada relation level, bahkan sampai tingkat kolom.

### Access matrix model

Pemberian dan pencabutan privilege DAC mengikuti **access matrix model**. Matriks $M$ mempunyai baris untuk setiap subject, yaitu pengguna, akun, atau program, dan kolom untuk setiap object, yaitu relasi, record, kolom, view, atau operasi. Sel $M(i,j)$ berisi tipe privilege yang dimiliki subject $i$ terhadap object $j$.

| Subject | Relation X | Relation Y | View Z |
| --- | --- | --- | --- |
| User A | Read | Owner | Owner |
| User B | Owner | Read | |
| Program C | Read, write | Read, write | |

Matriks ini merupakan dasar Access Control Matrix yang diminta pada lembar kerja praktikum, sehingga cara menyusunnya dibahas tersendiri pada halaman Access Control Matrix.

## Mandatory access control

DAC bersifat all-or-nothing: seorang pengguna memiliki privilege tertentu atau tidak memilikinya sama sekali. Beberapa aplikasi memerlukan kebijakan tambahan yang mengklasifikasikan data dan pengguna berdasarkan security class. Pendekatan ini disebut **mandatory access control** (MAC) dan biasanya dipakai bersama DAC, bukan sebagai penggantinya.

Security class yang lazim adalah top secret (TS), secret (S), confidential (C), dan unclassified (U), dengan urutan $TS \ge S \ge C \ge U$. Model yang umum dipakai adalah **Bell-LaPadula**, yang memberi setiap subject sebuah clearance $class(S)$ dan setiap object sebuah klasifikasi $class(O)$. Dua aturan kemudian berlaku.

1. **Simple security property.** Subject $S$ tidak boleh membaca object $O$ kecuali $class(S) \ge class(O)$. Aturan ini mencegah pembacaan ke atas.
2. **Star property** (property $*$). Subject $S$ tidak boleh menulis object $O$ kecuali $class(S) \le class(O)$. Aturan ini mencegah penulisan ke bawah, sehingga informasi rahasia tidak bocor ke object yang klasifikasinya lebih rendah.

> [!example] Contoh
> Dari slide kuliah. Relasi EMPLOYEE multilevel memiliki klasifikasi per atribut dan klasifikasi tuple TC. Smith berklasifikasi U dengan Salary `40000` berklasifikasi C, sedangkan Brown berklasifikasi C dengan Salary `80000` berklasifikasi S. Pengguna berclearance C melihat kedua tuple, tetapi Salary Brown dan JobPerformance Smith menjadi `NULL` karena klasifikasinya di atas C. Pengguna berclearance U hanya melihat tuple Smith, dan semua atribut di atas U menjadi `NULL`.

### Perbandingan DAC dan MAC

Kedua model mempunyai keunggulan yang saling melengkapi. DAC sangat fleksibel sehingga cocok untuk banyak domain aplikasi, tetapi rentan terhadap serangan seperti Trojan horse yang tertanam di program aplikasi, karena program tersebut berjalan dengan privilege penggunanya. MAC memberi perlindungan tinggi karena mencegah aliran informasi ilegal, tetapi terlalu kaku dan hanya cocok untuk lingkungan terbatas. Dalam praktik, DAC lebih sering dipilih karena menawarkan keseimbangan yang lebih baik antara keamanan dan kemudahan penerapan.

## Role-based access control

**Role-based access control** (RBAC) berkembang pesat pada 1990-an untuk mengelola keamanan sistem berskala besar. Gagasan dasarnya adalah bahwa permission dikaitkan dengan role, lalu pengguna ditempatkan ke role yang sesuai. Role dibuat dengan `CREATE ROLE`, sedangkan privilege diberikan kepada role memakai `GRANT` dan `REVOKE` yang sama seperti pada DAC.

Keuntungan RBAC terlihat ketika jumlah pengguna bertambah. Dua staf marketing tidak perlu menerima dua salinan `GRANT`; cukup satu role `staff_marketing` yang menerima privilege, lalu kedua akun menjadi anggotanya. Role juga dapat disusun bertingkat (role hierarchy), misalnya role `dean` mewarisi semua privilege role `instructor`, sehingga struktur role mencerminkan garis wewenang organisasi. Sebagian sistem RBAC juga mendukung temporal constraint, misalnya waktu dan durasi aktivasi role, yang relevan untuk akses sementara seperti pegawai dalam masa percobaan.

![Hubungan user, role, dan objek pada solusi dvdrental](diagrams/rbac-dvdrental.svg)

Diagram di atas memperlihatkan pola yang dipakai pada solusi praktikum. Setiap user login hanya menjadi anggota role, setiap role menerima privilege pada tabel atau view, dan tidak ada privilege yang diberikan langsung ke user. Dengan pola ini, mengganti hak satu divisi cukup dilakukan pada satu role.

## Dari business rule ke tipe akses

Soal praktikum tidak menyebut perintah SQL, melainkan menceritakan kebutuhan setiap pegawai. Karena itu, langkah pertama adalah menerjemahkan setiap kata kerja dan pembatas dalam business rule menjadi privilege atau mekanisme PostgreSQL. Tabel berikut merangkum padanan yang paling sering muncul.

| Kalimat pada business rule | Tipe akses | Mekanisme PostgreSQL |
| --- | --- | --- |
| Melihat, memantau, memverifikasi | Read | `GRANT SELECT` |
| Mencatat, membuat, memasukkan data baru | Write | `GRANT INSERT`, ditambah `USAGE` pada sequence kolom serial |
| Memperbarui, mengubah | Update | `GRANT UPDATE` |
| Hanya boleh mengubah kolom tertentu | Update kolom | `GRANT UPDATE (kolom1, kolom2)` |
| Menghapus | Delete | `GRANT DELETE` |
| Hanya boleh melihat kolom tertentu | Read kolom | `GRANT SELECT (kolom, ...)` atau view yang hanya memuat kolom itu |
| Hanya boleh melihat baris tertentu | Read baris | View dengan `WHERE`, atau row-level security |
| Akses hanya melalui view | Read view | `GRANT` pada view saja, tanpa privilege pada tabel dasar |
| Data gabungan beberapa tabel | Read view | View berisi join, lalu `GRANT SELECT` pada view |
| Hanya untuk data milik pengguna yang login | Read baris | View atau policy dengan `current_user` |
| Akses sementara atau masa percobaan | Batas waktu | `VALID UNTIL` pada user login |
| Hanya boleh menjalankan operasi tertentu | Execute | Function atau procedure `SECURITY DEFINER` dengan `GRANT EXECUTE` |
| Aturan isi data yang tidak dapat dinyatakan dengan `GRANT` | Validasi | View `WITH CHECK OPTION` atau trigger |

Setelah padanan ditemukan, susun solusi dengan urutan yang tetap: tentukan object yang diperlukan, buat view bila diperlukan, buat role, berikan privilege kepada role, buat user, lalu masukkan user ke role. Urutan ini membuat setiap `GRANT` merujuk object yang sudah ada dan membuat Access Control Matrix mudah diturunkan dari role, bukan dari user satu per satu.

Prinsip yang mendasari seluruh langkah ini adalah **least privilege**, yaitu memberikan hak paling sedikit yang masih memungkinkan pegawai menyelesaikan tugasnya. Akibatnya, setiap kata "hanya" dalam business rule harus tercermin sebagai pembatasan nyata, dan setiap privilege tambahan perlu alasan yang dapat ditelusuri ke kalimat soal atau ke asumsi yang ditulis.

> [!example] Contoh
> Adaptasi dari soal praktikum tahun lalu. Business rule menyatakan bahwa rental staff boleh memasukkan data penyewaan baru dan hanya boleh mengubah kolom `return_date` serta `last_update` pada tabel `rental`. Kata "memasukkan" menjadi `INSERT` pada `rental` dan `USAGE` pada sequence `rental_rental_id_seq`. Frasa "hanya boleh mengubah kolom" menjadi `UPDATE (return_date, last_update)`, bukan `UPDATE` pada seluruh tabel. Karena pembaruan memerlukan klausa `WHERE rental_id = ...`, role juga memerlukan `SELECT` pada `rental`, minimal pada kolom `rental_id`.

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa setiap kebutuhan dapat dipenuhi hanya dengan `GRANT` pada tabel. Yang benar, `GRANT` hanya mengatur operasi dan kolom. Pembatasan baris, seperti pelanggan dari toko staf itu sendiri atau film yang berbahasa Jerman, memerlukan view, row-level security, atau trigger.

Soal terkait: Latihan Konsep Keamanan dan Kontrol Akses pada Peta Soal.
