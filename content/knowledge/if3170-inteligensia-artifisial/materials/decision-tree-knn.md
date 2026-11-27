---
title: Decision Tree
---

## Klasifikasi dan jenis atribut

Banyak keputusan sehari-hari dapat dirumuskan sebagai klasifikasi, yaitu menentukan kelas suatu objek berdasarkan ciri-cirinya. Pada supervised learning, ciri tersebut disebut attribute (atau feature), sedangkan kelas yang ingin diprediksi disebut label. Model belajar dari training example, yaitu data yang labelnya sudah diketahui, lalu dipakai untuk memprediksi label pada data baru.

Dua metode yang dibahas pada seri materi ini mengerjakan tugas yang sama dengan cara berbeda. Decision Tree Learning (DTL) merangkum training example menjadi aturan berbentuk pohon, sedangkan k-Nearest Neighbor (kNN) membandingkan data baru langsung dengan contoh yang tersimpan. Karena DTL bekerja dengan menguji nilai attribute, kita perlu mengenali tipe attribute terlebih dahulu: tipe menentukan pengujian dan operasi apa yang bermakna pada suatu nilai.

Slide membagi attribute menjadi numeric, nominal, binary, dan ordinal, lalu membedakan nilainya sebagai discrete atau continuous. Halaman-halaman berikut membahas tipe tersebut satu per satu.

![Taksonomi tipe attribute: numeric, nominal, binary, dan ordinal, serta pembagian discrete dan continuous](diagrams/tipe-attribute.svg)

## Attribute numeric

Attribute numeric adalah besaran yang dapat diukur, baik berupa bilangan bulat maupun bilangan real. Karena berupa besaran, nilainya boleh dibandingkan dan dihitung selisihnya. Slide membedakan dua jenis, yaitu interval-scaled dan ratio-scaled.

| Jenis | Ciri | Contoh pada slide |
| --- | --- | --- |
| Interval-scaled | Satuannya berjarak sama dan nilainya berurutan, tetapi tidak ada nol inheren | Temperature, calendar dates |
| Ratio-scaled | Memiliki nol inheren, sehingga satu nilai dapat menjadi kelipatan nilai lain | Years of experience, weight, number of words |

> [!example] Contoh
> Buatan penulis.
> Berat 40 kg dapat dikatakan dua kali berat 20 kg karena 0 kg berarti tidak ada berat. Sebaliknya, 40 °C tidak dapat dikatakan dua kali lebih panas daripada 20 °C, sebab 0 °C bukan berarti suhu tidak ada. Itulah sebabnya weight bersifat ratio-scaled, sedangkan temperature bersifat interval-scaled.

## Attribute nominal, binary, dan ordinal

Tidak semua attribute berupa besaran. Attribute nominal (disebut juga categorical) berisi simbol atau nama sesuatu dan tidak memiliki urutan yang bermakna. Contohnya occupation type, zip code, dan student ID. Nominal boleh dikodekan dengan angka, tetapi angka tersebut hanya berfungsi sebagai nama, sehingga tidak dipakai secara kuantitatif.

> [!warning] Miskonsepsi umum
> Zip code berbentuk angka, sehingga tampak boleh dibandingkan atau dikurangkan. Padahal zip code 40132 tidak "lebih besar" daripada 40116 dalam arti apa pun; keduanya hanyalah nama wilayah. Angka tidak otomatis berarti attribute tersebut numeric.

Kasus khusus dari nominal adalah attribute binary, yang hanya memiliki dua kategori atau state (disebut Boolean bila state-nya true dan false). Binary bersifat symmetric bila kedua state sama berharga dan sama bobotnya, misalnya gender. Binary bersifat asymmetric bila kedua state tidak sama pentingnya, misalnya hasil tes HIV positive atau negative.

Berbeda dari nominal, attribute ordinal memiliki urutan atau ranking yang bermakna. Namun, selisih antara dua nilai berurutan tidak diketahui besarnya. Tipe ini berguna untuk mencatat penilaian subjektif, dan dapat berasal dari discretization suatu besaran numeric. Contoh pada slide adalah drink size (small, medium, large), customer satisfaction (1 sampai 5), dan grades (E, D, C, BC, B, AB, A).

> [!warning] Miskonsepsi umum
> Kepuasan berskala 1 sampai 5 tampak seperti angka biasa, sehingga selisih 4 ke 5 dianggap sama dengan selisih 1 ke 2. Pada attribute ordinal, urutannya bermakna, tetapi besar selisih antartingkat tidak dijamin sama.

## Discrete dan continuous

Selain berdasarkan skalanya, nilai attribute dapat dibedakan menurut banyaknya nilai yang mungkin. Attribute discrete memiliki himpunan nilai yang terbatas atau dapat dihitung (countably infinite), misalnya drink size, age, dan customer ID. Attribute continuous dapat mengambil nilai real pada suatu rentang, misalnya temperature atau weight yang diukur teliti.

Perbedaan ini penting karena decision tree menyediakan satu cabang untuk setiap nilai yang mungkin. Attribute discrete dengan sedikit nilai mudah dijadikan cabang, sedangkan attribute continuous harus diubah menjadi beberapa kelompok nilai terlebih dahulu. Proses tersebut, yang disebut discretization, dibahas pada materi Decision Tree Learning.

## Apa itu Decision Tree Learning

Setelah mengenali attribute, kita dapat membahas model yang dipelajari. Decision Tree Learning (DTL) adalah metode untuk mengaproksimasi target function yang bernilai discrete. Target function di sini adalah pemetaan dari nilai-nilai attribute ke label, misalnya dari keadaan cuaca ke keputusan bermain tenis atau tidak.

Hasil belajar DTL direpresentasikan sebagai decision tree. Pohon yang sama dapat ditulis ulang sebagai himpunan aturan if-then, sehingga hasilnya mudah dibaca manusia. Halaman berikutnya menjelaskan bentuk pohon tersebut.

## Representasi decision tree

Sebuah decision tree tersusun dari tiga bagian. Setiap internal node menguji satu attribute. Setiap branch yang keluar dari node tersebut sesuai dengan salah satu nilai yang mungkin dari attribute itu. Setiap leaf (terminal node) menyatakan hasil klasifikasi.

Untuk memprediksi data baru, kita mulai dari root, mengikuti branch yang cocok dengan nilai attribute data tersebut, dan berhenti di leaf. Label pada leaf itulah hasil prediksi. Dengan demikian, satu jalur dari root ke leaf adalah konjungsi (AND) dari semua pengujian di sepanjang jalur. Beberapa jalur yang berakhir pada kelas yang sama bergabung sebagai disjungsi (OR). Karena itu, pohon merepresentasikan disjunction of conjunctions terhadap nilai attribute.

![Decision tree Play Tennis: Outlook bercabang ke Humidity, Yes, dan Wind](diagrams/01-pohon-tenis.svg)

> [!example] Contoh
> Adaptasi dari slide.
> Pada pohon Play Tennis di atas, kelas `Yes` dihasilkan oleh tiga jalur: (`Outlook = Sunny` AND `Humidity = Normal`) OR (`Outlook = Overcast`) OR (`Outlook = Rain` AND `Wind = Weak`).
>
> Untuk data `Outlook = Sunny`, `Humidity = High`, `Wind = Weak`, kita mulai dari Outlook, mengikuti branch Sunny menuju Humidity, lalu mengikuti branch High menuju leaf `No`. Attribute Wind tidak pernah diuji pada jalur ini.

> [!warning] Miskonsepsi umum
> Decision tree tidak mengharuskan semua attribute diuji pada setiap prediksi. Tiap jalur hanya menguji attribute yang ada di jalur itu: pada branch Overcast, prediksi `Yes` langsung diperoleh tanpa menguji Humidity maupun Wind.

## Mengapa dan kapan memakai DTL

DTL merupakan salah satu algoritma inductive inference yang paling populer, dan telah berhasil dipakai pada berbagai tugas, seperti mendiagnosis kasus medis dan menilai risiko kredit pemohon pinjaman. Hasilnya dapat berupa decision tree atau aturan if-then. Selain itu, DTL robust terhadap noisy data dan mampu mempelajari ekspresi disjunctive, yaitu konsep yang terdiri dari beberapa kondisi alternatif.

Meski demikian, DTL tidak cocok untuk semua masalah. Slide menyebut lima ciri masalah yang sesuai:

1. Instance direpresentasikan sebagai pasangan attribute-value.
2. Target function bernilai discrete.
3. Deskripsi yang bersifat disjunctive mungkin diperlukan.
4. Training data boleh mengandung kesalahan.
5. Training data boleh mengandung missing attribute value.

Untuk attribute continuous, slide menyarankan discretization terlebih dahulu. Pertanyaan berikutnya adalah bagaimana pohon seperti ini dibangun dari data; jawabannya adalah algoritma ID3 pada materi berikutnya.
