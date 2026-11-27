---
title: Introduction to Database System
---

Google Docs: Pengantar no. 1–6.

## Ikuti perjalanan satu query.

Untuk memahami DBMS, ikuti SQL dari query processor yang menyusun dan menjalankan plan menuju storage manager yang menyediakan akses ke data. Pembedaan tanggung jawab ini membantu Anda memahami mengapa keputusan performa melibatkan cara mencari data, sedangkan transaction management menjaga kebenaran saat pekerjaan berjalan bersamaan atau gagal.

## Sistem Basis Data dan DBMS

Ketika perpustakaan menyimpan buku, anggota, dan peminjaman, ketiga jenis data itu harus saling berhubungan agar dapat dipakai dengan benar. Kumpulan data beserta hubungan logisnya disebut **database**, sedangkan perangkat lunak yang mengelolanya disebut **DBMS**. Sistem basis data mencakup keduanya, bersama aplikasi, hardware, pengguna, dan prosedur. Ide terpentingnya adalah menyediakan pengelolaan bersama, sehingga setiap aplikasi tidak perlu membangun sendiri mekanisme akses, keamanan, integritas, konkurensi, dan pemulihan data.

File terpisah membuat setiap aplikasi mengatur format, akses, dan salinannya sendiri. DBMS memusatkan definisi dan layanan tersebut, sehingga perubahan organisasi fisik tidak harus mengubah logika aplikasi. Independensi ini bukan berarti semua perubahan skema dapat disembunyikan.

### Contoh dan Maknanya

Sistem perpustakaan menyimpan Buku, Anggota, dan Peminjaman. File CSV adalah representasi data; DBMS menyediakan foreign key agar peminjaman tidak merujuk buku yang tidak ada. Prosedur backup dan petugasnya termasuk lingkungan sistem.**Jebakan:** DBMS bukan database; kumpulan berkas dalam satu folder belum tentu terintegrasi secara logis.

Sumber: 01 slide 3–5. Soal terkait: Kenali Tanggung Jawab Modul.

## Storage Manager

Saat query meminta satu buku, permintaan tersebut masih berada pada tingkat yang dipahami aplikasi. Disk menyimpan blok dan berkas, sehingga DBMS memerlukan **storage manager** untuk menjembatani kedua tingkat ini. Komponen ini bekerja dengan file manager pada sistem operasi untuk menyimpan, mengambil, dan memperbarui data. Pahami perannya sebagai pengelola akses ke penyimpanan: query processor menentukan pekerjaan yang diperlukan, lalu storage manager membantu menyediakan data untuk melaksanakannya.

Di dalamnya, buffer manager memindahkan dan mempertahankan blok di RAM, sedangkan file manager mengatur ruang disk serta organisasi file. Authorization and integrity manager memeriksa apakah akses diizinkan dan aturan integritas dipenuhi. Transaction manager membantu memastikan operasi tetap benar ketika transaksi berjalan bersamaan atau terjadi kegagalan. Satu permintaan aplikasi dapat melibatkan beberapa komponen ini karena setiap komponen menangani bagian tanggung jawab yang berbeda.

Struktur yang dikelola meliputi data files, indices, dan data dictionary. Pembagian modul adalah pembagian tanggung jawab; satu operasi dapat melibatkan semuanya.

### Contoh dan Maknanya

Misalkan aplikasi menjalankan SELECT judul FROM Buku WHERE id=7. Plan menentukan jalur untuk menemukan record tersebut, kemudian storage manager menyediakan akses ke datanya. Jika page yang diperlukan sudah ada di buffer, pembacaan dapat dilayani dari RAM. Jika belum ada, page dibaca melalui pengelolaan file dan sistem operasi lebih dahulu. Dengan menelusuri satu permintaan ini, Anda dapat membedakan keputusan cara mencari data dari pekerjaan membawa page ke memori.**Jebakan:** Authorization and integrity manager berada di storage manager pada diagram slide, bukan salah satu dari tiga komponen query processor.

Sumber: 01 slide 7–10. Soal terkait: Kenali Tanggung Jawab Modul.

## Query Processor

SQL menyatakan hasil yang diinginkan pengguna, tetapi DBMS masih harus menentukan cara mendapatkannya. Di dalam **query processor**, DDL interpreter membaca perintah definisi struktur dan mencatat metadata, sedangkan DML compiler menerjemahkan query serta menyusun evaluation plan melalui optimasi. Setelah plan dipilih, query evaluation engine menjalankannya. Pembagian ini menjelaskan mengapa sebuah query yang sama dapat dijalankan dengan algoritme berbeda tanpa mengubah hasil yang diminta pengguna.

Alurnya adalah *parse/translate → optimize → evaluate*. Parsing memeriksa bentuk dan makna, misalnya apakah atribut ada. Optimizer memilih urutan operasi dan algoritme; engine benar-benar mengakses data. SQL menyatakan hasil yang diminta, bukan seluruh langkah pelaksanaannya.

Query processor mengubah permintaan menjadi plan; storage manager menyediakan akses fisik dan pengelolaannya. Rekonstruksi ringkas alur slide. 01 slide 6–13

### Contoh dan Maknanya

Ketika CREATE TABLE Buku dijalankan, DDL interpreter memproses definisi tabel dan memperbarui metadata. Ketika SELECT judul FROM Buku WHERE id=7 dijalankan, compiler menyusun plan dan optimizer dapat memilih index lookup jika tersedia serta dianggap sesuai. Evaluation engine kemudian melaksanakan plan itu. Perhatikan bahwa menyusun rencana pencarian dan menjalankan pencarian merupakan tanggung jawab yang berbeda.**Jebakan:** Compiler menyusun plan, engine menjalankannya. Optimizer tidak menjamin plan aktual selalu tercepat karena keputusan berdasarkan estimasi.

Sumber: 01 slide 11–13. Soal terkait: Kenali Tanggung Jawab Modul.

## Transaction Management

Satu tindakan pada aplikasi sering membutuhkan beberapa perubahan data. Pemesanan kursi, misalnya, harus memperbarui ketersediaan sekaligus mencatat pesanan. Kumpulan operasi untuk satu fungsi logis ini disebut **transaksi**. Transaction management menjaga agar kegagalan atau interaksi dengan transaksi lain tidak meninggalkan hasil yang keliru. Di dalamnya, concurrency control mengatur transaksi yang berjalan bersamaan, sedangkan recovery menangani dampak kegagalan. Keduanya diperlukan karena keberhasilan setiap operasi secara terpisah belum menjamin keberhasilan satu tindakan bisnis.

DBMS hanya dapat membantu menegakkan constraint dan protokol yang didefinisikan. Aplikasi tetap harus menulis fungsi bisnis yang benar. Karena itu, consistency bukan tanggung jawab DBMS sepenuhnya.

### Contoh dan Maknanya

Memesan satu kursi memerlukan menurunkan stok dan membuat pesanan. Jika hanya stok berubah lalu aplikasi gagal, atomicity harus membatalkan perubahan. Jika dua pelanggan berebut kursi terakhir, isolation harus mencegah keduanya sukses secara tidak sah.**Jebakan:** Transaksi bukan harus satu statement; satu fungsi logis bisa memiliki banyak read/write.

Sumber: 01 slide 14–15. Soal terkait: Kenali Tanggung Jawab Modul.

## Arsitektur Aplikasi

Untuk membedakan arsitektur aplikasi, ikuti jalur permintaan dari pengguna menuju database. Pada **two-tier**, aplikasi di client langsung menghubungi database server. Pada **three-tier**, client lebih dahulu menghubungi application server yang menjalankan logika bisnis, kemudian server tersebut mengakses DBMS. Dengan demikian, jumlah lapisan menjelaskan pembagian tanggung jawab aplikasi. Penempatan lapisan pada mesin yang sama tidak dengan sendirinya menghilangkan pembagian tanggung jawab tersebut.

Klasifikasi lokasi/komputasi berbeda: centralized berpusat pada satu sistem, client-server melayani client dari server, parallel memakai beberapa prosesor/disk yang bekerja bersama, sedangkan distributed menempatkan data/komputasi pada beberapa site yang berkomunikasi. Label lapisan aplikasi dan distribusi data dapat berlaku bersamaan.

### Contoh dan Maknanya

Pada aplikasi perpustakaan, browser mengirim permintaan kepada layanan peminjaman, lalu layanan tersebut mengakses DBMS. Jalur ini merupakan arsitektur three-tier karena ada lapisan aplikasi di antara client dan database. Sebaliknya, aplikasi desktop yang langsung membuat koneksi SQL ke DBMS merupakan two-tier. Kehadiran dua layanan aplikasi saja belum membuktikan bahwa database disimpan secara terdistribusi.**Jebakan:** Parallel dan distributed sering tertukar dalam pilihan ganda. Cek apakah pembeda yang ditanya lapisan aplikasi atau penyebaran data.

Sumber: 01 slide 16; latihan Pengantar:5. Soal terkait: DBA atau Programmer?.

## Pengguna dan DBA

Sistem basis data melayani orang dengan kebutuhan yang berbeda. Pengguna aplikasi menjalankan fitur, programmer membangun fitur itu, dan sebagian pengguna menulis query secara langsung. **Database administrator atau DBA** bertanggung jawab atas pengelolaan database, termasuk definisi skema, struktur penyimpanan, access method, perubahan organisasi fisik, otorisasi, dan pemeliharaan rutin. Untuk menjawab soal peran, perhatikan objek pekerjaannya: pengembangan fitur aplikasi terutama berada pada programmer, sedangkan pengaturan database dan aksesnya berada pada DBA.

Pemeliharaan meliputi backup, kapasitas ruang, dan pemantauan pekerjaan. Pengembangan aplikasi terutama peran programmer; DBA menyediakan kebijakan dan infrastruktur akses yang mendukungnya. Peran dapat dirangkap di organisasi nyata, tetapi jawaban ujian mengikuti tanggung jawab konseptual.

### Contoh dan Maknanya

Saat tabel tumbuh, DBA dapat menambah indeks dan memantau ruang; programmer memperbaiki query aplikasi. Pemberian hak SELECT oleh DBA tidak berarti DBA menulis fitur pencarian pengguna.**Jebakan:** Jangan memilih “mengembangkan aplikasi” sebagai fungsi utama DBA jika soal membedakannya dari application programmer.

Sumber: 01 slide 17–18. Soal terkait: DBA atau Programmer?.
