---
title: Transaction
---

Bundel UTS 2017 no. 3 (PDF 5–6), UTS 2019 no. 3 (PDF 8), UTS 2020 no. 4 (PDF 11); Google Docs: Transactions dan Transactions 2.

## Uji urutan konflik dan ketergantungan pembaca secara terpisah.

Untuk conflict serializability, cari apakah graph konflik asiklik sehingga ada urutan serial yang memenuhi semua edge. Untuk recoverability, periksa apakah penulis commit sebelum pembacanya commit. Untuk cascadeless, syaratnya lebih kuat karena penulis harus commit sebelum nilainya dibaca. Perbedaan titik pemeriksaan ini menjelaskan mengapa satu schedule dapat lolos satu uji tetapi gagal pada uji lain.

## Transaksi dan ACID

Sebuah transaksi menyatukan operasi read dan write menjadi satu unit pekerjaan yang mempunyai jaminan **ACID**. Atomicity memastikan semua efek berhasil bersama atau dibatalkan. Consistency berarti transaksi yang benar membawa state konsisten ke state konsisten. Isolation mengendalikan interaksi transaksi sesuai tingkat isolasi; pada serializable, efeknya setara suatu eksekusi serial. Durability memastikan hasil commit bertahan sesuai model kegagalan sistem. Empat sifat ini menjawab masalah yang berbeda, sehingga contoh bisnis perlu menjelaskan peran masing-masing.

DBMS menyediakan atomicity/recovery dan mekanisme isolation, serta menegakkan constraint yang dinyatakan. Logika bisnis yang menjaga invariant tetap tanggung jawab pembuat transaksi. Dua transaksi masing-masing benar dapat berinteraksi salah tanpa concurrency control.

### Contoh dan Maknanya

Misalkan transaksi pemesanan membaca stok, memastikan stok positif, menurunkannya, lalu membuat tiket. Atomicity mencegah stok berkurang tanpa tiket. Consistency menjaga aturan seperti stok tidak negatif. Isolation mengatur dua pembeli yang bersaing untuk kursi terakhir agar tidak menghasilkan dua tiket yang tidak sah. Durability memastikan tiket yang telah commit tetap tersedia setelah crash. Satu contoh bisnis ini menghubungkan empat sifat ACID dengan empat pertanyaan yang berbeda.**Jebakan:** ACID seluruhnya tanggung jawab DBMS saja adalah pernyataan salah: transaksi dengan logika keliru tetap dapat melanggar aturan bisnis.

Sumber: 09 slide 5–9. Soal terkait: ACID di Luar Perbankan.

## State Transaksi

Menjalankan statement terakhir belum selalu berarti transaksi telah berhasil secara permanen. Selama masih bekerja, transaksi berada pada state **active**; setelah statement terakhir, ia masuk partially committed karena proses commit dan ketahanan hasil masih perlu dipastikan. Jika tahap ini berhasil, state menjadi committed. Kegagalan dari active atau partially committed membawa transaksi ke failed, lalu rollback menghapus efeknya hingga mencapai aborted. Urutan state ini menjelaskan mengapa sistem masih dapat membatalkan transaksi sesudah perhitungan aplikasinya selesai.

Aborted dapat dihentikan atau di-restart sesuai sebab dan kebijakan. Restart bukan melanjutkan sembarang dari tengah program dengan nilai lokal lama; efek percobaan gagal sudah dibatalkan dan operasi perlu dieksekusi kembali secara benar.

Commit adalah transisi setelah partially committed; kegagalan membutuhkan rollback sebelum aborted, lalu restart opsional. 09 slide 10

### Contoh dan Maknanya

Setelah INSERT tiket terakhir tetapi sebelum commit durable, crash masih dapat menggagalkan transaksi. Karena itu “statement selesai” belum sama dengan “committed”. Setelah abort, kursi dan tiket dikembalikan ke keadaan sebelum percobaan.**Jebakan:** Partially committed bukan separuh data sengaja dipertahankan; ia menandai tahap sebelum commit final.

Sumber: 09 slide 10. Soal terkait: ACID di Luar Perbankan.

## Schedule Serial dan Konkuren

Ketika beberapa transaksi berjalan, DBMS membentuk sebuah **schedule**, yaitu urutan gabungan operasi yang tetap menjaga urutan internal setiap transaksi. Schedule serial menyelesaikan satu transaksi sebelum memulai transaksi berikutnya. Schedule konkuren menyelingi operasinya agar sumber daya dapat dipakai lebih efektif. Pertanyaan pentingnya adalah apakah penyelingan itu tetap mempunyai efek setara suatu urutan serial. Jika ya menurut definisi equivalence yang digunakan, schedule disebut serializable meskipun operasi aslinya tidak tersusun secara serial.

Konkurensi meningkatkan pemanfaatan sumber daya dan menghindari transaksi pendek selalu menunggu seluruh transaksi panjang. Tetapi hasil kebetulan benar pada satu input bukan bukti serializability: perlu menganalisis ketergantungan operasi.

### Contoh dan Maknanya

Misalkan T1 membaca dan menulis A, sedangkan T2 membaca dan menulis B. Schedule R1(A); R2(B); W1(A); W2(B) bersifat konkuren, tetapi tetap conflict-serializable karena tidak ada konflik lintas transaksi. Bandingkan dengan dua transaksi yang sama-sama membaca A=10 lalu masing-masing menulis 11. Walaupun dua increment telah dicoba, nilai akhir hanya bertambah satu. Jadi, penyelingan perlu diperiksa dari interaksi datanya, bukan hanya dari kepatuhan terhadap urutan operasi internal.**Jebakan:** Jangan mengubah urutan operasi di dalam satu transaksi saat menyusun serial ekuivalen. Nilai akhir yang sama saja belum membuktikan conflict/view equivalence.

Sumber: 09 slide 11–18. Soal terkait: Schedule A: Tiga Uji Terpisah.

## Konflik dan Conflict Equivalence

Untuk menilai pengaruh urutan operasi, cari pasangan yang dapat saling mengubah hasil. Dua operasi disebut **konflik** jika berasal dari transaksi berbeda, mengakses item yang sama, dan sedikitnya satu operasi merupakan write. Karena itu, pasangan RW, WR, dan WW dapat berkonflik, sedangkan RR tidak. Operasi pada item berbeda dapat ditukar selama urutan internal transaksi tetap dijaga. Definisi kecil ini menjadi dasar seluruh analisis conflict equivalence dan precedence graph.

Conflict equivalence mempertahankan urutan setiap pasangan konflik dan operasi setiap transaksi. Menggeser operasi nonkonflik yang bersebelahan dapat memperlihatkan ekivalensi ke serial. Karena ini sifat struktur akses, kita tidak perlu menebak nilai hasil komputasi lokal.

### Contoh dan Maknanya

Pada R1(A) dan R2(A), kedua transaksi hanya membaca sehingga urutan keduanya tidak mengubah nilai A. Pada R1(A) dan W2(A), urutan penting karena menentukan apakah T1 membaca nilai sebelum atau sesudah perubahan T2. Sebaliknya, W1(A) dan W2(B) mengakses item berbeda sehingga tidak membentuk konflik menurut definisi ini. Mulailah analisis pasangan dengan memeriksa transaksi, item, dan keberadaan write.**Jebakan:** Commit tidak membuat edge konflik data dalam precedence graph; commit dianalisis terpisah untuk recoverability.

Sumber: 09 slide 19–22. Soal terkait: Schedule A: Tiga Uji Terpisah.

## Conflict Serializability

Setiap konflik memberi batas tentang transaksi mana yang harus mendahului transaksi lain pada urutan serial ekuivalen. Catat batas itu dalam **precedence graph**: transaksi menjadi node, dan edge Ti→Tj muncul jika operasi Ti lebih dahulu serta berkonflik dengan operasi Tj. Jika graph asiklik, topological order memberikan urutan serial yang memenuhi semua batas, sehingga schedule conflict-serializable. Jika ada cycle, batas urutannya saling bertentangan. Untuk jawaban ujian, sertakan pasangan operasi atau item yang menjadi alasan setiap edge.

Untuk mengerjakan soal, beri urutan pada setiap operasi lalu kelompokkan akses menurut item. Abaikan pasangan read-read dan pasangan dari transaksi yang sama, kemudian buat edge sesuai urutan waktu untuk pasangan yang benar-benar konflik. Setelah semua edge tercatat, cari cycle. Jika tidak ada cycle, ambil transaksi dengan indegree nol secara berulang untuk menyusun topological order; jika ada beberapa pilihan, lebih dari satu urutan serial dapat sah.

Graph dapat memiliki beberapa topological order; tidak harus urutan start/commit. Cycle membantah conflict serializability, bukan otomatis view serializability.

Precedence graph: dua arah konflik pada item berbeda membentuk cycle, sehingga tidak conflict-serializable. 09 slide 26–28

### Contoh dan Maknanya

Perhatikan schedule R1(X); R2(Y); W1(Y); W2(X)Pada X, read T1 mendahului write T2 sehingga muncul edge T1→T2. Pada Y, read T2 mendahului write T1 sehingga muncul edge T2→T1. Kedua edge membentuk cycle: urutan serial harus menempatkan T1 sebelum T2 sekaligus T2 sebelum T1. Karena persyaratan itu bertentangan, schedule ini tidak conflict-serializable.**Jebakan:** Precedence graph memakai urutan konflik yang telah dieksekusi; jangan tertukar dengan wait-for graph yang memakai siapa sedang menunggu lock siapa.

Sumber: 09 slide 26–28. Soal terkait: Schedule A: Tiga Uji Terpisah, Schedule B: Cari Urutan Serial.

## View Serializability

Conflict equivalence mempertahankan urutan semua pasangan konflik, tetapi **view equivalence** berfokus pada asal nilai yang dibaca dan penulis hasil akhir. Dua schedule harus mempertahankan read yang membaca nilai awal, hubungan reads-from dari setiap read, dan final writer untuk tiap item. Schedule view-serializable jika ada urutan serial yang menjaga ketiga hal itu. Karena syaratnya berbeda, cycle pada conflict graph belum cukup untuk menolak view serializability, terutama pada contoh blind write.

Semua conflict-serializable pasti view-serializable, tetapi converse tidak berlaku. Perbedaan memerlukan blind write, yaitu menulis item tanpa membaca nilainya terlebih dahulu dalam transaksi. Untuk contoh kecil, bandingkan semua permutasi serial dan tiga syarat tersebut; pengujian umum lebih sulit daripada cycle detection.

### Contoh dan Maknanya

Perhatikan schedule W1(X); W2(X); W1(X)Urutan write menghasilkan edge T1→T2 dan T2→T1, sehingga schedule gagal pada uji conflict serializability. Namun, tidak ada read yang perlu dipertahankan dan final writer X adalah T1. Urutan serial T2 lalu T1 tetap mempunyai final writer yang sama. Karena itu, schedule ini view-serializable. Contoh blind write ini menjelaskan mengapa kedua jenis serializability perlu diuji dengan definisi masing-masing.**Jebakan:** Simulator menguji view dengan enumerasi hanya sampai enam transaksi. Cycle saja tidak cukup untuk menyatakan “tidak serializable” tanpa menjelaskan jenisnya.

Sumber: 09 slide 23–25,29. Soal terkait: View Lebih Luas daripada Conflict.

## Recoverability

Sebuah transaksi pembaca bergantung pada transaksi yang menulis nilai yang dibacanya. Jika penulis ternyata gagal, pembaca tidak boleh telanjur dinyatakan berhasil secara permanen berdasarkan nilai yang dibatalkan. Karena itu, **recoverable schedule** mensyaratkan penulis commit sebelum pembaca commit. Nilai sumber ditentukan oleh write terakhir sebelum read tersebut. Pembacaan sebelum commit sumber masih diperbolehkan dalam definisi ini, tetapi pembaca harus ikut rollback jika sumbernya abort.

Reads-from bukan semua write sebelumnya pada item sama: gunakan write terakhir yang benar-benar terlihat pada schedule sederhana ini. Serializability dan recoverability menjawab pertanyaan berbeda; schedule dapat lolos salah satu tetapi gagal yang lain.

### Contoh dan Maknanya

Pada W1(X); R2(X); C1; C2, T2 membaca tulisan T1 sebelum T1 commit, tetapi T2 baru commit setelah C1Schedule tersebut recoverable karena pembaca tidak mendahului commit sumbernya, walaupun masih mengandung dirty read. Jika urutannya menjadi W1(X); R2(X); C2; C1, T2 sudah commit ketika sumbernya belum pasti berhasil. Urutan kedua tidak recoverable karena kegagalan T1 tidak dapat ditangani dengan membatalkan T2 yang sudah commit.**Jebakan:** Jangan menentukan recoverability hanya dari graph konflik atau urutan transaksi pertama muncul.

Sumber: 09 slide 30. Soal terkait: Schedule A: Tiga Uji Terpisah, Schedule C: Serializable tetapi Tidak Recoverable.

## Cascadeless Schedule

Recoverability masih membolehkan transaksi membaca data yang belum commit, sehingga kegagalan penulis dapat merambat ke pembacanya. **Cascadeless schedule** mencegah rantai ini dengan menunggu penulis commit sebelum transaksi lain membaca nilainya. Dengan demikian, cascadeless lebih kuat daripada recoverable. Strict schedule memberi perlindungan lebih lanjut: transaksi lain juga tidak boleh menulis ulang item yang ditulis transaksi yang belum selesai. Hubungan kekuatannya adalah strict mengimplikasikan cascadeless, lalu cascadeless mengimplikasikan recoverable.

Cascadeless sendiri tidak menjamin serializability. Ia mengatur waktu pembacaan hasil write, bukan semua urutan konflik. Evaluasi kedua dimensi secara terpisah.

### Contoh dan Maknanya

Pada W1(X); C1; R2(X); C2, T2 baru membaca X setelah T1 commit, sehingga pembacaan itu tidak dapat bergantung pada write T1 yang nantinya dibatalkan. Schedule ini cascadeless sekaligus recoverable. Bandingkan dengan W1(X); R2(X); C1; C2: urutan commit masih memenuhi recoverability, tetapi read T2 terlalu awal untuk memenuhi cascadeless. Pembeda kedua sifat adalah posisi commit sumber terhadap read atau commit pembaca.**Jebakan:** Recoverable membandingkan Cwriter dengan Creader; cascadeless membandingkan Cwriter dengan Rreader.

Sumber: 09 slide 31–32. Soal terkait: Schedule A: Tiga Uji Terpisah, Schedule B: Cari Urutan Serial, Schedule C: Serializable tetapi Tidak Recoverable.

## Isolation Level dan Read Phenomena

Gangguan akibat concurrency dapat terlihat dalam beberapa bentuk. **Dirty read** terjadi ketika transaksi membaca perubahan yang belum commit. Non-repeatable read terjadi ketika record yang sama dibaca ulang dan nilainya berubah karena transaksi lain telah commit. Phantom terjadi ketika query dengan predicate yang sama memperoleh himpunan baris berbeda akibat perubahan keanggotaan, misalnya insert atau delete. Bedakan perubahan nilai satu record dengan perubahan kelompok hasil, karena perbedaan ini membantu memahami jaminan setiap isolation level.

| Level SQL-92 | Dirty | Non-repeatable | Phantom |
| --- | --- | --- | --- |
| Read uncommitted | Mungkin | Mungkin | Mungkin |
| Read committed | Dilarang | Mungkin | Mungkin |
| Repeatable read | Dilarang | Dilarang | Mungkin |
| Serializable | Dilarang | Dilarang | Dilarang |

Ini tabel fenomena minimum standar pada slide. Implementasi DBMS dapat memberi jaminan lebih kuat atau memakai MVCC. Default aktual bukan universal. Serializable adalah kesetaraan serial, lebih luas daripada menghafal tiga larangan.

### Contoh dan Maknanya

Misalkan T1 membaca gaji pegawai 7, lalu T2 mengubah gajinya dan commit sebelum T1 membacanya kembali. Jika nilainya berbeda, T1 mengalami non-repeatable read. Jika T1 mengulang query semua pegawai bergaji>10 dan T2 telah menambah pegawai yang memenuhi predicate, kelompok hasil berubah sehingga terjadi phantom. Lock pada record lama saja belum tentu melindungi ruang untuk record baru yang memenuhi predicate. Kedua fenomena ini berbeda meskipun sama-sama terlihat saat pembacaan diulang.**Jebakan:** Jangan menyatakan semua DBMS default Serializable hanya karena slide menyebut default dalam konteksnya.

Sumber: 09 slide 33–39. Soal terkait: ACID di Luar Perbankan.

## Definisi Transaksi SQL

Batas transaksi perlu terlihat pada program agar beberapa perubahan benar-benar diperlakukan sebagai satu unit. SQL dapat memulai transaksi secara eksplisit melalui **BEGIN atau START TRANSACTION**, lalu mengakhirinya dengan COMMIT jika berhasil atau ROLLBACK jika perlu dibatalkan. Isolation level mengatur jaminan interaksi dengan transaksi lain, dengan sintaks yang bergantung pada DBMS. Pada mode autocommit, statement menjadi transaksi sendiri kecuali dibungkus transaksi eksplisit. Karena itu, beberapa statement berurutan belum otomatis mempunyai atomicity sebagai satu tindakan bisnis.

Implementasi isolation dapat memakai locking, timestamp, atau multiple versions. Untuk query predicate, konflik bukan hanya record yang sudah ada: insert yang memenuhi predicate dapat perlu ditangani dengan range/predicate locking atau mekanisme lain. Detail timestamp/multiversion berada di luar latihan protokol lock-based yang diminta.

### Contoh dan Maknanya

SQL-- SQL ilustratif; sesuaikan sintaks DBMS BEGIN; UPDATE Stok SET sisa = sisa-1 WHERE id=7 AND sisa>0; -- aplikasi memeriksa tepat satu baris berhasil diubah INSERT INTO Tiket(id_stok, pembeli) VALUES (7, 'A'); COMMIT;**Lihat Teks dan LaTeX**

```
-- SQL ilustratif; sesuaikan sintaks DBMS
BEGIN;
UPDATE Stok SET sisa = sisa-1 WHERE id=7 AND sisa>0;
-- aplikasi memeriksa tepat satu baris berhasil diubah
INSERT INTO Tiket(id_stok, pembeli) VALUES (7, 'A');
COMMIT;
```

```

```

Aplikasi harus memeriksa bahwa UPDATE benar-benar mengubah tepat satu baris sebelum meneruskan pembuatan tiket. Jika tidak ada baris berubah karena stok habis, aplikasi harus membatalkan proses dan melakukan rollback. Membungkus statement dalam transaksi menjaga perubahan bersama, tetapi tidak dengan sendirinya memutuskan apakah syarat bisnis sudah terpenuhi. Karena itu, pengecekan hasil UPDATE tetap merupakan bagian dari algoritme pemesanan.

**Jebakan:** COMMIT tidak membuat transaksi yang logikanya salah menjadi benar; pengecekan hasil UPDATE adalah bagian consistency aplikasi.

Sumber: 09 slide 38–40. Soal terkait: ACID di Luar Perbankan.
