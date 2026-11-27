---
title: k-Nearest Neighbor
---

## Kemiripan sebagai dasar klasifikasi

Kita dapat mengenali sebuah gambar sebagai kucing karena gambar itu memiliki feature yang mirip dengan kucing yang pernah kita lihat. Itulah gagasan dasar k-Nearest Neighbor (kNN): data baru diklasifikasikan berdasarkan kemiripannya dengan data yang sudah dikenal.

Gagasan ini menjawab kelemahan decision tree. Decision tree cocok untuk attribute yang sedikit dan discrete. Bila attribute sangat banyak, pohon yang dihasilkan menjadi terlalu kompleks dan mudah overfit.

> [!example] Contoh
> Dari slide.
> Pada pengenalan huruf dari gambar $10 \times 10$ piksel, setiap piksel adalah satu attribute, sehingga ada 100 attribute. ID3 lengkap akan menghasilkan pohon sedalam 100 tingkat, yang tidak efisien.

## Karakteristik kNN

kNN adalah supervised learning yang bekerja sebagai instance-based classifier. Artinya, kNN menyimpan seluruh training data beserta labelnya, bukan merangkumnya menjadi model. Karena itu kNN disebut lazy learner: pekerjaan utamanya baru dilakukan ketika ada data yang harus diprediksi. kNN juga non-parametric, yaitu tidak membentuk hypothesis (model dengan parameter tetap). Untuk unseen data, kNN mencari kelasnya dari data tersimpan yang paling mirip.

> [!warning] Miskonsepsi umum
> Lazy tidak berarti kNN tidak memerlukan persiapan apa pun. Data tetap perlu disiapkan, dan parameter seperti $k$ serta ukuran jarak tetap perlu dipilih. Yang ditunda hanyalah proses membangun model.

## Cara kerja klasifikasi dengan kNN

Pada kNN, attribute disebut feature. Proses klasifikasinya terdiri dari tiga langkah. Langkah pertama adalah mengukur distance antara query (unseen data) dan setiap instance pada training data. Langkah kedua adalah memilih $k$ instance dengan distance terkecil, yaitu $k$ nearest neighbor. Langkah ketiga adalah menentukan majority class di antara tetangga tersebut, dan kelas itulah label prediksi.

![Tiga langkah kNN pada ruang feature dua dimensi dengan k sama dengan 3](diagrams/langkah-knn.svg)

Cara menghitung distance bergantung pada tipe feature. Untuk feature simbolik, distance bernilai 0 jika nilainya sama dan 1 jika berbeda. Untuk feature numeric, slide memakai Euclidean distance. Pada data yang seluruh featurenya simbolik, distance sebuah instance terhadap query dengan demikian adalah jumlah feature yang nilainya berbeda.

## Contoh: Play Tennis

Kita terapkan langkah tersebut pada data Play Tennis yang sama seperti pada materi decision tree. Query-nya adalah $\langle Sunny, Cool, High, True\rangle$ (Outlook, Temperature, Humidity, Windy), dan semua feature-nya simbolik. Hasil perhitungan distance terhadap 14 training example adalah sebagai berikut.

| Distance | Data |
| --- | --- |
| 1 | D2 (No) |
| 2 | D1 (No), D6 (No), D7 (Yes), D8 (No), D9 (Yes), D11 (Yes), D12 (Yes), D14 (No) |
| 3 | D3 (Yes), D4 (Yes), D5 (Yes) |
| 4 | D10 (Yes), D13 (Yes) |

Untuk $k=1$, tetangga terdekat adalah D2, sehingga prediksinya `No`. Untuk $k=2$, tetangganya D2 dan satu data berjarak 2; slide memilih D1, sehingga prediksinya `No`. Untuk $k=3$, slide menambahkan D6, sehingga tiga tetangganya (D1, D2, D6) semuanya `No`, dan prediksinya `No`.

[Buka demo kNN simbolik](knn-simbolik.js). Ubah query dan nilai $k$ untuk melihat distance ke 14 contoh, tetangga terpilih, dan dampak tie distance pada batas tetangga.

> [!warning] Miskonsepsi umum
> Kita sering menganggap $k$ tetangga terdekat selalu terdefinisi secara tunggal. Pada contoh ini, delapan data sama-sama berjarak 2, tetapi hanya satu atau dua yang masuk sebagai tetangga, dan pemilihannya mengikuti urutan data pada slide, bukan aturan matematis. Karena itu, aturan tie pada batas tetangga harus ditentukan sebelum menghitung. Pada contoh ini hasilnya aman: bila seluruh data berjarak 2 diikutkan, suaranya 5 `No` melawan 4 `Yes` (termasuk D2), dan prediksi tetap `No`.

## Contoh: data hobi

Slide memberikan contoh kedua dengan feature simbolik yang berbeda. Terdapat 13 training example dengan feature hobi, umur, dan pendidikan, serta kelas 1, 2, atau 3. Query-nya adalah `hobi = olahraga`, `umur = dewasa`, `pendidikan = s1`. Distance dihitung dengan aturan 0 untuk nilai sama dan 1 untuk nilai berbeda.

| id | hobi | umur | pendidikan | kelas | distance |
| --- | --- | --- | --- | --- | --- |
| 1 | Game | remaja | sma | 1 | 3 |
| 2 | Game | dewasa | s1 | 2 | 1 |
| 3 | Game | dewasa | diploma | 3 | 2 |
| 4 | Baca | dewasa | s1 | 3 | 1 |
| 5 | Olahraga | dewasa-muda | s1 | 2 | 1 |
| 6 | Olahraga | dewasa-muda | diploma | 3 | 2 |
| 7 | Game | dewasa-muda | sma | 1 | 3 |
| 8 | Olahraga | dewasa-muda | sma | 1 | 2 |
| 9 | Baca | dewasa-muda | sma | 1 | 3 |
| 10 | Game | dewasa-muda | s1 | 3 | 2 |
| 11 | Baca | remaja | diploma | 1 | 3 |
| 12 | Game | remaja | diploma | 2 | 3 |
| 13 | Game | dewasa | sma | 3 | 2 |

Slide bertanya kelas data uji untuk $k=5$. Tiga data berjarak 1 (id 2, 4, 5, berkelas 2, 3, 2), sehingga masih dibutuhkan dua tetangga lagi dari lima data berjarak 2 (id 3, 6, 8, 10, 13). Ini kembali merupakan kasus tie pada batas tetangga.

> [!example] Contoh
> Pembahasan turunan penulis; slide tidak memberikan kunci.
> Bila tie diselesaikan dengan memilih id terkecil, tetangga tambahannya adalah id 3 dan 6, keduanya berkelas 3. Suaranya: kelas 3 sebanyak 3, kelas 2 sebanyak 2, sehingga prediksinya kelas 3. Bila seluruh data berjarak 2 diikutkan, suaranya kelas 3 sebanyak 5, kelas 2 sebanyak 2, dan kelas 1 sebanyak 1, sehingga prediksinya tetap kelas 3. Namun, bila tetangga tambahan yang dipilih adalah id 8 (kelas 1) dan satu data berkelas 3, suara kelas 2 dan kelas 3 sama-sama 2, sehingga hasilnya seri. Jadi hasil bergantung pada aturan tie.

## Distance untuk feature numeric

Feature numeric memakai distance yang berbeda dari simbolik karena nilainya adalah besaran. Slide menyebut tiga ukuran, yaitu Minkowski, Manhattan, dan Euclidean distance. Ketiganya berkaitan: Minkowski adalah bentuk umum dengan parameter $p$, sedangkan Manhattan adalah kasus $p=1$ dan Euclidean adalah kasus $p=2$. Untuk vektor $x$ dan $q$ dengan $d$ feature:

$$d_p(x,q)=\left(\sum_{j=1}^{d}|x_j-q_j|^p\right)^{1/p},$$
$$d_1(x,q)=\sum_{j=1}^{d}|x_j-q_j|,\qquad d_2(x,q)=\sqrt{\sum_{j=1}^{d}(x_j-q_j)^2}.$$

Manhattan distance disebut juga $L_1$, dan Euclidean distance disebut juga $L_2$. Bila data mencampur feature simbolik dan numeric, skala feature perlu ditentukan secara eksplisit, karena feature dengan skala besar dapat mendominasi distance. Sebagai praktik tambahan (bukan dari slide), parameter normalisasi sebaiknya dipelajari dari training data, bukan dari test data, agar informasi test data tidak bocor ke proses pelatihan.

![Jarak Euclidean dan Manhattan pada dua titik, serta jarak per feature simbolik](diagrams/jarak-knn.svg)

[Buka demo kNN numeric](knn-numerik.js). Ubah titik data, query, jenis distance, dan $k$, lalu lihat tetangga pada bidang dua dimensi serta akurasi leave-one-out untuk setiap $k$.

> [!example] Contoh
> Buatan penulis.
> Query $q=(0,0)$. Tiga training example adalah $A=(1,0)$ berkelas merah, $B=(0,2)$ berkelas merah, dan $C=(3,0)$ berkelas biru. Euclidean distance-nya berturut-turut 1, 2, dan 3. Untuk $k=1$, tetangganya $A$ sehingga prediksinya merah. Untuk $k=3$, suaranya 2 merah dan 1 biru, sehingga prediksinya tetap merah.

## Kelebihan, kekurangan, dan hyperparameter

Setelah memahami cara kerjanya, kita perlu mengetahui kapan kNN layak dipakai. Kelebihannya, aproksimasi target function dapat menjadi kurang kompleks untuk target function yang kompleks, karena kNN hanya memakai tetangga di sekitar query. Kekurangannya ada dua. Pertama, biaya mengklasifikasikan instance baru tinggi karena distance dihitung ke seluruh training data. Kedua, semua feature dipertimbangkan, padahal target function mungkin hanya bergantung pada beberapa feature.

kNN juga memiliki hyperparameter, yaitu pilihan yang ditetapkan sebelum belajar. Dua pertanyaannya: distance mana yang terbaik, dan berapa nilai $k$ terbaik? Slide menegaskan bahwa jawabannya sangat bergantung pada masalah; kita harus mencoba berbagai pilihan dan melihat mana yang paling baik. Untuk menghindari overfitting, evaluasi dilakukan pada validation set yang terpisah dari training set.

> [!warning] Miskonsepsi umum
> Ada mitos bahwa nilai $k$ harus ganjil. Slide menyarankan untuk menguji hyperparameter secara langsung, bukan mengandalkan mitos tersebut. Selain itu, $k$ ganjil tidak menjamin bebas tie pada klasifikasi dengan lebih dari dua kelas, misalnya $k=3$ dengan satu suara untuk masing-masing dari tiga kelas.

[Buka demo kNN mandiri](knn-satu-dimensi.js). Coba prediksi sebelum menghitung: pada query 0, bandingkan hasil $k=1$, $k=2$, dan $k=3$. Demo memakai lima titik buatan, satu dimensi, absolute distance, dan aturan tie berdasarkan ID alfabetis, sehingga bukan implementasi kNN yang umum.
