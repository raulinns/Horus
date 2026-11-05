# 5. Transaction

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
