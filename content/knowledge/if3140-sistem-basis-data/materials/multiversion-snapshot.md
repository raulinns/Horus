---
title: Multiversion, Snapshot Isolation, dan Phantom
---

## Gambaran besar

Protokol pada materi sebelumnya hanya menyimpan satu nilai untuk setiap item data. Akibatnya, read yang datang terlambat harus ditolak atau menunggu, karena nilai lama yang dibutuhkannya sudah ditimpa. Multiversion scheme mengatasi masalah ini dengan menyimpan versi lama item data. Dengan begitu, read dapat diberi versi yang sesuai dan tidak pernah perlu menunggu.

Materi ini mengikuti urutan slide. Pembahasan dimulai dari multiversion scheme dan snapshot isolation, lalu berlanjut ke operasi insert dan delete yang memunculkan phantom phenomenon. Bagian akhir membahas weak levels of consistency dan concurrency control lintas interaksi pengguna.

## Multiversion scheme

Ada tiga varian multiversion scheme yang dibahas: multiversion timestamp ordering, multiversion two-phase locking, dan snapshot isolation. Ketiganya berbagi gagasan yang sama. Setiap write yang berhasil membuat versi baru dari item data, dan versi diberi label timestamp. Ketika `read(Q)` diminta, sistem memilih versi $Q$ yang sesuai dengan timestamp transaksi peminta, lalu mengembalikan nilai versi tersebut. Karena versi yang sesuai selalu tersedia, read tidak pernah menunggu.

## Multiversion timestamp ordering

Pada multiversion timestamp ordering (MVTO), setiap item $Q$ memiliki barisan versi $\langle Q_1, Q_2, \ldots, Q_m \rangle$. Setiap versi $Q_k$ menyimpan tiga field:

- content, yaitu nilai versi $Q_k$;
- $\text{W-timestamp}(Q_k)$, yaitu timestamp transaksi yang membuat versi $Q_k$;
- $\text{R-timestamp}(Q_k)$, yaitu timestamp terbesar dari transaksi yang berhasil membaca $Q_k$.

Misalkan $T_i$ meminta `read(Q)` atau `write(Q)`. Langkah pertama adalah menentukan $Q_k$, yaitu versi $Q$ dengan W-timestamp terbesar yang masih $\le TS(T_i)$. Versi ini mewakili nilai $Q$ yang seharusnya dilihat $T_i$ pada urutan serial menurut timestamp. Setelah $Q_k$ ditentukan, aturan berikut berlaku.

1. Untuk `read(Q)`, sistem mengembalikan content $Q_k$. Jika $\text{R-timestamp}(Q_k) < TS(T_i)$, sistem mengubah $\text{R-timestamp}(Q_k)$ menjadi $TS(T_i)$.
2. Untuk `write(Q)`:
   1. jika $TS(T_i) < \text{R-timestamp}(Q_k)$, $T_i$ di-rollback;
   2. jika $TS(T_i) = \text{W-timestamp}(Q_k)$, content $Q_k$ ditimpa;
   3. selain itu, versi baru $Q_i$ dibuat dengan W-timestamp dan R-timestamp bernilai $TS(T_i)$.

Akibat aturan ini, read selalu berhasil. Write oleh $T_i$ ditolak hanya jika ada transaksi $T_j$ yang, menurut urutan timestamp, seharusnya membaca hasil write $T_i$ tetapi sudah terlanjur membaca versi dari transaksi yang lebih tua daripada $T_i$. Protokol ini menjamin serializability.

> [!example] Contoh
> Diadaptasi dari soal UAS 2017/2018 nomor 1b. Dengan $TS(T_1, T_2, T_3) = (10, 20, 30)$, operasi $W_3(Y)$ membuat versi $Y_{30}$. Ketika $R_2(Y)$ datang, versi dengan W-timestamp terbesar yang $\le 20$ adalah $Y_0$, sehingga $T_2$ membaca $Y_0$. Pada TSO biasa, read yang sama menyebabkan $T_2$ di-rollback karena $20 < \text{W-TS}(Y) = 30$. Penelusuran ini diturunkan penulis dan diperiksa dengan skrip.

> [!warning] Miskonsepsi umum
> Pada MVTO, versi yang dibaca bukan selalu versi terbaru. Versi yang dibaca adalah versi dengan W-timestamp terbesar yang tidak melebihi timestamp pembaca, sehingga transaksi tua tetap melihat nilai lama.

Demo terkait: multiversion-timestamp.js di Laboratorium menelusuri pemilihan versi dan rollback pada MVTO.

## Multiversion two-phase locking

Multiversion two-phase locking (MV2PL) membedakan transaksi read-only dan update transaction. Pembedaan ini memungkinkan dua jenis transaksi diperlakukan dengan mekanisme berbeda yang sama-sama aman.

Update transaction mengikuti rigorous two-phase locking, yaitu memperoleh read lock dan write lock serta menahan semua lock sampai akhir transaksi. Read oleh update transaction mengembalikan versi terbaru. Write pertama $T_i$ terhadap $Q$ membuat versi baru $Q_i$ dengan W-timestamp awal $\infty$. Ketika $T_i$ selesai, commit processing berjalan sebagai berikut:

1. sistem memakai nilai `ts-counter` yang tersimpan di basis data, dan `ts-counter` di-lock secara two-phase;
2. $TS(T_i)$ diisi `ts-counter` + 1;
3. W-timestamp setiap versi $Q_i$ yang dibuat $T_i$ diisi $TS(T_i)$;
4. `ts-counter` dinaikkan satu.

Transaksi read-only menerima timestamp sebesar `ts-counter` saat mulai dieksekusi. Transaksi ini membaca dengan aturan MVTO dan tidak memperoleh lock apa pun. Akibatnya, transaksi read-only yang mulai setelah $T_i$ menaikkan `ts-counter` melihat nilai yang diubah $T_i$, sedangkan transaksi read-only yang mulai sebelumnya melihat nilai sebelum perubahan $T_i$. Protokol ini hanya menghasilkan schedule yang serializable.

## Isu implementasi MVCC

Multiversion concurrency control (MVCC) menambah beban penyimpanan karena membutuhkan tuple tambahan dan ruang tambahan pada setiap tuple untuk informasi versi. Beban ini dapat dikurangi dengan garbage collection. Misalnya, jika $Q$ memiliki versi $Q_5$ dan $Q_9$, dan transaksi aktif tertua memiliki timestamp lebih dari 9, versi $Q_5$ tidak akan pernah dibutuhkan lagi. Selain itu, MVCC menimbulkan persoalan pada pemeriksaan primary key dan foreign key serta pada indexing record yang memiliki banyak versi.

## Snapshot isolation

Snapshot isolation muncul dari masalah praktis. Query decision support membaca data dalam jumlah besar, sedangkan transaksi OLTP mengubah sedikit baris; jika keduanya dijalankan dengan locking biasa, konflik antara keduanya menurunkan kinerja. Slide membahas dua solusi awal. Solusi pertama memakai MV2PL, yaitu memberi snapshot logis kepada transaksi read-only, tetapi sistem harus mengetahui sejak awal bahwa sebuah transaksi read-only. Solusi kedua memberi snapshot kepada setiap transaksi dan memakai two-phase locking hanya untuk item yang diubah, tetapi cara ini masih memunculkan anomali seperti lost update. Snapshot isolation adalah solusi yang lebih baik.

### Snapshot read

Transaksi yang berjalan dengan snapshot isolation mengambil snapshot dari data yang sudah commit pada saat transaksi mulai. Setelah itu, transaksi selalu membaca dan mengubah data pada snapshot-nya sendiri. Perubahan transaksi lain yang konkuren tidak terlihat, sedangkan perubahan milik transaksi sendiri terlihat. Write transaksi baru diterapkan ke basis data ketika transaksi commit.

Buku merinci mekanisme ini dengan dua timestamp, yaitu $\text{StartTS}(T_i)$ dan $\text{CommitTS}(T_i)$. Versi yang dibuat $T_i$ diberi timestamp $\text{CommitTS}(T_i)$, dan read oleh $T_i$ mengembalikan versi terbaru yang timestamp-nya $\le \text{StartTS}(T_i)$.

### Snapshot write: first committer wins

Karena dua transaksi konkuren bekerja pada snapshot masing-masing, keduanya dapat mengubah item yang sama tanpa saling melihat. Jika keduanya diizinkan menulis, update pertama tertimpa oleh update kedua dan terjadi lost update. Aturan first-committer-wins mencegah hal ini: transaksi hanya boleh commit jika tidak ada transaksi konkuren lain yang sudah lebih dahulu menulis item yang juga akan ditulisnya. Transaksi yang kalah di-rollback dengan serialization error.

Varian first-updater-wins memeriksa update konkuren pada saat write terjadi dengan mengunci item. Lock tersebut harus ditahan sampai semua transaksi konkuren selesai. Kedua varian hanya berbeda pada saat abort terjadi; selain itu, keduanya ekuivalen. Oracle memakai first-updater-wins dengan beberapa fitur tambahan.

> [!example] Contoh
> Dari slide 10d halaman 12. $T_1$ menulis $Y := 1$ lalu commit. Setelah itu $T_2$ mulai, membaca $X = 0$ dan $Y = 1$, karena $Y = 1$ sudah commit sebelum $T_2$ mulai. $T_3$ yang konkuren menulis $X := 2$ dan $Z := 3$ lalu commit, tetapi $T_2$ tetap membaca $Z = 0$ karena perubahan $T_3$ tidak masuk snapshot $T_2$. Ketika $T_2$ menulis $X := 3$ dan meminta commit, $T_3$ sudah lebih dahulu commit dengan menulis $X$, sehingga $T_2$ bukan first committer untuk $X$ dan di-rollback.

## Manfaat dan masalah snapshot isolation

Snapshot isolation memiliki beberapa manfaat. Read tidak pernah diblok dan tidak memblok aktivitas transaksi lain, sehingga kinerjanya mirip read committed. Snapshot isolation juga mencegah tiga anomali: dirty read (membaca data yang belum commit), lost update (update satu transaksi ditimpa transaksi lain yang tidak melihat update tersebut), dan non-repeatable read (read yang diulang memberi nilai berbeda).

Meskipun demikian, snapshot isolation tidak selalu menghasilkan eksekusi yang serializable. Pada eksekusi serializable, di antara dua transaksi konkuren, salah satunya melihat efek transaksi yang lain. Pada snapshot isolation, keduanya dapat sama-sama tidak melihat efek satu sama lain, sehingga integrity constraint dapat dilanggar.

### Write skew

Anomali ini disebut write skew. Snapshot isolation melanggar serializability ketika dua transaksi mengubah item yang berbeda, dan masing-masing mengubah berdasarkan keadaan lama item yang diubah oleh transaksi lainnya. Karena write set kedua transaksi tidak beririsan, first-committer-wins tidak mendeteksi konflik.

> [!example] Contoh
> Dari slide 10d halaman 15, dengan nilai akhir diturunkan penulis. Awalnya $A = 3$ dan $B = 17$. $T_i$ membaca $A$ dan $B$ lalu menulis $A := B$, sedangkan $T_j$ membaca $A$ dan $B$ lalu menulis $B := A$. Eksekusi serial $T_i, T_j$ menghasilkan $A = B = 17$, sedangkan $T_j, T_i$ menghasilkan $A = B = 3$. Jika keduanya mulai bersamaan dengan snapshot isolation, $T_i$ menulis $A = 17$ dan $T_j$ menulis $B = 3$, sehingga hasil akhirnya $A = 17$ dan $B = 3$. Hasil ini tidak sama dengan eksekusi serial mana pun.

Write skew juga dapat terjadi pada insert. Misalnya, dua transaksi sama-sama mencari nomor order maksimum, lalu masing-masing membuat order baru dengan nomor maksimum + 1. Kedua transaksi dapat membuat order dengan nomor yang sama; kasus ini adalah contoh phantom phenomenon yang dibahas di bawah.

Dalam praktik, anomali ini tidak terlalu sering terjadi. Benchmark TPC-C, misalnya, berjalan benar di bawah snapshot isolation karena transaksi yang konflik pada data berbeda biasanya juga mengubah satu item bersama, sehingga salah satunya di-abort. Namun, pengembang aplikasi tetap perlu waspada terhadap write skew. Slide juga mencatat dua masalah lain: transaksi read-only dapat melihat keadaan tidak konsisten walaupun transaksi updater serializable, dan pemeriksaan primary key atau foreign key memakai snapshot dapat menghasilkan inkonsistensi, sehingga pemeriksaan integrity constraint biasanya dilakukan di luar snapshot.

> [!warning] Miskonsepsi umum
> Snapshot isolation sering disamakan dengan serializable karena mencegah dirty read, lost update, dan non-repeatable read. Write skew menunjukkan bahwa pencegahan ketiga anomali tersebut belum cukup untuk menjamin serializability.

Demo terkait: snapshot-isolation.js di Laboratorium menelusuri snapshot read dan first-committer-wins, termasuk contoh write skew.

## Serializable snapshot isolation dan implementasi

Snapshot isolation melacak write-write conflict, tetapi tidak melacak read-write conflict, yaitu ketika $T_i$ menulis $Q$, $T_j$ membaca versi $Q$ yang lebih lama, tetapi $T_j$ diserialisasi setelah $T_i$. Serializable snapshot isolation (SSI) memperluas snapshot isolation dengan melacak read-write dependency secara terpisah dan me-rollback transaksi yang dapat membentuk siklus. Dengan cara ini, SSI menjamin serializability. PostgreSQL mengimplementasikan SSI sejak versi 9.1 dan memakai index locking untuk mendeteksi phantom conflict.

Snapshot isolation didukung oleh banyak DBMS, antara lain Oracle, PostgreSQL, SQL Server, dan IBM DB2. Perlu dicatat bahwa Oracle tetap memakai snapshot isolation walaupun isolation level diatur menjadi serializable; PostgreSQL sebelum versi 9.1 juga demikian. Untuk query tertentu, anomali snapshot isolation dapat diatasi dengan `select ... for update`, yang memperlakukan semua data yang dibaca query seolah-olah juga diubah sehingga update konkuren dicegah. Klausa ini tidak menangani phantom phenomenon atau predicate read.

## Insert, delete, dan predicate read

Sejauh ini, operasi yang dibahas hanya read dan write pada item yang sudah ada. Insert dan delete memerlukan aturan locking tambahan. Transaksi harus memperoleh exclusive lock sebelum menghapus item, dan transaksi yang menyisipkan tuple baru otomatis mendapat X-mode lock pada tuple tersebut. Aturan ini memastikan bahwa read dan write konflik dengan delete, serta tuple yang baru disisipkan tidak dapat diakses transaksi lain sampai transaksi penyisipnya commit.

## Phantom phenomenon

Lock pada tuple saja belum cukup. Misalkan $T_1$ melakukan predicate read, misalnya menghitung jumlah instructor dengan `dept_name = 'Physics'`, lalu $T_2$ menyisipkan instructor baru di departemen Physics ketika $T_1$ masih aktif. Secara konseptual, kedua transaksi konflik walaupun tidak mengakses tuple yang sama. Jika hanya tuple lock yang dipakai, schedule yang tidak serializable dapat terjadi; misalnya, $T_1$ tidak melihat instructor baru, tetapi membaca tuple lain yang ditulis $T_2$. Fenomena ini juga dapat terjadi pada update, misalnya ketika departemen seorang instructor diubah dari Finance menjadi Physics.

> [!example] Contoh
> Dari slide 10d halaman 24. $T_1$ dan $T_2$ sama-sama mencari ID instructor maksimum secara paralel, lalu masing-masing membuat instructor baru dengan ID maksimum + 1. Kedua instructor mendapat ID yang sama, padahal hasil ini tidak mungkin terjadi pada schedule serial.

### Menangani phantom

Konflik pada phantom sebenarnya terjadi pada tingkat data. Transaksi yang melakukan predicate read membaca informasi tentang tuple apa saja yang ada di relasi, sedangkan transaksi yang menyisipkan, menghapus, atau mengubah tuple mengubah informasi yang sama. Karena itu, konflik harus dideteksi dengan mengunci informasi tersebut.

Satu solusi adalah mengaitkan sebuah item data dengan relasi untuk mewakili informasi tentang tuple yang dimiliki relasi. Transaksi yang memindai relasi memperoleh shared lock pada item ini, sedangkan transaksi yang menyisipkan atau menghapus tuple memperoleh exclusive lock. Lock pada item ini tidak konflik dengan lock pada tuple individual. Kelemahannya, concurrency untuk insert dan delete menjadi sangat rendah.

### Index locking

Index locking protocol memberi concurrency yang lebih baik dengan aturan berikut.

1. Setiap relasi harus memiliki paling sedikit satu index.
2. Transaksi hanya boleh mengakses tuple setelah menemukannya melalui satu atau lebih index pada relasi.
3. Transaksi yang melakukan lookup harus mengunci semua leaf node index yang diaksesnya dalam S-mode, termasuk leaf yang tidak berisi tuple yang memenuhi lookup.
4. Transaksi yang menyisipkan, mengubah, atau menghapus tuple harus memperbarui semua index relasi dan memperoleh exclusive lock pada semua leaf node yang terdampak.
5. Aturan two-phase locking tetap harus dipatuhi.

Dengan aturan ini, phantom phenomenon tidak akan terjadi, karena insert yang akan memunculkan tuple baru pada rentang lookup harus memperoleh X-lock pada leaf yang sudah di-S-lock oleh transaksi pemindai.

> [!warning] Miskonsepsi umum
> Phantom bukan dirty read. Pada phantom, tidak ada transaksi yang membaca data uncommitted; masalahnya adalah himpunan tuple yang memenuhi predicate berubah di antara dua predicate read.

Soal terkait: Latihan Multiversion, Snapshot Isolation, dan Phantom pada Peta Soal.

## Weak levels of consistency

Serializability tidak selalu diperlukan, dan beberapa aplikasi menukar sebagian jaminan konsistensi dengan concurrency yang lebih tinggi. Degree-two consistency berbeda dari two-phase locking karena S-lock boleh dilepas kapan saja dan lock boleh diperoleh kapan saja, sedangkan X-lock harus ditahan sampai akhir transaksi. Serializability tidak dijamin, sehingga programmer harus memastikan tidak ada keadaan basis data yang salah. Cursor stability adalah kasus khusus degree-two consistency: untuk read, setiap tuple di-lock, dibaca, lalu lock-nya segera dilepas, sedangkan X-lock tetap ditahan sampai akhir transaksi.

SQL mengizinkan eksekusi yang tidak serializable melalui isolation level berikut.

| Isolation level | Perilaku |
| --- | --- |
| Serializable | Level default menurut standar. |
| Repeatable read | Hanya record yang sudah commit yang dapat dibaca, dan read berulang memberi nilai sama; phantom tidak harus dicegah. |
| Read committed | Sama dengan degree-two consistency; sebagian besar sistem mengimplementasikannya sebagai cursor stability. |
| Read uncommitted | Data yang belum commit pun boleh dibaca. |

Pada sebagian besar DBMS, read committed menjadi level default. Level ini dapat diubah sebagai parameter konfigurasi basis data atau per transaksi, misalnya dengan `set isolation level serializable`.

## Concurrency control lintas interaksi pengguna

Banyak aplikasi membutuhkan dukungan transaksi yang mencakup beberapa interaksi pengguna, tetapi lock tidak dapat ditahan selama itu. Solusinya adalah application-level concurrency control dengan version number. Setiap tuple memiliki version number; transaksi mencatat version number ketika membaca tuple, lalu ketika menulis, transaksi memeriksa bahwa version number saat ini masih sama dengan saat dibaca. Pemeriksaan ini dapat ditulis langsung dalam klausa `where` pada `update`, misalnya `where acctId = 23 and r.version = :version`, sambil menaikkan `r.version`.

Mekanisme ini ekuivalen dengan optimistic concurrency control tanpa validasi read set. Berbeda dengan snapshot isolation, read tidak dijamin berasal dari satu snapshot, sehingga serializability tidak dijamin. Meskipun demikian, mekanisme ini mencegah anomali seperti lost update. Mekanisme ini dipakai secara internal oleh Hibernate ORM dan banyak diimplementasikan secara manual; version number pada tuple juga dapat dipakai untuk pemeriksaan first-committer-wins pada snapshot isolation.
