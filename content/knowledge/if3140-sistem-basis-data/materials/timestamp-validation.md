---
title: Timestamp-Based dan Validation-Based Protocol
---

## Gambaran besar

Lock-based protocol menentukan urutan serial ekuivalen secara tidak langsung, yaitu melalui urutan lock point. Akibatnya, transaksi dapat saling menunggu dan terjebak dalam deadlock. Materi ini membahas dua alternatif yang menetapkan urutan serial secara eksplisit. Timestamp-based protocol menetapkan urutan serial sejak transaksi masuk ke sistem, sedangkan validation-based protocol menetapkan urutan serial saat transaksi memasuki fase validasi.

Kedua protokol ini tidak memakai lock untuk mengatur konflik. Oleh karena itu, transaksi tidak pernah menunggu; transaksi yang melanggar urutan langsung di-rollback. Halaman berikutnya memulai pembahasan dari cara sistem memberi timestamp.

## Timestamp transaksi

Setiap transaksi $T_i$ menerima timestamp $TS(T_i)$ ketika memasuki sistem. Timestamp ini unik, dan transaksi yang lebih baru selalu mendapat timestamp yang lebih besar daripada transaksi yang lebih lama. Sistem dapat membangkitkan timestamp dari logical counter. Waktu nyata (wall-clock time) saja tidak cukup karena dua transaksi dapat memperoleh nilai jam yang sama; karena itu, sistem dapat memakai pasangan (wall-clock time, logical counter) agar tetap unik.

Gagasan inti timestamp-based protocol adalah kesamaan dua urutan berikut:

$$
\text{urutan timestamp} = \text{urutan serializability}
$$

Dengan kata lain, jika $TS(T_i) < TS(T_j)$, schedule yang dihasilkan harus ekuivalen dengan schedule serial yang menjalankan $T_i$ sebelum $T_j$. Ada beberapa protokol yang memanfaatkan gagasan ini; yang pertama dan paling dasar adalah timestamp-ordering protocol.

## Timestamp-ordering protocol

Timestamp-ordering protocol (TSO) menyimpan dua nilai untuk setiap item data $Q$. Nilai $\text{W-timestamp}(Q)$ adalah timestamp terbesar dari transaksi yang berhasil menjalankan `write(Q)`, sedangkan $\text{R-timestamp}(Q)$ adalah timestamp terbesar dari transaksi yang berhasil menjalankan `read(Q)`. Kedua nilai ini memungkinkan sistem mendeteksi operasi konflik yang datang terlambat relatif terhadap urutan timestamp. Operasi yang datang di luar urutan itu menyebabkan transaksi pemiliknya di-rollback.

### Aturan read

Misalkan $T_i$ meminta `read(Q)`. Sistem memeriksa apakah nilai yang akan dibaca masih sesuai dengan urutan timestamp.

1. Jika $TS(T_i) < \text{W-timestamp}(Q)$, $T_i$ seharusnya membaca nilai $Q$ yang sudah ditimpa oleh transaksi yang lebih muda. Read ditolak dan $T_i$ di-rollback.
2. Jika $TS(T_i) \ge \text{W-timestamp}(Q)$, read dijalankan dan $\text{R-timestamp}(Q)$ menjadi $\max(\text{R-timestamp}(Q), TS(T_i))$.

### Aturan write

Misalkan $T_i$ meminta `write(Q)`. Sistem memeriksa dua kemungkinan pelanggaran secara berurutan.

1. Jika $TS(T_i) < \text{R-timestamp}(Q)$, nilai yang akan ditulis $T_i$ sebenarnya dibutuhkan oleh transaksi lebih muda yang sudah membaca $Q$. Sistem telah menganggap nilai itu tidak akan pernah dihasilkan, sehingga write ditolak dan $T_i$ di-rollback.
2. Jika $TS(T_i) < \text{W-timestamp}(Q)$, $T_i$ mencoba menulis nilai yang sudah usang (obsolete). Write ditolak dan $T_i$ di-rollback.
3. Selain kedua kasus itu, write dijalankan dan $\text{W-timestamp}(Q)$ menjadi $TS(T_i)$.

Transaksi yang di-rollback kemudian di-restart dengan timestamp baru. Karena timestamp baru lebih besar daripada semua timestamp yang ada, transaksi tersebut kini diperlakukan sebagai transaksi termuda.

> [!example] Contoh
> Dari slide 10c halaman 7. Awalnya $\text{R-TS}(Q) = \text{W-TS}(Q) = 0$, $TS(T_{27}) = 27$, dan $TS(T_{28}) = 28$. Operasi datang dengan urutan `read(Q)` oleh $T_{27}$, `write(Q)` oleh $T_{28}$, lalu `write(Q)` oleh $T_{27}$. Read pertama berhasil dan membuat $\text{R-TS}(Q) = 27$. Write oleh $T_{28}$ berhasil karena $28 \ge 27$ dan $28 \ge 0$, sehingga $\text{W-TS}(Q) = 28$. Write oleh $T_{27}$ gagal karena $27 < \text{W-TS}(Q) = 28$, sehingga $T_{27}$ di-rollback. Hasil ini diturunkan penulis dari aturan pada slide.

> [!warning] Miskonsepsi umum
> Ada anggapan bahwa transaksi yang ditolak cukup menunggu sampai item bebas. Pada TSO, tidak ada operasi menunggu: operasi yang melanggar urutan langsung menyebabkan rollback, lalu transaksi di-restart dengan timestamp baru.

## Sifat timestamp-ordering protocol

Aturan read dan write menjamin bahwa setiap operasi konflik dijalankan menurut urutan timestamp. Akibatnya, setiap busur pada precedence graph berbentuk $T_i \rightarrow T_j$ dengan $TS(T_i) < TS(T_j)$. Busur yang selalu mengarah dari timestamp kecil ke timestamp besar tidak dapat membentuk siklus, sehingga schedule yang dihasilkan conflict serializable.

Protokol ini juga bebas deadlock karena tidak ada transaksi yang pernah menunggu. Namun, keunggulan ini dibayar dengan dua kelemahan. Schedule yang dihasilkan belum tentu cascade-free, dan bahkan belum tentu recoverable, karena transaksi dapat membaca nilai dari transaksi lain yang belum commit.

### Menjamin recoverability

Slide menyebutkan tiga solusi untuk masalah recoverability tersebut.

1. Transaksi disusun agar semua write dilakukan di akhir pemrosesan. Seluruh write tersebut membentuk satu aksi atomik, dan tidak ada transaksi lain yang berjalan ketika sebuah transaksi sedang menulis. Transaksi yang abort di-restart dengan timestamp baru.
2. Sistem memakai bentuk locking yang terbatas: transaksi menunggu sampai data di-commit sebelum membacanya.
3. Sistem melacak commit dependency, yaitu transaksi yang membaca data uncommitted baru boleh commit setelah penulisnya commit.

## Thomas' Write Rule

Aturan write kedua pada TSO menolak write yang usang, padahal write tersebut sebenarnya tidak berpengaruh. Jika $TS(T_i) < \text{W-timestamp}(Q)$, nilai yang ditulis $T_i$ akan ditimpa oleh transaksi yang lebih muda pada urutan serial, sehingga tidak ada transaksi yang akan membacanya. Thomas' Write Rule memanfaatkan pengamatan ini: alih-alih me-rollback $T_i$, sistem cukup mengabaikan write usang tersebut.

Aturan lain tetap sama dengan TSO. Secara khusus, write tetap ditolak jika $TS(T_i) < \text{R-timestamp}(Q)$, dan aturan read tidak berubah. Thomas' Write Rule menghasilkan concurrency yang lebih tinggi karena mengizinkan sebagian schedule yang view serializable tetapi tidak conflict serializable.

> [!example] Contoh
> Diadaptasi dari contoh $T_{27}$ dan $T_{28}$ pada slide 10c halaman 7. Dengan Thomas' Write Rule, `write(Q)` terakhir oleh $T_{27}$ tidak menyebabkan rollback. Write tersebut diabaikan karena $27 < \text{W-TS}(Q) = 28$, sedangkan $27 \ge \text{R-TS}(Q) = 27$. Schedule ini view-ekuivalen dengan urutan serial $T_{27}, T_{28}$ karena nilai akhir $Q$ berasal dari $T_{28}$.

> [!warning] Miskonsepsi umum
> Thomas' Write Rule tidak menyelamatkan read yang terlambat. Jika $TS(T_i) < \text{W-timestamp}(Q)$ dan $T_i$ meminta `read(Q)`, transaksi tetap di-rollback. Aturan ini hanya mengubah perlakuan terhadap write usang.

Demo terkait: timestamp-ordering.js di Laboratorium menelusuri kedua varian ini operasi demi operasi.

Soal terkait: Latihan Timestamp-Based dan Validation-Based Protocol pada Peta Soal.

## Validation-based protocol

Timestamp-ordering protocol memeriksa setiap operasi saat operasi itu terjadi. Pada beban kerja yang jarang konflik, pemeriksaan per operasi ini menjadi overhead. Validation-based protocol mengambil pendekatan lain: transaksi dijalankan sampai selesai, lalu konflik diperiksa sekali saat transaksi akan commit. Dengan cara ini, waktu commit menjadi dasar urutan serial.

Agar pendekatan ini dapat bekerja, protokol menunda semua write sampai akhir transaksi dan mencatat item yang dibaca serta ditulis setiap transaksi. Validasi pada saat commit mendeteksi read atau write yang tidak sesuai dengan urutan serialisasi. Protokol ini disebut juga optimistic concurrency control karena transaksi dijalankan penuh dengan harapan validasi akan berhasil.

### Tiga fase

Eksekusi transaksi $T_i$ terdiri atas tiga fase yang selalu dilalui dengan urutan yang sama.

1. **Read and execution phase.** $T_i$ membaca data dan menulis hanya ke variabel lokal sementara.
2. **Validation phase.** $T_i$ menjalankan validation test untuk menentukan apakah nilai lokal dapat ditulis ke basis data tanpa melanggar serializability.
3. **Write phase.** Jika validasi berhasil, perubahan diterapkan ke basis data. Jika gagal, $T_i$ di-rollback.

Fase dari transaksi yang berbeda dapat saling bersilangan, tetapi setiap transaksi melalui ketiga fase tersebut menurut urutannya. Slide menyederhanakan model dengan asumsi bahwa validation phase dan write phase terjadi bersama, secara atomik dan serial; artinya, hanya satu transaksi yang menjalankan validasi dan write pada satu waktu.

### Tiga timestamp

Setiap transaksi $T_i$ memiliki tiga timestamp:

- $\text{StartTS}(T_i)$, yaitu waktu $T_i$ mulai dieksekusi;
- $\text{ValidationTS}(T_i)$, yaitu waktu $T_i$ memasuki validation phase;
- $\text{FinishTS}(T_i)$, yaitu waktu $T_i$ menyelesaikan write phase.

![Tiga fase validation-based protocol dengan StartTS, ValidationTS, dan FinishTS](diagrams/validation-phases.svg)

Urutan serialisasi ditentukan oleh waktu validasi, sehingga

$$
TS(T_i) = \text{ValidationTS}(T_i).
$$

Protokol ini memberi concurrency yang lebih tinggi daripada locking atau TSO jika peluang konflik rendah.

## Validation test

Validation test untuk $T_j$ membandingkan $T_j$ dengan setiap transaksi $T_i$ yang tervalidasi lebih dahulu, yaitu $TS(T_i) < TS(T_j)$. Validasi berhasil jika untuk setiap $T_i$ tersebut berlaku salah satu kondisi berikut.

1. $\text{FinishTS}(T_i) < \text{StartTS}(T_j)$.
2. $\text{StartTS}(T_j) < \text{FinishTS}(T_i) < \text{ValidationTS}(T_j)$, dan himpunan item yang ditulis $T_i$ tidak beririsan dengan himpunan item yang dibaca $T_j$.

Jika tidak ada kondisi yang terpenuhi untuk salah satu $T_i$, validasi gagal dan $T_j$ di-abort.

Kedua kondisi tersebut memiliki alasan yang berbeda. Kondisi pertama berlaku ketika eksekusi tidak konkuren: write $T_i$ selesai sebelum $T_j$ mulai membaca, sehingga tidak dapat mengganggu read $T_j$. Kondisi kedua berlaku ketika eksekusi konkuren: write $T_i$ selesai sebelum $T_j$ divalidasi, sehingga write $T_i$ tidak menimpa write $T_j$, dan karena $T_j$ tidak membaca item yang ditulis $T_i$, read $T_j$ juga tidak terpengaruh.

> [!example] Contoh
> Dari slide 10c halaman 18. $T_{25}$ membaca $B$ dan $A$, lalu menampilkan $A + B$. $T_{26}$ membaca $B$ dan $A$, menghitung $B - 50$ dan $A + 50$ secara lokal, lalu menulis $B$ dan $A$ setelah validasi. Karena $T_{25}$ divalidasi lebih dahulu dan tidak menulis apa pun, $T_{26}$ lolos validasi. Selain itu, $T_{25}$ membaca nilai lama $A$ dan $B$ karena write $T_{26}$ baru diterapkan setelah validasi $T_{26}$, sehingga $T_{25}$ tidak melihat keadaan setengah jadi.

> [!warning] Miskonsepsi umum
> Kondisi kedua bukan sekadar "tidak ada konflik apa pun". Yang diperiksa hanya irisan antara write set transaksi yang lebih dahulu tervalidasi dan read set transaksi yang sedang divalidasi. Irisan antara dua write set tidak diperiksa karena write phase berjalan serial menurut urutan validasi.

Demo terkait: validation-protocol.js di Laboratorium menghitung read set, write set, dan kedua kondisi validation test.

Soal terkait: Latihan Timestamp-Based dan Validation-Based Protocol pada Peta Soal.
