---
title: Peta Soal
---


Bagian UTS peta ini menyalin bukti historis dari catatan UTS sebelumnya. Frekuensi dihitung per naskah: tiga bagian UTS dan tujuh bagian UAS pada bundel 36 halaman; frekuensi bukan prediksi soal berikutnya.

| Pola yang terbukti | UTS | UAS | Bukti/ruang lingkup |
| --- | ---: | ---: | --- |
| Pemilihan/desain indeks | 3 dari 3 | 0 dari 7 | Ketiga UTS meminta alasan pemilihan atau penggunaan indeks. |
| Insert/delete B+-tree | 2 dari 3 | 0 dari 7 | Bukti perubahan state, split, separator, borrow, dan merge. |
| Tuning skema, level, atau hardware | 3 dari 3 | 0 dari 7 | Bentuk tugas berbeda antar-UTS dan dijawab terhadap workload. |
| Query processing dan optimization | 3 dari 3 | 0 dari 7 | Plan, algoritme, dan equivalence; permintaan hitung cost numerik ada tetapi dilewati oleh cakupan sumber. |
| Properti ACID | 3 dari 3 | 0 dari 7 | Bukti ada pada ketiga UTS. |
| Schedule/fenomena isolasi | 3 dari 3 | 2 dari 7 | UTS: serializability/recoverability; UAS terbaru: fenomena isolasi. |
| Locking/2PL | 3 dari 3 | 2 dari 7 | Automatic acquisition: UTS 2019/2020 no. 4a dan UTS 2020/2021 no. 5A. |
| Multiple granularity/escalation | 2 dari 3 | 2 dari 7 | UTS 2017/2018 no. 4b dan UTS 2020/2021 no. 5C; UAS juga memuat hierarchy/escalation. |
| Tree protocol | 1 dari 3 | 1 dari 7 | UTS 2020/2021 no. 5B; catatan ringkas UAS 2025/2026 menyebut pilihan bonus. |
| Arsitektur database | 0 dari 3 | 6 dari 7 | Bukti UAS adalah pendalaman M1; tidak ada soal pengantar DBMS langsung pada tiga UTS. |

## UTS

| Bagian bundel | Bukti dalam cakupan enam bab | Halaman fisik PDF |
| --- | --- | --- |
| UTS 2017/2018 | Performance/schema/index tuning no. 1; query processing/optimization no. 2; transaction no. 3; locking/2PL dan multiple granularity no. 4a–b | 3–6 |
| UTS 2019/2020 | Performance/index/B+-tree no. 1; query processing/optimization no. 2; transaction no. 3; locking/2PL no. 4a | 7–8 |
| UTS 2020/2021 | Index/B+-tree/tuning no. 2; query processing/optimization no. 3; transaction no. 4; locking, tree protocol, dan multiple granularity no. 5A–C | 9–13 |

### Batas bukti

- PDF 23 tidak memuat soal.
- Bagian UTS 2020/2021 pada bundel dimulai dari nomor 2; nomor 1 tidak tersedia dan tidak direkonstruksi.
- Halaman 35–36 hanya memuat catatan ringkas UAS 2024/2025 dan 2025/2026, bukan naskah resmi lengkap.
- Isi 10 pilihan ganda UAS 2024/2025 tidak tersedia; hanya heading-nya yang ada.
- Pertanyaan UAS 2025/2026 no. 3c terpotong/tidak lengkap secara semantik pada sumber.
- Soal Google Docs tidak mempunyai tahun ujian pada sumber; rujukan dipertahankan dengan heading dan nomor lokal.

## UAS

Tabel berikut memetakan soal UAS lama dari Bundel Soal yang sesuai dengan materi Timestamp-Based dan Validation-Based Protocol sampai Database Security. Soal UAS lain di bundel, misalnya integrity constraint, data warehouse, data mining, arsitektur basis data, dan data governance, berada di luar cakupan materi yang diberikan.

| No. | Soal atau topik | Materi terkait | Sumber soal |
| --- | --- | --- | --- |
| 1 | Timestamp ordering dan multiversion timestamp ordering pada satu schedule | Timestamp-Based dan Validation-Based Protocol; Multiversion, Snapshot Isolation, dan Phantom | UAS 2017/2018 no. 1b |
| 2 | Log immediate modification, recovery setelah system failure, dan WAL | Recovery System | UAS 2017/2018 no. 2 |
| 3 | Privilege pembuatan relasi, grant dengan view, dan ancaman keamanan | Database Security | UAS 2017/2018 no. 3 |
| 4 | Log dengan checkpoint dan recovery setelah system failure | Recovery System | UAS 2018/2019 no. 1b–c |
| 5 | Grant, revoke, role, view, dan tabel ancaman keamanan | Database Security | UAS 2018/2019 no. 3 |
| 6 | Timestamp ordering dengan Thomas' Write Rule, log dengan checkpoint, recovery, dan WAL | Timestamp-Based dan Validation-Based Protocol; Recovery System | UAS 2019/2020 no. 1 |
| 7 | Empat cara penanggulangan ancaman (access, inference, flow control, encryption) dan dua ancaman pada UPT E-Learning | Database Security | UAS 2019/2020 no. 3 |
| 8 | Timestamp ordering dengan Thomas' Write Rule dan multiversion timestamp ordering | Timestamp-Based dan Validation-Based Protocol; Multiversion, Snapshot Isolation, dan Phantom | UAS 2020/2021 no. 1 |
| 9 | Log, recovery dengan checkpoint, dan WAL | Recovery System | UAS 2020/2021 no. 2 |
| 10 | Access control dengan SQL dan application security | Database Security | UAS 2020/2021 no. 3–4 |
| 11 | Multiversion timestamp ordering atau multiversion two-phase locking | Multiversion, Snapshot Isolation, dan Phantom | UAS 2021/2022 no. 2 |
| 12 | Log dan recovery dengan restart transaksi | Recovery System | UAS 2021/2022 no. 3 |
| 13 | Validation-based protocol | Timestamp-Based dan Validation-Based Protocol | UAS 2021/2022 no. 6 |
| 14 | Snapshot isolation dengan first-committer-wins | Multiversion, Snapshot Isolation, dan Phantom | UAS 2021/2022 no. 8 |
| 15 | Pengertian dan alasan WAL | Recovery System | UAS 2021/2022 no. 10 |
| 16 | Timestamp ordering, validation-based protocol, dan phantom phenomenon | Timestamp-Based dan Validation-Based Protocol; Multiversion, Snapshot Isolation, dan Phantom | UAS 2024/2025 no. 1 |
| 17 | Multiversion protocol dan recovery (hanya topik) | Multiversion, Snapshot Isolation, dan Phantom; Recovery System | UAS 2024/2025 no. 2–3 |
| 18 | Logging dan system failure (hanya topik) | Recovery System | UAS 2025/2026 no. 4 |
| 19 | Timestamp ordering, validation-based protocol, dan phantom phenomenon (hanya topik) | Timestamp-Based dan Validation-Based Protocol; Multiversion, Snapshot Isolation, dan Phantom | UAS 2025/2026 no. 5 |
| 20 | Pilih satu: MVTO, MV2PL, atau snapshot isolation (hanya topik) | Multiversion, Snapshot Isolation, dan Phantom | UAS 2025/2026 no. 6 |

Halaman UAS 2019/2020 pada bundel berupa hasil scan tanpa teks yang dapat diekstrak, sehingga soalnya dibaca dari gambar halaman. Bundel UAS 2024/2025 dan 2025/2026 hanya mencatat topik tanpa data soal lengkap. Pola yang konsisten adalah satu soal concurrency control berbasis penelusuran schedule, satu soal recovery berupa penulisan log dan langkah recovery, serta satu soal security berupa perintah SQL dan analisis ancaman.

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

## Soal dan Pembahasan Storage and File Structure; Indexing

### Soal Asli dan Pola M2

5 Soal Bundel · 7 Soal atau Kelompok Soal Google Docs

Pemilihan indeks muncul pada ketiga UTS, sedangkan perubahan B+-tree muncul pada dua UTS. Mulailah dari alasan pemilihan ordered index, hash, dan bitmap, lalu latih insert/delete dengan kapasitas node yang dinyatakan. Lima soal pilihan mencakup pertimbangan penggunaan, desain indeks dari workload, dense/secondary, dan perubahan pohon.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UTS 2020/2021 · No. 2a(i–ii)Secondary Dense dan Bitmap**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2a(i–ii) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Tipe index tuning. i. Apa yang dimaksud dengan secondary index, dan kenapa harus dense? ii. Jelaskan pada situasi data/tabel/field seperti apa Bitmap index digunakan?**Yang Dilatih.** Soal menggabungkan alasan struktural secondary index harus dense pada model slide dengan pemilihan bitmap berdasarkan karakter data. Ini melanjutkan pola pemilihan indeks pada dua UTS terdahulu.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Sparse index mengandalkan file yang terurut menurut search key indeks tersebut. DBMS mencari predecessor dari target, lalu menelusuri interval fisik yang dimulai dari entry itu untuk menemukan hasil. Pada secondary index, urutan key indeks berbeda dari urutan file data, sehingga key yang tidak memiliki entry tidak mempunyai titik scan terurut yang menjamin semua record ditemukan. Karena itu, setiap nilai key perlu tercakup dalam model slide, misalnya melalui satu entry dengan bucket seluruh RID untuk nilai duplikat.

**ii. Bitmap:** pilih untuk atribut berkardinalitas rendah yang sering difilter bersama pada analitik read-heavy, misalnya status dan kategori. AND/OR pada bitset mempermudah penggabungan predicate. Banyak write konkuren memperbesar maintenance dan kontensi.

**UTS 2020/2021 · No. 2b(i–iii)Indeks pada Basis Data Kepegawaian**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2b(i–iii) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Diberikan cuplikan relasi basisdata kepegawaian dari perusahaan BukaPedia. Karyawan = (id_karyawan, nama, tanggal_bergabung, nama_departemen) Departemen = (nama_departemen, no_ruangan, anggaran) Gaji = (id_karyawan, tanggal_gaji, besaran_gaji) Perjalanan_dinas = (id_karyawan, timestamp, kota_tujuan, keperluan) Asumsi: • Perusahaan tersebut memiliki jumlah karyawan yang sangat banyak, sehingga penggunaan indeks pada basisdatanya menjadi penting. • Sering dilakukan query dengan kondisi pada atribut Perjalanan_dinas.timestamp sama dengan waktu tertentu. Tentukan jenis indeks yang cocok untuk atribut-atribut berikut, dan berikan alasannya. i. Karyawan.nama_departemen ii. Gaji.besaran_gaji iii. Perjalanan_dinas.timestamp**Yang Dilatih.** UTS terbaru dalam bundel: latih alasan pemilihan indeks serta hasil perubahan state pohon. Soal 2019/2020 melengkapi variasi.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**i. Karyawan.nama_departemen.** Bitmap layak jika jumlah departemen sedikit dibanding jumlah karyawan dan atribut jarang berubah, terutama untuk analitik. Jika workload OLTP mempunyai banyak update konkuren atau jumlah departemen tinggi, secondary B+-tree lebih aman sebagai alternatif. Sumber tidak memberi cardinality departemen atau frekuensi update, sehingga jawaban harus menyatakan asumsi ini.

**ii. Gaji.besaran_gaji.** Pilih secondary B+-tree untuk pencarian range, misalnya gaji antara dua batas atau gaji di atas nilai tertentu. Nilainya tidak menentukan urutan fisik tabel pada skema yang diberikan. Jika hanya equality yang dibutuhkan, hash juga mungkin, tetapi workload range adalah alasan kuat memilih ordered index.

**iii. Perjalanan_dinas.timestamp.** Hash index cocok karena sumber secara eksplisit menyebut equality pada timestamp tertentu. Search key timestamp tidak harus unik; bucket dapat menunjuk beberapa record dengan waktu sama. Jika aplikasi juga sering memakai rentang waktu atau ORDER BY timestamp, pertimbangkan B+-tree sebagai pengganti. Setiap pilihan harus dikaitkan dengan predicate, cardinality, dan maintenance.

**UTS 2020/2021 · No. 2c(i–iii)Insert dan Delete B+-Tree Terbaru**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2c(i–iii) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Diberikan sebuah B⁺Tree indeks dengan maximum degree = 3. Pada awalnya, B⁺Tree merupakan sebuah tree yang kosong. Selanjutnya, dilakukan insert data dalam sekuens S1 dan kemudian S2. Insert data suatu sekuens dilakukan secara terurut dari elemen pertama ke elemen terakhir. S1 = { a, f, j, m, r, t, v, x, z } S2 = { g, n, w, y } i. Gambarkan B⁺Tree ketika data pada sekuens S1 selesai di-insert. ii. Gambarkan B⁺Tree jika setelah penyisipan data pada S1, dilakukan penyisipan data pada S2. iii. Gambarkan B⁺Tree setelah “x” dihapus.**Yang Dilatih.** UTS terbaru dalam bundel: latih alasan pemilihan indeks serta hasil perubahan state pohon. Soal 2019/2020 melengkapi variasi.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan maksimum tiga pointer internal dan dua key leaf, separator minimum subtree kanan, serta split tiga key leaf menjadi dua key di kiri dan satu di kanan. Ini satu hasil sah di bawah konvensi tersebut.

### i. Setelah S1

NotasiRoot `[r]` Level 1: `[j]` | `[v,z]` Leaf: `[a,f]` -> `[j,m]` -> `[r,t]` -> `[v,x]` -> `[z]`**Lihat Teks dan LaTeX**

```
Root [r]
Level 1: [j] | [v,z]
Leaf: [a,f] -> [j,m] -> [r,t] -> [v,x] -> [z]
```

```

```

Subtree kiri root mempunyai dua leaf pertama; subtree kanan tiga leaf sisanya.

### ii. Setelah S2

NotasiRoot `[r]` Level 1: `[j]` | [x] Level 2: `[g]` | `[n]` | `[v]` | `[z]` Leaf: `[a,f]` -> `[g]` -> `[j,m]` -> `[n]` -> `[r,t]` -> `[v,w]` -> `[x,y]` -> `[z]`**Lihat Teks dan LaTeX**

```
Root [r]
Level 1: [j] | [x]
Level 2: [g] | [n] | [v] | [z]
Leaf: [a,f] -> [g] -> [j,m] -> [n] -> [r,t] -> [v,w]
      -> [x,y] -> [z]
```

```

```

Setiap node level 2 mempunyai dua leaf berurutan. Node `[j]` menaungi `[g]`,`[n]`; node [x] menaungi `[v]`,`[z]`. Insert w memecah leaf `[v,x]`, kemudian internal yang penuh, lalu root lama; tinggi pohon bertambah satu. Insert y kemudian mengisi leaf [x] menjadi `[x,y]`.

### iii. Setelah x Dihapus

NotasiRoot `[r]` Level 1: `[j]` | `[y]` Level 2: `[g]` | `[n]` | `[v]` | `[z]` Leaf: `[a,f]` -> `[g]` -> `[j,m]` -> `[n]` -> `[r,t]` -> `[v,w]` -> `[y]` -> `[z]`**Lihat Teks dan LaTeX**

```
Root [r]
Level 1: [j] | [y]
Level 2: [g] | [n] | [v] | [z]
Leaf: [a,f] -> [g] -> [j,m] -> [n] -> [r,t] -> [v,w]
      -> [y] -> [z]
```

```

```

Leaf `[x,y]` menjadi `[y]`, masih memenuhi minimum satu key untuk degree 3. Karena itu tidak perlu borrow/merge. Separator pada ancestor yang tadinya x diperbarui menjadi y. Bila separator dibiarkan sebagai batas lama yang tetap valid menurut konvensi lain, nyatakan konvensi tersebut; pembahasan ini memilih minimum subtree kanan secara konsisten.

**UTS 2019/2020 · No. 1bB+-Tree dan Bitmap**

Buka bundel · PDF 7

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 1b · halaman fisik PDF 7 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Jelaskan pada situasi data/tabel/field seperti apa indeks berikut cocok digunakan. i. Indeks B⁺Tree ii. Bitmap**Yang Dilatih.** Pasangan ini menguji perbedaan struktur terurut dan representasi bit. Bandingkan jenis predicate, cardinality, dan intensitas update berdasarkan workload.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**i. B+-tree.** Cocok untuk search key yang sering dipakai untuk equality, range, MIN/MAX, atau urutan. Banyak nilai berbeda dan pertumbuhan data masih ditangani dengan tinggi pohon yang rendah; update memerlukan split/merge serta maintenance. Contohnya transaksi berdasarkan tanggal atau pelanggan dan tanggal.

**ii. Bitmap.** Cocok untuk atribut dengan sedikit nilai berbeda pada workload analitik yang banyak menggabungkan predicate, misalnya status, wilayah, dan kategori. Bitset dapat dikombinasikan dengan AND/OR. Update sering dan konkurensi tinggi dapat menambah biaya serta kontensi; indeks bukan dipilih hanya dari cardinality tanpa memperhatikan workload.

**UTS 2019/2020 · No. 1dInsert dan Delete B+-Tree**

Buka bundel · PDF 7

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 1d · halaman fisik PDF 7 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Diberikan sebuah B⁺Tree indeks dengan maximum degree = 3. Pada awalnya, B⁺Tree merupakan sebuah tree yang kosong. Selanjutnya, dilakukan insert data dalam sekuens S1 dan kemudian S2. Insert data suatu sekuens dilakukan secara terurut dari elemen pertama ke elemen terakhir. S1 = { a, b, c, d, c, f, g, h, i, j } S2 = { f1, d1, h1 } i. Gambarkan B⁺Tree ketika data pada sekuens S1 selesai di-insert. ii. Gambarkan B⁺Tree jika setelah penyisipan data pada S1, dilakukan penyisipan data pada S2. iii. Gambarkan B⁺Tree setelah “j” dihapus.**Yang Dilatih.** Pola perubahan pohon berulang pada UTS 2020/2021 no. 2c. Tunjukkan occupancy, split, separator, dan penanganan underflow, bukan hanya gambar akhirnya.

S1 pada hasil pindai terbaca memuat c dua kali. Cuplikan asli menjadi acuan; nyatakan kebijakan duplicate sebelum mengerjakan. Simulator contoh sebelumnya menolak duplicate sehingga tidak langsung merepresentasikan asumsi soal ini.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Nyatakan maximum degree 3 sebagai maksimum tiga pointer internal dan dua key leaf. Gunakan separator minimum subtree kanan, split leaf tiga key menjadi dua di kiri dan satu di kanan, serta c duplikat disimpan sebagai daftar RID pada satu entry. Anggap urutan leksikografis d < d1 < f < f1 dan h < h1 < i. Huruf e memang tidak ada pada input; jangan memperbaiki input sumber diam-diam.

### i. Setelah S1

NotasiRoot `[f]` Level 1: `[c]` | `[h,j]` Leaf: `[a,b]` -> `[c,d]` -> `[f,g]` -> `[h,i]` -> `[j]`**Lihat Teks dan LaTeX**

```
Root [f]
Level 1: [c] | [h,j]
Leaf: [a,b] -> [c,d] -> [f,g] -> [h,i] -> [j]
```

```

```

Subtree kiri root mempunyai dua leaf pertama; subtree kanan mempunyai tiga leaf berikutnya. Entry c menunjuk dua record karena c muncul dua kali.

### ii. Setelah S2

NotasiRoot `[f,h]` Level 1: `[c,d1]` | `[g]` | `[i,j]` Leaf: `[a,b]` -> `[c,d]` -> `[d1]` -> `[f,f1]` -> `[g]` -> `[h,h1]` -> `[i]` -> `[j]`**Lihat Teks dan LaTeX**

```
Root [f,h]
Level 1: [c,d1] | [g] | [i,j]
Leaf: [a,b] -> [c,d] -> [d1] -> [f,f1] -> [g]
      -> [h,h1] -> [i] -> [j]
```

```

```

Tiga subtree root masing-masing mempunyai tiga, dua, dan tiga leaf. Insert f1 memecah leaf `[f,g]`, membuat internal kanan overflow, dan menambah separator h pada root. Insert d1 dan h1 kemudian memecah leaf yang dituju tanpa menambah tinggi pohon.

### iii. Setelah j Dihapus

NotasiRoot `[f,h]` Level 1: `[c,d1]` | `[g]` | `[i]` Leaf: `[a,b]` -> `[c,d]` -> `[d1]` -> `[f,f1]` -> `[g]` -> `[h,h1]` -> `[i]`**Lihat Teks dan LaTeX**

```
Root [f,h]
Level 1: [c,d1] | [g] | [i]
Leaf: [a,b] -> [c,d] -> [d1] -> [f,f1] -> [g]
      -> [h,h1] -> [i]
```

```

```

Leaf j menjadi kosong. Sibling i hanya memiliki satu key minimum, sehingga kedua leaf digabung; parent kanan menyusut menjadi dua anak dan tetap sah. Bentuk lain dapat benar jika konvensi pembagian dan duplikat dijelaskan serta seluruh invariant terpenuhi.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Indexing · No. 1Makna Search Key dan Index File**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Yang mana sajakah pernyataan yang benar: Search key pada primary index selalu merupakan primary key. Index file adalah file berisi record index yang terdiri atas search key dan pointer. Kegunaan index adalah untuk mendukung akses yang efisien ke data. Jika data pada suatu atribut tabel yang diberi index diubah, maka index file tidak akan berubah. File index biasanya berukuran lebih kecil dari file data yang di-index.**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Pilih Semua Jawaban yang Tepat1. Search key pada primary index selalu merupakan primary key2. Index file adalah file berisi record index yang terdiri atas search key dan pointer3. Kegunaan index adalah untuk mendukung akses yang efisien ke data4. Jika data pada suatu atribut tabel yang diberi index diubah, maka index file tidak akan berubah5. File index biasanya berukuran lebih kecil dari file data yang di-index

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 3, 5.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Pada konvensi slide, primary/clustering index mengikuti urutan fisik; search key tidak harus primary key. |
| 2 | Pilih | Entry memetakan key ke record, blok, atau bucket pointer. |
| 3 | Pilih | Indeks menyediakan access path yang lebih efisien untuk workload yang cocok. |
| 4 | Jangan pilih | Perubahan indexed key memerlukan maintenance entry indeks. |
| 5 | Pilih | Biasanya entry indeks lebih kecil daripada record penuh; ini bukan jaminan untuk semua desain. |

**Google Docs · Indexing · No. 2Primary dan Secondary Index**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Primary index dan secondary index adalah tipe dari… Ordered index Unordered index Linear index Relative search index Multi table clustering index**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Pilih Semua Jawaban yang Tepat1. Ordered index2. Unordered index3. Linear index4. Relative search index5. Multi table clustering index

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Primary dan secondary merupakan klasifikasi ordered index pada slide. |
| 2 | Jangan pilih | Bukan klasifikasi yang diminta. |
| 3 | Jangan pilih | Bukan kategori tersebut. |
| 4 | Jangan pilih | Bukan kategori tersebut. |
| 5 | Jangan pilih | Ini organisasi penyimpanan lain. |

**Google Docs · Indexing · No. 3Metrik Kinerja Indeks**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Parameter yang dapat digunakan untuk mengevaluasi kinerja index adalah… Waktu yang dibutuhkan untuk pengaksesan data Waktu yang dibutuhkan untuk menambahkan data Waktu yang dibutuhkan untuk menghapus data Space overhead Jumlah record yang disimpan**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Pilih Semua Jawaban yang Tepat1. Waktu yang dibutuhkan untuk pengaksesan data2. Waktu yang dibutuhkan untuk menambahkan data3. Waktu yang dibutuhkan untuk menghapus data4. Space overhead5. Jumlah record yang disimpan

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 3, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Mengukur efisiensi akses. |
| 2 | Pilih | Mengukur biaya insert/maintenance. |
| 3 | Pilih | Mengukur biaya delete/maintenance. |
| 4 | Pilih | Mengukur tambahan ruang. |
| 5 | Jangan pilih | Jumlah record memengaruhi hasil evaluasi, tetapi bukan metrik kualitas indeks dalam daftar access time, insertion time, deletion time, dan space overhead pada slide. |

**Google Docs · Indexing · No. 4Dense dan Sparse Index**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Manakah dari pernyataan berikut ini yang benar... Sparse index files memiliki maintenance overhead untuk proses insert dan delete yang lebih sedikit dibanding dengan dense index Sparse index files membutuhkan space yang lebih sedikit dibanding dengan dense index Sparse indkasi records dibandingkan dengan dense index Sparse index files membutuhkan waktu yang relative lebih banyak dalam menemukan lokasi records dibandingkan dengan dense index Tidak ada kelebihan dari sparse index files dibandingkan dengan dense index**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Teks sumber mengandung fragmen yang rusak pada no. 4. Fragmen itu dipertahankan; jangan menjadikannya dasar jawaban tanpa makna yang dapat ditentukan.

Pilih Semua Jawaban yang Tepat1. Sparse index files memiliki maintenance overhead untuk proses insert dan delete yang lebih sedikit dibanding dengan dense index2. Sparse index files membutuhkan space yang lebih sedikit dibanding dengan dense index3. Sparse indkasi records dibandingkan dengan dense index4. Sparse index files membutuhkan waktu yang relative lebih banyak dalam menemukan lokasi records dibandingkan dengan dense index5. Tidak ada kelebihan dari sparse index files dibandingkan dengan dense index

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Lebih sedikit entry perlu dipelihara pada model perbandingan kuliah. |
| 2 | Pilih | Sparse hanya menyimpan sebagian search key. |
| 3 | Tidak dapat dinilai | Teks opsi ini terpotong/rusak pada sumber. Opsi dinonaktifkan dan tidak masuk penilaian; jangan menebak kalimat yang hilang. |
| 4 | Pilih | Setelah mencari entry pendahulu, pencarian masih perlu menelusuri file data yang terurut. |
| 5 | Jangan pilih | Sparse memiliki keuntungan ruang dan maintenance. |

**Google Docs · Indexing · No. 5Secondary dan Non-Clustered Index**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Index dengan search key terurut dengan cara yang berbeda dengan urutan sekuensial fisik dari file adalah… Ternary index Secondary index Primary index Non-clustered index Unary index**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Pilih Semua Jawaban yang Tepat1. Ternary index2. Secondary index3. Primary index4. Non-clustered index5. Unary index

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Bukan istilah klasifikasi tersebut. |
| 2 | Pilih | Secondary memakai urutan berbeda dari file data. |
| 3 | Jangan pilih | Primary/clustering mengikuti urutan file pada konvensi slide. |
| 4 | Pilih | Non-clustered menyebut sifat urutan fisik yang sama dengan maksud soal. |
| 5 | Jangan pilih | Bukan istilah klasifikasi tersebut. |

**Google Docs · Indexing · tanpa nomor (sebelum no. 6)Range Scan B+-Tree**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 8. Tahun ujian tidak dicantumkan pada latihan ini.

Diketahui B+-tree index sebagai berikut: Berapa banyak jumlah nodes minimum (termasuk root node ) yang perlu dilewati untuk menjawab query “Carilah semua record yang memiliki search key lebih besar atau sama dengan 75 dan kurang dari 105”.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Indexing · halaman fisik PDF 8 · potongan 1**Yang Dilatih.** Cari leaf awal sekali, lalu ikuti next-leaf sampai batas atas. Jumlah node yang dilewati tidak sama dengan jumlah I/O jika cache diperhitungkan.

Soal range tidak mempunyai nomor eksplisit pada dokumen. Jangan menamainya no. 5 atau no. 6.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pencarian pertama mengikuti root `[78]`, internal `[60]`, internal `[69]`, lalu leaf `[69,74]`. Leaf awal belum mempunyai nilai yang memenuhi batas bawah, sehingga pencarian diteruskan melalui linked leaves `[78]`, `[83,88]`, `[90]`, dan `[96,105]`. Hasil yang diambil adalah 78,83,88,90,96; nilai 105 tidak diambil karena batas atas bersifat eksklusif. Dengan struktur pada gambar, kunjungan mencakup 3 internal node dan 5 leaf, sehingga totalnya 8 node. Jumlah kunjungan node ini berbeda dari I/O fisik karena beberapa node mungkin sudah di-cache. Perpindahan antar-leaf mengikuti link secara langsung dan tidak memerlukan perjalanan ulang ke root; catatan jalur dalam dokumen latihan menyingkat bagian ini secara membingungkan.

**Google Docs · Indexing · No. 6Membangun B+-Tree dan Hash Index**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 8, 9. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut ini adalah nilai search-key dari sebuah file. (17, 3, 2, 11, 19, 7, 29, 23, 31, 5) Buatlah B+-tree indeks untuk file di atas dengan jumlah pointer dalam 1 node adalah 5. Asumsikan bahwa awalnya pohon kosong. Buatlah struktur hash index untuk file tersebut jika fungsi hash h(x) = x mod 8, dan bucket dapat menyimpan 3 records.**Yang Dilatih.** Kedua tugas memakai data yang sama tetapi mempertahankan struktur berbeda. Telusuri split B+-tree dan pemetaan bucket hash, lalu bandingkan dukungan range masing-masing.

Pembahasan dinamis B+-Tree dari Pohon Kosong dan Hash Bucket dan Overflow tersedia di bawah. Tambahan key 27 pada pembahasan overflow merupakan pengayaan, bukan bagian dari soal asli ini.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Dengan maksimum 5 pointer, sebuah leaf memuat paling banyak 4 key dan sedikitnya 2 key. Saat 19 dimasukkan, leaf `[2,3,11,17,19]` overflow dan dibagi menjadi `[2,3,11]` serta `[17,19]`, lalu 17 disalin sebagai separator root. Penyisipan 31 kemudian memecah leaf kanan menjadi `[17,19,23]` dan `[29,31]`, sehingga separator 29 ditambahkan. Penyisipan 5 memecah leaf kiri menjadi `[2,3,5]` dan `[7,11]`, sehingga separator 7 ditambahkan. Hasil akhirnya mempunyai root `[7,17,29]` dan empat leaf berurutan `[2,3,5]`, `[7,11]`, `[17,19,23]`, serta `[29,31]`. Jalankan simulator untuk memeriksa keadaan setelah setiap insert, terutama key yang tetap berada di leaf ketika disalin ke parent.

### Struktur Hash

NotasiB0=[]; B1=`[17]`; B2=`[2]`; B3=`[3,11,19]`; B4=[]; B5=`[29,5]`; B6=[]; B7=`[7,23,31]`.**Lihat Teks dan LaTeX**

```
B0=[]; B1=[17]; B2=[2]; B3=[3,11,19];
B4=[]; B5=[29,5]; B6=[]; B7=[7,23,31].
```

```

```

Setiap key masuk ke bucket x mod 8. Kapasitas tiap bucket adalah tiga record, sehingga seluruh input awal tertampung tanpa overflow. Contoh tambahan 27 pada pembahasan terpandu bukan bagian input soal asli.

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### Secondary Harus Dense?

Bundel · UTS 2020/2021 no. 2a · PDF 9

Jelaskan mengapa sparse index umumnya tidak dapat dipakai sebagai secondary index pada model slide.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Sparse index mengandalkan file yang terurut menurut search key indeks tersebut. DBMS mencari predecessor dari target, lalu menelusuri interval fisik yang dimulai dari entry itu untuk menemukan hasil.

#### Penalaran

Pada secondary index, urutan key indeks berbeda dari urutan file data, sehingga key yang tidak memiliki entry tidak mempunyai titik scan terurut yang menjamin semua record ditemukan. Karena itu, setiap nilai key perlu tercakup dalam model slide, misalnya melalui satu entry dengan bucket seluruh RID untuk nilai duplikat.

### B+-Tree dari Pohon Kosong

Google Docs · Indexing no. 6; terkait Bundel PDF 7 dan 9

Masukkan 17,3,2,11,19,7,29,23,31,5 dengan maksimum 5 pointer per node. Tuliskan split dan hasil akhir.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Dengan maksimum 5 pointer, sebuah leaf memuat paling banyak 4 key dan sedikitnya 2 key. Saat 19 dimasukkan, leaf `[2,3,11,17,19]` overflow dan dibagi menjadi `[2,3,11]` serta `[17,19]`, lalu 17 disalin sebagai separator root.

#### Penalaran

Penyisipan 31 kemudian memecah leaf kanan menjadi `[17,19,23]` dan `[29,31]`, sehingga separator 29 ditambahkan. Penyisipan 5 memecah leaf kiri menjadi `[2,3,5]` dan `[7,11]`, sehingga separator 7 ditambahkan.

#### Penalaran

Hasil akhirnya mempunyai root `[7,17,29]` dan empat leaf berurutan `[2,3,5]`, `[7,11]`, `[17,19,23]`, serta `[29,31]`. Jalankan simulator untuk memeriksa keadaan setelah setiap insert, terutama key yang tetap berada di leaf ketika disalin ke parent.

### Range Scan pada Gambar Latihan

Google Docs · PDF ekspor 8, soal sebelum no. 6

Pada pohon latihan, cari key $\ge 75$ dan $< 105$. Mengapa traversal tidak perlu naik ke root setiap pindah leaf?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Pencarian pertama mengikuti root `[78]`, internal `[60]`, internal `[69]`, lalu leaf `[69,74]`. Leaf awal belum mempunyai nilai yang memenuhi batas bawah, sehingga pencarian diteruskan melalui linked leaves `[78]`, `[83,88]`, `[90]`, dan `[96,105]`.

#### Penalaran

Hasil yang diambil adalah 78,83,88,90,96; nilai 105 tidak diambil karena batas atas bersifat eksklusif. Dengan struktur pada gambar, kunjungan mencakup 3 internal node dan 5 leaf, sehingga totalnya 8 node.

#### Penalaran

Jumlah kunjungan node ini berbeda dari I/O fisik karena beberapa node mungkin sudah di-cache. Perpindahan antar-leaf mengikuti link secara langsung dan tidak memerlukan perjalanan ulang ke root; catatan jalur dalam dokumen latihan menyingkat bagian ini secara membingungkan.

### Hash Bucket dan Overflow

Google Docs · Indexing no. 6

Gunakan key 17,3,2,11,19,7,29,23,31,5, h=x mod 8 dan kapasitas bucket 3. Lalu tambahkan 27.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Hitung x mod 8 untuk menentukan bucket setiap key. Hasilnya adalah B1=`[17]`, B2=`[2]`, B3=`[3,11,19]`, B5=`[29,5]`, dan B7=`[7,23,31]`, sedangkan B0, B4, dan B6 kosong.

#### Penalaran

Semua bucket awal masih memenuhi kapasitas 3 entry. Ketika 27 ditambahkan, 27 mod 8 menghasilkan 3, sehingga entry baru menuju B3 yang sudah penuh.

#### Penalaran

Sistem memerlukan overflow chain atau strategi penanganan lain untuk menyimpannya. Perhatikan bahwa anggota bucket ditentukan oleh hasil hash, sehingga key yang berdekatan dalam urutan angka belum tentu berdekatan dalam penyimpanan.

### Borrow atau Merge?

Adaptasi mekanisme slide 04 halaman 24–25; pola Bundel 2019 no. 1d

n=4. Root `[5]`, leaf `[1,2]` dan `[5,6,7]`. Hapus 2. Bagaimana jika leaf kanan mula-mula hanya `[5,6]`?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Untuk n=4, leaf nonroot minimal memuat ceil((4−1)/2), yaitu 2 key. Penghapusan 2 membuat leaf kiri hanya berisi `[1]`, sehingga terjadi underflow.

#### Penalaran

Jika leaf kanan `[5,6,7]`, ia mempunyai surplus dan dapat meminjamkan 5, sehingga leaf menjadi `[1,5]` dan `[6,7]` dengan separator 6. Jika leaf kanan hanya `[5,6]`, peminjaman justru akan membuatnya kekurangan, sehingga kedua leaf digabung menjadi `[1,5,6]`.

#### Penalaran

Root yang kini hanya mempunyai satu anak disusutkan menjadi leaf tersebut. Simulator mencoba borrow sebelum merge; variasi penyelesaian tetap sah jika memenuhi occupancy dan aturan separator yang dinyatakan.

## Soal dan Pembahasan Database Performance Tuning

### Soal Asli dan Pola M3

5 Soal Bundel · 11 Soal atau Kelompok Soal Google Docs

Tuning muncul pada ketiga UTS, tetapi jenis tugasnya berbeda. UTS 2017/2018 menekankan strategi dan kasus schema tuning, UTS 2019/2020 meminta tiga level tuning, dan UTS 2020/2021 menanyakan buffering serta RAID. Kuasai satu pola alasan: jelaskan workload, perubahan yang diusulkan, manfaat, dan biaya maintenance. Kasus SUPPLIER dari Google Docs menggabungkan semua keputusan desain tersebut.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UTS 2020/2021 · No. 2d(i)Buffering dan Penambahan Memori**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2d(i) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Melakukan buffering data di memori akan menurunkan kebutuhan I/O, akan tetapi dengan batasan sumberdaya yang ada, tidak semua data bisa dibuffer. Berikan landasan: data yang seperti apa yang disarankan untuk dibuffer? Pada situasi seperti apa disarankan untuk membeli memori (menambah kapasitas memori) sehingga dapat menambah kapasitas untuk melakukan buffering data?**Yang Dilatih.** Fokus soal adalah alasan memilih blok untuk buffer dan keputusan menambah RAM. Jelaskan reuse, bottleneck I/O, serta perbandingan biaya menyimpan blok dengan biaya akses berulang.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Buffer data yang diakses ulang cukup sering sehingga penghematan I/O melebihi biaya RAM: upper-level index page, page data panas, dan working set transaksi berulang merupakan kandidat. Besarnya data saja bukan alasan; satu scan sekuensial besar yang tidak segera diulang dapat mencemari buffer dan mengusir page yang lebih berguna.

Tambah memori ketika working set bermanfaat tidak muat, cache miss menyebabkan bottleneck I/O, dan manfaat penurunan akses disk lebih besar daripada biaya memori serta kebutuhan OS/komponen lain. Gunakan frekuensi reuse, ukuran page, biaya akses storage, dan harga RAM sebagai landasan. Five-minute/one-minute rule di slide adalah model ekonomi historis, bukan ambang abadi untuk semua perangkat.

**UTS 2020/2021 · No. 2d(ii)RAID 5 dan RAID 10**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2d(ii) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Jelaskan apa kelebihan dan kekurangan RAID 5 jika dibandingkan dengan RAID 10?**Yang Dilatih.** Bandingkan kapasitas efektif, toleransi kegagalan, dan pekerjaan write parity atau mirror. Kaitkan kesimpulan dengan workload agar jawaban tidak berhenti pada hafalan definisi.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Dengan empat disk identik, RAID 5 menyediakan kapasitas efektif tiga disk dan menoleransi satu disk gagal. Small write memerlukan pembaruan parity, sehingga ada pekerjaan tambahan untuk write. RAID 10 menyediakan kapasitas efektif dua disk melalui mirroring dan striping, tanpa read-modify-parity. RAID 10 menoleransi sedikitnya satu disk gagal dan dapat bertahan dari dua kegagalan jika berasal dari pasangan mirror berbeda, tetapi gagal jika kedua anggota satu pasangan hilang. Karena itu, RAID 5 dapat menarik ketika kapasitas dan read dominan, sedangkan RAID 10 dapat lebih sesuai untuk beban write dan kebutuhan latency. Alasan ini mengikuti model slide; pilihan perangkat nyata tetap perlu dikaitkan dengan workload serta hasil pengukuran.

**UTS 2019/2020 · No. 1aTiga Level Performance Tuning**

Buka bundel · PDF 7

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 1a · halaman fisik PDF 7 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Sebutkan, jelaskan, dan berikan contoh 3 level performance tuning pada sistem basisdata.**Yang Dilatih.** Soal ini menanyakan level tuning, bukan tiga strategi schema tuning. Bedakan lingkup keputusan desain/aplikasi, pengaturan DBMS, dan sumber daya hardware sesuai pembagian slide.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Higher-level database design:** ubah skema, indeks, query, atau transaksi agar pekerjaan yang dilakukan lebih sedikit; contohnya memisahkan pesanan aktif, membuat indeks key pencarian, dan mendorong selection sebelum join.

**Database system parameters:** sesuaikan konfigurasi dengan workload dan kapasitas; contohnya memperbesar buffer pool jika page panas sering terbuang, tanpa membuat OS kehabisan RAM.

**Hardware:** tambah atau ubah CPU, memori, storage, serta susunan disk untuk bottleneck yang terbukti; contohnya menambah RAM untuk working set yang sering dibaca ulang. Identifikasi bottleneck, ubah satu faktor, lalu ukur ulang; hardware tidak otomatis memperbaiki query yang bekerja terlalu banyak.

**UTS 2017/2018 · No. 1aStrategi Schema Tuning**

Buka bundel · PDF 3

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2017/2018 · No. 1a · halaman fisik PDF 3 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Sebutkan, jelaskan, dan berikan contoh 3 strategi untuk melakukan schema tuning.**Yang Dilatih.** Tiga strategi perlu dijelaskan melalui perubahan struktur dan dampaknya pada workload. Horizontal splitting, vertical splitting, dan denormalisasi memberi kerangka jawaban, dengan konsekuensi maintenance masing-masing.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Vertical splitting** memisahkan kolom yang sering dibaca dari kolom besar/jarang dibaca, misalnya MahasiswaInti(nim,nama,kode_prodi) dan MahasiswaDetail(nim,alamat,data_orang_tua). Simpan key penghubung agar tabel dapat digabung kembali.

**Horizontal splitting** membagi baris berdasarkan predicate workload, misalnya PesananAktif dan PesananSelesai. Jaga partisi disjoint serta cakupan seluruh data; pemindahan status harus atomik.

**Denormalisasi/redundansi terkontrol** menyalin nama kategori ke tabel produk atau menyimpan ringkasan IPK untuk menghindari join/perhitungan berulang. Trigger/program/refresh harus menjaga salinan saat data sumber berubah. Tiga strategi mengurangi pekerjaan read dengan tambahan kompleksitas write, sehingga pilihan harus mengikuti workload.

**UTS 2017/2018 · No. 1bTuning Sistem Akademik**

Buka bundel · PDF 3

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2017/2018 · No. 1b · halaman fisik PDF 3 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Perhatikan skema basisdata untuk sebuah sistem akademik sbb. (yang digarisbawahi berarti merupakan primary key): Jelaskan minimal 2 strategi untuk melakukan perfomance tuning terkait basisdata tersebut di atas.**Yang Dilatih.** Kasus memberikan pola akses IPK/capaian akademik yang sering dan biodata rinci yang jarang. Gunakan frekuensi tersebut untuk menjelaskan pemisahan kolom serta pengurangan komputasi berulang.

Seluruh skema, foreign key, jumlah data, dan situasi operasi ada dalam cuplikan asli. Ejaan perfomance dipertahankan dari bundel.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**1. Vertical splitting Mahasiswa.** Pisahkan MahasiswaInti(nim,nama,kode_prodi) dari MahasiswaDetail(nim,alamat,tgl_lahir,tempat_lahir,jenis_kelamin,alamat_rumah,nama_ayah,nama_ibu,nama_sma,penghasilan_ortu,pekerjaan_ortu). Karena biodata jarang dicetak, query capaian akademik tidak perlu membawa kolom-kolom lebar tersebut. nim menjadi PK/FK penghubung; insert/delete kedua bagian harus konsisten.

**2. Materialized summary IPK per nim.** Simpan total bobot nilai $\times$ SKS dan total SKS yang dihitung menurut aturan pengulangan mata kuliah yang berlaku, lalu IPK = total bobot/total SKS. Update saat RencanaStudi.nilai, keanggotaan kelas, atau SKS yang relevan berubah; jangan menghitung rata-rata nilai tanpa bobot. Indeks RencanaStudi(nim,id_kelas) mendukung transkrip per mahasiswa.

**Alternatif tambahan.** Partisi data akademik per kode_prodi dapat memanfaatkan fakta mahasiswa hanya mengambil mata kuliah prodinya, asalkan aturan itu benar-benar dijaga. Prodi hanya berisi 20 baris yang jarang berubah, sehingga caching atau menyalin nama_prodi dapat dipertimbangkan; manfaatnya harus dibandingkan biaya menjaga salinan.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Pengantar Database + Performance Tuning · No. 7Tujuan dan Bottleneck Tuning**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Mana sajakah yang tepat terkait database performance tuning: Peningkatan kinerja basis data dilakukan menyesuaikan berbagai parameter and pilihan desain basis data Peningkatan kinerja basis data ditujukan untuk menurunkan throughput dan meningkatkan contention Prosedur umum dalam database performance tuning adalah dengan mengidentifikasi bottleneck pada sistem dan menghapusnya Peningkatan kinerja basis data ditargetkan untuk meminimalkan I/O disk karena biasanya I/O mendominasi potensi terjadinya bottleneck pada sistem.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Peningkatan kinerja basis data dilakukan menyesuaikan berbagai parameter and pilihan desain basis data2. Peningkatan kinerja basis data ditujukan untuk menurunkan throughput dan meningkatkan contention3. Prosedur umum dalam database performance tuning adalah dengan mengidentifikasi bottleneck pada sistem dan menghapusnya4. Peningkatan kinerja basis data ditargetkan untuk meminimalkan I/O disk karena biasanya I/O mendominasi potensi terjadinya bottleneck pada sistem

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 3, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Tuning menyesuaikan desain dan parameter dengan workload. |
| 2 | Jangan pilih | Tujuannya meningkatkan throughput dan mengurangi contention/latency. |
| 3 | Pilih | Bottleneck harus ditemukan sebelum memilih perubahan. |
| 4 | Pilih | Sesuai konteks slide yang menekankan mahalnya disk I/O; pada sistem tertentu bottleneck dapat bergeser ke CPU atau locking. |

**Google Docs · Pengantar Database + Performance Tuning · No. 8Level Tuning**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Basis data dapat diperbaiki pada berbagai level, yaitu: Higher level database design Database system parameter Database user Hardware**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Higher level database design2. Database system parameter3. Database user4. Hardware

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Mencakup skema, indeks, dan query/transaksi. |
| 2 | Pilih | Mencakup parameter buffer dan konfigurasi sistem. |
| 3 | Jangan pilih | Bukan salah satu dari tiga level tuning pada slide. |
| 4 | Pilih | Mencakup memori, CPU, dan storage. |

**Google Docs · Pengantar Database + Performance Tuning · No. 9Higher-Level Database Design**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Mana sajakah yang termasuk teknik perbaikan kinerja basis data pada higher level database design. Menambahkan indeks di suatu kolom di sebuah tabel Mengubah setting parameter DBMS Melakukan perubahan skema dengan cara mendekomposisi tabel secara vertikal maupun horizontal. Mengganti CPU dengan CPU berkinerja lebih tinggi.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Menambahkan indeks di suatu kolom di sebuah tabel2. Mengubah setting parameter DBMS3. Melakukan perubahan skema dengan cara mendekomposisi tabel secara vertikal maupun horizontal4. Mengganti CPU dengan CPU berkinerja lebih tinggi

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 3.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Index tuning termasuk higher-level design. |
| 2 | Jangan pilih | Masuk level database system parameter. |
| 3 | Pilih | Schema tuning termasuk higher-level design. |
| 4 | Jangan pilih | Masuk level hardware. |

**Google Docs · Pengantar Database + Performance Tuning · No. 10Faktor Kinerja Database**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut dapat mempengaruhi kinerja basis data, kecuali: Kinerja CPU Penentuan autorisasi pengguna Query ke basis data yang digunakan pada aplikasi Skema basis data**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Kinerja CPU2. Penentuan autorisasi pengguna3. Query ke basis data yang digunakan pada aplikasi4. Skema basis data

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Memengaruhi kemampuan komputasi. |
| 2 | Pilih | Jawaban kecuali pada klasifikasi faktor tuning kuliah. Pemeriksaan otorisasi nyata tetap dapat mempunyai overhead, sehingga jangan membacanya sebagai hukum universal. |
| 3 | Jangan pilih | Pilihan query menentukan pekerjaan sistem. |
| 4 | Jangan pilih | Skema menentukan akses dan join yang diperlukan. |

**Google Docs · Pengantar Database + Performance Tuning · No. 11Manfaat dan Beban Indeks**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan yang tepat terkait meningkatkan kinerja basis data dengan indeks adalah Indeks mendukung operasi join, sorting, searching data Indeks tidak memengaruhi operasi perubahan (insert/update/delete) data Indeks sebaiknya diterapkan pada semua kolom di sebuah tabel Sebaiknya sebuah tabel hanya punya 1 indeks karena jika ada lebih dari 1 indeks pada sebuah tabel, kinerja basis data akan menurun**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Indeks mendukung operasi join, sorting, searching data2. Indeks tidak memengaruhi operasi perubahan (insert/update/delete) data3. Indeks sebaiknya diterapkan pada semua kolom di sebuah tabel4. Sebaiknya sebuah tabel hanya punya 1 indeks karena jika ada lebih dari 1 indeks pada sebuah tabel, kinerja basis data akan menurun

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Bergantung jenis dan key, indeks dapat mempercepat operasi tersebut. |
| 2 | Jangan pilih | Setiap indeks perlu dipelihara saat data terkait berubah. |
| 3 | Jangan pilih | Indeks dipilih berdasarkan workload dan manfaat dibanding biaya. |
| 4 | Jangan pilih | Tidak ada batas universal satu indeks; beberapa indeks dapat melayani pola akses berbeda. |

**Google Docs · Pengantar Database + Performance Tuning · No. 12Teknik Schema Tuning**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3, 4. Tahun ujian tidak dicantumkan pada latihan ini.

Perbaikan kinerja basis data dengan cara memperbaiki skema dapat dilakukan dengan teknik yang mana saja? Horizontal/vertical splitting sebuah tabel Denormalisasi sebuah tabel dari skema BCNF menjadi 2NF Melakukan duplikasi sebuah tabel untuk kolom-kolom tertentu Menambahkan indeks pada kolom tertentu di sebuah tabel**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Horizontal/vertical splitting sebuah tabel2. Denormalisasi sebuah tabel dari skema BCNF menjadi 2NF3. Melakukan duplikasi sebuah tabel untuk kolom-kolom tertentu4. Menambahkan indeks pada kolom tertentu di sebuah tabel

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 3.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Mengubah pembagian baris/kolom pada skema. |
| 2 | Pilih | Denormalisasi dapat mengurangi join, dengan risiko anomali dan maintenance. Tidak setiap penurunan normal form otomatis menguntungkan. |
| 3 | Pilih | Redundansi kolom/relasi terpilih merupakan strategi schema tuning. |
| 4 | Jangan pilih | Pada pembedaan slide, ini index tuning, bukan perubahan struktur logis tabel. Bila istilah schema-and-index tuning dipakai bersama, teknik ini juga sah dalam kelompok yang lebih luas. |

**Google Docs · Pengantar Database + Performance Tuning · No. 13Query, Transaksi, dan Benchmark**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 4. Tahun ujian tidak dicantumkan pada latihan ini.

Mana sajakah pernyataan yang tepat terkait perbaikan kinerja basis data berikut. Memperbaiki kinerja basis data dapat dilakukan dengan menulis query SQL yang memiliki kinerja lebih baik dari yang lain. Optimizer hints adalah salah satu teknik yang digunakan oleh DBMS untuk melakukan optimisasi query basis data. Tuning terhadap transaksi dapat dilakukan dengan cara mengubah single transaction menjadi mini-batch transactions yang masing-masing menjalankan bagian update tertentu. Database performance benchmarks dapat digunakan untuk membandingkan kinerja berbagai sistem basis data dalam pemenuhan terhadap standar.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Memperbaiki kinerja basis data dapat dilakukan dengan menulis query SQL yang memiliki kinerja lebih baik dari yang lain2. Optimizer hints adalah salah satu teknik yang digunakan oleh DBMS untuk melakukan optimisasi query basis data3. Tuning terhadap transaksi dapat dilakukan dengan cara mengubah single transaction menjadi mini-batch transactions yang masing-masing menjalankan bagian update tertentu4. Database performance benchmarks dapat digunakan untuk membandingkan kinerja berbagai sistem basis data dalam pemenuhan terhadap standar

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 3, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Rewrite yang mempertahankan hasil dapat mengurangi pekerjaan. |
| 2 | Pilih | Hints mengarahkan optimizer; efektivitasnya harus diuji. |
| 3 | Pilih | Mini-batch dapat mempersingkat lock/log, tetapi perubahan batas atomicity hanya sah bila kebutuhan aplikasi mengizinkannya. |
| 4 | Pilih | Benchmark memberi workload/metode pembandingan terstandar, bukan jaminan kinerja untuk semua aplikasi. |

**Google Docs · Pengantar Database + Performance Tuning · No. 14Aturan Buffering Historis**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 4. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan yang tidak tepat terkait hardware tuning adalah: Banyaknya operasi I/O per transaksi dapat dikurangi dengan menambah data yang di-buffer di memori. Menurut five-minute rule, data yang diakses setiap 400 detik atau kurang layak utk di-buffer di memory. Pada one-minute rule, data yang diakses secara sekuensial sekali atau lebih dalam 1 menit seharusnya di-buffer di memory Five-minute rule tidak berubah, misalnya menjadi 1 hour rule atau 1 second rule, untuk random access, bahkan sampai pada tahun 2017**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Banyaknya operasi I/O per transaksi dapat dikurangi dengan menambah data yang di-buffer di memori2. Menurut five-minute rule, data yang diakses setiap 400 detik atau kurang layak utk di-buffer di memory3. Pada one-minute rule, data yang diakses secara sekuensial sekali atau lebih dalam 1 menit seharusnya di-buffer di memory4. Five-minute rule tidak berubah, misalnya menjadi 1 hour rule atau 1 second rule, untuk random access, bahkan sampai pada tahun 2017

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Pernyataan ini tepat bila buffer menyimpan data yang akan dipakai ulang. |
| 2 | Pilih | Tidak tepat: lima menit adalah 300 detik; 400 detik tidak seluruhnya berada dalam batas itu. |
| 3 | Jangan pilih | Tepat sebagai aturan historis yang diajarkan. |
| 4 | Pilih | Tidak tepat: ambang ekonomi berubah mengikuti harga memori dan karakteristik storage. Soal meminta pernyataan yang tidak tepat. |

**Google Docs · Pengantar Database + Performance Tuning · No. 15Mekanisme RAID**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 4. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan yang tepat terkait RAID adalah: RAID terdiri atas sejumlah disk yang masing-masing akan mengandung data yang sama sehingga dapat menyediakan view dari sebuah single-disk. Bit-level stripping atau block-level stripping digunakan untuk membagi data pada berbagai disk dalam RAID sehingga dapat meningkatkan kecepatan transfer. Model RAID yang saat ini tersedia di pasaran antara lain adalah RAID 0, 1, 2, 3, 4, 5, 10. RAID memungkinkan kehandalan sistem yang tinggi karena dimungkinkan menyimpan data secara redundan di lebih dari 1 disk, sehingga jika 1 disk fail, disk lain masih dapat menggantikan perannya.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. RAID terdiri atas sejumlah disk yang masing-masing akan mengandung data yang sama sehingga dapat menyediakan view dari sebuah single-disk2. Bit-level stripping atau block-level stripping digunakan untuk membagi data pada berbagai disk dalam RAID sehingga dapat meningkatkan kecepatan transfer3. Model RAID yang saat ini tersedia di pasaran antara lain adalah RAID 0, 1, 2, 3, 4, 5, 104. RAID memungkinkan kehandalan sistem yang tinggi karena dimungkinkan menyimpan data secara redundan di lebih dari 1 disk, sehingga jika 1 disk fail, disk lain masih dapat menggantikan perannya

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Semua disk berisi data sama hanya menggambarkan mirroring, bukan seluruh RAID. |
| 2 | Pilih | Striping membagi data agar disk dapat bekerja paralel; ejaan stripping pada sumber dibaca sebagai striping. |
| 3 | Jangan pilih | Daftar level RAID tidak sama dengan klaim semuanya tersedia/umum di pasar. Level 2–4 bersifat historis; tidak dipilih sebagai klaim pasar pada soal ini. |
| 4 | Pilih | Redundansi memungkinkan toleransi kegagalan sesuai level; RAID 0 sendiri tidak menyediakan redundansi. |

**Google Docs · Pengantar Database + Performance Tuning · No. 16RAID 1 dan RAID 5**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 4, 5. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan yang tepat terkait RAID 1 dan RAID 5 adalah: RAID 5 lebih disarankan digunakan jika jarang ada operasi write dan jumlah data sangat besar. RAID 5 lebih disarankan jika banyak operasi write dengan jumlah data tidak terlalu besar. Jika suatu aplikasi membutuhkan operasi read sebanyak r per detik dan operasi write sebanyak w per detik, maka RAID 1 membutuhkan operasi I/O sebanyak r+2w per detik. Jika suatu aplikasi membutuhkan operasi read sebanyak r per detik dan operasi write sebanyak w per detik, maka RAID 1 membutuhkan operasi I/O sebanyak r+4w per detik.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. RAID 5 lebih disarankan digunakan jika jarang ada operasi write dan jumlah data sangat besar2. RAID 5 lebih disarankan jika banyak operasi write dengan jumlah data tidak terlalu besar3. Jika suatu aplikasi membutuhkan operasi read sebanyak r per detik dan operasi write sebanyak w per detik, maka RAID 1 membutuhkan operasi I/O sebanyak r+2w per detik4. Jika suatu aplikasi membutuhkan operasi read sebanyak r per detik dan operasi write sebanyak w per detik, maka RAID 1 membutuhkan operasi I/O sebanyak r+4w per detik

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 3.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Parity lebih hemat kapasitas untuk banyak data, tetapi small write lebih mahal. |
| 2 | Jangan pilih | Beban write tinggi cenderung cocok dengan mirroring/RAID 10. |
| 3 | Pilih | Satu read dilayani satu copy; setiap write harus memperbarui dua copy. |
| 4 | Jangan pilih | r+4w merupakan model small random write read-modify-write RAID 5 pada slide, bukan RAID 1. |

**Google Docs · Schema & Index Tuning · tanpa nomorKasus SUPPLIER–PRODUCT–SUPPLY**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 12. Tahun ujian tidak dicantumkan pada latihan ini.

Berdasarkan hasil analisis terhadap workload sistem yang telah berjalan dan data yang ada di basis data, diperoleh fakta berikut ini. * Terdapat 10.000 record pada SUPPLIER, 12.000 pada PRODUCT, 1.500.000 pada SUPPLY, dan 100 pada PRODUCT_CATEGORY. * 90% akses terhadap produk selalu membutuhkan nama kategori dari produk tersebut. * 80% akses terhadap supply hanya mengakses data pesanan dari supplier yang belum diterima saja. Setiap saat, rata-rata hanya ada 20.000 hingga 30.000 pesanan dari supplier yang belum diterima. Pesanan yang belum diterima ditandai dengan atribut RECEIVEDATE pada suatu baris data pesanan di tabel SUPPLY bernilai NULL. * Atribut Alamat, Kota, dan Rating dari supplier hanya diakses setiap awal bulan, pada saat akan membuat laporan kegiatan pada bulan sebelumnya. Atribut Balance sering sekali berubah, yaitu setiap kali ada pesanan ke supplier tersebut. * Pencarian data supplier dan product sangat sering dilakukan berdasarkan nama. * Untuk memenuhi kebutuhan dari pihak eksekutif, query untuk mendapatkan total harga terhutang dari seluruh pesanan yang belum diterima, baik per supplier maupun per tanggal pesanan, sering dijalankan. Tugas Anda: Berikan usulan schema tuning untuk meningkatkan kinerja sistem basis data di atas, termasuk kemungkinan untuk memanfaatkan materialized view dan kebutuhan akan indeks. Indeks yang tidak perlu dituliskan adalah indeks yang berkaitan dengan primary key. Untuk setiap usulan: * Tuliskan jenis tuning-nya dan jelaskan. * Tuliskan skema baru yang dihasilkan (jika ada). * Tuliskan kebutuhan proses tambahan di basis data untuk tetap menjaga konsistensi data (jika ada). * Jika perlu index, tuliskan dengan jelas relasi dan atribut indeks dan jenis indeks yang dibutuhkan. * Untuk setiap materialized view yang Anda usulkan, tuliskan perintah create view untuk mendapatkannya. Di akhir jawaban, tuliskan kembali seluruh skema basis data final yang Anda usulkan, termasuk skema materialized view (jika ada).**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Schema & Index Tuning · halaman fisik PDF 12 · potongan 1**Yang Dilatih.** Ini latihan terpadu untuk workload, vertical dan horizontal splitting, pemilihan indeks, serta MV dan maintenance. Sajikan desain final yang konsisten, bukan daftar usulan yang saling bertentangan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

1. Pisahkan SUPPLIER menjadi SUPPLIER_MAIN(SID,SNAME,BALANCE) dan SUPPLIER_DETAIL(SID,SADDRESS,SCITY,RATING). Gunakan SID sebagai key penghubung dengan hubungan 1:1, sehingga akses harian dapat membaca bagian yang lebih ramping tanpa membawa detail yang jarang dipakai.
2. Karena nama kategori sering diminta bersama produk, pertimbangkan MV join PRODUCT_CATEGORY atau kolom CNAME yang redundan. Pilih salah satu sesuai kebutuhan, lalu pastikan perubahan produk dan kategori memperbarui hasil atau salinan secara konsisten.
3. Pisahkan SUPPLY_PENDING(ORDERDATE,PID,SID,QUANTITY,PRICE) dari SUPPLY_RECEIVED yang juga mempunyai RECEIVEDATE. Pemindahan pesanan dari pending ke received harus atomik dan tetap memenuhi constraint serta foreign key, agar data tidak hilang atau muncul di kedua tempat secara tidak sah.
4. Usulkan secondary B+-tree pada SNAME, pada PNAME di sumber atau MV yang benar-benar dipakai aplikasi, dan indeks komposit pending(SID,ORDERDATE). Hubungkan masing-masing indeks dengan predicate pencarian yang disebut dalam workload.
5. Untuk agregat outstanding, gunakan MV per SID dan per ORDERDATE dengan SUM(QUANTITY*PRICE), dengan asumsi PRICE merupakan harga satuan. Perbarui kontribusi agregat saat ada insert, delete, penerimaan, perubahan quantity atau price, serta perpindahan group.

Setiap usulan perlu menjelaskan akses yang dipercepat dan pekerjaan write yang bertambah. Menulis kata denormalisasi saja belum menjawab mekanisme perbaikannya, dan seluruh alternatif tidak harus diterapkan sekaligus.

### Skema Final Satu Alternatif

NotasiSUPPLIER_MAIN(SID PK, SNAME, BALANCE) SUPPLIER_DETAIL(SID PK/FK → SUPPLIER_MAIN, SADDRESS, SCITY, RATING) PRODUCT(PID PK, PNAME, CID FK → PRODUCT_CATEGORY, WEIGHT) PRODUCT_CATEGORY(CID PK, CNAME, DESCRIPTION) SUPPLY_PENDING(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN, QUANTITY, PRICE; PK=(ORDERDATE,PID,SID)) SUPPLY_RECEIVED(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN, QUANTITY, PRICE, RECEIVEDATE NOT NULL; PK=(ORDERDATE,PID,SID))**Lihat Teks dan LaTeX**

```
SUPPLIER_MAIN(SID PK, SNAME, BALANCE)
SUPPLIER_DETAIL(SID PK/FK → SUPPLIER_MAIN, SADDRESS, SCITY, RATING)
PRODUCT(PID PK, PNAME, CID FK → PRODUCT_CATEGORY, WEIGHT)
PRODUCT_CATEGORY(CID PK, CNAME, DESCRIPTION)
SUPPLY_PENDING(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN,
               QUANTITY, PRICE; PK=(ORDERDATE,PID,SID))
SUPPLY_RECEIVED(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN,
                QUANTITY, PRICE, RECEIVEDATE NOT NULL;
                PK=(ORDERDATE,PID,SID))
```

```

```

Pending tidak menyimpan RECEIVEDATE karena statusnya selalu belum diterima; view gabungan dapat menambahkan NULL bertipe sesuai untuk merekonstruksi kolom itu. Jaga disjointness antarpartisi melalui pemindahan atomik dan mekanisme constraint/aplikasi yang sesuai. DETAIL wajib ada jika desain mengharuskan supplier lengkap; FK saja tidak menjamin semua MAIN punya DETAIL.

SQL-- Sintaks konseptual MV: sesuaikan produk DBMS. CREATE MATERIALIZED VIEW MV_PRODUCT_CATEGORY AS SELECT p.PID,p.PNAME,p.CID,c.CNAME,p.WEIGHT FROM PRODUCT p JOIN PRODUCT_CATEGORY c ON c.CID=p.CID; CREATE MATERIALIZED VIEW MV_OUTSTANDING_SUPPLIER AS SELECT SID,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING FROM SUPPLY_PENDING GROUP BY SID; CREATE MATERIALIZED VIEW MV_OUTSTANDING_DATE AS SELECT ORDERDATE,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING FROM SUPPLY_PENDING GROUP BY ORDERDATE; CREATE INDEX idx_supplier_name ON SUPPLIER_MAIN(SNAME); CREATE INDEX idx_product_name ON MV_PRODUCT_CATEGORY(PNAME); CREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID,ORDERDATE);**Lihat Teks dan LaTeX**

```
-- Sintaks konseptual MV: sesuaikan produk DBMS.
CREATE MATERIALIZED VIEW MV_PRODUCT_CATEGORY AS
SELECT p.PID,p.PNAME,p.CID,c.CNAME,p.WEIGHT
FROM PRODUCT p JOIN PRODUCT_CATEGORY c ON c.CID=p.CID;

CREATE MATERIALIZED VIEW MV_OUTSTANDING_SUPPLIER AS
SELECT SID,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING
FROM SUPPLY_PENDING GROUP BY SID;

CREATE MATERIALIZED VIEW MV_OUTSTANDING_DATE AS
SELECT ORDERDATE,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING
FROM SUPPLY_PENDING GROUP BY ORDERDATE;

CREATE INDEX idx_supplier_name ON SUPPLIER_MAIN(SNAME);
CREATE INDEX idx_product_name ON MV_PRODUCT_CATEGORY(PNAME);
CREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID,ORDERDATE);
```

```

```

Ketiga indeks diusulkan sebagai secondary B+-tree/ordered index pada model kuliah. SQL default access method harus diperiksa pada DBMS. Indeks nama pada MV berguna jika aplikasi benar-benar mencari melalui MV; jika aplikasi tetap mencari PRODUCT, indeks di relasi itulah yang diperlukan. Tidak menambahkan indeks PK sesuai soal.

### Maintenance

MV produk berubah saat insert/delete/update produk atau kategori, terutama PNAME/CID/CNAME/WEIGHT. MV outstanding berubah saat pending masuk/keluar atau SID/ORDERDATE/QUANTITY/PRICE berubah. Refresh sinkron menjaga hasil segera benar tetapi membebani write; refresh tertunda membutuhkan toleransi stale yang eksplisit. Pemindahan pending→received dan pengurangan kontribusi aggregate harus konsisten terhadap tingkat freshness yang dipilih. PRICE diasumsikan harga per unit; bila PRICE total baris, gunakan SUM(PRICE).

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### Jawaban Tuning Berbasis Workload

Google Docs · Schema & Index Tuning · PDF 12–19

Usulkan tuning untuk SUPPLIER/PRODUCT/SUPPLY. Lengkapi skema, indeks, maintenance dan asumsi total harga.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Usulan 1

Pisahkan SUPPLIER menjadi SUPPLIER_MAIN(SID,SNAME,BALANCE) dan SUPPLIER_DETAIL(SID,SADDRESS,SCITY,RATING). Gunakan SID sebagai key penghubung dengan hubungan 1:1, sehingga akses harian dapat membaca bagian yang lebih ramping tanpa membawa detail yang jarang dipakai.

#### Usulan 2

Karena nama kategori sering diminta bersama produk, pertimbangkan MV join PRODUCT_CATEGORY atau kolom CNAME yang redundan. Pilih salah satu sesuai kebutuhan, lalu pastikan perubahan produk dan kategori memperbarui hasil atau salinan secara konsisten.

#### Usulan 3

Pisahkan SUPPLY_PENDING(ORDERDATE,PID,SID,QUANTITY,PRICE) dari SUPPLY_RECEIVED yang juga mempunyai RECEIVEDATE. Pemindahan pesanan dari pending ke received harus atomik dan tetap memenuhi constraint serta foreign key, agar data tidak hilang atau muncul di kedua tempat secara tidak sah.

#### Usulan 4

Usulkan secondary B+-tree pada SNAME, pada PNAME di sumber atau MV yang benar-benar dipakai aplikasi, dan indeks komposit pending(SID,ORDERDATE). Hubungkan masing-masing indeks dengan predicate pencarian yang disebut dalam workload.

#### Usulan 5

Untuk agregat outstanding, gunakan MV per SID dan per ORDERDATE dengan SUM(QUANTITY*PRICE), dengan asumsi PRICE merupakan harga satuan. Perbarui kontribusi agregat saat ada insert, delete, penerimaan, perubahan quantity atau price, serta perpindahan group.

#### Penalaran

Setiap usulan perlu menjelaskan akses yang dipercepat dan pekerjaan write yang bertambah. Menulis kata denormalisasi saja belum menjawab mekanisme perbaikannya, dan seluruh alternatif tidak harus diterapkan sekaligus.

#### Skema Final Satu Alternatif

NotasiSUPPLIER_MAIN(SID PK, SNAME, BALANCE) SUPPLIER_DETAIL(SID PK/FK → SUPPLIER_MAIN, SADDRESS, SCITY, RATING) PRODUCT(PID PK, PNAME, CID FK → PRODUCT_CATEGORY, WEIGHT) PRODUCT_CATEGORY(CID PK, CNAME, DESCRIPTION) SUPPLY_PENDING(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN, QUANTITY, PRICE; PK=(ORDERDATE,PID,SID)) SUPPLY_RECEIVED(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN, QUANTITY, PRICE, RECEIVEDATE NOT NULL; PK=(ORDERDATE,PID,SID))**Lihat Teks dan LaTeX**

```
SUPPLIER_MAIN(SID PK, SNAME, BALANCE)
SUPPLIER_DETAIL(SID PK/FK → SUPPLIER_MAIN, SADDRESS, SCITY, RATING)
PRODUCT(PID PK, PNAME, CID FK → PRODUCT_CATEGORY, WEIGHT)
PRODUCT_CATEGORY(CID PK, CNAME, DESCRIPTION)
SUPPLY_PENDING(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN,
               QUANTITY, PRICE; PK=(ORDERDATE,PID,SID))
SUPPLY_RECEIVED(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN,
                QUANTITY, PRICE, RECEIVEDATE NOT NULL;
                PK=(ORDERDATE,PID,SID))
```

```

```

#### Penalaran

Pending tidak menyimpan RECEIVEDATE karena statusnya selalu belum diterima; view gabungan dapat menambahkan NULL bertipe sesuai untuk merekonstruksi kolom itu. Jaga disjointness antarpartisi melalui pemindahan atomik dan mekanisme constraint/aplikasi yang sesuai.

#### Penalaran

DETAIL wajib ada jika desain mengharuskan supplier lengkap; FK saja tidak menjamin semua MAIN punya DETAIL.

#### Notasi dan Hasil

SQL-- Sintaks konseptual MV: sesuaikan produk DBMS. CREATE MATERIALIZED VIEW MV_PRODUCT_CATEGORY AS SELECT p.PID,p.PNAME,p.CID,c.CNAME,p.WEIGHT FROM PRODUCT p JOIN PRODUCT_CATEGORY c ON c.CID=p.CID; CREATE MATERIALIZED VIEW MV_OUTSTANDING_SUPPLIER AS SELECT SID,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING FROM SUPPLY_PENDING GROUP BY SID; CREATE MATERIALIZED VIEW MV_OUTSTANDING_DATE AS SELECT ORDERDATE,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING FROM SUPPLY_PENDING GROUP BY ORDERDATE; CREATE INDEX idx_supplier_name ON SUPPLIER_MAIN(SNAME); CREATE INDEX idx_product_name ON MV_PRODUCT_CATEGORY(PNAME); CREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID,ORDERDATE);**Lihat Teks dan LaTeX**

```
-- Sintaks konseptual MV: sesuaikan produk DBMS.
CREATE MATERIALIZED VIEW MV_PRODUCT_CATEGORY AS
SELECT p.PID,p.PNAME,p.CID,c.CNAME,p.WEIGHT
FROM PRODUCT p JOIN PRODUCT_CATEGORY c ON c.CID=p.CID;

CREATE MATERIALIZED VIEW MV_OUTSTANDING_SUPPLIER AS
SELECT SID,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING
FROM SUPPLY_PENDING GROUP BY SID;

CREATE MATERIALIZED VIEW MV_OUTSTANDING_DATE AS
SELECT ORDERDATE,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING
FROM SUPPLY_PENDING GROUP BY ORDERDATE;

CREATE INDEX idx_supplier_name ON SUPPLIER_MAIN(SNAME);
CREATE INDEX idx_product_name ON MV_PRODUCT_CATEGORY(PNAME);
CREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID,ORDERDATE);
```

```

```

#### Penalaran

Ketiga indeks diusulkan sebagai secondary B+-tree/ordered index pada model kuliah. SQL default access method harus diperiksa pada DBMS.

#### Penalaran

Indeks nama pada MV berguna jika aplikasi benar-benar mencari melalui MV; jika aplikasi tetap mencari PRODUCT, indeks di relasi itulah yang diperlukan. Tidak menambahkan indeks PK sesuai soal.

#### Maintenance

MV produk berubah saat insert/delete/update produk atau kategori, terutama PNAME/CID/CNAME/WEIGHT. MV outstanding berubah saat pending masuk/keluar atau SID/ORDERDATE/QUANTITY/PRICE berubah.

#### Penalaran

Refresh sinkron menjaga hasil segera benar tetapi membebani write; refresh tertunda membutuhkan toleransi stale yang eksplisit. Pemindahan pending→received dan pengurangan kontribusi aggregate harus konsisten terhadap tingkat freshness yang dipilih.

#### Penalaran

PRICE diasumsikan harga per unit; bila PRICE total baris, gunakan SUM(PRICE).

### RAID 5 atau RAID 10?

Bundel · UTS 2020/2021 no. 2d · PDF 9

Bandingkan kapasitas, failure tolerance, dan beban write pada RAID 5 dan RAID 10 untuk 4 disk identik.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Dengan empat disk identik, RAID 5 menyediakan kapasitas efektif tiga disk dan menoleransi satu disk gagal. Small write memerlukan pembaruan parity, sehingga ada pekerjaan tambahan untuk write.

#### Penalaran

RAID 10 menyediakan kapasitas efektif dua disk melalui mirroring dan striping, tanpa read-modify-parity. RAID 10 menoleransi sedikitnya satu disk gagal dan dapat bertahan dari dua kegagalan jika berasal dari pasangan mirror berbeda, tetapi gagal jika kedua anggota satu pasangan hilang.

#### Penalaran

Karena itu, RAID 5 dapat menarik ketika kapasitas dan read dominan, sedangkan RAID 10 dapat lebih sesuai untuk beban write dan kebutuhan latency. Alasan ini mengikuti model slide; pilihan perangkat nyata tetap perlu dikaitkan dengan workload serta hasil pengukuran.

### Five-Minute Rule

Google Docs · Pengantar no. 14; Bundel 2020 no. 2d

Apakah semua blok yang dipakai setiap 400 detik wajib di-buffer pada semua hardware?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Tidak semua blok yang diakses setiap 400 detik wajib disimpan di buffer. Angka tersebut merupakan titik break-even dari harga RAM, kemampuan I/O, dan asumsi hardware pada contoh tahun 1987.

#### Penalaran

Prinsip yang berlaku adalah membandingkan biaya mempertahankan blok di RAM dengan biaya menyediakan kapasitas disk untuk membaca blok berulang. Ketika harga, ukuran blok, pola random atau sequential, dan karakteristik perangkat berubah, titik break-even ikut berubah.

#### Penalaran

Slide sendiri menunjukkan perubahan setelah 1997, sehingga jawaban ujian perlu membedakan prinsip ekonomi dari angka historisnya.

## Soal dan Pembahasan Query Processing, Optimization, dan SQL Tuning

### Soal Asli dan Pola M4

5 Soal Bundel · 4 Soal atau Kelompok Soal Google Docs

Query processing dan optimization muncul pada ketiga UTS. Perubahan plan, pemilihan join, external sorting, serta counterexample menjadi pola latihan yang didukung sumber. Permintaan hitung cost tetap terlihat pada soal asli, tetapi bagian numeriknya dilewati sesuai cakupan Anda. SQL tuning eksplisit tersedia pada Google Docs; tidak ditemukan soal dengan tugas SQL tuning eksplisit di tiga UTS bundel.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UTS 2020/2021 · No. 3bHeuristics pada Query Plan**

Buka bundel · PDF 10

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 3b · halaman fisik PDF 10 · potongan 1UTS 2020/2021 · No. 3b · halaman fisik PDF 10 · potongan 2**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Berikan 1 (satu) query plan lain yang setara dengan ekspresi aljabar relasional di atas menggunakan teknik heuristics. Jelaskan heuristics apa (saja) yang Anda gunakan dan bagaimana heuristics tersebut dapat membantu membuat estimasi cost menjadi lebih efisien.**Yang Dilatih.** Gunakan selection pushdown pada jenis_wahana dan keahlian_utama, pertahankan join key, lalu jelaskan perubahan ukuran input serta hasil antara. Kesetaraan hasil tetap menjadi syarat utama.

Skema, indeks, statistik, dan ekspresi asli disertakan. Permintaan efisiensi dibahas secara kualitatif tanpa menghitung cost numerik.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Push selection jenis_wahana = circular rides ke Wahana dan keahlian_utama = komputer ke Teknisi. Dengan distribusi seragam pada sumber, tersisa sekitar 10 Wahana dan 10 Teknisi. Join keduanya dengan Perawatan pada WahanaID dan TeknisiID yang sesuai, kemudian project jika output memang membutuhkannya.

NotasiW = selection jenis_wahana=circular rides(Wahana) T = selection keahlian_utama=komputer(Teknisi) Hasil = (W join Perawatan on WahanaID) join T on TeknisiID**Lihat Teks dan LaTeX**

```
W = selection jenis_wahana=circular rides(Wahana)
T = selection keahlian_utama=komputer(Teknisi)
Hasil = (W join Perawatan on WahanaID) join T on TeknisiID
```

```

```

Gunakan scan/filter Wahana, lalu indexed nested-loop pada Perawatan(WahanaID) untuk memanfaatkan indeks yang tersedia. Teknisi terpilih dapat dipertahankan kecil di memori jika kapasitas mengizinkan; jika tidak, materialisasikan dan pilih join yang sesuai. Heuristiknya adalah selection sedini mungkin, pengurangan hasil antara, dan pemanfaatan indeks pada sisi lookup. Projection awal hanya sah jika tetap menyimpan key join serta semua atribut keluaran ekspresi asli. Tidak menghitung cost numerik.

**UTS 2019/2020 · No. 2bExternal Sort-Merge dengan Buffer Terbatas**

Buka bundel · PDF 7

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 2b · halaman fisik PDF 7 · potongan 1UTS 2019/2020 · No. 2b · halaman fisik PDF 7 · potongan 2**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Jika diberikan M = 5 (M adalah jumlah blok yang bisa ditampung di memory buffer), tunjukkan bagaimana proses external sort-merge untuk melakukan sorting terhadap relasi Field berdasarkan atribut FieldID, dan hitunglah berapa blok transfer yang dibutuhkan (termasuk menuliskan hasil akhir sorting ke disk).**Yang Dilatih.** Soal menguji pembentukan sorted runs dan berapa input run dapat digabung dengan buffer yang tersedia. Bedakan tahap membuat run dengan tahap merge.

Konteks skema dan statistik ikut disertakan. Bagian hitung blok transfer dipertahankan sebagai teks asli tetapi dilewati dalam cakupan belajar Anda.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Field mempunyai 20 blok dan buffer M=5 blok. Pada tahap pembentukan run, baca paling banyak lima blok, urutkan record menurut FieldID di memori, lalu tulis satu sorted run. Diperoleh empat run: R1,R2,R3,R4, masing-masing lima blok. Isi FieldID aktual tidak diberikan, sehingga nilai record dalam run tidak boleh diarang.

NotasiPass 0: 20 blok -> R1(5), R2(5), R3(5), R4(5) Pass merge: 4 buffer input + 1 buffer output -> satu run final terurut (20 blok)**Lihat Teks dan LaTeX**

```
Pass 0: 20 blok -> R1(5), R2(5), R3(5), R4(5)
Pass merge: 4 buffer input + 1 buffer output
            -> satu run final terurut (20 blok)
```

```

```

Ambil record terkecil di antara kepala empat input, kirim ke output, lalu majukan run asal. Ketika satu buffer input habis, isi ulang dari run yang sama; ketika output penuh, tulis ke disk. Karena M−1=4, seluruh run dapat digabung dalam satu merge pass. Ini menjelaskan proses dan hasil tanpa menghitung jumlah transfer/cost numerik yang dikecualikan dari scope Anda.

**UTS 2017/2018 · No. 2aNested-Loop dan Block Nested-Loop**

Buka bundel · PDF 4

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2017/2018 · No. 2a · halaman fisik PDF 4 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Bandingkanlah strategi join dengan nested-loop join dan block nested-loop join. Lengkapi dengan contoh.**Yang Dilatih.** Jelaskan pasangan tuple yang diuji serta bagaimana block nested-loop memakai beberapa tuple outer bersama untuk mengurangi pengulangan akses inner.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Tuple nested-loop memilih satu tuple outer lalu membaca seluruh inner untuk mencari pasangan. Block nested-loop membawa satu atau beberapa blok outer ke buffer, lalu satu lintasan inner dibandingkan dengan seluruh tuple pada blok-blok tersebut. Dengan demikian, satu pembacaan inner dipakai bersama oleh lebih banyak tuple outer.

Contoh: outer R mempunyai 100 tuple pada 10 blok dan inner S mempunyai 1.000 tuple pada 100 blok. Tuple nested-loop secara konseptual mengulang lintasan S untuk setiap tuple R; block nested-loop dapat memakai satu lintasan S untuk setiap blok R jika buffer hanya cukup satu blok outer. Hasil join sama selama predicate sama, tetapi pola pemakaian ulang I/O berbeda. Perbandingan ini tidak mengasumsikan hash/equality dan tidak menghitung cost numerik.

**UTS 2017/2018 · No. 2bDua Query Evaluation Plan**

Buka bundel · PDF 4, 5

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2017/2018 · No. 2b · halaman fisik PDF 4 · potongan 1UTS 2017/2018 · No. 2b · halaman fisik PDF 5 · potongan 2**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Diketahui relasi dalam skema basisdata relasional sebagai berikut (yang digaris bawah adalah primary key). Buatlah 2 query evaluation plan yang ekivalen dengan query yang dituliskan dalam aljabar relasional sebagai berikut, lalu bandingkanlah dengan query cost untuk kedua plan dan tentukan mana yang lebih efisien**Yang Dilatih.** Latih dua plan yang setara dengan pushdown selection dan pilihan algoritme join. Skema, aljabar, dan statistik harus dibaca bersama sebelum menentukan operator.

Instruksi hitung cost merupakan bagian teks asli dan tetap dipertahankan. Sesuai cakupan Anda, kerjakan konstruksi plan, kesetaraan, dan alasan efisiensi secara kualitatif; lewati perhitungan cost numerik.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Plan 1:** scan Product dan Supply, jalankan join berdasarkan IdProduct, filter Category=1 serta Amount>1000 pada hasilnya, kemudian project PName,DateSupply,Amount,UnitPrice. Predicate join memakai nama atribut IdProduct yang sama; PName pada ekspresi sumber tampaknya merujuk Name di skema, sehingga alias harus disamakan secara eksplisit.

**Plan 2:** filter Product pada Category=1 dan Supply pada Amount>1000 sebelum join; pertahankan IdProduct serta kolom output, join kedua hasil, lalu lakukan projection akhir yang sama. Gunakan block nested-loop jika tidak diasumsikan ada indeks/memori besar.

NotasiP = project IdProduct,Name (selection Category=1(Product)) S = project IdProduct,DateSupply,Amount,UnitPrice (selection Amount>1000(Supply)) Hasil = project Name,DateSupply,Amount,UnitPrice (P join S)**Lihat Teks dan LaTeX**

```
P = project IdProduct,Name (selection Category=1(Product))
S = project IdProduct,DateSupply,Amount,UnitPrice
    (selection Amount>1000(Supply))
Hasil = project Name,DateSupply,Amount,UnitPrice (P join S)
```

```

```

Kedua plan ekuivalen dengan selection pushdown dan projection pushdown yang mempertahankan key join. Plan kedua biasanya mengurangi hasil antara dan lebar tuple; ia tidak dijamin lebih cepat pada setiap implementasi tanpa melihat statistik dan operator. Sesuai scope Anda, perbandingan dilakukan secara kualitatif tanpa cost numerik.

**UTS 2017/2018 · No. 2c(i–ii)Counterexample Kesetaraan Aljabar**

Buka bundel · PDF 5

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2017/2018 · No. 2c(i–ii) · halaman fisik PDF 5 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Untuk ekspresi-ekspresi aljabar relasional berikut, tunjukkan dengan memberikan contoh instans data bahwa kedua relasi tersebut tidak ekivalen:**Yang Dilatih.** Dua pasangan ekspresi asli ada pada cuplikan. Gunakan instance kecil lalu hitung kedua sisi untuk menunjukkan hasil berbeda; satu counterexample cukup untuk membantah klaim universal.

Notasi agregasi pada sumber dipertahankan dalam gambar agar simbol tidak berubah akibat transkripsi.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**i. Projection dan difference.** Ambil R(A,B)={(1,2)} dan S(A,B)={(1,3)}. R−S tetap {(1,2)}, sehingga $\pi_A(R-S)=\{1\}$. Namun $\pi_A(R)=\{1\}$ dan $\pi_A(S)=\{1\}$, sehingga $\pi_A(R)-\pi_A(S)=\emptyset$. Projection membuang B yang tadinya membedakan tuple, sehingga kedua ekspresi tidak ekuivalen.

**ii. Selection dan aggregation.** Ekspresi sumber memakai agregasi A g(B)(R), dengan predicate B<4 pada output. Pilih A sebagai atribut grouping dan g=SUM, sehingga output aggregate dinamai B. Ambil R(A,B)={(x,2),(x,3)}. Aggregate dahulu memberi (x,5), lalu selection B<4 membuangnya. Selection dahulu mempertahankan kedua baris karena 2 dan 3 kurang dari 4, lalu aggregate menghasilkan (x,5). Hasil kiri $\emptyset$, hasil kanan {(x,5)}. Alias output diperlukan agar predicate sesudah agregasi terdefinisi; tanpa penamaan itu, notasi sumber ambigu. Filter nilai baris tidak boleh ditukar begitu saja dengan filter nilai aggregate.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Query Processing · tanpa nomorEvaluation Plan Persewaan Buku**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 20. Tahun ujian tidak dicantumkan pada latihan ini.

Diketahui relasi dalam skema basisdata relasional sebuah tempat persewaan buku sebagai berikut (yang digaris bawah adalah primary key). Asumsikan: ●​ Relasi Pelanggan terdiri atas 10000 tuple yang tersimpan dalam 1000 blok. ●​ Relasi Buku terdiri atas 50000 tuple yang tersimpan dalam 5000 blok. ●​ Relasi Peminjaman terdiri atas 300000 tuple yang tersimpan dalam 15000 blok. ●​ Ada 500 orang penulis buku berbeda. ●​ Umur pelanggan bervariasi antara 7 s.d. 24 tahun. ●​ Distribusi seragam (uniform) pada nilai atribut penulis dan umur. Diasumsikan ukuran tuple hasil join antara relasi Buku dan Peminjaman adalah 2 kali ukuran tuple relasi Peminjaman. Diketahui query dalam aljabar relasional sebagai berikut. Tuliskan sebuah evaluation plan untuk query tersebut dan estimasikan cost untuk menjalankan plan tersebut. Estimasi pula jumlah tuple yang akan dihasilkan. Format penulisan jawaban dalam bentuk tabel sbb: Asumsi lain: ●​ Mekanisme evaluasi ekspresi adalah pipeline (kec. dibutuhkan materialisasi) ●​ Asumsikan worst case scenario untuk operasi join jika dibutuhkan, yaitu hanya tersedia memori cukup untuk menampung 1 blok dari setiap relasi**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Query Processing · halaman fisik PDF 20 · potongan 1**Yang Dilatih.** Latih pemilihan operator, pipeline atau materialization, serta estimasi jumlah tuple. Semua key yang diperlukan join harus tetap tersedia setelah projection.

Perintah hitung cost tetap tampil sebagai teks asli. Bagian perhitungan cost numerik dilewati sesuai cakupan Anda.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan scan Buku dengan filter penulis = Andrea Hirata, lalu join hasilnya dengan Peminjaman berdasarkan bid. Secara terpisah scan Pelanggan dengan filter umur $\ge 21$, lalu join berdasarkan pid dan proyeksikan nama. Dengan buffer hanya satu blok per relasi, pilih block nested-loop sebagai plan yang selalu dapat dijalankan; tanpa ruang menyimpan hasil antara, materialisasikan sisi yang perlu dipindai ulang. Pipeline digunakan pada selection dan projection, tetapi bukan alasan menganggap semua join bebas penyimpanan sementara.

NotasiB = selection penulis=Andrea Hirata (Buku) P = selection umur>=21 (Pelanggan) J = B join Peminjaman on bid Hasil = project nama (P join J on pid)**Lihat Teks dan LaTeX**

```
B = selection penulis=Andrea Hirata (Buku)
P = selection umur>=21 (Pelanggan)
J = B join Peminjaman on bid
Hasil = project nama (P join J on pid)
```

```

```

Estimasi Buku terpilih adalah 50.000/500 = 100 tuple. Dengan tambahan asumsi peminjaman merata pada setiap bid, join awal menghasilkan 300.000/500 = 600 tuple. Umur integer 7–24 mempunyai 18 nilai; empat nilai memenuhi umur $\ge 21$. Dengan asumsi independensi umur terhadap peminjaman, join akhir sekitar $600 \times 4/18 \approx 133$ tuple sebelum eliminasi duplikat. Projection nama pada aljabar relasional memakai himpunan, sehingga jumlah nama unik tidak dapat dipastikan dari statistik ini. Cost numerik sengaja tidak dihitung sesuai scope UTS Anda.

**Google Docs · Query Optimization · butir 1 (tanpa nomor asli)Plan yang Memanfaatkan Dua Indeks**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 26. Tahun ujian tidak dicantumkan pada latihan ini.

Diketahui relasi dalam skema basisdata relasional sebuah tempat persewaan buku sebagai berikut (yang digaris bawah adalah primary key). Asumsikan: ●​ Relasi Pelanggan terdiri atas 10000 tuple yang tersimpan dalam 1000 blok. ●​ Relasi Buku terdiri atas 50000 tuple yang tersimpan dalam 5000 blok. ●​ Relasi Peminjaman terdiri atas 300000 tuple yang tersimpan dalam 15000 blok. ●​ Ada 500 orang penulis buku berbeda. ●​ Umur pelanggan bervariasi antara 7 s.d. 24 tahun. ●​ Distribusi seragam (uniform) pada nilai atribut penulis dan umur. ●​ Ukuran tuple hasil join antara relasi Buku dan Peminjaman adalah 2 kali ukuran tuple relasi Peminjaman. ●​ Terdapat primary index dengan key penulis pada relasi Buku, dengan kedalaman index = 2. ●​ Terdapat secondary index dengan key bid pada relasi Peminjaman, dengan kedalaman index = 3. Diketahui query dalam aljabar relasional sebagai berikut. Tuliskan sebuah evaluation plan yang memanfaatkan dua index yang disebutkan di atas untuk query tersebut dan estimasikan cost untuk menjalankan plan tersebut. Estimasi pula jumlah tuple yang akan dihasilkan.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Query Optimization · halaman fisik PDF 26 · potongan 1**Yang Dilatih.** Pertahankan kebutuhan hasil dan join key saat mendorong selection atau projection. Bandingkan perubahan input serta access path yang dapat digunakan.

Dokumen memakai dua bullet, bukan nomor soal. Label butir 1/2 hanya menunjukkan urutan bullet. Instruksi cost dipertahankan; perhitungannya dilewati.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan primary index penulis pada Buku untuk menemukan 100 buku Andrea Hirata secara berurutan. Untuk setiap bid hasil tersebut, lakukan indexed nested-loop lookup pada secondary index Peminjaman(bid). Dua indeks yang disyaratkan soal dengan demikian benar-benar dipakai. Scan Pelanggan dengan filter umur $\ge 21$, kemudian join hasilnya dengan hasil peminjaman pada pid; filter ini dapat dipipeline dan sisi yang perlu diulang dapat dimaterialisasi.

NotasiIndex scan Buku(penulis = Andrea Hirata) -> indexed nested-loop Peminjaman(bid) -> join selection umur>=21(Pelanggan) on pid -> project nama**Lihat Teks dan LaTeX**

```
Index scan Buku(penulis = Andrea Hirata)
  -> indexed nested-loop Peminjaman(bid)
  -> join selection umur>=21(Pelanggan) on pid
  -> project nama
```

```

```

Dengan asumsi peminjaman seragam per buku serta independen dari umur, estimasinya 100 buku, 600 tuple sesudah join pertama, dan sekitar 133 tuple sesudah join pelanggan, sebelum projection menghilangkan nama duplikat. Kedalaman indeks 2 dan 3 menentukan jalur pencarian; bukan jumlah tuple. Tidak menghitung cost numerik sesuai pengecualian scope Anda.

**Google Docs · Query Optimization · butir 2 (tanpa nomor asli)Rewrite dengan Equivalence Rules**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 26. Tahun ujian tidak dicantumkan pada latihan ini.

Diketahui relasi dalam skema basisdata relasional sebuah tempat persewaan buku sebagai berikut (yang digaris bawah adalah primary key). Asumsikan: ●​ Relasi Pelanggan terdiri atas 10000 tuple yang tersimpan dalam 1000 blok. ●​ Relasi Buku terdiri atas 50000 tuple yang tersimpan dalam 5000 blok. ●​ Relasi Peminjaman terdiri atas 300000 tuple yang tersimpan dalam 15000 blok. ●​ Ada 500 orang penulis buku berbeda. ●​ Umur pelanggan bervariasi antara 7 s.d. 24 tahun. ●​ Distribusi seragam (uniform) pada nilai atribut penulis dan umur. ●​ Ukuran tuple hasil join antara relasi Buku dan Peminjaman adalah 2 kali ukuran tuple relasi Peminjaman. ●​ Terdapat primary index dengan key penulis pada relasi Buku, dengan kedalaman index = 2. ●​ Terdapat secondary index dengan key bid pada relasi Peminjaman, dengan kedalaman index = 3. Diketahui query dalam aljabar relasional sebagai berikut. Tuliskan sebuah ekspresi aljabar relasional yang ekivalen dengan ekspresi tersebut (dengan menerapkan sejumlah equivalence rules) dan kemudian tuliskan sebuah evaluation plan berdasarkan ekspresi baru yang dihasilkan serta estimasikan cost untuk plan tersebut. Evaluation plan yang dibuat dapat menggunakan/tidak menggunakan index yang tersedia.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Query Optimization · halaman fisik PDF 26 · potongan 1**Yang Dilatih.** Pertahankan kebutuhan hasil dan join key saat mendorong selection atau projection. Bandingkan perubahan input serta access path yang dapat digunakan.

Dokumen memakai dua bullet, bukan nomor soal. Label butir 1/2 hanya menunjukkan urutan bullet. Instruksi cost dipertahankan; perhitungannya dilewati.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pisahkan selection ke relasi asal dan ubah urutan join dengan komutativitas serta asosiativitas inner join. Pertahankan bid dan pid sampai seluruh join selesai. Satu ekspresi ekuivalen dapat mengevaluasi peminjaman pelanggan berumur $\ge 21$ lebih dahulu, kemudian menggabungkannya dengan buku Andrea Hirata.

NotasiP = project pid,nama (selection umur>=21(Pelanggan)) B = project bid (selection penulis=Andrea Hirata(Buku)) Hasil = project nama ((P join Peminjaman on pid) join B on bid)**Lihat Teks dan LaTeX**

```
P = project pid,nama (selection umur>=21(Pelanggan))
B = project bid (selection penulis=Andrea Hirata(Buku))
Hasil = project nama ((P join Peminjaman on pid) join B on bid)
```

```

```

Plan fisiknya: scan/filter/project Pelanggan; join dengan Peminjaman memakai block nested-loop jika buffer terbatas; cari Buku lewat indeks penulis, lalu join berdasarkan bid. Projection awal mengurangi lebar tuple, selection mengurangi baris, dan pengurutan ulang memberi pilihan hasil antara. Ekuivalensi tidak menjamin plan ini paling cepat; statistik dan buffer menentukan pilihan fisik. Kunci join tidak boleh dibuang lebih awal. Estimasi akhir sama dengan plan sebelumnya di bawah asumsi yang sama; cost numerik tidak dihitung.

**Google Docs · SQL Performance Tuning · tanpa nomorAudit SQL Andrea Hirata**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 29. Tahun ujian tidak dicantumkan pada latihan ini.

Diketahui skema basis data sebuah aplikasi peminjaman buku online sebagai berikut. Yang diberi garis bawah adalah atribut primary key dan atribut yang dicetak miring merupakan foreign key reference yang mengacu ke atribut primary key dengan nama yang sama di tabel lain. Sebuah query SQL digunakan untuk mendapatkan informasi peminjaman buku-buku Andrea Hirata pada tahun 2010 atau pada tahun 2020. Informasi yang diperlukan adalah nama pelanggan, alamat, tanggal pinjam, dan biaya. SQLSELECT * FROM Pelanggan, Buku, Peminjaman WHERE Pelanggan.pid = Peminjaman.pid AND ​ Buku.bid = Peminjaman.bid AND ​ Buku.penulis LIKE “%Andrea%” AND ​ (YEAR(tanggal) = 2010 OR YEAR(tanggal) = 2020) **Lihat Teks dan LaTeX**

```
SELECT  * 
FROM    Pelanggan, Buku, Peminjaman  
WHERE  Pelanggan.pid = Peminjaman.pid 
AND   ​ Buku.bid = Peminjaman.bid 
AND   ​ Buku.penulis LIKE “%Andrea%” 
AND   ​ (YEAR(tanggal) = 2010 OR YEAR(tanggal) = 2020)
```

```

```

 Berikut beberapa informasi terkait: ●​ Relasi Pelanggan terdiri atas 1.000 tuple. ●​ Relasi Buku terdiri atas 5.000 tuple. ●​ Relasi Peminjaman terdiri dari 100.000 tuple. ●​ Transaksi peminjaman buku dimulai dari tahun 2001 s.d. 2020, tapi data antara tahun 2015 s.d. 2020 jauh lebih banyak dari data tahun 2001 s.d. 2014 karena perusahaan berkembang pesat pada saat itu. ●​ Terdapat hash index pada nama penulis di tabel Buku. Tuliskan dan jelaskan saran-saran SQL Performance Tuning untuk memperbaiki kinerja query SQL di atas. Di akhir jawaban, tuliskan query SQL final berdasarkan semua saran yang Anda berikan.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · SQL Performance Tuning · halaman fisik PDF 29 · potongan 1**Yang Dilatih.** Audit kolom output, predicate tanggal, kecocokan hash index, dan kesetaraan hasil. Perubahan LIKE substring menjadi equality membutuhkan asumsi nama persis; explicit JOIN sendiri tidak menjamin plan lebih cepat.

Gambar mempertahankan skema dan SQL asli. SQL di teks sumber tidak diubah menjadi jawaban tuning.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pilih hanya nama, alamat, tanggal, dan biaya sesuai kebutuhan output agar query tidak membawa seluruh kolom. Ubah filter tahun menjadi rentang tanggal setengah terbuka, sehingga batas pada kolom tanggal terlihat langsung untuk access path. Explicit JOIN dapat memperjelas predicate, tetapi implicit join yang ekuivalen dapat memperoleh plan yang sama. Hash index penulis tidak mendukung pencarian substring melalui key equality; perubahan menjadi penulis='Andrea Hirata' hanya sah jika kebutuhan bisnis memang nama persis, karena hasilnya tidak selalu setara LIKE '%Andrea%'. Pertimbangkan B-tree Peminjaman(bid,tanggal) jika plan bergerak dari buku menuju peminjaman, lalu periksa kesesuaiannya dengan workload. Distribusi data tahun 2010 dan 2020 tidak seragam, sehingga pilihan plan perlu diukur alih-alih menganggap kedua tahun sama padat.

### Query Final yang Mempertahankan Predicate Asli

SQLSELECT p.nama, p.alamat, m.tanggal, m.biaya FROM Pelanggan p JOIN Peminjaman m ON m.pid = p.pid JOIN Buku b ON b.bid = m.bid WHERE b.penulis LIKE '%Andrea%' AND ((m.tanggal >= '2010-01-01' AND m.tanggal < '2011-01-01') OR (m.tanggal >= '2020-01-01' AND m.tanggal < '2021-01-01'));**Lihat Teks dan LaTeX**

```
SELECT p.nama, p.alamat, m.tanggal, m.biaya
FROM Pelanggan p
JOIN Peminjaman m ON m.pid = p.pid
JOIN Buku b ON b.bid = m.bid
WHERE b.penulis LIKE '%Andrea%'
  AND ((m.tanggal >= '2010-01-01' AND m.tanggal < '2011-01-01')
    OR (m.tanggal >= '2020-01-01' AND m.tanggal < '2021-01-01'));
```

```

```

Jika kebutuhan disepakati sebagai nama penulis persis Andrea Hirata, ubah predicate menjadi b.penulis = 'Andrea Hirata'; barulah hash index equality pada penulis dapat dimanfaatkan. Perubahan itu bukan rewrite yang selalu ekuivalen dengan substring. Rentang tanggal memakai batas setengah terbuka agar seluruh waktu pada akhir tahun terliput. Alternatif UNION ALL sah untuk dua rentang tahun yang tidak beririsan; UNION menghapus duplikat dan dapat mengubah hasil.

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### Pilih Algoritme Join

Bundel · UTS 2017 no. 2a; UTS 2019 no. 2; slide 06

Pilih kandidat: outer kecil dengan indeks equality inner; dua input terurut equality; input equality besar tidak terurut; predicate A.x<B.x.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Jika outer kecil dan inner mempunyai indeks equality yang sesuai, indexed nested-loop menjadi kandidat karena setiap record outer dapat mencari pasangan melalui lookup. Jika kedua input sudah terurut pada join key, merge join dapat mencocokkannya sambil bergerak maju tanpa sort tambahan.

#### Penalaran

Untuk equality join besar dengan input tidak terurut, hash join menjadi kandidat kuat selama build atau partisinya dapat dikelola. Untuk predicate A.x<B.x, nested-loop atau block nested-loop menjadi pilihan umum dalam algoritme slide karena dapat menguji pertidaksamaan secara langsung.

#### Penalaran

Tidak ada kandidat yang selalu menang tanpa informasi ukuran, memory, selectivity, dan distribusi. Jelaskan kesesuaian mekanismenya terhadap kondisi soal tanpa menghitung cost I/O.

### Rewrite Tanpa Menghilangkan Key

Google Docs · Query Processing/Optimization · PDF 20,26; Bundel PDF 10

Query mencari nama pelanggan umur $\ge 21$ yang meminjam buku Andrea Hirata. Susun logical dan physical plan tanpa cost.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Mulailah dengan menyaring Pelanggan berdasarkan umur $\ge 21$ dan Buku berdasarkan penulis Andrea Hirata. Pada logical plan, hasil filter Buku di-join dengan Peminjaman melalui bid, kemudian di-join dengan hasil filter Pelanggan melalui pid, lalu nama diproyeksikan sebagai output.

#### Penalaran

Bentuk aljabarnya adalah $\pi_{nama}((\sigma_{umur \ge 21}(\text{Pelanggan})) \bowtie_{pid} (\text{Peminjaman} \bowtie_{bid} \sigma_{penulis=Andrea}(\text{Buku})))$

#### Penalaran

Projection dini dapat menyisakan {pid,nama} pada Pelanggan, {pid,bid} pada Peminjaman, dan {bid} pada Buku setelah atribut predicate selesai dipakai. Key pid dan bid harus tetap tersedia sampai join yang memerlukannya selesai; menghapusnya terlalu awal membuat plan tidak dapat dilaksanakan dengan benar.

#### Penalaran

Pada physical plan yang memakai dua indeks latihan, lakukan index scan Buku berdasarkan penulis lalu probe Peminjaman(bid) melalui indexed nested-loop untuk setiap buku hasil. Saring Pelanggan yang berumur $\ge 21$ dan lakukan equality join pada pid, misalnya dengan hash join atau nested-loop jika batas memori soal mensyaratkannya.

#### Penalaran

Projection nama dilakukan di akhir, dan DISTINCT hanya ditambahkan jika kebutuhan hasil memang memakai set semantics.

### Counterexample Equivalence

Bundel · UTS 2017/2018 no. 2c · PDF 5

Berikan data yang membantah $\pi_A(R-S)=\pi_A(R)-\pi_A(S)$

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Gunakan R={(1,a),(1,b)} dan S={(1,b)} sebagai counterexample. Pada sisi kiri, R−S menyisakan {(1,a)}, lalu proyeksi A menghasilkan {1}.

#### Penalaran

Pada sisi kanan, proyeksi A dari R maupun S sama-sama menghasilkan {1}, sehingga difference keduanya menjadi himpunan kosong. Kedua hasil berbeda, jadi persamaan tersebut tidak berlaku universal.

#### Penalaran

Penyebabnya adalah atribut B masih diperlukan untuk membedakan tuple sebelum difference, sedangkan projection dini membuang informasi itu. Satu counterexample sudah cukup untuk membantah klaim kesetaraan bagi semua data.

### Audit SQL Andrea Hirata

Google Docs · SQL Performance Tuning · PDF 29–31

Audit SELECT *, LIKE '%Andrea%', YEAR(tanggal)=2010 OR YEAR(tanggal)=2020, dengan hash index penulis.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Pilih hanya nama, alamat, tanggal, dan biaya sesuai kebutuhan output agar query tidak membawa seluruh kolom. Ubah filter tahun menjadi rentang tanggal setengah terbuka, sehingga batas pada kolom tanggal terlihat langsung untuk access path.

#### Penalaran

Explicit JOIN dapat memperjelas predicate, tetapi implicit join yang ekuivalen dapat memperoleh plan yang sama. Hash index penulis tidak mendukung pencarian substring melalui key equality; perubahan menjadi penulis='Andrea Hirata' hanya sah jika kebutuhan bisnis memang nama persis, karena hasilnya tidak selalu setara LIKE '%Andrea%'.

#### Penalaran

Pertimbangkan B-tree Peminjaman(bid,tanggal) jika plan bergerak dari buku menuju peminjaman, lalu periksa kesesuaiannya dengan workload. Distribusi data tahun 2010 dan 2020 tidak seragam, sehingga pilihan plan perlu diukur alih-alih menganggap kedua tahun sama padat.

## Soal dan Pembahasan Transaction

### Soal Asli dan Pola M5

5 Soal Bundel · 11 Soal atau Kelompok Soal Google Docs

Soal phantom phenomenon UAS 2025/2026 no. 5c(iii) ditempatkan pertama sebagai soal terbaru yang relevan. ACID dan klasifikasi schedule muncul pada ketiga UTS. Bentuk soal bergeser dari menjelaskan definisi dan membuat contoh menuju membangun atau mengklasifikasikan schedule dengan sifat tertentu. Latih graph konflik, asal nilai yang dibaca, dan posisi commit sebagai pemeriksaan terpisah; satu jawaban serializable tidak otomatis menentukan recoverable atau cascadeless.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UAS 2025/2026 · No. 5c(iii)Phantom Phenomenon**

Buka bundel · PDF 36

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2025/2026 · No. 5c(iii) · halaman fisik PDF 36 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

c. Bonus, pilih 1 iii. Jelaskan phantom phenomenon**Yang Dilatih.** Soal terbaru yang terkait materi ini; utamakan penjelasan mekanisme dan alasan, lalu gunakan soal UTS lebih lama untuk latihan penerapan.

Catatan soal ringkas UAS pada bundel, bukan naskah resmi lengkap. Cuplikan mencakup konteks bersama; hanya subsoal pada label yang dipilih.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Phantom terjadi ketika satu transaksi mengulang query dengan predicate yang sama, tetapi himpunan baris yang memenuhi predicate berubah karena transaksi lain melakukan insert/delete atau update yang memindahkan baris ke dalam/keluar rentang. Misalnya T1 menghitung AVG(IPK) untuk jurusan IF; T2 memasukkan mahasiswa IF dan commit; query IF yang diulang T1 melihat baris tambahan.

Lock pada record yang sudah ada tidak melindungi celah tempat baris baru dapat dimasukkan. Predicate/range locking pada isolasi serializable dapat melindungi himpunan/rentang tersebut; implementasi serializable berbasis mekanisme lain juga dapat mendeteksi anomali. Snapshot yang stabil mencegah query berulang melihat phantom pada snapshotnya, tetapi snapshot isolation tidak otomatis menjamin seluruh serializability. Soal terbaru ini berupa permintaan definisi singkat, sehingga contoh IF di sini adalah ilustrasi penyusun.

**UTS 2020/2021 · No. 4b(i–iii)Klasifikasi Tiga Schedule**

Buka bundel · PDF 11

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 4b(i–iii) · halaman fisik PDF 11 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Untuk masing-masing schedule berikut, tentukan apakah merupakan schedule yang serializable, cascadeless, dan/atau recoverable. Jika schedule serializable, tuliskan pula schedule serial yang ekivalen. Ry(A) dan Wy(A) menyatakan operasi yang dilakukan oleh Transaksi Ty terhadap item data A, Cy menyatakan commit transaksi Ty. Jelaskan jawaban Anda. i. R1(Y); R2(X); W2(Z); R3(Z); R3(Y); W1(Y); C1; R3(X); C3; W2(X); C2 ii. R1(X); R2(Z); R3(X); R1(Z); R2(Y); R3(Y); W1(X); C1; W2(Z); R2(X); W3(Y); W2(Y); C3; C2 iii. R1(X); W1(X); R2(X); R1(Y); W1(Y); R2(Y); W2(X); R3(X); W3(X); C1; C2; C3**Yang Dilatih.** Kerjakan tiga pemeriksaan untuk setiap schedule: graph konflik, asal write yang dibaca, dan posisi commit. Jika graph asiklik, tulis topological order sebagai bukti urutan serial ekuivalen.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

| Schedule | Serializable | Cascadeless | Recoverable |
| --- | --- | --- | --- |
| i | Tidak | Tidak | Tidak |
| ii | Tidak | Ya | Ya |
| iii | Ya: T1,T2,T3 | Tidak | Ya |

**i.** Cycle dibentuk oleh T2→T3 dari W2(Z) sebelum R3(Z), dan T3→T2 dari R3(X) sebelum W2(X). T3 juga mendahului T1 pada Y. T3 membaca Z dari T2 sebelum C2, lalu C3 sebelum C2: dirty read sekaligus tidak recoverable. Initial read X oleh T3 menuntut T3 sebelum T2 dalam serial, sedangkan read Z dari T2 menuntut T2 sebelum T3; view-serializability juga gagal.

**ii.** R3(X) sebelum W1(X) memberi T3→T1; W1(X) sebelum R2(X) memberi T1→T2; R2(Y) sebelum W3(Y) memberi T2→T3. Ada cycle. Satu read eksternal dari write adalah R2(X) yang mengambil nilai T1 setelah C1, sehingga cascadeless dan recoverable. View serial juga mustahil: initial read X T3 menuntut T3<T1, read X T2 dari T1 menuntut T1<T2, dan initial read Y T2 menuntut T2<T3.

**iii.** Semua konflik bergerak T1→T2→T3. T2 membaca X/Y dari T1 sebelum C1 dan T3 membaca X dari T2 sebelum C2, sehingga tidak cascadeless. Namun C1<C2<C3 memenuhi seluruh ketergantungan commit, sehingga recoverable. Ini contoh bahwa dirty read tidak otomatis berarti tidak recoverable.

**UTS 2019/2020 · No. 3aACID pada Kasus Nonperbankan**

Buka bundel · PDF 8

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 3a · halaman fisik PDF 8 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Sebutkan dan jelaskan 4 properti yang harus dipenuhi oleh transaksi. Lengkapi dengan contoh penerapan keempat properti tersebut pada sebuah transaksi di dunia nyata (tidak boleh berhubungan dengan perbankan).**Yang Dilatih.** Larangan contoh perbankan berarti Anda perlu menyiapkan kasus reservasi, pembelian, atau inventori. Gunakan kasus yang cukup kaya untuk memperlihatkan kegagalan parsial dan perebutan data.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pada reservasi kursi, atomicity memastikan pengurangan stok dan pembuatan tiket berhasil bersama atau dibatalkan bersama. Consistency menjaga aturan seperti stok tidak negatif dan tiket sesuai dengan kursi yang tersedia. Isolation mengatur dua pemesan kursi terakhir agar interaksi mereka tidak menghasilkan dua tiket yang tidak sah. Durability menjaga tiket yang telah commit agar bertahan setelah crash sesuai jaminan sistem. Consistency logika bisnis tidak dapat dijamin DBMS sepenuhnya karena aplikasi harus menyatakan aturan yang benar melalui program dan constraint. DBMS tidak otomatis mengetahui semua ketentuan reservasi hanya dari keberadaan tabel.

**UTS 2019/2020 · No. 3c(i–iii)Membangun Schedule dengan Sifat Tertentu**

Buka bundel · PDF 8

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 3c(i–iii) · halaman fisik PDF 8 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Berikut ini adalah schedule serial hasil eksekusi transaksi T1, T2, dan T3. In(A) pada schedule berarti eksekusi instruksi I oleh Transaksi Tn terhadap item data A. R1(X); W1(X); R1(Y); W1(Y); C1; R2(X); R2(Y); W2(X); C2; R3(X); W3(X); C3 Berikan contoh schedule hasil eksekusi konkuren transaksi-transaksi tersebut yang memenuhi karakteristik berikut (secara terpisah). Berikan alasan mengapa schedule masuk ke kelompok itu. i. Schedule yang serializable dan recoverable. Sebutkan juga apakah schedule tersebut cascadeless. ii. Schedule yang serializable tapi tidak recoverable. iii. Schedule yang tidak serializable.**Yang Dilatih.** Soal meminta Anda membangun contoh, bukan hanya mengklasifikasikan schedule yang disediakan. Susun urutan read/write untuk mengendalikan edge, lalu atur posisi commit untuk mengendalikan recoverability.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Setiap contoh di bawah mempertahankan urutan operasi lokal ketiga transaksi pada soal.

### i. Serializable dan Recoverable

NotasiR1(X);W1(X);R1(Y);W1(Y);C1; R2(X);R2(Y);W2(X);R3(X);C2;W3(X);C3;**Lihat Teks dan LaTeX**

```
R1(X);W1(X);R1(Y);W1(Y);C1;
R2(X);R2(Y);W2(X);R3(X);C2;W3(X);C3;
```

```

```

Graph T1→T2, T1→T3, T2→T3 asiklik, sehingga ekuivalen urutan T1,T2,T3. T2 membaca X/Y dari T1 setelah C1; T3 membaca X dari T2 sebelum C2, sehingga schedule tidak cascadeless. Namun C1 mendahului C2 dan C2 mendahului C3, sehingga seluruh ketergantungan commit terpenuhi dan schedule recoverable. T2 dan T3 berinterleaving.

### ii. Serializable tetapi Tidak Recoverable

NotasiR1(X);W1(X);R1(Y);W1(Y); R2(X);R2(Y);W2(X);C2;C1; R3(X);W3(X);C3;**Lihat Teks dan LaTeX**

```
R1(X);W1(X);R1(Y);W1(Y);
R2(X);R2(Y);W2(X);C2;C1;
R3(X);W3(X);C3;
```

```

```

Semua konflik tetap T1→T2→T3. T2 membaca X/Y dari T1 lalu C2 sebelum C1, sehingga tidak recoverable dan tidak cascadeless.

### iii. Tidak Serializable

NotasiR1(X);R2(X);W1(X);R1(Y);W1(Y); R2(Y);W2(X);C1;C2;R3(X);W3(X);C3;**Lihat Teks dan LaTeX**

```
R1(X);R2(X);W1(X);R1(Y);W1(Y);
R2(Y);W2(X);C1;C2;R3(X);W3(X);C3;
```

```

```

R2(X) sebelum W1(X) memberi T2→T1, sedangkan W1(X) sebelum W2(X) memberi T1→T2. Selain cycle konflik, R1(X) dan R2(X) sama-sama membaca nilai awal X padahal kedua transaksi menulis X; tidak ada urutan serial yang mempertahankan kedua initial read. Jadi schedule juga tidak view-serializable.

**UTS 2017/2018 · No. 3bSerial, Serializable, Cascadeless, Recoverable**

Buka bundel · PDF 5, 6

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2017/2018 · No. 3b · halaman fisik PDF 5 · potongan 1UTS 2017/2018 · No. 3b · halaman fisik PDF 6 · potongan 2**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Berikan penjelasan apa yang dimaksud dengan schedule serial, serializable, cascadeless, recoverable. Lengkapi penjelasan Anda dengan contoh schedule untuk ketiga transaksi berikut.**Yang Dilatih.** Pertahankan urutan internal setiap transaksi pada tabel asli saat membuat contoh. Uji konflik untuk serializability dan reads-from/commit untuk dua sifat recovery secara terpisah.

Tabel transaksi berlanjut dari PDF 5 ke PDF 6; kedua potongan disertakan agar urutan setiap transaksi tidak hilang.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Serial:** seluruh operasi satu transaksi selesai sebelum transaksi berikutnya dimulai. **Serializable:** interleaving mempunyai efek ekuivalen dengan suatu urutan serial; untuk conflict serializability, precedence graph harus asiklik. **Cascadeless:** read dari transaksi lain dilakukan setelah penulis commit. **Recoverable:** pembaca tidak commit sebelum transaksi yang tulisannya ia baca commit.

Untuk menjaga operasi transaksi persis seperti tabel sumber, tulis P1,P2,P3 sebagai seluruh operasi masing-masing transaksi dalam urutan aslinya. Contoh serial sekaligus serializable/cascadeless/recoverable adalah P1;C1;P2;C2;P3;C3. Untuk contoh konkuren yang tetap cascadeless, geser read pada item yang tidak berkonflik ke dalam transaksi lain; untuk item yang dibaca dari writer, tetap tempatkan Cwriter sebelum read. Contoh recoverable yang tidak cascadeless dapat dibangun dengan membiarkan read mengambil write belum commit, lalu menaruh Cwriter sebelum Creader.

Contoh konkret dengan notasi operasi transaksi yang diberikan tersedia pada soal UTS 2019/2020 no. 3c dan UTS 2020/2021 no. 4b di bank ini; kriteria diperiksa terpisah agar serializability tidak tertukar dengan posisi commit.

### Contoh dengan Seluruh Operasi Asli

Berikut contoh serial T1,T3,T2:

NotasiR1(X);R1(Z);W1(X);C1; R3(X);R3(Y);W3(Y);C3; R2(Z);R2(Y);W2(Z);W2(Y);C2;**Lihat Teks dan LaTeX**

```
R1(X);R1(Z);W1(X);C1;
R3(X);R3(Y);W3(Y);C3;
R2(Z);R2(Y);W2(Z);W2(Y);C2;
```

```

```

Berikut interleaving yang conflict-serializable, cascadeless, dan recoverable:

NotasiR1(X);R2(Z);R1(Z);R3(X);R3(Y);W1(X);C1; W3(Y);C3;R2(Y);W2(Z);W2(Y);C2;**Lihat Teks dan LaTeX**

```
R1(X);R2(Z);R1(Z);R3(X);R3(Y);W1(X);C1;
W3(Y);C3;R2(Y);W2(Z);W2(Y);C2;
```

```

```

Edge T3→T1 pada X, T1→T2 pada Z, dan T3→T2 pada Y memberi urutan serial T3,T1,T2. T2 membaca Y setelah C3. Contoh recoverable yang tidak cascadeless diperoleh dengan memindahkan commit ke akhir sebagai berikut:

NotasiR1(X);R2(Z);R1(Z);R3(X);R3(Y);W1(X); W3(Y);R2(Y);W2(Z);W2(Y);C1;C3;C2;**Lihat Teks dan LaTeX**

```
R1(X);R2(Z);R1(Z);R3(X);R3(Y);W1(X);
W3(Y);R2(Y);W2(Z);W2(Y);C1;C3;C2;
```

```

```

R2(Y) membaca write T3 sebelum C3, tetapi C3 tetap mendahului C2. Graph read/write tidak berubah, sehingga tetap serializable. Seluruh contoh mempertahankan urutan operasi lokal pada tabel sumber.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Transactions · No. 1Tanggung Jawab ACID**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 32. Tahun ujian tidak dicantumkan pada latihan ini.

Terpenuhinya seluruh properti dari transaksi (ACID Property) merupakan tanggung jawab DBMS sepenuhnya. true false**Yang Dilatih.** Bedakan jaminan yang diberikan mekanisme DBMS dari kewajiban aplikasi menyatakan aturan bisnis yang benar.

Kata true/false atau True dipertahankan sebagaimana muncul dalam latihan; keberadaannya tidak dianggap sebagai kunci yang telah diverifikasi.

Pilih Semua Jawaban yang Tepat1. true2. false

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | DBMS tidak dapat menjamin seluruh aturan consistency bisnis yang tidak dinyatakan aplikasi. |
| 2 | Pilih | Program transaksi, constraint, dan DBMS berbagi tanggung jawab menjaga consistency. |

**Google Docs · Transactions · No. 2Mengenali Durability**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 32. Tahun ujian tidak dicantumkan pada latihan ini.

Properti transaksi mana yang dideskripsikan oleh kalimat berikut ini? Semua perubahan yang dilakukan terhadap basis data oleh sebuah transaksi yang commit harus bertahan di basis data dan tidak boleh hilang seandainya terjadi kegagalan sistem a.​ Atomicity b.​ Consistency c.​ Isolation d.​ Durability**Yang Dilatih.** Bedakan jaminan yang diberikan mekanisme DBMS dari kewajiban aplikasi menyatakan aturan bisnis yang benar.

Kata true/false atau True dipertahankan sebagaimana muncul dalam latihan; keberadaannya tidak dianggap sebagai kunci yang telah diverifikasi.

Pilih Semua Jawaban yang Tepat1. Atomicity2. Consistency3. Isolation4. Durability

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Mengatur semua-atau-tidak-sama-sekali. |
| 2 | Jangan pilih | Mengatur pemeliharaan invariant. |
| 3 | Jangan pilih | Mengatur interaksi transaksi konkuren. |
| 4 | Pilih | Perubahan transaksi commit bertahan setelah kegagalan sesuai jaminan recovery. |

**Google Docs · Transactions · No. 3Makna Isolation**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 32. Tahun ujian tidak dicantumkan pada latihan ini.

Properti isolation dari transaksi pada basis data memberikan kesan seolah-olah hanya ada 1 transaksi yang berjalan di dalam sistem meskipun pada saat itu ada sejumlah transaksi yang sedang berjalan secara bersama-sama True**Yang Dilatih.** Bedakan jaminan yang diberikan mekanisme DBMS dari kewajiban aplikasi menyatakan aturan bisnis yang benar.

Kata true/false atau True dipertahankan sebagaimana muncul dalam latihan; keberadaannya tidak dianggap sebagai kunci yang telah diverifikasi.

Pilih Semua Jawaban yang Tepat1. True2. False

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Ini pengertian isolation pada model serializable yang dipakai soal. Tingkat isolasi lebih lemah dapat mengizinkan fenomena tertentu. |
| 2 | Jangan pilih | Pernyataan tersebut benar dalam model ideal kuliah; jawaban ini tidak dipilih. |

**Google Docs · Transactions · No. 4Konsistensi dan Conflict Equivalence**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 32, 33. Tahun ujian tidak dicantumkan pada latihan ini.

 Diketahui schedule transaksi sebagai berikut. T1T2 1 2 3 4 5 6 7 read(X) X := X – 100 write(X) read(X) temp := X * 0.2 X := X – temp write(X) 8 9 10 11 12 13 read(Y) Y := Y + 100 write(Y) read(Y) Y := Y + temp write(Y) Jika pada kondisi awal nilai X = 1000 dan Y = 2000 serta kondisi konsisten dinyatakan sebagai X + Y = 3000, manakah pernyataan yang benar terkait schedule konkuren di atas? a.​ Schedule di atas tidak menjaga konsistensi basis data. b.​ Schedule di atas conflict equivalent dengan schedule serial T1 -> T2. c.​ Schedule di atas conflict equivalent dengan schedule serial T2 -> T1. d.​ Schedule di atas tidak conflict serializable. **Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Transactions · halaman fisik PDF 32 · potongan 1Google Docs · Transactions · halaman fisik PDF 33 · potongan 2**Yang Dilatih.** Telusuri operasi sesuai kolom transaksi pada gambar, lalu periksa perubahan nilai dan pasangan konflik. Kesamaan nilai akhir pada satu input saja belum membuktikan conflict equivalence.

Pilih Semua Jawaban yang Tepat1. Schedule di atas tidak menjaga konsistensi basis data2. Schedule di atas conflict equivalent dengan schedule serial T1 -> T23. Schedule di atas conflict equivalent dengan schedule serial T2 -> T14. Schedule di atas tidak conflict serializable

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | T1 mengubah X menjadi 900; T2 memindahkan 180 sehingga X=720. T1 menambah Y menjadi 2100, lalu T2 menjadi 2280. Jumlah akhir tetap 3000. |
| 2 | Pilih | Pada X dan Y, semua konflik antartransaksi bergerak T1→T2. Urutan komputasi lokal tidak menambah konflik database. |
| 3 | Jangan pilih | Berlawanan dengan edge yang muncul pada kedua item. |
| 4 | Jangan pilih | Graph asiklik, sehingga conflict-serializable. |

**Google Docs · Transactions · 5 (subsoal 1–3)Konsistensi A=0 atau B=0**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 33, 34. Tahun ujian tidak dicantumkan pada latihan ini.

Diberikan 2 transaksi berikut ini: T1: read(A); T2: read(B); read(B); read(A); if A=0 then B := B+1; if B=0 then A := A+1; write(B); write(A) Consistency requirement yang harus dipenuhi adalah A=0 or B=0, dengan nilai awal A = B = 0 (sebelum kedua transaksi dijalankan). Perlihatkan bahwa setiap eksekusi serial dari kedua transaksi tersebut akan selalu menjaga konsistensi basis data. Berikan satu contoh schedule eksekusi konkuren kedua transaksi tersebut yang tidak serializable. Jelaskan jawaban Anda. Apakah dimungkinkan eksekusi konkuren kedua transaksi tersebut menghasilkan serializable schedule?**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Transactions · halaman fisik PDF 33 · potongan 1**Yang Dilatih.** Bandingkan urutan serial dengan interleaving yang membuat kedua kondisi memakai nilai awal. Jelaskan apakah transaksi selesai menghasilkan state yang masih memenuhi constraint.

Subsoal 1–3 pada halaman berikutnya tetap bagian dari Transactions no. 5; nomor lokal tidak diperlakukan sebagai soal utama baru.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pada urutan serial T1 lalu T2, T1 melihat A=0 dan menaikkan B menjadi 1. T2 kemudian melihat B=1 sehingga tidak menaikkan A; hasilnya A=0,B=1. Pada urutan T2 lalu T1, hasilnya A=1,B=0. Keduanya memenuhi A=0 atau B=0.

NotasiR1(A); R1(B); R2(B); R2(A); W1(B); W2(A);**Lihat Teks dan LaTeX**

```
R1(A); R1(B); R2(B); R2(A); W1(B); W2(A);
```

```

```

Pada interleaving ini, kedua transaksi membaca nilai awal nol sebelum salah satunya menulis. T1 menulis B=1 dan T2 menulis A=1; invariant gagal. R1(A) sebelum W2(A) memberi T1→T2, sedangkan R2(B) sebelum W1(B) memberi T2→T1, sehingga terdapat cycle. Eksekusi konkuren yang serializable juga mungkin:

NotasiR1(A); R1(B); W1(B); R2(B); R2(A); W2(A);**Lihat Teks dan LaTeX**

```
R1(A); R1(B); W1(B); R2(B); R2(A); W2(A);
```

```

```

T2 mulai sebelum T1 harus dianggap selesai/commit, tetapi seluruh konflik mempunyai arah T1→T2. Nilai akhir A=0,B=1. Jika commit perlu dicantumkan, C1 dapat diletakkan setelah R2(B), dan C2 setelah W2(A); contoh ini conflict-serializable tetapi dirty read dapat terjadi, sehingga serializability sendiri tidak menjamin cascadeless.

**Google Docs · Transactions 2 · No. 1Schedule dengan Cycle dan Dirty Read**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 36. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut ini adalah schedule hasil eksekusi 3 buah transaksi secara konkuren. Pada schedule Ry(A) dan Wy(A) menyatakan operasi yang dilakukan oleh transaksi Ty terhadap item data A, Cy menyatakan commit transaksi Ty. R1(X); R3(Y); R3(X); W3(Y); R2(Y); R1(Y); W3(X); R2(X); C1; C2; C3; Sebutkan apakah schedule tersebut: serializable, recoverable, dan cascadeless dan jelaskan.**Yang Dilatih.** Untuk schedule, tentukan edge konflik dan reads-from terlebih dahulu, lalu uji posisi commit secara terpisah. Untuk pilihan pernyataan, jelaskan jaminan yang benar-benar diminta definisinya.

Jawaban yang sudah ada di Google Docs tidak diperlakukan sebagai kunci resmi. Gunakan definisi dan asumsi pada pembahasan yang telah diaudit.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pada item X, R1(X) sebelum W3(X) memberi edge T1→T3, dan W3(X) sebelum R2(X) memberi edge T3→T2. Pada Y, W3(Y) sebelum read T1 dan T2 memberi edge T3→T1 serta T3→T2. Cycle T1↔T3 berarti schedule tidak conflict-serializable. Selanjutnya, R1(Y), R2(Y), dan R2(X) membaca tulisan T3 sebelum C3, sehingga schedule tidak cascadeless. Karena C1 dan C2 juga mendahului C3, pembaca commit sebelum sumbernya dan schedule tidak recoverable. Untuk view serializability, read awal X oleh T1 menuntut T1 sebelum T3, tetapi read Y dari T3 menuntut T3 sebelum T1. Batas ini bertentangan, sehingga schedule juga tidak view-serializable; kesimpulan tersebut diperoleh dari syarat view secara terpisah.

**Google Docs · Transactions 2 · No. 2Schedule Asiklik dan Cascadeless**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 36. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut ini adalah schedule hasil eksekusi 3 buah transaksi secara konkuren. Pada schedule Ry(A) dan Wy(A) menyatakan operasi yang dilakukan oleh transaksi Ty terhadap item data A, Cy menyatakan commit transaksi Ty. R1(X); R2(Z); R1(Z); R3(X); R3(Y); W1(X); C1; W3(Y); C3; R2(Y); W2(Z); W2(Y); C2; Sebutkan apakah schedule tersebut: serializable, recoverable, dan cascadeless dan jelaskan.**Yang Dilatih.** Untuk schedule, tentukan edge konflik dan reads-from terlebih dahulu, lalu uji posisi commit secara terpisah. Untuk pilihan pernyataan, jelaskan jaminan yang benar-benar diminta definisinya.

Jawaban yang sudah ada di Google Docs tidak diperlakukan sebagai kunci resmi. Gunakan definisi dan asumsi pada pembahasan yang telah diaudit.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Konflik pada X memberi edge T3→T1, konflik pada Z memberi T1→T2, dan konflik pada Y memberi T3→T2. Semua batas dapat dipenuhi oleh urutan serial T3,T1,T2 karena tidak ada cycle. Pembacaan eksternal T2 pada Y mengambil nilai dari T3 setelah C3, sehingga ketergantungan tersebut memenuhi cascadeless dan recoverable. Walaupun C1 muncul sebelum C3 dalam schedule, hal itu tidak membatalkan urutan serial ekuivalennya. Conflict serializability ditentukan oleh batas urutan operasi yang berkonflik, sehingga urutan commit pada schedule umum tidak harus sama dengan urutan serial ekuivalen.

**Google Docs · Transactions 2 · No. 3Serializable tetapi Tidak Recoverable**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 37. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut ini adalah schedule hasil eksekusi 3 buah transaksi secara konkuren. Pada schedule Ry(A) dan Wy(A) menyatakan operasi yang dilakukan oleh transaksi Ty terhadap item data A, Cy menyatakan commit transaksi Ty. R1(X); R2(Z); R1(Z); R3(X); R3(Y); W1(X); W3(Y); R2(Y); W2(Z); W2(Y); C1; C2; C3; Sebutkan apakah schedule tersebut: serializable, recoverable, dan cascadeless dan jelaskan.**Yang Dilatih.** Untuk schedule, tentukan edge konflik dan reads-from terlebih dahulu, lalu uji posisi commit secara terpisah. Untuk pilihan pernyataan, jelaskan jaminan yang benar-benar diminta definisinya.

Jawaban yang sudah ada di Google Docs tidak diperlakukan sebagai kunci resmi. Gunakan definisi dan asumsi pada pembahasan yang telah diaudit.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Memindahkan commit tanpa mengubah urutan read dan write tidak mengubah precedence graph. Karena itu, schedule tetap conflict-serializable dengan urutan serial T3,T1,T2. Namun, R2(Y) kini membaca tulisan T3 sebelum C3, sehingga muncul dirty read dan cascadeless tidak terpenuhi. Karena C2 juga terjadi sebelum C3, T2 commit sebelum transaksi sumbernya, sehingga recoverability ikut gagal. Contoh ini menunjukkan bahwa serializability dan kemampuan recovery menjawab pertanyaan berbeda; graph konflik saja tidak menentukan keduanya.

**Google Docs · Transactions 2 · No. 4Recoverable tetapi Tidak Cascadeless**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 37, 38. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut ini adalah schedule hasil eksekusi 2 buah transaksi secara konkuren. Pada schedule Ry(A) dan Wy(A) menyatakan operasi yang dilakukan oleh transaksi Ty terhadap item data A, Cy menyatakan commit transaksi Ty. R1(Z); W1(Y); R2(Y); W2(X); W1(X); W2(X); C1; C2; Sebutkan apakah schedule tersebut: serializable, recoverable, dan cascadeless dan jelaskan.**Yang Dilatih.** Untuk schedule, tentukan edge konflik dan reads-from terlebih dahulu, lalu uji posisi commit secara terpisah. Untuk pilihan pernyataan, jelaskan jaminan yang benar-benar diminta definisinya.

Jawaban yang sudah ada di Google Docs tidak diperlakukan sebagai kunci resmi. Gunakan definisi dan asumsi pada pembahasan yang telah diaudit.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Schedule **tidak conflict-serializable**: W2(X) sebelum W1(X) memberi T2→T1, sedangkan W1(X) sebelum W2(X) terakhir memberi T1→T2. Namun schedule **view-serializable** dengan urutan T1,T2. R1(Z) tetap membaca nilai awal, R2(Y) tetap membaca tulisan T1, dan final writer X serta Y tetap T2 dan T1. Blind write pada X membuat perbedaan ini mungkin. Karena itu, jawaban untuk kata serializable perlu menyebut kriteria yang dipakai.

R2(Y) terjadi sebelum C1 sehingga schedule tidak cascadeless. Akan tetapi C1 mendahului C2, sehingga pembaca T2 baru commit setelah penulis T1 commit dan schedule recoverable. Write-write pada X memengaruhi graph konflik, tetapi recoverability yang diminta di sini ditentukan ketergantungan read, bukan urutan seluruh write.

**Google Docs · Transactions 2 · No. 5Masalah Tanpa Concurrency Control**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 38. Tahun ujian tidak dicantumkan pada latihan ini.

Di antara masalah yang harus dicegah saat eksekusi transaksi adalah: (1) dirty read, (2) lost update, (3) transaction failure, dan (4) inconsistent database state. Apabila dua transaksi T1 dan T2 yang berjalan secara konkuren dan melakukan perubahan terhadap item data yang sama dieksekusi tanpa menggunakan mekanisme kontrol konkurensi, maka masalah yang dapat muncul adalah: a.​ (1), (2), dan (3) b.​ (3) dan (4) c.​ (1) dan (2) d.​ (1), (2), dan (4)**Yang Dilatih.** Untuk schedule, tentukan edge konflik dan reads-from terlebih dahulu, lalu uji posisi commit secara terpisah. Untuk pilihan pernyataan, jelaskan jaminan yang benar-benar diminta definisinya.

Jawaban yang sudah ada di Google Docs tidak diperlakukan sebagai kunci resmi. Gunakan definisi dan asumsi pada pembahasan yang telah diaudit.

Pilih Semua Jawaban yang Tepat1. a. (1), (2), dan (3)2. b. (3) dan (4)3. c. (1) dan (2)4. d. (1), (2), dan (4)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Transaction failure bukan fenomena yang dapat dicegah seluruhnya oleh concurrency control. |
| 2 | Jangan pilih | Mengabaikan dirty read dan lost update serta memasukkan failure. |
| 3 | Jangan pilih | Benar tetapi belum lengkap karena state tidak konsisten juga dapat muncul. |
| 4 | Pilih | Tanpa concurrency control, dirty read, lost update, serta pelanggaran consistency akibat interleaving dapat muncul. |

**Google Docs · Transactions 2 · No. 6Isolation Level SQL-92**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 38. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan tentang level konsistensi yang didefinisikan pada SQL-92 berikut ini benar, kecuali: a.​ Serializable: seluruh transaksi dijalankan secara serial untuk memastikan terjaganya properti isolation. b.​ Repeatable read: hanya data yang sudah committed yang dapat dibaca dan hasil pembacaan sebuah item selalu sama. Memungkinkan terjadinya phantom phenomena. c.​ Read committed: hanya data yang sudah committed yang dapat dibaca. Jika sebuah item data dibaca beberapa kali, nilai yang diperoleh mungkin tidak sama. d.​ Read uncommitted: data yang belum committed tetap boleh dibaca.**Yang Dilatih.** Untuk schedule, tentukan edge konflik dan reads-from terlebih dahulu, lalu uji posisi commit secara terpisah. Untuk pilihan pernyataan, jelaskan jaminan yang benar-benar diminta definisinya.

Jawaban yang sudah ada di Google Docs tidak diperlakukan sebagai kunci resmi. Gunakan definisi dan asumsi pada pembahasan yang telah diaudit.

Pilih Semua Jawaban yang Tepat1. a. Serializable: seluruh transaksi dijalankan secara serial untuk memastikan terjaganya properti isolation2. b. Repeatable read: hanya data yang sudah committed yang dapat dibaca dan hasil pembacaan sebuah item selalu sama. Memungkinkan terjadinya phantom phenomena3. c. Read committed: hanya data yang sudah committed yang dapat dibaca. Jika sebuah item data dibaca beberapa kali, nilai yang diperoleh mungkin tidak sama4. d. Read uncommitted: data yang belum committed tetap boleh dibaca

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Ini pernyataan yang salah: serializable mengharuskan hasil ekuivalen dengan eksekusi serial; transaksi tetap boleh berinterleaving. |
| 2 | Jangan pilih | Sesuai klasifikasi fenomena SQL-92 pada kuliah; perilaku implementasi produk dapat lebih kuat. |
| 3 | Jangan pilih | Mencegah dirty read, tetapi tidak selalu nonrepeatable read. |
| 4 | Jangan pilih | Level ini mengizinkan dirty read pada model standar yang dibahas. |

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### ACID di Luar Perbankan

Bundel · UTS 2019 no. 3a–b · PDF 8; 2020 no. 4a · PDF 11

Jelaskan ACID pada reservasi kursi dan sifat yang tidak bisa dijamin DBMS sepenuhnya.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Pada reservasi kursi, atomicity memastikan pengurangan stok dan pembuatan tiket berhasil bersama atau dibatalkan bersama. Consistency menjaga aturan seperti stok tidak negatif dan tiket sesuai dengan kursi yang tersedia.

#### Penalaran

Isolation mengatur dua pemesan kursi terakhir agar interaksi mereka tidak menghasilkan dua tiket yang tidak sah. Durability menjaga tiket yang telah commit agar bertahan setelah crash sesuai jaminan sistem.

#### Penalaran

Consistency logika bisnis tidak dapat dijamin DBMS sepenuhnya karena aplikasi harus menyatakan aturan yang benar melalui program dan constraint. DBMS tidak otomatis mengetahui semua ketentuan reservasi hanya dari keberadaan tabel.

### Schedule A: Tiga Uji Terpisah

Google Docs · Transactions 2 no. 1

R1(X); R3(Y); R3(X); W3(Y); R2(Y); R1(Y); W3(X); R2(X); C1; C2; C3Tentukan conflict serializable, recoverable, cascadeless.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Pada item X, R1(X) sebelum W3(X) memberi edge T1→T3, dan W3(X) sebelum R2(X) memberi edge T3→T2. Pada Y, W3(Y) sebelum read T1 dan T2 memberi edge T3→T1 serta T3→T2.

#### Penalaran

Cycle T1↔T3 berarti schedule tidak conflict-serializable. Selanjutnya, R1(Y), R2(Y), dan R2(X) membaca tulisan T3 sebelum C3, sehingga schedule tidak cascadeless.

#### Penalaran

Karena C1 dan C2 juga mendahului C3, pembaca commit sebelum sumbernya dan schedule tidak recoverable. Untuk view serializability, read awal X oleh T1 menuntut T1 sebelum T3, tetapi read Y dari T3 menuntut T3 sebelum T1.

#### Penalaran

Batas ini bertentangan, sehingga schedule juga tidak view-serializable; kesimpulan tersebut diperoleh dari syarat view secara terpisah.

### Schedule B: Cari Urutan Serial

Google Docs · Transactions 2 no. 2

R1(X); R2(Z); R1(Z); R3(X); R3(Y); W1(X); C1; W3(Y); C3; R2(Y); W2(Z); W2(Y); C2

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Konflik pada X memberi edge T3→T1, konflik pada Z memberi T1→T2, dan konflik pada Y memberi T3→T2. Semua batas dapat dipenuhi oleh urutan serial T3,T1,T2 karena tidak ada cycle.

#### Penalaran

Pembacaan eksternal T2 pada Y mengambil nilai dari T3 setelah C3, sehingga ketergantungan tersebut memenuhi cascadeless dan recoverable. Walaupun C1 muncul sebelum C3 dalam schedule, hal itu tidak membatalkan urutan serial ekuivalennya.

#### Penalaran

Conflict serializability ditentukan oleh batas urutan operasi yang berkonflik, sehingga urutan commit pada schedule umum tidak harus sama dengan urutan serial ekuivalen.

### Schedule C: Serializable tetapi Tidak Recoverable

Google Docs · Transactions 2 no. 3

Gunakan Schedule B, tetapi pindahkan C1; C2; C3 ke akhir dan R2(Y) sebelum C3Apa yang berubah?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Memindahkan commit tanpa mengubah urutan read dan write tidak mengubah precedence graph. Karena itu, schedule tetap conflict-serializable dengan urutan serial T3,T1,T2.

#### Penalaran

Namun, R2(Y) kini membaca tulisan T3 sebelum C3, sehingga muncul dirty read dan cascadeless tidak terpenuhi. Karena C2 juga terjadi sebelum C3, T2 commit sebelum transaksi sumbernya, sehingga recoverability ikut gagal.

#### Penalaran

Contoh ini menunjukkan bahwa serializability dan kemampuan recovery menjawab pertanyaan berbeda; graph konflik saja tidak menentukan keduanya.

### View Lebih Luas daripada Conflict

Slide 09 halaman 23–29 · contoh pedagogis blind write

W1(X); W2(X); W1(X)Mengapa cycle tidak cukup untuk membantah view serializability?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Pada W1(X); W2(X); W1(X), konflik write membentuk edge T1→T2 dan T2→T1Cycle tersebut menolak conflict serializability.

#### Penalaran

Namun, schedule tidak mempunyai read, sehingga syarat view tentang nilai awal dan reads-from tidak menambah batas. Final writer X adalah T1, dan urutan serial T2 lalu T1 mempertahankan final writer tersebut.

#### Penalaran

Dengan demikian, schedule view-serializable walaupun tidak conflict-serializable. Gunakan preset Blind Write pada simulator untuk membandingkan kedua jenis pemeriksaan secara langsung.

## Soal dan Pembahasan Concurrency Control: Lock-Based Protocol

### Soal Asli dan Pola M6

5 Soal Bundel · 8 Soal atau Kelompok Soal Google Docs

Dahulukan bonus UAS 2025/2026 no. 5c(i) tentang escalation dan 5c(ii) tentang tree protocol; lanjutkan trace lengkap dari UTS 2020/2021. Soal lock-based concurrency muncul pada ketiga UTS. Automatic acquisition muncul pada UTS 2019/2020 dan 2020/2021, sedangkan multiple granularity muncul pada UTS 2017/2018 serta 2020/2021. Tree protocol muncul pada UTS 2020/2021. Utamakan trace request/grant/wait dan backlog, kemudian aturan umur untuk prevention, serta compatibility ancestor untuk granularity. Soal UAS tentang timestamp, validation, atau multiversion tidak dijadikan pengganti materi lock-based Anda.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UAS 2025/2026 · No. 5c(i)Lock-Granularity Escalation**

Buka bundel · PDF 36

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2025/2026 · No. 5c(i) · halaman fisik PDF 36 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

c. Bonus, pilih 1 i. Jelasin lock-granularity escalation**Yang Dilatih.** Soal terbaru yang terkait materi ini; utamakan penjelasan mekanisme dan alasan, lalu gunakan soal UTS lebih lama untuk latihan penerapan.

Catatan soal ringkas UAS pada bundel, bukan naskah resmi lengkap. Cuplikan mencakup konteks bersama; hanya subsoal pada label yang dipilih.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Lock-granularity escalation mengganti banyak lock kecil pada descendant dengan satu lock lebih besar pada ancestor, misalnya ribuan S(record) menjadi S(table). Tujuannya mengurangi ruang lock table dan biaya pengelolaan. Jika sebagian record ditulis dan seluruh tabel dibaca, SIX(table) dapat menjadi mode yang sesuai; jika seluruh lingkup perlu eksklusif, minta X(table).

Minta lock ancestor yang mencakup hak lama dan tunggu sampai grant diperoleh sebelum melepas descendant yang digantikannya. Intention locks pada ancestor di atasnya tetap harus benar. Escalation dapat tertahan oleh transaksi lain karena lock coarse mengurangi concurrency. Pada 2PL, jangan melepas lock kecil dahulu lalu meminta lock besar; langkah itu dapat melanggar fase growing/shrinking dan membuka celah perlindungan.

**UAS 2025/2026 · No. 5c(ii)Tree Protocol Mencegah Deadlock**

Buka bundel · PDF 36

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2025/2026 · No. 5c(ii) · halaman fisik PDF 36 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

c. Bonus, pilih 1 ii. Jelaskan tree protocol mencegah deadlock**Yang Dilatih.** Soal terbaru yang terkait materi ini; utamakan penjelasan mekanisme dan alasan, lalu gunakan soal UTS lebih lama untuk latihan penerapan.

Catatan soal ringkas UAS pada bundel, bukan naskah resmi lengkap. Cuplikan mencakup konteks bersama; hanya subsoal pada label yang dipilih.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Tree protocol mengatur perolehan lock mengikuti parent-child: lock pertama boleh pada node mana pun; setiap lock berikutnya hanya boleh diperoleh jika transaksi masih memegang lock parent-nya. Lock dapat dilepas lebih awal, tetapi node yang telah dilepas tidak boleh dikunci lagi. Pada varian kuliah semua lock adalah exclusive.

Untuk mendapat node yang sama, transaksi-transaksi harus melewati jalur parent yang sama, kecuali node itu adalah lock pertama. Urutan kepemilikan pada jalur ini tidak dapat dibalik lagi dengan kembali mengunci node yang dilepas. Karena itu, ketergantungan tunggu tidak dapat membentuk cycle. Aturan parent dan larangan relock bersama-sama yang memberi jaminan; sekadar menyimpan data sebagai tree belum cukup. Protokol menjamin conflict serializability dan bebas deadlock, tetapi pelepasan dini tidak otomatis menjamin cascadeless atau recoverability.

**UTS 2020/2021 · No. 5A2PL dan Wait-Die**

Buka bundel · PDF 12

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 5A · halaman fisik PDF 12 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Tuliskan schedule eksekusi ketiga transaksi tersebut. Schedule harus memuat lock oleh Ty (SLy – Shared Lock, XLy – Exclusive Lock, UPy – Upgrade Lock, ULy - Unlock), eksekusi instruksi (Ry, Wy, atau Cy), serta penanda aborted (jika ada transaksi yang harus di-rollback – Ay). Beri penjelasan untuk jawaban Anda.**Yang Dilatih.** Soal menggabungkan automatic locking, upgrade, dan wait-die. Catat umur peminta dan holder, efek rollback, pelepasan lock, serta waktu restart sesuai ketentuan soal.

Seluruh konteks, urutan operasi, timestamp, dan aturan restart ada pada cuplikan. Bunyi aturan restart sumber tetap menjadi acuan, bukan asumsi default simulator.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan automatic read-S, upgrade saat write, seluruh lock ditahan sampai commit/abort, TS1=1,TS2=2,TS3=4, dan restart T2 setelah item penyebab abort bebas, sesuai teks sumber.

NotasiSL1(A);R1(A); SL2(B);R2(B); UP1(A);W1(A); SL3(C);R3(C); SL1(B);R1(B); UP1(B) WAIT; UP3(C);W3(C); UP2(B) request; A2;UL2(B); UP1(B) GRANT;W1(B);C1;UL1(A,B); SL2(B);R2(B);UP2(B);W2(B);C2;UL2(B); C3;UL3(C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(B);R2(B); UP1(A);W1(A);
SL3(C);R3(C); SL1(B);R1(B);
UP1(B) WAIT; UP3(C);W3(C);
UP2(B) request; A2;UL2(B);
UP1(B) GRANT;W1(B);C1;UL1(A,B);
SL2(B);R2(B);UP2(B);W2(B);C2;UL2(B);
C3;UL3(C);
```

```

```

T1 lebih tua daripada T2 sehingga boleh menunggu ketika upgrade B terhalang S2(B). Sebaliknya, upgrade B oleh T2 terhalang S1(B) milik transaksi lebih tua, sehingga wait-die membatalkan T2. Pelepasan S2(B) mengizinkan T1 melanjutkan; T2 belum boleh restart selama B masih dipegang T1. Setelah C1, T2 diulang dari R2(B), bukan hanya W2(B), kemudian menyelesaikan commit. T3 tidak berkaitan dengan A/B dan dapat menyelesaikan C secara independen.

**UTS 2020/2021 · No. 5B(i–ii)Tree Protocol**

Buka bundel · PDF 12

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 5B(i–ii) · halaman fisik PDF 12 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Tuliskan dua buah transaksi berikut ini yang mengikuti Tree Protocol dengan mengikuti partial ordering data di atas, lengkap dengan instruksi lock dan unlock serta commit. - T1 membaca nilai H dan K serta melakukan perubahan terhadap nilai K. - T2 membaca dan mengubah nilai A dan C. Tuliskan sebuah contoh schedule eksekusi konkuren kedua transaksi tersebut. Perlihatkan bahwa schedule yang dihasilkan serial-able.**Yang Dilatih.** Gunakan struktur partial ordering asli ketika memilih lock pertama dan ancestor yang harus tetap dipegang. Setelah membuat trace legal, tunjukkan serializability melalui ketergantungan konflik.

Struktur pohon/list asli ada dalam cuplikan. Penomoran i–ii dipertahankan pada gambar sumber.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Struktur list sumber berarti A mempunyai anak B dan F; B mempunyai anak C,E; C mempunyai anak D; F mempunyai anak G,K; G mempunyai anak H,I; I mempunyai anak J. Gunakan X untuk semua lock.

NotasiT1: XL1(F);XL1(G);XL1(H);R1(H);UL1(H);UL1(G); XL1(K);R1(K);W1(K);C1;UL1(K);UL1(F); T2: XL2(A);R2(A);W2(A);XL2(B);XL2(C); R2(C);W2(C);C2;UL2(C);UL2(B);UL2(A);**Lihat Teks dan LaTeX**

```
T1: XL1(F);XL1(G);XL1(H);R1(H);UL1(H);UL1(G);
    XL1(K);R1(K);W1(K);C1;UL1(K);UL1(F);
T2: XL2(A);R2(A);W2(A);XL2(B);XL2(C);
    R2(C);W2(C);C2;UL2(C);UL2(B);UL2(A);
```

```

```

T1 dapat mulai di F tanpa mengunci A; F dipertahankan sampai K terkunci. T2 mulai di A dan harus mengunci B sebelum C. Satu interleaving sah adalah:

NotasiXL1(F);XL1(G);XL1(H);R1(H); XL2(A);R2(A);W2(A);XL2(B);XL2(C);R2(C);W2(C); UL1(H);UL1(G);XL1(K);R1(K);W1(K);C1;UL1(K);UL1(F); C2;UL2(C);UL2(B);UL2(A);**Lihat Teks dan LaTeX**

```
XL1(F);XL1(G);XL1(H);R1(H);
XL2(A);R2(A);W2(A);XL2(B);XL2(C);R2(C);W2(C);
UL1(H);UL1(G);XL1(K);R1(K);W1(K);C1;UL1(K);UL1(F);
C2;UL2(C);UL2(B);UL2(A);
```

```

```

Operasi database T1 hanya pada H,K dan T2 hanya pada A,C; tidak ada pasangan read/write berkonflik antartransaksi. Graph kosong sehingga kedua urutan serial ekuivalen. Tree lock pada F tidak otomatis mengunci ancestor A atau seluruh turunannya seperti hierarchical intention locking; ini dua protokol yang berbeda.

**UTS 2020/2021 · No. 5C(i–iii)Granularitas pada Tabel Pertandingan**

Buka bundel · PDF 12, 13

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 5C(i–iii) · halaman fisik PDF 12 · potongan 1UTS 2020/2021 · No. 5C(i–iii) · halaman fisik PDF 13 · potongan 2**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Tuliskan urutan perolehan lock oleh T1 yang sedang membaca seluruh record yang terdapat pada Tabel Pertandingan. Berikan penjelasan untuk jawaban Anda. Tuliskan urutan perolehan lock oleh T2 yang sedang membaca seluruh record pertandingan yang dilangsungkan pada tanggal “16-10-2020”. Berikan penjelasan untuk jawaban Anda. Pada saat yang bersamaan dengan T2, T3 ingin melakukan perubahan nilai atribut Wasit pada Tabel Pertandingan untuk 2 pertandingan pada tanggal “16-10-2020”. Tuliskan daftar lock yang diperlukan oleh T3. Apabila T3 harus berhenti/menunggu karena lock yang tidak kompatibel (dengan yang dipegang oleh T2) pada suatu item, tunjukkan pada posisi mana T3 berhenti.**Yang Dilatih.** Gunakan keterurutan tanggal untuk menentukan blok yang dibaca, lalu cocokkan mode T2 dan T3 pada node yang sama untuk menunjukkan titik wait. Membaca seluruh tabel dan membaca satu tanggal memerlukan pertimbangan granularity berbeda.

Konteks terdiri atas 15 blok, blocking factor 10, 15 tanggal berdistribusi uniform, serta hierarki database–table–block–record. Sumber membolehkan asumsi posisi blok dan record; nyatakan asumsi itu.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**i.** T1 memperoleh IS(DB), lalu S(Pertandingan), dan membaca seluruh tabel. S pada tabel melindungi semua record tanpa meminta S satu per satu.

**ii.** Ada 150 record, 15 tanggal seragam, sehingga sekitar 10 record per tanggal. Karena tabel terurut tanggal dan soal mengizinkan asumsi posisi, anggap seluruh record 16-10-2020 berada di blok Bk. T2 memperoleh IS(DB),IS(Pertandingan),S(Bk), lalu membaca record dalam blok itu. Jika satu kelompok tanggal melintasi dua blok, keduanya perlu dikunci.

NotasiT2: IS(DB);IS(Pertandingan);S(Bk);R2(Bk) T3: IX(DB);IX(Pertandingan);IX(Bk) WAIT**Lihat Teks dan LaTeX**

```
T2: IS(DB);IS(Pertandingan);S(Bk);R2(Bk)
T3: IX(DB);IX(Pertandingan);IX(Bk) WAIT
```

```

```

**iii.** IX(DB) dan IX(Pertandingan) T3 kompatibel dengan IS T2, tetapi IX(Bk) tidak kompatibel dengan S(Bk), sehingga T3 berhenti di blok sebelum memperoleh X pada dua record target. Setelah T2 melepas S(Bk), T3 dapat memperoleh IX(Bk),X(r1),X(r2), menulis Wasit, kemudian commit dan melepas lock dari bawah ke atas. Bagian iii menyebut T2 sebagai transaksi bersamaan; jika T1 bagian i juga masih aktif, T3 sudah tertahan lebih awal pada IX(Pertandingan) oleh S tabel milik T1.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Concurrency Control · No. 1Menambah Lock dan Memeriksa Deadlock**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 40. Tahun ujian tidak dicantumkan pada latihan ini.

Consider the following two transactions: Add lock and unlock instructions to both transactions so that they follow the two-phase locking protocol. Can the execution of these two transactions result in a deadlock?**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Concurrency Control · halaman fisik PDF 40 · potongan 1**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Salah satu trace T1 yang mengikuti 2PL adalah SL1(A); R1(A); XL1(B); R1(B); W1(B); UL1(A); UL1(B)T2 dapat memakai SL2(B); R2(B); XL2(A); R2(A); W2(A); UL2(B); UL2(A)Komputasi lokal yang ada pada transaksi asli tetap diletakkan pada posisi semula. Dalam masing-masing trace, semua lock diperoleh sebelum unlock pertama.

Jika eksekusi konkuren memberikan S1(A) dan S2(B) lebih dahulu, T1 kemudian menunggu X(B) milik T2, sementara T2 menunggu X(A) yang terhalang T1. Wait-for graph membentuk T1→T2→T1. Jadi, kedua transaksi dapat mengikuti 2PL sekaligus mengalami deadlock, karena jaminan conflict serializability tidak menghapus kemungkinan saling menunggu.

**Google Docs · Concurrency Control · No. 2Legalitas Fixed Schedule pada 2PL**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 40. Tahun ujian tidak dicantumkan pada latihan ini.

Is the following schedule a two-phase locking (2PL) schedule (legal under 2PL protocol)? Explain. R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); W2(B); W1(C);**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Untuk no. 2, basic 2PL dengan pre-acquisition dapat mempertahankan schedule; automatic lock-on-access dan lock sampai commit mempunyai pembatasan berbeda.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Legal basic 2PL dengan pre-acquisition.** Setelah R3(B), T3 dapat UL3(B) karena tidak punya akses lanjutan. Sebelum W1(A), T2 dapat SL2(C),XL2(B), lalu UL2(A) setelah seluruh lock T2 diperoleh. T1 kini upgrade A dan menulis; T2 membaca C/B dan menulis B memakai lock yang sudah dimiliki, kemudian melepaskan B/C. T1 memperoleh X(C) dan menulis. Tiap transaksi tetap growing lalu shrinking.

Jika lock hanya boleh diminta pada akses pertama dan seluruh lock ditahan hingga commit, urutan read/write ini tidak dapat dipertahankan persis: W1(A) harus menunggu T2. Scheduler menghasilkan urutan baru. Jawaban “tidak legal” dalam dokumen latihan tidak memberi ruang untuk pre-acquisition; alasan tersebut tidak cukup untuk basic 2PL tanpa pembatasan tambahan.

**Google Docs · Concurrency Control · No. 3Automatic Acquisition of Locks**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 41. Tahun ujian tidak dicantumkan pada latihan ini.

Instructions from T1, T2, and T3 arrive in the following order. R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); C3; W2(B); C2; W1(C); C1; What is the final schedule if the 2-phase locking with automatic acquisition of locks is implemented by CC Manager?**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

NotasiSL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B); UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B); C3;UL3(B); UP2(B);W2(B); C2;UL2(A,B,C); UP1(A) GRANT;W1(A); XL1(C);W1(C);C1;UL1(A,C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B);
UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B);
C3;UL3(B); UP2(B);W2(B);
C2;UL2(A,B,C); UP1(A) GRANT;W1(A);
XL1(C);W1(C);C1;UL1(A,C);
```

```

```

UP1 saat wait adalah request, bukan grant. T1 tetap memegang S(A). Tidak terjadi deadlock: T2 dapat menyelesaikan lalu membebaskan A. Lihat simulator agar antrean dan mode setiap item terlihat.

**Google Docs · Concurrency Control · No. 4Wait-Die dan Wound-Wait**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 42. Tahun ujian tidak dicantumkan pada latihan ini.

Instructions from T1, T2, and T3 arrive in the following order. R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); C3; W2(B); C2; W1(C); C1; What is the final schedule if the 2-phase locking with automatic acquisition of locks with 1. wait-die deadlock prevention scheme 2. wound-wait deadlock prevention scheme is implemented by CC Manager? Assume that Timestamp (T1,T2,T3)=(1,2,3)**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan automatic read-S, upgrade saat write, dan pertahankan lock sampai commit/abort. Timestamp T1=1, T2=2, T3=3; restart mempertahankan timestamp. Notasi WAIT adalah request yang belum mendapat grant.

### Wait-Die

NotasiSL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B); UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B); C3;UL3(B); UP2(B);W2(B); C2;UL2(A,B,C); UP1(A) GRANT;W1(A); XL1(C);W1(C);C1;UL1(A,C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B);
UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B);
C3;UL3(B); UP2(B);W2(B);
C2;UL2(A,B,C); UP1(A) GRANT;W1(A);
XL1(C);W1(C);C1;UL1(A,C);
```

```

```

T1 yang lebih tua boleh menunggu S2(A). Pada saat T2 upgrade B, T3 sudah commit, sehingga tidak ada konflik dan tidak ada abort.

### Wound-Wait

NotasiSL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B); UP1(A) request; A2;UL2(A); UP1(A) GRANT;W1(A); C3;UL3(B); XL1(C);W1(C);C1;UL1(A,C); SL2(A);R2(A); SL2(C);R2(C); SL2(B);R2(B); UP2(B);W2(B);C2;UL2(A,B,C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B);
UP1(A) request; A2;UL2(A); UP1(A) GRANT;W1(A);
C3;UL3(B); XL1(C);W1(C);C1;UL1(A,C);
SL2(A);R2(A); SL2(C);R2(C); SL2(B);R2(B);
UP2(B);W2(B);C2;UL2(A,B,C);
```

```

```

T1 yang lebih tua membatalkan holder T2 yang lebih muda. Salah satu kebijakan restart yang sah adalah menunda T2 sampai T1 commit; seluruh operasi T2 yang masuk selama itu ditahan dan dijalankan ulang dari awal. Jika restart langsung, request ulang S2(A) harus menunggu X1(A), lalu hasil urutan operasi sukses tetap seperti trace di atas. Jangan mengeksekusi C2 asli saat program T2 yang baru belum selesai.

**Google Docs · Concurrency Control · No. 5Lock Awal Berdasarkan Seluruh Kebutuhan**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 44. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut ini adalah urutan kedatangan operasi-operasi dari 3 buah transaksi yang berjalan secara konkuren ke Transaction Manager. Ry(A) dan Wy(A) menyatakan operasi yang dilakukan oleh transaksi Ty terhadap item data A, Cy menyatakan commit transaksi Ty. R1(X); W2(X); W2(Y); W3(Y); W1(X); C1; C2; C3; Apabila protokol konkurensi yang digunakan adalah two phase locking, tuliskan schedule yang dihasilkan dari eksekusi urutan operasi di atas. Schedule harus memuat urutan pemberian lock (termasuk jenis lock yang diperoleh – SL atau XL), eksekusi operasi (R atau W atau C), dan pembebasan lock (UL). Beri penjelasan untuk jawaban Anda. Asumsikan bahwa lock diminta saat pertama kali transaksi akan mengakses sebuah item data, dengan jenis lock yang disesuaikan berdasarkan keperluan akses item tersebut oleh transaksi (exclusive lock jika nilainya akan diubah oleh transaksi atau shared lock jika tidak akan diubah). Secara umum transaction manager akan memproses operasi berdasarkan urutan kedatangan. Namun, jika sebuah transaksi sedang terblok (karena menunggu lock), semua operasi dari transaksi tersebut yang diterima oleh transaction manager akan diantrikan hingga transaksi bisa jalan kembali. Transaction manager akan melanjutkan eksekusi operasi berikutnya yang diterima. Pada saat sebuah transaksi yang tadinya terblok dapat berjalan kembali, semua operasi transaksi tersebut yang berada di antrian akan mendapat prioritas untuk dieksekusi sebelum transaction manager kembali melayani operasi berikutnya yang diterima.**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Karena soal secara eksplisit memakai seluruh kebutuhan transaksi untuk memilih mode awal, R1(X) memperoleh X1(X) sejak awal karena T1 nantinya menulis X. T2 yang hendak menulis X harus menunggu, dan W2(Y) ikut mengantre karena transaksi itu sudah blocked. T3 dapat memperoleh X(Y), menulis Y, dan menahannya sampai C3. Setelah T1 menjalankan W1(X) dan C1, T2 mendapat X(X) lalu menjalankan W2(X), tetapi kemudian menunggu Y yang masih dipegang T3. C2 belum dapat dieksekusi karena operasi sebelumnya belum selesai. Setelah C3 melepas Y, T2 menyelesaikan W2(Y) dan C2. Urutan operasi yang berhasil dapat ditulis XL1(X); R1(X); XL3(Y); W3(Y); W1(X); C1; UL1(X); XL2(X); W2(X); C3; UL3(Y); XL2(Y); W2(Y); C2; UL2(X,Y)Pilih mode Look-Ahead pada simulator untuk asumsi ini, karena automatic read-S biasa memulai read dengan S lalu meng-upgrade saat write.

**Google Docs · Concurrency Control · No. 6Deadlock, Recovery, dan Prevention**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 46, 47, 48. Tahun ujian tidak dicantumkan pada latihan ini.

Diberikan 2 (dua) buah transaksi berikut ini. T1: SL(E); R(E); XL(F); R(F); XL(G); R(G); W(F); W(G); UL(F); UL(G); T2: SL(G); R(G); SL(F); R(F); XL(E); R(E); W(E); UL(G); UL(F); UL(E); 1. Perlihatkan sebuah contoh schedule konkuren dari eksekusi kedua transaksi tersebut dengan menggunakan protokol two phase locking yang memiliki kondisi deadlock. Perlihatkan wait-for graph pada saat terjadi deadlock. Jelaskan proses deadlock recovery yang dapat dilakukan pada kondisi deadlock pada poin a. Dengan menggunakan schedule yang Anda hasilkan pada poin a, jelaskan 2 (dua) strategi deadlock prevention yang dapat dilakukan sehingga dapat mencegah terjadinya deadlock.**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Jalankan prefix kedua transaksi berikut. T1 memperoleh S(E), sedangkan T2 memperoleh S(G) dan S(F); S pada item berbeda tidak saling menghalangi.

NotasiSL1(E);R1(E); SL2(G);R2(G);SL2(F);R2(F); XL1(F) WAIT; XL2(E) WAIT;**Lihat Teks dan LaTeX**

```
SL1(E);R1(E);
SL2(G);R2(G);SL2(F);R2(F);
XL1(F) WAIT; XL2(E) WAIT;
```

```

```

T1 menunggu T2 pada F, sementara T2 menunggu T1 pada E. Wait-for graph adalah T1→T2→T1. Untuk recovery, pilih misalnya T2 sebagai victim, undo write T2 bila ada, batalkan request X2(E), dan lepas S2(G),S2(F). T1 lalu memperoleh X(F), membaca F, memperoleh X(G), membaca G, menulis F dan G, melepas lock dan menyelesaikan transaksi. Restart T2 dari awal dengan timestamp semula; SL1(E) yang tidak mempunyai UL(E) pada potongan sumber tetap harus dibebaskan ketika transaksi berakhir.

Dengan asumsi TS1 < TS2, wait-die membolehkan T1 menunggu F tetapi membatalkan T2 ketika ia meminta E milik T1 yang lebih tua. Wound-wait membatalkan T2 lebih awal ketika T1 meminta F milik T2 yang lebih muda. Keduanya memutus pembentukan cycle; aturan umur harus diterapkan pada setiap request konflik, bukan setelah deadlock sudah dibiarkan terbentuk.

**Google Docs · Concurrency Control 2 · No. 1Tree Protocol**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 51. Tahun ujian tidak dicantumkan pada latihan ini.

 1.​ Diberikan 2 (dua) buah transaksi berikut ini. T1: R(E); R(F); R(G); W(F); W(G); T2: R(G); R(F); R(E); W(E); Tuliskan instruksi lock dan unlock pada kedua transaksi tersebut sehingga mengikuti TreeProtocol dengan partial ordering terhadap item berikut ini. Urutan perintah read dan write diasumsikan tidak berubah.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Concurrency Control 2 · halaman fisik PDF 51 · potongan 1**Yang Dilatih.** Gunakan parent yang masih dikunci untuk memperoleh lock berikutnya dan jangan mengunci ulang node yang sudah dilepas. Lock pertama tidak wajib root.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan varian tree protocol dengan X lock untuk semua akses. Pada gambar, B adalah parent D,E,F dan D adalah parent G. Lock pertama boleh langsung B; A tidak perlu dikunci. Berikut dua program yang mempertahankan urutan read/write sumber.

NotasiT1: XL1(B);XL1(E);R1(E);UL1(E); XL1(F);R1(F);XL1(D);XL1(G);R1(G); W1(F);W1(G);UL1(G);UL1(D);UL1(F);UL1(B); T2: XL2(B);XL2(D);XL2(G);R2(G);UL2(G);UL2(D); XL2(F);R2(F);UL2(F);XL2(E);R2(E);W2(E); UL2(E);UL2(B);**Lihat Teks dan LaTeX**

```
T1:
XL1(B);XL1(E);R1(E);UL1(E);
XL1(F);R1(F);XL1(D);XL1(G);R1(G);
W1(F);W1(G);UL1(G);UL1(D);UL1(F);UL1(B);

T2:
XL2(B);XL2(D);XL2(G);R2(G);UL2(G);UL2(D);
XL2(F);R2(F);UL2(F);XL2(E);R2(E);W2(E);
UL2(E);UL2(B);
```

```

```

Setiap lock setelah yang pertama diperoleh ketika parent masih dipegang. Node yang telah dilepas tidak dikunci kembali. Kedua program legal tree protocol; memperoleh lock baru setelah melepas node lain tidak otomatis melanggar tree protocol, walaupun dapat melanggar 2PL. Jika dijalankan bersama, perebutan X(B) dapat membuat salah satu menunggu; itu bukan deadlock.

**Google Docs · Concurrency Control 2 · 2a–cCompatibility pada Hierarki Granularitas**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 52, 53, 54, 56. Tahun ujian tidak dicantumkan pada latihan ini.

Hirarki granularitas item pada sebuah basis data didefinisikan sebagai berikut. a.​ Apabila T1 sedang melakukan penulisan untuk ra2 dan rb1, tuliskan daftar lock yang dimiliki oleh T1. Apakah pada saat ini T2 dapat melakukan penulisan untuk rb3? Tuliskan daftar lock yang diperoleh T2 hingga berhasil melakukan operasinya atau harus menunggu lock Apabila T1 sedang melakukan pembacaan untuk hampir semua record pada file Fb dan melakukan penulisan untuk rb3 dan rb4, tuliskan daftar lock yang dimiliki oleh T1. Apakah pada saat ini T2 dapat melakukan pembacaan untuk rb1? Bagaimana dengan T3 yang ingin melakukan penulisan terhadap rb5? Tuliskan daftar lock yang diperoleh T2 dan T3 hingga berhasil melakukan operasinya atau harus menunggu lock. ​ ​ c.​ Apabila T1 sedang melakukan operasi seperti pada soal b, apakah pada saat ini T2 dapat melakukan pembacaan untuk seluruh record pada Fb? Tuliskan daftar lock yang diperoleh T2 hingga berhasil melakukan operasinya atau harus menunggu lock.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Concurrency Control 2 · halaman fisik PDF 52 · potongan 1**Yang Dilatih.** Periksa mode ancestor dari root ke record, lalu tentukan node pertama yang tidak kompatibel. SIX dapat membolehkan IS untuk pembaca record lain tetapi menghalangi IX atau S pada file yang sama.

Bentuk hierarki asli dipertahankan. Subsoal c merujuk kondisi pada b; keduanya perlu dibaca bersama.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

T1 yang membaca seluruh Fb dan menulis rb3 serta rb4 dapat memakai IX(DB), IX(A1), SIX(Fb), X(rb3), dan X(rb4). SIX memberi hak baca seluruh file sekaligus menyatakan niat menulis sebagian descendant, sementara X pada record melindungi write aktual.

T2 dapat membaca rb1 melalui IS(DB), IS(A1), IS(Fb), dan S(rb1), selama rb1 tidak di-X oleh transaksi lain. IS pada Fb kompatibel dengan SIX T1, sehingga pembacaan record lain masih diperbolehkan.

T3 yang hendak menulis rb5 harus meminta IX(Fb), tetapi SIX–IX tidak kompatibel sehingga T3 menunggu di tingkat file dan belum memperoleh X(rb5). T4 yang hendak membaca seluruh Fb memerlukan S(Fb), yang juga terhalang oleh SIX–S. Perbedaan hasil ini berasal dari luas hak yang diminta: membaca satu record melalui IS berbeda dari meminta S untuk seluruh file.

### Bagian a: Dua Write pada Record Berbeda

NotasiT1: IX(DB);IX(A1);IX(Fa);X(ra2);IX(Fb);X(rb1) T2: IX(DB);IX(A1);IX(Fb);X(rb3)**Lihat Teks dan LaTeX**

```
T1: IX(DB);IX(A1);IX(Fa);X(ra2);IX(Fb);X(rb1)
T2: IX(DB);IX(A1);IX(Fb);X(rb3)
```

```

```

IX pada ancestor saling kompatibel dan X pada rb3 tidak bertabrakan dengan X pada ra2/rb1, sehingga T2 boleh menulis rb3. Untuk bagian b, pembacaan hampir semua record Fb dapat dilindungi SIX(Fb) sebagai pilihan coarse lock yang sah: ia mencakup sedikit lebih banyak read tetapi menghemat lock. Untuk bagian c, S(Fb) yang diminta T2 tidak kompatibel dengan SIX(Fb) milik T1, sehingga T2 memperoleh IS(DB),IS(A1), lalu menunggu pada S(Fb).

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### Beri Lock pada Exercise 1

Slide 10a halaman 14; Google Docs · Concurrency Control no. 1

T1 membaca A,B lalu menulis B; T2 membaca B,A lalu menulis A. Tambahkan 2PL dan tunjukkan kemungkinan deadlock.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Salah satu trace T1 yang mengikuti 2PL adalah SL1(A); R1(A); XL1(B); R1(B); W1(B); UL1(A); UL1(B)T2 dapat memakai SL2(B); R2(B); XL2(A); R2(A); W2(A); UL2(B); UL2(A)

#### Penalaran

Komputasi lokal yang ada pada transaksi asli tetap diletakkan pada posisi semula. Dalam masing-masing trace, semua lock diperoleh sebelum unlock pertama.

#### Penalaran

Jika eksekusi konkuren memberikan S1(A) dan S2(B) lebih dahulu, T1 kemudian menunggu X(B) milik T2, sementara T2 menunggu X(A) yang terhalang T1. Wait-for graph membentuk T1→T2→T1.

#### Penalaran

Jadi, kedua transaksi dapat mengikuti 2PL sekaligus mengalami deadlock, karena jaminan conflict serializability tidak menghapus kemungkinan saling menunggu.

### Fixed Schedule: Periksa Asumsi Tersembunyi

Slide 10a halaman 15; Google Docs · Concurrency Control no. 2

R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); W2(B); W1(C)Apakah ini legal basic 2PL jika lock boleh diperoleh lebih awal? Bagaimana dengan automatic lock-on-access?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

**Legal basic 2PL dengan pre-acquisition.** Setelah R3(B), T3 dapat UL3(B) karena tidak punya akses lanjutan. Sebelum W1(A), T2 dapat SL2(C),XL2(B), lalu UL2(A) setelah seluruh lock T2 diperoleh. T1 kini upgrade A dan menulis; T2 membaca C/B dan menulis B memakai lock yang sudah dimiliki, kemudian melepaskan B/C. T1 memperoleh X(C) dan menulis. Tiap transaksi tetap growing lalu shrinking.

#### Penalaran

Jika lock hanya boleh diminta pada akses pertama dan seluruh lock ditahan hingga commit, urutan read/write ini tidak dapat dipertahankan persis: W1(A) harus menunggu T2. Scheduler menghasilkan urutan baru.

#### Penalaran

Jawaban “tidak legal” dalam dokumen latihan tidak memberi ruang untuk pre-acquisition; alasan tersebut tidak cukup untuk basic 2PL tanpa pembatasan tambahan.

### Automatic Lock Acquisition

Slide 10a halaman 19; Google Docs · Concurrency Control no. 3

R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); C3; W2(B); C2; W1(C); C1Tulis schedule sukses berikut lock/unlock.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Notasi dan Hasil

NotasiSL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B); UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B); C3;UL3(B); UP2(B);W2(B); C2;UL2(A,B,C); UP1(A) GRANT;W1(A); XL1(C);W1(C);C1;UL1(A,C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B);
UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B);
C3;UL3(B); UP2(B);W2(B);
C2;UL2(A,B,C); UP1(A) GRANT;W1(A);
XL1(C);W1(C);C1;UL1(A,C);
```

```

```

#### Penalaran

UP1 saat wait adalah request, bukan grant. T1 tetap memegang S(A).

#### Penalaran

Tidak terjadi deadlock: T2 dapat menyelesaikan lalu membebaskan A. Lihat simulator agar antrean dan mode setiap item terlihat.

### Wait-Die versus Wound-Wait

Slide 10a halaman 22,26; Bundel UTS 2020 no. 5A · PDF 12

TS1=1,TS2=2. Keduanya memegang S(A), lalu T1 meminta X(A). Apa yang terjadi di kedua skema? Bagaimana saat T2 meminta item yang di-X T1?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Dengan TS1=1 dan TS2=2, T1 lebih tua daripada T2. Ketika T1 meminta upgrade X(A) yang terhalang S milik T2, wait-die mengizinkan T1 menunggu, sedangkan wound-wait membatalkan T2 agar upgrade T1 dapat diberikan setelah lock penghalang dilepas.

#### Penalaran

Untuk keadaan sebaliknya, ketika T2 meminta item yang di-X oleh T1, wait-die membatalkan peminta T2, sedangkan wound-wait mengizinkan T2 menunggu holder yang lebih tua. T2 tetap memakai timestamp 2 jika restart.

#### Penalaran

Selalu identifikasi peminta, holder, dan umur sebelum menentukan wait atau abort, karena dua mekanisme tersebut memberi tindakan berbeda pada pasangan umur yang sama.

### Tree Protocol dan Parent

Google Docs · Concurrency Control 2 no. 1 · PDF 51

Pohon A→B,C; B→D,E,F; D→G,H. T1 membaca E,F,G lalu menulis F,G. Buat satu trace legal.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Notasi dan Hasil

NotasiXL1(B);XL1(E);R1(E);UL1(E); XL1(F);R1(F);XL1(D);XL1(G);R1(G); W1(F);W1(G);UL1(G);UL1(D);UL1(F);UL1(B);**Lihat Teks dan LaTeX**

```
XL1(B);XL1(E);R1(E);UL1(E);
XL1(F);R1(F);XL1(D);XL1(G);R1(G);
W1(F);W1(G);UL1(G);UL1(D);UL1(F);UL1(B);
```

```

```

#### Penalaran

Lock pertama boleh B sehingga A tidak wajib. B dipertahankan saat meminta F dan D; D dipertahankan saat meminta G.

#### Penalaran

E dilepas awal dan tidak di-lock kembali. Ini legal tree protocol, meskipun acquire F setelah unlock E melanggar 2PL.

#### Penalaran

Tidak menjamin cascadeless karena release sebelum commit dapat terjadi.

### SIX pada File

Google Docs · Concurrency Control 2 no. 2b–c; Bundel PDF 6,13

T1 membaca seluruh Fb dan menulis rb3,rb4. Bisakah T2 membaca rb1, T3 menulis rb5, atau T4 membaca seluruh Fb?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

T1 yang membaca seluruh Fb dan menulis rb3 serta rb4 dapat memakai IX(DB), IX(A1), SIX(Fb), X(rb3), dan X(rb4). SIX memberi hak baca seluruh file sekaligus menyatakan niat menulis sebagian descendant, sementara X pada record melindungi write aktual.

#### Penalaran

T2 dapat membaca rb1 melalui IS(DB), IS(A1), IS(Fb), dan S(rb1), selama rb1 tidak di-X oleh transaksi lain. IS pada Fb kompatibel dengan SIX T1, sehingga pembacaan record lain masih diperbolehkan.

#### Penalaran

T3 yang hendak menulis rb5 harus meminta IX(Fb), tetapi SIX–IX tidak kompatibel sehingga T3 menunggu di tingkat file dan belum memperoleh X(rb5). T4 yang hendak membaca seluruh Fb memerlukan S(Fb), yang juga terhalang oleh SIX–S.

#### Penalaran

Perbedaan hasil ini berasal dari luas hak yang diminta: membaca satu record melalui IS berbeda dari meminta S untuk seluruh file.

### Look-Ahead Lock Berbeda dari Read-S

Google Docs · Concurrency Control no. 5

R1(X); W2(X); W2(Y); W3(Y); W1(X); C1; C2; C3Soal meminta mode lock berdasarkan seluruh kebutuhan transaksi.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Karena soal secara eksplisit memakai seluruh kebutuhan transaksi untuk memilih mode awal, R1(X) memperoleh X1(X) sejak awal karena T1 nantinya menulis X. T2 yang hendak menulis X harus menunggu, dan W2(Y) ikut mengantre karena transaksi itu sudah blocked.

#### Penalaran

T3 dapat memperoleh X(Y), menulis Y, dan menahannya sampai C3. Setelah T1 menjalankan W1(X) dan C1, T2 mendapat X(X) lalu menjalankan W2(X), tetapi kemudian menunggu Y yang masih dipegang T3.

#### Penalaran

C2 belum dapat dieksekusi karena operasi sebelumnya belum selesai. Setelah C3 melepas Y, T2 menyelesaikan W2(Y) dan C2.

#### Penalaran

Urutan operasi yang berhasil dapat ditulis XL1(X); R1(X); XL3(Y); W3(Y); W1(X); C1; UL1(X); XL2(X); W2(X); C3; UL3(Y); XL2(Y); W2(Y); C2; UL2(X,Y)Pilih mode Look-Ahead pada simulator untuk asumsi ini, karena automatic read-S biasa memulai read dengan S lalu meng-upgrade saat write.

## Latihan Timestamp-Based dan Validation-Based Protocol

Semua jawaban pada bagian ini memakai asumsi berikut bila soal tidak menyatakan lain: transaksi yang di-rollback di-restart dengan timestamp baru yang lebih besar daripada semua timestamp yang ada, lalu operasinya sampai titik abort dieksekusi ulang lebih dahulu. Jawaban adalah turunan penulis yang diperiksa dengan skrip, bukan kunci resmi.

### Timestamp ordering pada exercise slide

Operasi T1, T2, dan T3 datang dengan urutan R1(A); R2(A); R3(B); R2(C); R2(B); W1(A); W1(C); C1; C3; W2(B); C2. Timestamp $(T_1, T_2, T_3) = (1, 2, 3)$. Tuliskan schedule akhir jika CC manager memakai timestamp ordering protocol.

> [!example]- Jawaban
> Penelusuran lima operasi pertama: semua read berhasil karena semua W-timestamp masih 0.
>
> | Operasi | Pemeriksaan | Hasil |
> | --- | --- | --- |
> | R1(A) | $1 \ge \text{W-TS}(A) = 0$ | $\text{R-TS}(A) = 1$ |
> | R2(A) | $2 \ge 0$ | $\text{R-TS}(A) = 2$ |
> | R3(B) | $3 \ge 0$ | $\text{R-TS}(B) = 3$ |
> | R2(C) | $2 \ge 0$ | $\text{R-TS}(C) = 2$ |
> | R2(B) | $2 \ge 0$ | $\text{R-TS}(B)$ tetap 3 |
>
> Operasi W1(A) melanggar aturan write pertama karena $TS(T_1) = 1 < \text{R-TS}(A) = 2$. T1 di-rollback dan di-restart dengan timestamp 4.
>
> Eksekusi ulang T1 dengan timestamp 4: R1(A) berhasil dan $\text{R-TS}(A) = 4$; W1(A) berhasil dan $\text{W-TS}(A) = 4$;
>
> W1(C) berhasil karena $4 \ge \text{R-TS}(C) = 2$, sehingga $\text{W-TS}(C) = 4$. Setelah itu C1 dan C3 dijalankan.
>
> Operasi W2(B) melanggar aturan write pertama karena $TS(T_2) = 2 < \text{R-TS}(B) = 3$. T2 di-rollback dan di-restart dengan timestamp 5.
>
> Eksekusi ulang R2(A), R2(C), R2(B), dan W2(B) berhasil karena semua timestamp item paling besar 4, lalu C2 dijalankan.
>
> Schedule akhir, dengan A menandai abort:
>
> R1(A); R2(A); R3(B); R2(C); R2(B); A1; R1(A); W1(A); W1(C); C1; C3; A2; R2(A); R2(C); R2(B); W2(B); C2.

### Timestamp ordering dengan restart prioritas

Empat transaksi mengirim operasi dengan urutan R1(A); R2(B); W1(C); R3(D); R4(E); W3(B); W2(C); W4(A); W1(D); C1; C2; C3; C4. Timestamp $T_i$ adalah $i$, dan semua timestamp item awalnya 0. Tuliskan schedule yang dihasilkan timestamp ordering protocol, termasuk A untuk transaksi yang rollback. Transaksi yang rollback mengeksekusi ulang instruksinya sampai titik rollback dengan prioritas.

> [!example]- Jawaban
> Delapan operasi pertama berhasil.
>
> | Operasi | Pemeriksaan | Hasil |
> | --- | --- | --- |
> | R1(A) | $1 \ge \text{W-TS}(A) = 0$ | $\text{R-TS}(A) = 1$ |
> | R2(B) | $2 \ge 0$ | $\text{R-TS}(B) = 2$ |
> | W1(C) | $1 \ge 0$ untuk R-TS dan W-TS | $\text{W-TS}(C) = 1$ |
> | R3(D) | $3 \ge 0$ | $\text{R-TS}(D) = 3$ |
> | R4(E) | $4 \ge 0$ | $\text{R-TS}(E) = 4$ |
> | W3(B) | $3 \ge \text{R-TS}(B) = 2$ dan $3 \ge 0$ | $\text{W-TS}(B) = 3$ |
> | W2(C) | $2 \ge 0$ dan $2 \ge \text{W-TS}(C) = 1$ | $\text{W-TS}(C) = 2$ |
> | W4(A) | $4 \ge \text{R-TS}(A) = 1$ dan $4 \ge 0$ | $\text{W-TS}(A) = 4$ |
>
> Operasi W1(D) gagal karena $TS(T_1) = 1 < \text{R-TS}(D) = 3$. T1 di-rollback dan mendapat timestamp 5.
>
> Eksekusi ulang T1:
>
> R1(A) berhasil karena $5 \ge \text{W-TS}(A) = 4$; W1(C) berhasil karena $5 \ge \text{W-TS}(C) = 2$; W1(D) berhasil karena $5 \ge \text{R-TS}(D) = 3$.
>
> Setelah itu keempat commit dijalankan.
>
> Schedule akhir:
>
> R1(A); R2(B); W1(C); R3(D); R4(E); W3(B); W2(C); W4(A); A1; R1(A); W1(C); W1(D); C1; C2; C3; C4.

### Satu schedule pada tiga protokol

Periksa apakah schedule S: R1(X); W2(X); W2(Y); W3(Y); W1(Y); C1; C2; C3 dapat dihasilkan oleh (a) timestamp ordering, (b) timestamp ordering dengan Thomas' Write Rule, dan (c) validation-based protocol. Timestamp $T_i$ adalah $i$, dan semua timestamp item awalnya 0.

> [!example]- Jawaban
> **(a)**
>
> Empat operasi pertama berhasil:
>
> R1(X) membuat $\text{R-TS}(X) = 1$, W2(X) membuat $\text{W-TS}(X) = 2$, W2(Y) membuat $\text{W-TS}(Y) = 2$, dan W3(Y) membuat $\text{W-TS}(Y) = 3$.
>
> Operasi W1(Y) gagal karena $TS(T_1) = 1 < \text{W-TS}(Y) = 3$, sehingga T1 di-rollback. Jadi, S tidak dapat dihasilkan oleh timestamp ordering.
>
> **(b)**
>
> Pada W1(Y), berlaku $1 \ge \text{R-TS}(Y) = 0$ tetapi $1 < \text{W-TS}(Y) = 3$. Write tersebut usang dan diabaikan, bukan menyebabkan rollback.
>
> Semua operasi lain berhasil seperti pada bagian pertama, sehingga S dapat dihasilkan dengan W1(Y) diabaikan.
>
> Schedule ini view-ekuivalen dengan urutan serial T1, T2, T3.
>
> **(c)**
>
> Waktu operasi dihitung dari posisi 1 sampai 8. Start: T1 = 1, T2 = 2, T3 = 4. Validasi dan finish dianggap terjadi saat commit: T1 = 6, T2 = 7, T3 = 8.
>
> Read set dan write set: T1 membaca X dan menulis Y; T2 menulis X dan Y; T3 menulis Y.
>
> Hanya T1 yang membaca, dan tidak ada transaksi lain yang tervalidasi sebelum T1.
>
> | Validasi | Pembanding | Kondisi yang terpenuhi |
> | --- | --- | --- |
> | T1 | tidak ada | lolos |
> | T2 | T1 | $2 < 6 < 7$ dan $WS(T_1) \cap RS(T_2) = \emptyset$ |
> | T3 | T1 | $4 < 6 < 8$ dan $WS(T_1) \cap RS(T_3) = \emptyset$ |
> | T3 | T2 | $4 < 7 < 8$ dan $WS(T_2) \cap RS(T_3) = \emptyset$ |
>
> Ketiga transaksi lolos validasi dengan urutan serial T1, T2, T3.
>
> Namun, write baru diterapkan pada write phase menurut urutan validasi, sehingga W1(Y) ditulis sebelum W2(X), W2(Y), dan W3(Y).
>
> Kesimpulan: S tidak dapat dihasilkan validation-based protocol apa adanya.
>
> Himpunan transaksi diterima, tetapi urutan write fisik pada S, yaitu W1(Y) setelah W3(Y), bukan urutan yang dihasilkan protokol.
>
> Nilai akhir Y berasal dari T3, bukan dari T1 seperti pada S.

### Timestamp ordering pada soal UAS 2017/2018

Schedule T1:R(X), T1:R(Y), T1:W(X), T3:W(Y), T2:R(Y), T1:W(Z), T2:R(X) dengan $TS(T_1, T_2, T_3) = (10, 20, 30)$. Apakah schedule dapat dieksekusi dengan timestamp ordering yang mengizinkan blind write? Jika tidak, apakah dapat dieksekusi dengan multiversion timestamp ordering?

> [!example]- Jawaban
> Penelusuran timestamp ordering:
>
> | Operasi | Pemeriksaan | Hasil |
> | --- | --- | --- |
> | R1(X) | $10 \ge 0$ | $\text{R-TS}(X) = 10$ |
> | R1(Y) | $10 \ge 0$ | $\text{R-TS}(Y) = 10$ |
> | W1(X) | $10 \ge 10$ dan $10 \ge 0$ | $\text{W-TS}(X) = 10$ |
> | W3(Y) | $30 \ge 10$ dan $30 \ge 0$ | $\text{W-TS}(Y) = 30$ |
> | R2(Y) | $20 < \text{W-TS}(Y) = 30$ | T2 di-rollback |
>
> Schedule tidak dapat dieksekusi apa adanya. Thomas' Write Rule juga tidak membantu karena operasi yang gagal adalah read.
>
> Penelusuran multiversion timestamp ordering: W1(X) membuat versi $X_{10}$ dan W3(Y) membuat versi $Y_{30}$.
>
> R2(Y) membaca $Y_0$, yaitu versi dengan W-timestamp terbesar yang $\le 20$, dan $\text{R-TS}(Y_0)$ menjadi 20.
>
> W1(Z) membuat versi $Z_{10}$ karena $10 \ge \text{R-TS}(Z_0) = 0$. R2(X) membaca $X_{10}$, yaitu versi terbaru yang $\le 20$.
>
> Semua operasi berhasil, sehingga schedule dapat dieksekusi dengan multiversion timestamp ordering.

### Thomas' Write Rule pada soal UAS 2020/2021

Empat transaksi Tw, Tx, Ty, dan Tz dengan timestamp 1, 2, 3, 4 mengirim operasi dengan urutan Rw(A), Rx(A), Ry(E), Rw(B), Rz(B), Wy(C), Wx(C), Rw(C), Rz(A), Rx(D), Wy(E), Wx(D), Wz(B). Semua timestamp item awalnya 0. Jelaskan eksekusi dengan timestamp ordering dan Thomas' Write Rule, lalu tuliskan schedule yang dihasilkan. Transaksi yang di-rollback mengeksekusi ulang operasinya sampai titik abort dengan prioritas.

> [!example]- Jawaban
> Notasi: indeks 1, 2, 3, 4 mewakili Tw, Tx, Ty, Tz.
>
> Enam operasi pertama berhasil, dan nilai timestamp menjadi $\text{R-TS}(A) = 2$, $\text{R-TS}(E) = 3$, $\text{R-TS}(B) = 4$, serta $\text{W-TS}(C) = 3$.
>
> Operasi Wx(C) memenuhi $2 \ge \text{R-TS}(C) = 0$ tetapi $2 < \text{W-TS}(C) = 3$. Write usang ini diabaikan.
>
> Operasi Rw(C) gagal karena $1 < \text{W-TS}(C) = 3$. Tw di-rollback dan mendapat timestamp 5, lalu Rw(A), Rw(B), dan Rw(C) dieksekusi ulang dengan berhasil.
>
> Nilai timestamp menjadi $\text{R-TS}(A) = 5$, $\text{R-TS}(B) = 5$, dan $\text{R-TS}(C) = 5$.
>
> Operasi berikutnya, yaitu Rz(A), Rx(D), Wy(E), dan Wx(D), berhasil.
>
> Nilai timestamp menjadi $\text{R-TS}(D) = 2$, $\text{W-TS}(E) = 3$, dan $\text{W-TS}(D) = 2$.
>
> Operasi Wz(B) gagal karena $4 < \text{R-TS}(B) = 5$. Tz di-rollback dan mendapat timestamp 6, lalu Rz(B), Rz(A), dan Wz(B) dieksekusi ulang dengan berhasil.
>
> Schedule yang dihasilkan:
>
> Rw(A); Rx(A); Ry(E); Rw(B); Rz(B); Wy(C); Wx(C) diabaikan; Aw; Rw(A); Rw(B); Rw(C); Rz(A); Rx(D); Wy(E); Wx(D); Az; Rz(B); Rz(A); Wz(B).

### Thomas' Write Rule pada soal UAS 2019/2020

Operasi Tx, Ty, dan Tz datang dengan urutan berikut dan timestamp $(T_x, T_y, T_z) = (1, 2, 3)$: Rx(A), Ry(A), Rz(B), Rx(B), Tz menghitung `C := 50` lalu Wz(C), Ty menghitung `C := 35` lalu Wy(C), Rx(C), Ry(D), Tz menghitung `B := B - 0.1*C` lalu Wz(B), dan Ty menghitung `D := 0.2*D + A` lalu Wy(D). Start tepat sebelum instruksi pertama dan commit tepat setelah instruksi terakhir transaksi itu. Jelaskan eksekusi dengan timestamp ordering dan Thomas' Write Rule sampai semua transaksi tuntas, dengan RTS dan WTS baru setelah setiap instruksi (awal 0 dan 0). Transaksi yang di-rollback mengeksekusi ulang instruksinya sampai bagian yang menyebabkan abort dengan prioritas.

> [!example]- Jawaban
>
> Notasi: indeks 1, 2, 3 mewakili Tx, Ty, Tz. Awalnya semua item bernilai RTS=0 dan WTS=0. Timestamp item tidak dikembalikan saat rollback.
>
> | Langkah | Operasi | Pemeriksaan | Hasil |
> | --- | --- | --- | --- |
> | 1 | R1(A) | `1 >= WTS(A)=0` | RTS(A)=1 |
> | 2 | R2(A) | `2 >= 0` | RTS(A)=2 |
> | 3 | R3(B) | `3 >= 0` | RTS(B)=3 |
> | 4 | R1(B) | `1 >= 0` | RTS(B) tetap 3 |
> | 5 | W3(C) | `3 >= RTS(C)=0` dan `3 >= WTS(C)=0` | WTS(C)=3 |
> | 6 | W2(C) | `2 >= RTS(C)=0`, tetapi `2 < WTS(C)=3` | Write usang diabaikan |
> | 7 | R1(C) | `1 < WTS(C)=3` | T1 di-rollback, timestamp baru 4 |
>
> Eksekusi ulang T1 dengan timestamp 4:
>
> R1(A) berhasil sehingga RTS(A)=4, R1(B) berhasil sehingga RTS(B)=4, dan R1(C) berhasil karena `4 >= WTS(C)=3` sehingga RTS(C)=4. Setelah itu C1.
>
> | Langkah | Operasi | Pemeriksaan | Hasil |
> | --- | --- | --- | --- |
> | 8 | R2(D) | `2 >= 0` | RTS(D)=2 |
> | 9 | W3(B) | `3 < RTS(B)=4` | T3 di-rollback, timestamp baru 5 |
>
> Rollback T3 membatalkan nilai C yang ditulisnya. Eksekusi ulang T3 dengan timestamp 5: R3(B) berhasil sehingga RTS(B)=5.
>
> W3(C) berhasil karena `5 >= RTS(C)=4` dan `5 >= WTS(C)=3` sehingga WTS(C)=5.
>
> W3(B) berhasil karena `5 >= RTS(B)=5` dan `5 >= WTS(B)=0` sehingga WTS(B)=5. Setelah itu C3.
>
> Langkah 10, W2(D): `2 >= RTS(D)=2` dan `2 >= WTS(D)=0`, sehingga write berhasil dan WTS(D)=2. Setelah itu C2.
>
> Schedule yang dihasilkan, dengan A menandai abort:
>
> `R1(A); R2(A); R3(B); R1(B); W3(C); W2(C) diabaikan; A1; R1(A); R1(B); R1(C); C1; R2(D); A3;`
>
> `R3(B); W3(C); W3(B); C3; W2(D); C2.`

## Latihan Multiversion, Snapshot Isolation, dan Phantom

Jawaban pada bagian ini adalah turunan penulis yang diperiksa dengan skrip, bukan kunci resmi. Pada multiversion timestamp ordering, transaksi yang di-rollback di-restart dengan timestamp baru, versi yang dibuatnya dihapus, dan instruksinya sampai titik abort dieksekusi ulang lebih dahulu.

### Multiversion timestamp ordering tanpa abort

Urutan instruksi: R1(A), R2(A), R3(B), R1(B), W3(C), W2(C), R1(C), C1, R2(D), W3(B), C3, W2(D), C2, dengan $TS(T_1, T_2, T_3) = (1, 2, 3)$. Jelaskan eksekusi dengan multiversion timestamp ordering, termasuk versi data yang dihasilkan, serta status setiap transaksi.

> [!example]- Jawaban
> Penelusuran versi:
>
> | Operasi | Versi $Q_k$ | Hasil |
> | --- | --- | --- |
> | R1(A) | $A_0$ | baca $A_0$, $\text{R-TS}(A_0) = 1$ |
> | R2(A) | $A_0$ | baca $A_0$, $\text{R-TS}(A_0) = 2$ |
> | R3(B) | $B_0$ | baca $B_0$, $\text{R-TS}(B_0) = 3$ |
> | R1(B) | $B_0$ | baca $B_0$, R-TS tetap 3 |
> | W3(C) | $C_0$ dengan R-TS 0 | buat $C_3$ |
> | W2(C) | $C_0$ dengan R-TS 0 | buat $C_2$ |
> | R1(C) | $C_0$ | baca $C_0$, $\text{R-TS}(C_0) = 1$ |
> | R2(D) | $D_0$ | baca $D_0$, $\text{R-TS}(D_0) = 2$ |
> | W3(B) | $B_0$ dengan R-TS 3 | $3 \ge 3$, buat $B_3$ |
> | W2(D) | $D_0$ dengan R-TS 2 | $2 \ge 2$, buat $D_2$ |
>
> Tidak ada write yang ditolak, sehingga T1, T3, dan T2 commit sesuai urutan kedatangan.
>
> Versi akhir: A memiliki $A_0$; B memiliki $B_0$ dan $B_3$; C memiliki $C_0$, $C_2$, dan $C_3$; D memiliki $D_0$ dan $D_2$.

### Multiversion two-phase locking

Gunakan urutan instruksi yang sama dengan soal sebelumnya. Jelaskan eksekusi dengan multiversion two-phase locking, dengan ts-counter awal 0.

> [!example]- Jawaban
> Klasifikasi: T1 hanya membaca, sehingga T1 adalah transaksi read-only.
>
> T2 dan T3 menulis, sehingga keduanya update transaction yang memakai rigorous two-phase locking.
>
> T1 mendapat timestamp sebesar ts-counter saat mulai, yaitu 0. T1 membaca $A_0$, $B_0$, dan $C_0$ tanpa lock, lalu commit.
>
> T2 memperoleh S-lock pada A untuk R2(A).
>
> T3 memperoleh S-lock pada B untuk R3(B), lalu X-lock pada C untuk W3(C) dan membuat versi C dengan W-timestamp $\infty$.
>
> W2(C) membutuhkan X-lock pada C yang dipegang T3, sehingga T2 menunggu. Karena T2 terblok, R2(D) juga tertunda.
>
> W3(B) meng-upgrade S-lock T3 pada B menjadi X-lock, karena T1 yang read-only tidak memegang lock. T3 membuat versi B dengan W-timestamp $\infty$.
>
> Saat C3, $TS(T_3)$ menjadi 1, versi yang dibuat T3 menjadi $C_1$ dan $B_1$, ts-counter menjadi 1, dan semua lock T3 dilepas.
>
> T2 kemudian memperoleh X-lock pada C dan membuat versi C. Setelah itu T2 menjalankan R2(D) dengan S-lock, lalu W2(D) dengan upgrade ke X-lock.
>
> Saat C2, $TS(T_2)$ menjadi 2, versi T2 menjadi $C_2$ dan $D_2$, dan ts-counter menjadi 2. Semua transaksi commit.
>
> Versi akhir: A memiliki $A_0$; B memiliki $B_0$ dan $B_1$; C memiliki $C_0$, $C_1$, dan $C_2$; D memiliki $D_0$ dan $D_2$.

### Snapshot isolation dengan first-committer-wins

Nilai awal $A = 10$, $B = 20$, $C = 0$, dan $D = 30$. Urutan instruksi: R1(A); R2(A); R3(B); R1(B); T3 menghitung $C := 50$ lalu W3(C); T2 menghitung $C := 35$ lalu W2(C); R1(C); C1; R2(D); T3 menghitung $B := B - 0.1 C$ lalu W3(B); C3; T2 menghitung $D := 0.2 D + A$ lalu W2(D); C2. Jelaskan eksekusi dengan snapshot isolation dan first-committer-wins, termasuk versi dan nilai data akhir.

> [!example]- Jawaban
> Snapshot: T1, T2, dan T3 mulai sebelum ada transaksi yang commit, sehingga ketiganya memakai snapshot awal $A = 10$, $B = 20$, $C = 0$, $D = 30$.
>
> T3 menulis $C = 50$ dan T2 menulis $C = 35$ hanya pada snapshot masing-masing. Karena itu, R1(C) membaca $C = 0$.
>
> C1: T1 tidak menulis apa pun, sehingga T1 commit tanpa membuat versi.
>
> R2(D) membaca $D = 30$. T3 menghitung B dengan nilai C miliknya sendiri:
>
> $$
> B = 20 - 0.1 \times 50 = 15
> $$
>
> C3: tidak ada transaksi konkuren yang sudah commit dengan menulis B atau C, sehingga T3 commit dan membuat versi $B = 15$ serta $C = 50$.
>
> T2 menghitung D dari snapshot-nya:
>
> $$
> D = 0.2 \times 30 + 10 = 16
> $$
>
> C2: T2 akan menulis C dan D, tetapi T3 yang konkuren sudah lebih dahulu commit dengan menulis C.
>
> T2 bukan first committer untuk C, sehingga T2 abort dan perubahan lokalnya, yaitu $C = 35$ dan $D = 16$, dibuang.
>
> Status akhir: T1 commit, T3 commit, T2 abort. Nilai akhir adalah $A = 10$, $B = 15$, $C = 50$, dan $D = 30$, dengan versi baru $B$ dan $C$ dari T3.

### Multiversion timestamp ordering pada soal UAS 2021/2022

Urutan instruksi: R1(A), R2(C), R3(A), R2(B), W1(A), R3(C), W2(C), R1(C), W1(C), C1, R2(D), W2(D), C2, R3(D), C3, dengan $TS(T_1, T_2, T_3) = (1, 2, 3)$. Jelaskan eksekusi dengan multiversion timestamp ordering, termasuk versi data dan proses rollback.

> [!example]- Jawaban
> Empat read pertama membaca versi awal dan membuat $\text{R-TS}(A_0) = 3$, $\text{R-TS}(C_0) = 2$, serta $\text{R-TS}(B_0) = 2$.
>
> W1(A) gagal karena $TS(T_1) = 1 < \text{R-TS}(A_0) = 3$. T1 di-rollback dan mendapat timestamp 4. Eksekusi ulang R1(A) membaca $A_0$, lalu W1(A) membuat $A_4$.
>
> R3(C) membaca $C_0$ dan membuat $\text{R-TS}(C_0) = 3$. W2(C) gagal karena $2 < 3$. T2 di-rollback dan mendapat timestamp 5.
>
> Eksekusi ulang R2(C) dan R2(B) membaca versi awal, lalu W2(C) membuat $C_5$.
>
> R1(C) dengan timestamp 4 membaca $C_0$, karena $C_5$ lebih besar daripada 4. Namun, $\text{R-TS}(C_0)$ sudah 5, sehingga W1(C) gagal karena $4 < 5$.
>
> T1 di-rollback lagi, versi $A_4$ dihapus, dan T1 mendapat timestamp 6.
>
> Eksekusi ulang R1(A) membaca $A_0$, W1(A) membuat $A_6$, R1(C) membaca $C_5$, dan W1(C) membuat $C_6$. Setelah itu C1 dijalankan.
>
> R2(D) membaca $D_0$ dan W2(D) membuat $D_5$, lalu C2 dijalankan. R3(D) dengan timestamp 3 membaca $D_0$, lalu C3 dijalankan.
>
> Versi akhir: A memiliki $A_0$ dan $A_6$; B memiliki $B_0$; C memiliki $C_0$, $C_5$, dan $C_6$; D memiliki $D_0$ dan $D_5$.
>
> Catatan: T1 membaca $C_5$ milik T2 lalu commit sebelum T2 commit.
>
> MVTO murni tidak mencegah hal ini, sehingga schedule tidak recoverable kecuali sistem menambahkan commit dependency.

### Phantom phenomenon pada soal UAS 2024/2025

T1 menjalankan `SELECT AVG(IPK) FROM mahasiswa WHERE jurusan = 'IF'` tanpa commit. Kemudian T2 menyisipkan mahasiswa baru berjurusan IF dan langsung commit. Setelah itu T1 menjalankan query agregat lagi lalu commit. Apakah T1 dan T2 konflik? Sebutkan fenomenanya dan cara menanganinya.

> [!example]- Jawaban
> Kedua transaksi konflik secara konseptual walaupun tidak mengakses tuple yang sama.
>
> T1 membaca informasi tentang himpunan tuple yang memenuhi predicate `jurusan = 'IF'`, sedangkan T2 mengubah himpunan tersebut dengan menyisipkan tuple baru.
>
> Fenomena ini adalah phantom phenomenon.
>
> Jika T1 mengulang predicate read yang sama, T1 dapat melihat tuple baru.
>
> Hasil tersebut berbeda dari eksekusi serial mana pun yang menempatkan T1 seluruhnya sebelum T2.
>
> Cara pertama adalah mengaitkan item data dengan relasi `mahasiswa`:
>
> T1 memperoleh S-lock pada item itu, dan T2 harus memperoleh X-lock sebelum insert, sehingga T2 menunggu T1.
>
> Cara kedua, dengan concurrency yang lebih baik, adalah index locking.
>
> T1 mengunci dalam S-mode semua leaf index `jurusan` yang diaksesnya.
>
> Insert T2 harus memperoleh X-lock pada leaf yang terdampak, sehingga konflik terdeteksi.
>
> Isolation level serializable pada DBMS yang mendukungnya juga mencegah fenomena ini.

## Latihan Recovery System

Semua log memakai immediate database modification. Jawaban adalah turunan penulis; soal log dengan abort dan restart mengikuti pembahasan pada dokumen latihan dan diperiksa ulang.

### Log dan recovery pada soal UAS 2017/2018

Gunakan schedule T1:R(X), T1:R(Y), T1:W(X), T3:W(Y), T2:R(Y), T1:W(Z), T2:R(X). Start transaksi tepat sebelum instruksi pertamanya dan commit tepat setelah instruksi terakhirnya. (a) Tuliskan isi log. (b) Jelaskan recovery jika system failure terjadi setelah T2:R(Y). (c) Jelaskan WAL dan alasannya.

> [!example]- Jawaban
> **(a)**
>
> Nilai lama ditulis dengan indeks 0 dan nilai baru dengan indeks 1. T3 hanya memiliki satu instruksi, sehingga commit tepat setelah W3(Y).
>
> `<T1 start>`, `<T1, X, X0, X1>`, `<T3 start>`, `<T3, Y, Y0, Y1>`, `<T3 commit>`, `<T2 start>`, `<T1, Z, Z0, Z1>`, `<T1 commit>`, `<T2 commit>`.
>
> **(b)**
>
> Saat failure, log berakhir pada `<T2 start>`. Tidak ada checkpoint, sehingga redo phase memindai dari awal log dengan undo-list kosong.
>
> Redo phase: `<T1 start>` menambah T1; `<T1, X, X0, X1>` di-redo menjadi X1; `<T3 start>` menambah T3; `<T3, Y, Y0, Y1>` di-redo menjadi Y1;
>
> `<T3 commit>` menghapus T3; `<T2 start>` menambah T2. Undo-list akhir adalah T1 dan T2.
>
> Undo phase memindai mundur. `<T2 start>` ditemukan lebih dahulu, sehingga ditulis `<T2 abort>`.
>
> Lalu `<T1, X, X0, X1>` di-undo menjadi X0 dengan log `<T1, X, X0>`. Terakhir `<T1 start>` ditemukan, sehingga ditulis `<T1 abort>`.
>
> Nilai akhir: X = X0 dan Y = Y1. Perubahan T3 bertahan karena T3 sudah commit.
>
> **(c)**
>
> WAL mengharuskan semua log record yang berkaitan dengan sebuah blok data di-output ke stable storage sebelum blok tersebut di-output ke disk.
>
> WAL diperlukan karena steal policy mengizinkan blok berisi perubahan transaksi uncommitted ditulis ke disk.
>
> Tanpa WAL, jika blok X berisi X1 ditulis ke disk lalu crash terjadi sebelum `<T1, X, X0, X1>` tersimpan, nilai X0 tidak dapat dipulihkan.

### Log dengan checkpoint pada soal UAS 2020/2021

Schedule: R1(A); R2(A); R3(E); R1(B); R4(B); W3(C); R4(A); W3(E); C3; W2(C); R2(D); W2(D); C2; R1(C); C1; W4(B); C4. Nilai awal A0 sampai E0, dan setiap write mengubah $X_i$ menjadi $X_{i+1}$. Checkpoint tepat setelah R2(D). (a) Tuliskan isi log. (b) Jelaskan recovery jika system failure terjadi tepat sebelum T4 commit.

> [!example]- Jawaban
> **(a)**
>
> Start setiap transaksi ditulis tepat sebelum instruksi pertamanya. Pada saat checkpoint, T3 sudah commit, sedangkan T1, T2, dan T4 masih aktif.
>
> - `<T1 start>`
> - `<T2 start>`
> - `<T3 start>`
> - `<T4 start>`
> - `<T3, C, C0, C1>`
> - `<T3, E, E0, E1>`
> - `<T3 commit>`
> - `<T2, C, C1, C2>`
> - `<checkpoint {T1, T2, T4}>`
> - `<T2, D, D0, D1>`
> - `<T2 commit>`
> - `<T1 commit>`
> - `<T4, B, B0, B1>`
> - `<T4 commit>`
>
> **(b)**
>
> Failure terjadi sebelum `<T4 commit>` ditulis, sehingga log berakhir pada `<T4, B, B0, B1>`.
>
> Redo phase dimulai dari checkpoint dengan undo-list T1, T2, T4.
>
> | Log record | Tindakan | Undo-list |
> | --- | --- | --- |
> | `<T2, D, D0, D1>` | redo, D = D1 | T1, T2, T4 |
> | `<T2 commit>` | hapus T2 | T1, T4 |
> | `<T1 commit>` | hapus T1 | T4 |
> | `<T4, B, B0, B1>` | redo, B = B1 | T4 |
>
> Undo phase memindai mundur dari akhir log. `<T4, B, B0, B1>` di-undo menjadi B0 dengan log `<T4, B, B0>`.
>
> Pemindaian berlanjut melewati checkpoint sampai `<T4 start>`, lalu ditulis `<T4 abort>`.
>
> Nilai akhir: A = A0, B = B0, C = C2, D = D1, dan E = E1.

### Log dengan abort dan restart

Schedule: R1(A); R2(B); R3(C); R1(B); R2(D); R3(A); W2(D); A2; W3(C); C3; W1(A); C1; R2(B); R2(D); W2(D); W2(A); C2. Nilai awal A0 sampai D0, dan setiap write mengubah $X_i$ menjadi $X_{i+1}$. Checkpoint terakhir tepat setelah T2 menyelesaikan rollback, dan system failure terjadi tepat sebelum T2 commit setelah dijalankan kembali. (a) Jelaskan recovery. (b) Tuliskan log final.

> [!example]- Jawaban
> **(a)**
>
> Log sampai checkpoint adalah `<T1 start>`, `<T2 start>`, `<T3 start>`, `<T2, D, D0, D1>`, `<T2, D, D0>`, `<T2 abort>`, dan `<checkpoint {T1, T3}>`.
>
> T2 sudah abort dan D sudah kembali ke D0.
>
> Setelah checkpoint, log berisi `<T3, C, C0, C1>`, `<T3 commit>`, `<T1, A, A0, A1>`, `<T1 commit>`, `<T2 start>`, `<T2, D, D0, D1>`, dan `<T2, A, A1, A2>`.
>
> | Log record | Tindakan redo | Undo-list |
> | --- | --- | --- |
> | awal | dari checkpoint | T1, T3 |
> | `<T3, C, C0, C1>` | C = C1 | T1, T3 |
> | `<T3 commit>` | hapus T3 | T1 |
> | `<T1, A, A0, A1>` | A = A1 | T1 |
> | `<T1 commit>` | hapus T1 | kosong |
> | `<T2 start>` | tambah T2 | T2 |
> | `<T2, D, D0, D1>` | D = D1 | T2 |
> | `<T2, A, A1, A2>` | A = A2 | T2 |
>
> Undo phase untuk T2: `<T2, A, A1, A2>` di-undo menjadi A1 dengan log `<T2, A, A1>`, lalu `<T2, D, D0, D1>` di-undo menjadi D0 dengan log `<T2, D, D0>`.
>
> Saat `<T2 start>` kedua ditemukan, ditulis `<T2 abort>`.
>
> Nilai akhir: A = A1, B = B0, C = C1, dan D = D0.
>
> **(b)**
>
> Log final adalah log sebelum failure ditambah tiga record hasil undo phase: `<T2, A, A1>`, `<T2, D, D0>`, dan `<T2 abort>`.

### Log dan recovery pada soal UAS 2019/2020

Pakai schedule hasil soal Thomas' Write Rule di atas. (a) Tuliskan isi log dengan immediate database modification. Nilai awal A, B, C, D adalah 5, 35, 20, 10, dan checkpoint dilakukan tepat setelah eksekusi Write(C) pada Ty. (b) Jika terjadi system failure tepat setelah Write(D) dan sebelum commit, jelaskan langkah demi langkah proses recovery. (c) Jelaskan apa itu write-ahead logging (WAL) dan alasannya.

> [!example]- Jawaban
>
> Asumsi: write yang diabaikan Thomas' Write Rule tidak ditulis ke log, sehingga checkpoint dipasang tepat setelah W2(C) diproses.
>
> Setiap restart menulis `<Ti start>` baru. Teks soal menyebut Tz pada Write(D), tetapi Write(D) dilakukan Ty, sehingga yang dimaksud adalah Ty.
>
> **(a)**
>
> Nilai yang ditulis: W3(C) memberi `C = 50`; W3(B) memberi `B = 35 - 0.1*50 = 30`; W2(D) memberi `D = 0.2*10 + 5 = 7`.
>
> Isi log, berurutan:
> 1. `<T1 start>`
> 2. `<T2 start>`
> 3. `<T3 start>`
> 4. `<T3, C, 20, 50>`
> 5. `<checkpoint {T1, T2, T3}>`
> 6. `<T1 abort>`
> 7. `<T1 start>`
> 8. `<T1 commit>`
> 9. `<T3, C, 20>`
> 10. `<T3 abort>`
> 11. `<T3 start>`
> 12. `<T3, C, 20, 50>`
> 13. `<T3, B, 35, 30>`
> 14. `<T3 commit>`
> 15. `<T2, D, 10, 7>`
> 16. `<T2 commit>`
>
> T1 tidak memiliki update, sehingga rollback T1 hanya menulis `<T1 abort>`. Rollback T3 menulis compensation record `<T3, C, 20>` sebelum `<T3 abort>`.
>
> **(b)**
>
> Log yang tersisa saat failure berakhir pada `<T2, D, 10, 7>`.
>
> Checkpoint terakhir berisi daftar `{T1, T2, T3}`, sehingga undo-list awal adalah T1, T2, T3. Disk saat checkpoint: `A = 5, B = 35, C = 50, D = 10`.
>
> Redo phase, memindai maju dari checkpoint:
>
> | Log record | Tindakan | Undo-list |
> | --- | --- | --- |
> | `<T1 abort>` | Hapus T1 | T2, T3 |
> | `<T1 start>` | Tambah T1 | T1, T2, T3 |
> | `<T1 commit>` | Hapus T1 | T2, T3 |
> | `<T3, C, 20>` | Redo, `C = 20` | T2, T3 |
> | `<T3 abort>` | Hapus T3 | T2 |
> | `<T3 start>` | Tambah T3 | T2, T3 |
> | `<T3, C, 20, 50>` | Redo, `C = 50` | T2, T3 |
> | `<T3, B, 35, 30>` | Redo, `B = 30` | T2, T3 |
> | `<T3 commit>` | Hapus T3 | T2 |
> | `<T2, D, 10, 7>` | Redo, `D = 7` | T2 |
>
> Undo phase, memindai mundur dengan undo-list T2:
>
> `<T2, D, 10, 7>`: undo, `D = 10`, tulis `<T2, D, 10>`.
>
> Pemindaian berlanjut melewati checkpoint sampai `<T2 start>`. Di sana tulis `<T2 abort>` dan T2 keluar dari undo-list.
>
> Nilai akhir: `A = 5, B = 30, C = 50, D = 10`. Log final adalah log di atas ditambah `<T2, D, 10>` dan `<T2 abort>`.
>
> **(c)**
>
> WAL: sebelum blok data di main memory ditulis ke disk, semua log record untuk data pada blok itu harus sudah ada di stable storage.
>
> Alasannya, jawaban lengkap ada pada kelompok Write-ahead logging di bawah.

### Write-ahead logging

Jelaskan apa yang dimaksud dengan write-ahead logging (WAL) dan mengapa WAL harus dilakukan.

> [!example]- Jawaban
> WAL adalah aturan urutan output antara log dan blok data.
>
> Sebelum sebuah blok data di main memory di-output ke disk, semua log record untuk data pada blok tersebut harus sudah ada di stable storage.
>
> WAL harus dilakukan karena sistem memakai steal policy, sehingga blok berisi perubahan transaksi yang belum commit dapat ditulis ke disk.
>
> Jika crash terjadi, recovery membutuhkan nilai lama pada log record untuk meng-undo perubahan tersebut.
>
> Tanpa WAL, log record berisi nilai lama dapat masih berada di log buffer ketika crash terjadi dan hilang.
>
> Perubahan transaksi uncommitted di disk kemudian tidak dapat dibatalkan, sehingga atomicity dilanggar.

## Latihan Database Security

Perintah SQL di bawah ini adalah salah satu jawaban yang benar; nama view dan role boleh berbeda.

### Pilihan ganda dan benar-salah

Jawab setiap pernyataan berikut. (a) Kasus kebocoran data pribadi pengguna termasuk jenis ancaman apa? (b) Mencegah pengambilan data individual dilakukan dengan control measure apa? (c) Log basis data yang mencatat semua operasi disebut apa? (d) Covert channel merupakan masalah yang ditangani control measure apa? (e) Benar atau salah: pada star property, subject $S$ tidak boleh menulis object $O$ kecuali $class(S) \le class(O)$. (f) Benar atau salah: public-key encryption memakai kunci yang sama untuk enkripsi dan dekripsi.

> [!example]- Jawaban
> **(a)**
>
> Loss of confidentiality, karena data terungkap kepada pihak yang tidak berhak.
>
> **(b)**
>
> Inference control.
>
> **(c)**
>
> Audit trail.
>
> **(d)**
>
> Flow control, karena covert channel mengalirkan informasi dari level tinggi ke level rendah.
>
> **(e)**
>
> Benar. Aturan ini adalah no write down.
>
> **(f)**
>
> Salah. Public-key encryption memakai public key untuk enkripsi dan private key untuk dekripsi.

### Grant dan revoke pada soal UAS 2020/2021

Skema: Pembeli = (IDPembeli, Nama, Alamat, JenisKelamin, Kategori); DetilPembelian = (IDPembeli, IDBarang, TanggalBeli, NamaBarang, Jumlah, TotalHarga); Barang = (IDBarang, Nama, Brand, Deskripsi, HargaSatuan). Tuliskan perintah SQL untuk: (a) Lisa sebagai kasir dapat melihat, menambah, dan mengubah DetilPembelian tetapi tidak menghapus; (b) administrator dapat menambah, mengubah, dan menghapus Pembeli serta meneruskan privilege tersebut, dengan Jennie dan Rose sebagai administrator; (c) Jisoo hanya dapat membaca Barang dengan Brand MamyPoko dan HargaSatuan di atas 40.000 dan di bawah 500.000; (d) mencabut hak Lisa untuk mengubah DetilPembelian.

> [!example]- Jawaban
> **(a)**
>
> `create role kasir;`
>
> `grant select, insert, update on DetilPembelian to kasir;`
>
> `grant kasir to Lisa;`
>
> **(b)**
>
> Role administrator diberi privilege dengan `with grant option`, lalu role diberikan kepada Jennie dan Rose.
>
> `create role administrator;`
>
> `grant insert, update, delete on Pembeli to administrator with grant option;`
>
> `grant administrator to Jennie, Rose;`
>
> **(c)**
>
> View membatasi baris yang dapat dibaca Jisoo.
>
> `create view BarangMamyPoko as`
>
> `select * from Barang`
>
> `where Brand = 'MamyPoko' and HargaSatuan > 40000 and HargaSatuan < 500000;`
>
> `grant select on BarangMamyPoko to Jisoo;`
>
> **(d)**
>
> Karena update diberikan melalui role kasir, privilege dicabut dari role tersebut.
>
> Jika Lisa satu-satunya anggota kasir, cara ini tidak memengaruhi pengguna lain.
>
> `revoke update on DetilPembelian from kasir;`

### Authorization-grant graph

DBA memberi `select` pada relasi Pegawai kepada U1 dan U2 dengan grant option. U1 meneruskannya ke U3 dengan grant option, U2 meneruskannya ke U3 dan U4, lalu U3 meneruskannya ke U5. (a) Tuliskan busur authorization-grant graph. (b) Siapa yang kehilangan privilege jika DBA menjalankan `revoke select on Pegawai from U1 cascade`? (c) Apa yang terjadi jika DBA menjalankan revoke yang sama dengan `restrict`?

> [!example]- Jawaban
> **(a)**
>
> Busur graph: DBA ke U1, DBA ke U2, U1 ke U3, U2 ke U3, U2 ke U4, dan U3 ke U5.
>
> **(b)**
>
> Busur DBA ke U1 dihapus, sehingga U1 tidak lagi terjangkau dari root dan kehilangan privilege. Busur U1 ke U3 ikut terhapus.
>
> U3 masih memegang `select` melalui U2, tetapi tanpa grant option, karena U2 memberikannya tanpa grant option.
>
> Privilege U5 diberikan U3 memakai grant option yang berasal dari U1. Grant option itu hilang, sehingga U5 ikut kehilangan privilege.
>
> Jadi, U1 dan U5 kehilangan privilege, sedangkan U3 tetap memegang `select` tanpa grant option.
>
> **(c)**
>
> Dengan `restrict`, sistem mengembalikan error jika pencabutan menimbulkan cascading revocation.
>
> Pencabutan ini ikut menghapus privilege yang diberikan U1 kepada U3, sehingga sistem menolak perintah tersebut dan tidak ada privilege yang dicabut.

### Ancaman keamanan pada aplikasi transportasi

Sebuah perusahaan on-demand transportation mengelola data layanan, pelanggan, transaksi pelanggan, driver, dan transaksi driver. Siapa pun dapat melihat daftar layanan, tetapi hanya pelanggan terdaftar yang dapat bertransaksi. Data pelanggan hanya boleh diketahui pengguna tertentu, dan driver mendapat akses khusus ke bagian aplikasi tertentu. Sebutkan tiga jenis ancaman, contohnya pada kasus ini, dan mekanisme pencegahannya.

> [!example]- Jawaban
> **(a)**
>
> Loss of integrity. Contoh: driver memanipulasi tarif atau status perjalanan melalui SQL injection pada formulir aplikasi.
>
> Pencegahan: prepared statement dengan parameter dan otorisasi yang hanya memberi driver privilege update pada status perjalanannya.
>
> Audit trail mencatat setiap perubahan untuk pelacakan.
>
> **(b)**
>
> Loss of availability. Contoh: server basis data tidak dapat diakses karena kegagalan site utama pada jam sibuk, sehingga pelanggan tidak dapat memesan.
>
> Pencegahan: backup berkala, recovery system, dan remote backup dengan hot-spare.
>
> Untuk banjir request, firewall dan rate limiting dipakai (di luar slide).
>
> **(c)**
>
> Loss of confidentiality. Contoh: nomor telepon dan alamat pelanggan terbaca oleh pengguna umum atau oleh driver yang tidak sedang melayani pelanggan tersebut.
>
> Pencegahan: view atau row-level authorization yang hanya menampilkan data pelanggan pada pesanan aktif driver.
>
> Selain itu, atribut sensitif dienkripsi dan akun internal memakai two-factor authentication.

### UAS 2017/2018 no. 3a: privilege dan SQL pada relasi Karyawan

Skema: Karyawan(NoKaryawan, TanggalLahir, Alamat, JenisKelamin, GajiPokok, KodeDep), Departemen(KodeDep, NamaDep, Lokasi), dan ManagerDepartemen(KodeDep, NoKaryawan, TanggalMulai) dengan dua foreign key. (i) Privilege apa yang harus dimiliki user agar dapat membuat semua relasi? (ii) Tulis SQL, gunakan view jika perlu: (a) kepala departemen (User A dan B) boleh menambah, mengubah, dan menghapus data ManagerDepartemen serta meneruskan privilege itu; (b) User D boleh membaca semua atribut Karyawan dan Departemen kecuali GajiPokok, NamaDep, dan Lokasi.

> [!example]- Jawaban
>
> **(i)**
>
> User harus memiliki privilege CREATE TABLE dan CREATE SCHEMA (slide 14).
>
> Foreign key pada ManagerDepartemen tidak butuh privilege REFERENCES tambahan,
>
> karena user yang sama membuat semua relasi dan memiliki tabel yang dirujuk.
>
> Pada PostgreSQL 15 ke atas, user baru juga perlu `GRANT CREATE ON SCHEMA public` karena role baru tidak memilikinya secara default.
>
> **(ii)(a)**
>
> `CREATE ROLE kepala_departemen;`
>
>
>
> `GRANT INSERT, UPDATE, DELETE ON ManagerDepartemen TO kepala_departemen WITH GRANT OPTION;`
>
>
>
> `GRANT kepala_departemen TO A, B;`
>
> **(ii)(b)**
>
> `CREATE VIEW Karyawan_Secured AS SELECT NoKaryawan, TanggalLahir, Alamat, JenisKelamin, KodeDep FROM Karyawan;`
>
>
>
> `CREATE VIEW Departemen_Secured AS SELECT KodeDep FROM Departemen;`
>
>
>
> `GRANT SELECT ON Karyawan_Secured TO D;`
>
>
>
> `GRANT SELECT ON Departemen_Secured TO D;`
>
> Atribut Karyawan yang dikecualikan hanya GajiPokok, dan dari Departemen hanya KodeDep yang tersisa.
>
> Alternatif tanpa view adalah privilege kolom, misalnya `GRANT SELECT (NoKaryawan, TanggalLahir, Alamat, JenisKelamin, KodeDep) ON Karyawan TO D`.
>
> Pengujian di PostgreSQL: anggota role kepala_departemen dapat meneruskan INSERT, dan D hanya memiliki SELECT pada view, bukan pada tabel dasar.

### UAS 2017/2018 no. 3b: tiga ancaman pada UPT E-Learning ITB

UPT E-Learning ITB mengelola data course, materi per course, mahasiswa, dosen, dan nilai mahasiswa. Data diakses lewat situs web; hanya pengguna terdaftar yang dapat memakai aplikasi secara penuh, dan mahasiswa serta dosen adalah penggunanya. Sebutkan dan jelaskan tiga jenis ancaman terhadap basis data, satu contoh masing-masing pada persoalan ini, cara penanggulangannya, dan level keamanan tempat penanggulangan dilakukan.

> [!example]- Jawaban
>
> **Loss of integrity**
>
> Pengertian: data diubah, disisipkan, atau dihapus secara tidak sah.
>
> Contoh: mahasiswa memanfaatkan celah otorisasi aplikasi untuk mengubah nilainya dari E menjadi A.
>
> Penanggulangan: GRANT SELECT pada nilai untuk mahasiswa dan UPDATE hanya untuk dosen pengampu, serta audit trail untuk melacak perubahan.
>
> Level: level database (GRANT) dan level aplikasi.
>
> **Loss of availability**
>
> Pengertian: data atau sistem tidak dapat diakses pengguna yang berhak saat dibutuhkan.
>
> Contoh: situs dibanjiri request palsu (DoS) saat pengumpulan tugas atau ujian online.
>
> Penanggulangan: backup berkala, recovery system, dan remote backup dengan hot-spare; firewall dan rate limiting untuk banjir request (di luar slide).
>
> Level: level database (pemulihan) dan server atau jaringan (firewall).
>
> **Loss of confidentiality**
>
> Pengertian: data terungkap kepada pihak yang tidak berwenang (slide 7).
>
> Contoh: penyerang memasukkan `X' or 'Y' = 'Y` pada pencarian mahasiswa sehingga seluruh baris tabel mahasiswa terbaca.
>
> Penanggulangan:
>
> prepared statement dengan input sebagai parameter (slide 51), view per pengguna seperti `where takes.ID = syscontext.user_id()` (slide 58),
>
> dan enkripsi data sensitif (slide 48).
>
> Level: level aplikasi (prepared statement) dan level database (GRANT, view, enkripsi).
>
> Catatan: payload `X' or 'Y' = 'Y` hanya membuat baris dari tabel yang sedang di-query ikut terbaca.
>
> Agar nilai mahasiswa bocor, query yang diserang harus membaca tabel itu atau penyerang memakai UNION.
>
> Slide tidak memuat daftar level seperti operating system atau network;
>
> yang ada di slide adalah level database dan level aplikasi (slide 58 sampai 60).

### UAS 2018/2019 no. 3a: GRANT dan REVOKE pada Pelanggan, Barang, Pesanan

Skema: Pelanggan(IDPelanggan, nama, alamat, nokartukredit, jeniskelamin), Barang(IDBarang, nama, deskripsi, hargadasar), dan Pesanan(IDBarang, IDPelanggan, tanggal, nokartukredit, kuantitas, totalharga). Tulis SQL untuk: (1) User A membaca ketiga tabel tanpa perubahan; (2) administrator (User B dan C) menambah, mengubah, menghapus Pelanggan dan meneruskan privilege itu; (3) User D hanya membaca Pesanan untuk IDBarang = 12345 dan tahun 2014; (4) terkait (1), cabut hak A membaca Pesanan.

> [!example]- Jawaban
>
> **(1)**
>
> `GRANT SELECT ON Pelanggan TO A;`
>
>
>
> `GRANT SELECT ON Barang TO A;`
>
>
>
> `GRANT SELECT ON Pesanan TO A;`
>
> **(2)**
>
> `CREATE ROLE administrator;`
>
>
>
> `GRANT INSERT, UPDATE, DELETE ON Pelanggan TO administrator WITH GRANT OPTION;`
>
>
>
> `GRANT administrator TO B, C;`
>
> **(3)**
>
> `CREATE VIEW Pesanan_D AS SELECT * FROM Pesanan WHERE IDBarang = 12345 AND extract(year from tanggal) = 2014;`
>
>
>
> `GRANT SELECT ON Pesanan_D TO D;`
>
> **(4)**
>
> `REVOKE SELECT ON Pesanan FROM A;`
>
> `extract(year from ...)` berlaku di PostgreSQL, sedangkan `YEAR()` hanya ada di MySQL dan SQL Server. Jika IDBarang bertipe teks, tulis `'12345'`.
>
> Pengujian di PostgreSQL:
>
> D hanya melihat 1 dari 3 baris contoh, anggota role administrator dapat meneruskan privilege, dan hak A pada Pesanan hilang setelah (4).

### UAS 2018/2019 no. 3b: ancaman pada situs e-commerce

Situs e-commerce menjual barang online. Pengunjung boleh melihat daftar barang, hanya pelanggan terdaftar yang boleh membeli dan melihat produk atau harga khusus, data supplier tidak dipublikasikan, dan supplier mendapat akses khusus. Lengkapi tabel ancaman: pengertian, satu contoh pada persoalan, dan satu contoh pencegahan untuk loss of integrity, loss of availability, dan loss of confidentiality.

> [!example]- Jawaban
>
> **Loss of integrity**
>
> Pengertian: data diubah, disisipkan, atau dihapus secara tidak sah.
>
> Contoh: penyerang memasukkan `X'; update ... set harga = ...; --` pada kolom pencarian produk sehingga harga khusus berubah.
>
> Penanggulangan: prepared statement (slide 51), GRANT hanya hak yang diperlukan, dan audit trail untuk melacak pelaku (slide 60).
>
> **Loss of availability**
>
> Pengertian: data atau sistem tidak dapat diakses pengguna yang berhak saat dibutuhkan.
>
> Contoh: situs tidak dapat dipakai pelanggan terdaftar karena server atau basis data gagal saat diskon besar.
>
> Penanggulangan: backup dan recovery system, remote backup dengan hot-spare; firewall dan rate limiting untuk banjir request (di luar slide).
>
> **Loss of confidentiality**
>
> Pengertian: data terungkap kepada pihak yang tidak berwenang (slide 7).
>
> Contoh: pengunjung umum atau supplier lain melihat produk khusus, harga khusus, atau data supplier.
>
> Penanggulangan:
>
> view dan GRANT per jenis user, otorisasi tingkat aplikasi (slide 58 dan 59), two-factor authentication untuk pelanggan terdaftar (slide 55),
>
> dan enkripsi data sensitif (slide 48).
>
> Catatan: XSRF tidak dipakai sebagai contoh integrity, karena XSRF hanya memicu aksi atas nama pengguna yang sedang login.
>
> SQL injection dengan statement update adalah contoh yang lebih tepat (slide 51).

### UAS 2019/2020 no. 3a: empat cara pencegahan ancaman

Ada empat jenis cara pencegahan atau penanggulangan ancaman keamanan data: (i) access control, (ii) inference control, (iii) flow control, dan (iv) encryption. Untuk tiap jenis, jelaskan maksudnya dan berikan satu contoh penerapannya.

> [!example]- Jawaban
>
> **(i) Access control**
>
> Maksud: membatasi akses ke basis data secara keseluruhan lewat user account dan password, GRANT, REVOKE, view, dan role (slide 8 sampai 14).
>
> Contoh: `GRANT SELECT ON nilai TO mahasiswa;` dan `GRANT UPDATE ON nilai TO dosen;`.
>
> **(ii) Inference control**
>
> Maksud: menanggulangi masalah statistical database dengan melarang pengambilan data individual;
>
> hanya query agregat yang diizinkan (slide 38 sampai 41).
>
> Contoh:
>
> bagian akademik hanya boleh menjalankan AVG atau COUNT nilai per mata kuliah,
>
> dan query agregat pada kelompok yang hanya berisi satu mahasiswa ditolak karena membocorkan nilai individual.
>
> **(iii) Flow control**
>
> Maksud:
>
> mencegah informasi mengalir, secara eksplisit maupun implisit, ke objek yang kurang terlindungi, termasuk lewat covert channel (slide 42 dan 43).
>
> Contoh: MAC dengan star property melarang proses berclearance tinggi menulis ke tabel pengumuman publik yang berklasifikasi lebih rendah.
>
> **(iv) Encryption**
>
> Maksud: mengodekan data sensitif dengan algoritme tertentu sehingga tidak terbaca tanpa kunci (slide 44 sampai 49).
>
> Contoh: kolom nomor kartu kredit atau password disimpan terenkripsi, dan data yang melintas jaringan memakai HTTPS dengan digital certificate.

### UAS 2019/2020 no. 3b: dua ancaman pada UPT E-Learning ITB

UPT E-Learning ITB mengelola data course, materi per course, mahasiswa, dosen, dan nilai mahasiswa. Data diakses lewat situs web; hanya pengguna terdaftar yang dapat memakai aplikasi secara penuh, dan mahasiswa serta dosen adalah penggunanya. Sebutkan dan jelaskan dua contoh ancaman keamanan data pada situs online course ITB tersebut. Untuk tiap contoh, jelaskan satu mekanisme data security untuk mencegah atau menanggulanginya.

> [!example]- Jawaban
>
> **Ancaman 1: loss of integrity**
>
> Contoh: mahasiswa memanfaatkan celah otorisasi aplikasi untuk mengubah nilainya dari E menjadi A.
>
> Mekanisme:
>
> access control dengan GRANT, yaitu mahasiswa hanya diberi SELECT pada nilai dan hanya dosen pengampu yang diberi UPDATE,
>
> ditambah audit trail untuk melacak perubahan.
>
> **Ancaman 2: loss of confidentiality**
>
> Contoh: penyerang memasukkan `X' or 'Y' = 'Y` pada pencarian data mahasiswa sehingga seluruh baris tabel mahasiswa terbaca.
>
> Mekanisme:
>
> prepared statement dengan input sebagai parameter (slide 51),
>
> dan view dengan identitas pengguna agar mahasiswa hanya membaca datanya sendiri (slide 58).

## Latihan Cheat Sheet SQL PostgreSQL

Latihan khusus belum diberikan. Soal SQL untuk otorisasi ada pada Latihan Database Security, dan soal SQL tuning ada pada bagian Query Processing.
