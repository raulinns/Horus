# 1. Introduction to Database System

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

## Soal dan Pembahasan Introduction to Database System

### Soal Asli dan Pola M1

5 Soal Bundel · 6 Soal atau Kelompok Soal Google Docs

Utamakan UAS 2025/2026 no. 3a–b dan UAS 2024/2025 no. I.4a–b untuk perbandingan arsitektur terbaru. Keduanya berasal dari catatan soal ringkas dan ditandai sesuai sumber. Soal UAS 2021/2022 melengkapi latihan speed-up/scale-up dan pemilihan arsitektur pada kasus bank serta komputasi saintifik. Tidak ada soal pengantar DBMS langsung pada tiga UTS bundel; enam soal Google Docs melatih komponen, transaksi, arsitektur, dan DBA.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UAS 2025/2026 · No. 3a–bShared-Nothing dan Distributed Database**

Buka bundel · PDF 36

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2025/2026 · No. 3a–b · halaman fisik PDF 36 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

a. Kelebihan dan kekurangan shared nothing architecture b. Kelebihan dan kekurangan distributed database architecture**Yang Dilatih.** Soal terbaru yang terkait materi ini; utamakan penjelasan mekanisme dan alasan, lalu gunakan soal UTS lebih lama untuk latihan penerapan.

Catatan soal ringkas UAS pada bundel, bukan naskah resmi lengkap. Cuplikan mencakup konteks bersama; hanya subsoal pada label yang dipilih.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Shared-nothing parallel.** Setiap node memiliki CPU, memori, dan disk sendiri. Partisi data serta eksekusi paralel memungkinkan throughput dan kapasitas bertambah dengan penambahan node, tanpa kontensi shared memory/disk. Biayanya adalah komunikasi jaringan, repartitioning, skew antarpartisi, dan join/transaksi lintas node. Shared-nothing saja tidak otomatis memberi replikasi atau failover.

**Distributed database.** Data ditempatkan di beberapa site dengan akses lokal dan koordinasi lintas lokasi. Keuntungannya adalah locality, pembagian kapasitas, serta availability jika replikasi dan failover dirancang. Kekurangannya meliputi latency jaringan, koordinasi commit, pengelolaan replica, dan sulitnya menjaga consistency ketika koneksi terganggu. Kedua istilah menyoroti aspek berbeda dan dapat hadir dalam sistem yang sama: distributed database dapat memakai node shared-nothing.

**UAS 2024/2025 · No. I.4a–bArsitektur E-Commerce Global**

Buka bundel · PDF 35

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2024/2025 · No. I.4a–b · halaman fisik PDF 35 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

4. Sebuah e commerce skala global mengalami lonjakan permintaan karena diskon besar-besaran, namun perusahaan menginginkan akses cepat dan scalability a. Apa kelebihan dan kekurangan shared-nothing parallel database dan distributed database system? b. Berdasarkan kasus di atas, arsitektur mana yang paling bagus digunakan?**Yang Dilatih.** Soal terbaru yang terkait materi ini; utamakan penjelasan mekanisme dan alasan, lalu gunakan soal UTS lebih lama untuk latihan penerapan.

Catatan soal ringkas UAS pada bundel, bukan naskah resmi lengkap. Cuplikan mencakup konteks bersama; hanya subsoal pada label yang dipilih.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Shared-nothing parallel.** Setiap node memiliki CPU, memori, dan disk sendiri. Partisi data serta eksekusi paralel memungkinkan throughput dan kapasitas bertambah dengan penambahan node, tanpa kontensi shared memory/disk. Biayanya adalah komunikasi jaringan, repartitioning, skew antarpartisi, dan join/transaksi lintas node. Shared-nothing saja tidak otomatis memberi replikasi atau failover.

**Distributed database.** Data ditempatkan di beberapa site dengan akses lokal dan koordinasi lintas lokasi. Keuntungannya adalah locality, pembagian kapasitas, serta availability jika replikasi dan failover dirancang. Kekurangannya meliputi latency jaringan, koordinasi commit, pengelolaan replica, dan sulitnya menjaga consistency ketika koneksi terganggu. Kedua istilah menyoroti aspek berbeda dan dapat hadir dalam sistem yang sama: distributed database dapat memakai node shared-nothing.

**Keputusan kasus.** Untuk e-commerce global, pilih distributed database dengan partisi berdasarkan lokasi/key yang sesuai, replica dekat pengguna, dan scale-out; cluster tiap wilayah dapat memakai shared-nothing. Alasannya adalah akses lintas wilayah dan lonjakan trafik. Tetapkan data yang harus konsisten kuat, misalnya stok dan pesanan, serta strategi transaksi lintaspartisi. Jika seluruh beban berada pada satu pusat data dan targetnya komputasi paralel, shared-nothing parallel merupakan pilihan cukup; kata global pada kasus memberi alasan tambahan untuk distribusi geografis. Tidak ada pemenang mutlak tanpa kebutuhan latency, availability, dan consistency yang lebih rinci.

**UAS 2021/2022 · No. 1aPengulangan Kasus Bank**

Buka bundel · PDF 30

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2021/2022 · No. 1a · halaman fisik PDF 30 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Untuk setiap kasus di bawah ini, berikan saran arsitektur basis data terbaik yang bisa diterapkan. Tuliskan alasan mengapa arsitektur tersebut dianggap paling sesuai. a. Sebuah bank memiliki banyak cabang di berbagai wilayah. Untuk melayani proses transaksi, telah dibangun sistem perbankan yang harus dapat diakses oleh semua cabang. Setiap kantor cabang hanya perlu melihat nasabah dari wilayahnya sendiri, namun kantor pusat perlu memiliki akses untuk melihat keseluruhan data nasabah.**Yang Dilatih.** Kasus ini mengulang kebutuhan bank pada UAS 2020/2021 no. 6a. Latih alasan pemilihan arsitektur, karena nama arsitektur saja belum menjawab permintaan soal.

Pendalaman UAS. Ini soal berbeda menurut tahun dan nomor, walaupun narasinya berulang.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pilih distributed database dengan fragmentasi horizontal data nasabah menurut wilayah. Cabang mengakses fragmen lokalnya, sedangkan kantor pusat memakai query global yang menggabungkan fragmen. Mekanisme otorisasi membatasi cabang pada data wilayahnya; fragmentasi saja tidak menggantikan kontrol akses. Replikasi dapat dipakai untuk availability, tetapi update lintascabang dan transaksi global memerlukan koordinasi agar data tetap konsisten.

**UAS 2021/2022 · No. 1bPengulangan Kasus Prediksi Gempa**

Buka bundel · PDF 30

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2021/2022 · No. 1b · halaman fisik PDF 30 · potongan 1UAS 2021/2022 · No. 1b · halaman fisik PDF 30 · potongan 2**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Untuk setiap kasus di bawah ini, berikan saran arsitektur basis data terbaik yang bisa diterapkan. Tuliskan alasan mengapa arsitektur tersebut dianggap paling sesuai. b. Sebagai upaya mitigasi terhadap ancaman gempa bumi, perlu dibuat pemodelan untuk prediksi gempa. Pemodelan ini menggunakan perhitungan data analisis saintifik yang sangat besar sehingga dalam pemrosesannya dibutuhkan kekuatan komputasi yang besar selain digunakan untuk menyimpan data dalam jumlah besar.**Yang Dilatih.** Kasus ini mengulang UAS 2020/2021 no. 6b dan menguji alasan menghubungkan workload komputasi dengan arsitektur.

Pendalaman UAS; lima entri M1 memuat tiga bentuk kasus, karena dua kasus benar-benar diulang pada tahun berikutnya.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pilih parallel database, misalnya shared-nothing, karena perhitungan saintifik besar dapat dibagi ke beberapa prosesor/node dan data dipartisi di banyak disk. Tujuannya speed-up untuk pekerjaan besar dan scale-up saat ukuran data bertambah. Efektivitasnya dibatasi bagian algoritme yang serial, skew data/kerja, dan komunikasi antarnode. Distribusi geografis sendiri tidak otomatis mempercepat satu perhitungan; interkoneksi dan pembagian tugas harus mendukung parallelism.

**UAS 2021/2022 · No. 4a–bSpeed-Up, Scale-Up, dan Batas Paralelisme**

Buka bundel · PDF 31

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2021/2022 · No. 4a–b · halaman fisik PDF 31 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Dalam sistem paralel terdapat 2 isu penting, yaitu speed-up dan scale-up. a) Jelaskan pengertian dari speed-up dan scale-up. b) Sebut dan jelaskan 3 faktor yang dapat mempengaruhi kedua hal tsb.**Yang Dilatih.** Pendalaman arsitektur paralel: bedakan mempercepat beban yang sama dari mempertahankan waktu ketika beban dan sumber daya bertambah.

Pendalaman UAS. Dipilih menggantikan pengulangan kasus komputasi saintifik tahun 2020/2021.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Speed-up** membandingkan waktu menyelesaikan beban yang sama ketika sumber daya diperbanyak: idealnya n kali sumber daya menghasilkan waktu 1/n kali semula. **Scale-up** membesarkan beban dan sumber daya dengan faktor sama: idealnya pekerjaan n kali lebih besar pada n kali sumber daya selesai dalam waktu yang sama.

Tiga penghambatnya adalah **startup overhead**, yaitu biaya memulai serta mengoordinasikan banyak proses; **interference/contention**, yaitu proses saling mengganggu ketika berebut jaringan atau sumber daya; dan **skew**, yaitu pembagian data/kerja tidak seimbang sehingga waktu selesai ditentukan worker paling lambat. Contoh speed-up ialah query data tetap pada delapan worker dibanding satu; contoh scale-up ialah data delapan kali lebih besar dijalankan pada delapan kali worker. Keduanya tidak dijamin linear karena tiga biaya tersebut dan bagian pekerjaan yang serial.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Pengantar Database + Performance Tuning · No. 1Komponen Fungsional**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 2. Tahun ujian tidak dicantumkan pada latihan ini.

Yang bukan merupakan komponen fungsional sistem basis data adalah: Storage manager Query processor Transaction manager Disk processor**Yang Dilatih.** Latihan ini menguji pembedaan istilah dan tanggung jawab pada pengantar DBMS. Nilai setiap pernyataan berdasarkan definisinya; pilihan yang tampak mirip belum tentu mempunyai peran yang sama.

Pilih Semua Jawaban yang Tepat1. Storage manager2. Query processor3. Transaction manager4. Disk processor

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Komponen penyimpanan data. |
| 2 | Jangan pilih | Komponen penerjemah dan evaluasi query. |
| 3 | Jangan pilih | Komponen pengelolaan transaksi. |
| 4 | Pilih | Bukan nama komponen fungsional pada arsitektur slide. |

**Google Docs · Pengantar Database + Performance Tuning · No. 2Tugas Storage Manager**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 2. Tahun ujian tidak dicantumkan pada latihan ini.

Yang merupakan tugas storage manager adalah: Berinteraksi dengan OS file manager Menyimpan, mendapatkan, dan memperbaharui data secara efisien Mengeksekusi perintah low-level yang di-generate oleh DML compiler Memastikan basis data selalu dalam keadaan konsisten**Yang Dilatih.** Latihan ini menguji pembedaan istilah dan tanggung jawab pada pengantar DBMS. Nilai setiap pernyataan berdasarkan definisinya; pilihan yang tampak mirip belum tentu mempunyai peran yang sama.

Pilih Semua Jawaban yang Tepat1. Berinteraksi dengan OS file manager2. Menyimpan, mendapatkan, dan memperbaharui data secara efisien3. Mengeksekusi perintah low-level yang di-generate oleh DML compiler4. Memastikan basis data selalu dalam keadaan konsisten

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Storage manager menjadi antarmuka dengan file manager OS. |
| 2 | Pilih | Ini tujuan utama storage manager. |
| 3 | Jangan pilih | Pelaksana instruksi low-level hasil compiler adalah query evaluation engine; storage manager menyediakan akses datanya. |
| 4 | Jangan pilih | Pengelolaan consistency transaksi dikaitkan dengan transaction manager; aturan bisnis juga harus dinyatakan aplikasi. |

**Google Docs · Pengantar Database + Performance Tuning · No. 3Komponen Query Processor**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 2. Tahun ujian tidak dicantumkan pada latihan ini.

Yang merupakan komponen yang terdapat dalam query processor: DDL interpreter DML compiler Query evaluation engine Authorization and integrity manager**Yang Dilatih.** Latihan ini menguji pembedaan istilah dan tanggung jawab pada pengantar DBMS. Nilai setiap pernyataan berdasarkan definisinya; pilihan yang tampak mirip belum tentu mempunyai peran yang sama.

Pilih Semua Jawaban yang Tepat1. DDL interpreter2. DML compiler3. Query evaluation engine4. Authorization and integrity manager

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 3.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Menafsirkan definisi skema. |
| 2 | Pilih | Menerjemahkan DML menjadi rencana evaluasi. |
| 3 | Pilih | Menjalankan rencana evaluasi. |
| 4 | Jangan pilih | Pada diagram kuliah ditempatkan pada storage manager. |

**Google Docs · Pengantar Database + Performance Tuning · No. 4Pengertian dan Pengelolaan Transaksi**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 2. Tahun ujian tidak dicantumkan pada latihan ini.

Yang benar terkait transaksi: Transaksi berisi satu buah operasi yang menjalankan fungsi logic dari aplikasi berbasis data Concurrency control manager bertugas untuk mengendalikan interaksi antar transaksi konkuren Transaction manager memastikan basis data selalu dalam keadaan konsisten Transaksi adalah kumpulan operasi yang digunakan untuk menjalankan suatu fungsi logic dari aplikasi berbasis data**Yang Dilatih.** Latihan ini menguji pembedaan istilah dan tanggung jawab pada pengantar DBMS. Nilai setiap pernyataan berdasarkan definisinya; pilihan yang tampak mirip belum tentu mempunyai peran yang sama.

Pilih Semua Jawaban yang Tepat1. Transaksi berisi satu buah operasi yang menjalankan fungsi logic dari aplikasi berbasis data2. Concurrency control manager bertugas untuk mengendalikan interaksi antar transaksi konkuren3. Transaction manager memastikan basis data selalu dalam keadaan konsisten4. Transaksi adalah kumpulan operasi yang digunakan untuk menjalankan suatu fungsi logic dari aplikasi berbasis data

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 3, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Transaksi merupakan unit kerja yang dapat memuat beberapa operasi; tidak dibatasi tepat satu operasi. |
| 2 | Pilih | Ini tanggung jawab concurrency control. |
| 3 | Pilih | Benar sebagai peran komponen pada model slide: menjaga consistency melalui pengaturan transaksi dan recovery. Bukan berarti DBMS mengetahui semua aturan bisnis tanpa program/constraint. |
| 4 | Pilih | Definisi ini menyatakan unit kerja logis dengan tepat. |

**Google Docs · Pengantar Database + Performance Tuning · No. 5Arsitektur Database**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 2. Tahun ujian tidak dicantumkan pada latihan ini.

Mana sajakah pasangan jenis arsitektur database dan definisinya yang tepat. Centralized database: Terdapat satu pusat penyimpanan data, yang berjalan di atas sebuah sistem komputer tunggal yang tidak berinteraksi dengan sistem komputer lain Client-server: terdapat satu server penyimpan data yang melayani banyak client Parallel databases: Data tersebar di beberapa mesin (sering disebut site atau node) Distributed databases: Sistem terdiri atas banyak prosesor dan banyak disk yang terhubung melalui jaringan interkoneksi yang cepat**Yang Dilatih.** Latihan ini menguji pembedaan istilah dan tanggung jawab pada pengantar DBMS. Nilai setiap pernyataan berdasarkan definisinya; pilihan yang tampak mirip belum tentu mempunyai peran yang sama.

Pilih Semua Jawaban yang Tepat1. Centralized database: Terdapat satu pusat penyimpanan data, yang berjalan di atas sebuah sistem komputer tunggal yang tidak berinteraksi dengan sistem komputer lain2. Client-server: terdapat satu server penyimpan data yang melayani banyak client3. Parallel databases: Data tersebar di beberapa mesin (sering disebut site atau node)4. Distributed databases: Sistem terdiri atas banyak prosesor dan banyak disk yang terhubung melalui jaringan interkoneksi yang cepat

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Sesuai deskripsi centralized pada slide. Dalam pemakaian umum, centralized juga dapat melayani akses jaringan. |
| 2 | Pilih | Server melayani permintaan beberapa client. |
| 3 | Jangan pilih | Ini deskripsi distributed yang dimaksud soal; paralel menekankan kerja bersama melalui interkoneksi cepat. |
| 4 | Jangan pilih | Ini deskripsi parallel pada slide. Kategori parallel dan distributed dapat tumpang tindih dalam implementasi nyata. |

**Google Docs · Pengantar Database + Performance Tuning · No. 6Tanggung Jawab DBA**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 2, 3. Tahun ujian tidak dicantumkan pada latihan ini.

Mana sajakah yang bukan merupakan fungsi Database Administrator: Mendefinisikan skema basis data Melakukan maintenance rutin terhadap basis data, misalnya melakukan back-up rutin Memberikan hak akses terhadap data kepada pengguna Mengembangkan aplikasi yang mengakses basis data**Yang Dilatih.** Latihan ini menguji pembedaan istilah dan tanggung jawab pada pengantar DBMS. Nilai setiap pernyataan berdasarkan definisinya; pilihan yang tampak mirip belum tentu mempunyai peran yang sama.

Pilih Semua Jawaban yang Tepat1. Mendefinisikan skema basis data2. Melakukan maintenance rutin terhadap basis data, misalnya melakukan back-up rutin3. Memberikan hak akses terhadap data kepada pengguna4. Mengembangkan aplikasi yang mengakses basis data

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Merupakan fungsi DBA. |
| 2 | Jangan pilih | Merupakan fungsi DBA. |
| 3 | Jangan pilih | Merupakan fungsi DBA. |
| 4 | Pilih | Fungsi utama application programmer; soal meminta yang bukan fungsi DBA. |

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### Kenali Tanggung Jawab Modul

Google Docs · Pengantar no. 1–3

Manakah yang termasuk query processor: DDL interpreter, buffer manager, DML compiler, query evaluation engine? Jelaskan alur SELECT.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Komponen query processor pada pilihan tersebut adalah DDL interpreter, DML compiler, dan query evaluation engine. Buffer manager berada di storage manager karena tanggung jawabnya adalah menyediakan page di RAM.

#### Penalaran

Untuk SELECT, DBMS memeriksa serta menerjemahkan query, membandingkan alternatif plan, lalu evaluation engine menjalankan plan terpilih dengan bantuan storage manager. DDL interpreter digunakan ketika definisi skema diproses, sehingga keberadaannya dalam query processor tidak berarti ia selalu mengerjakan setiap SELECT.

### DBA atau Programmer?

Google Docs · Pengantar no. 5–6

Aplikasi browser mengakses server aplikasi yang mengakses DBMS. Apa arsitekturnya? Siapa mendefinisikan hak akses, dan siapa mengembangkan aplikasi?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Arsitektur tersebut merupakan three-tier karena permintaan melewati tiga lapisan tanggung jawab, yaitu browser sebagai client, application server, dan database. DBA mendefinisikan otorisasi serta mengelola skema, sedangkan application programmer mengembangkan aplikasi.

#### Penalaran

Jika application server dan DBMS ditempatkan pada mesin yang sama, pembagian tanggung jawab tiga lapis itu masih dapat tetap ada. Jadi, tentukan arsitektur dari jalur dan peran komponennya.
