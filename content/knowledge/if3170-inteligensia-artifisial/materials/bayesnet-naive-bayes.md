---
title: Bayesian Network dan Naive Bayes
---

## Penalaran dengan ketidakpastian

Agen di dunia nyata harus menangani ketidakpastian, misalnya menjawab berapa peluang $x$ terjadi bila bukti $e$ diketahui, yaitu $P(x\mid e)$. Agen logika hanya dapat menyatakan ketidakpastian dengan disjungsi, sehingga tidak dapat menyatakan seberapa mungkin setiap kondisi. Teori peluang memberi cara kuantitatif untuk menyatakan kemungkinan itu, baik melalui joint probability distribution maupun Bayesian network.

## Joint probability distribution

Random variable memetakan domain diskret ke $[0,1]$, dan peluang di seluruh domainnya berjumlah 1. Joint probability distribution (JPD) memberi peluang untuk setiap kombinasi nilai semua variabel. Peluang sebuah proposisi $\varphi$ diperoleh dengan menjumlahkan peluang semua kejadian atomik tempat $\varphi$ benar.

> [!example] Contoh
> Dari slide.
> Pada tabel toothache dan cavity, $P(toothache)=0{,}108+0{,}012+0{,}016+0{,}064=0{,}2$. Peluang bersyaratnya $P(\neg cavity\mid toothache)=(0{,}016+0{,}064)/0{,}2=0{,}4$.

Kelemahan JPD adalah ukurannya: $n$ variabel biner memerlukan $2^n$ angka. Bayesian network mengatasi masalah ini dengan memanfaatkan independensi di dalam domain. Dua aturan dasar dipakai berulang kali.

$$
P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)},\qquad P(A)=P(A\mid B)P(B)+P(A\mid\neg B)P(\neg B)
$$

## Independensi

Variabel $A$ dan $B$ independen jika $P(A\cap B)=P(A)P(B)$, atau setara dengan $P(A\mid B)=P(A)$. Variabel $A$ dan $B$ conditionally independent terhadap $C$ jika $P(A\mid B,C)=P(A\mid C)$, atau setara dengan $P(A\cap B\mid C)=P(A\mid C)P(B\mid C)$.

Contoh slide memakai tiga proposisi: X terlambat, Y terlambat, dan ada kemacetan. Ketiganya saling bergantung, tetapi bila kemacetan sudah diketahui, keterlambatan X tidak lagi memberi informasi baru tentang keterlambatan Y.

## Struktur Bayesian network

Bayesian network adalah directed acyclic graph (DAG). Setiap simpul adalah variabel, dan setiap busur berarah dari sebab ke akibat. Parameter numeriknya terdiri atas prior probability untuk simpul tanpa induk dan conditional probability table (CPT) $P(X\mid\text{Parents}(X))$ untuk simpul lainnya. Dengan struktur ini, Bayesian network dapat menjawab pertanyaan apa pun tentang domain, sama seperti JPD penuh, melalui chain rule berikut.

$$
P(x_1,\dots,x_n)=\prod_{i=1}^{n}P\left(x_i\mid\text{Parents}(X_i)\right)
$$

Untuk lima variabel biner dengan struktur $A\to X\leftarrow B$, $X\to C$, dan $X\to D$, dibutuhkan $2+2+8+4+4=20$ angka, atau 10 angka bila komplemen tidak dihitung. JPD penuh membutuhkan $2^5=32$ angka.

> [!example] Contoh
> Dari slide.
> $P(a_2,b_1,x_2,c_2,d_1)=P(a_2)P(b_1)P(x_2\mid a_2,b_1)P(c_2\mid x_2)P(d_1\mid x_2)=0{,}75\cdot0{,}6\cdot0{,}4\cdot0{,}4\cdot0{,}6=0{,}0432$.

## Jenis koneksi dan d-separation

Ada tiga jenis koneksi antara dua variabel $C$ dan $A$ melalui variabel tengah $B$, dan setiap jenis memiliki aturan independensi sendiri.

| Koneksi | Bentuk | Contoh slide | $C$ dan $A$ independen ketika |
| --- | --- | --- | --- |
| Serial | $C\to B\to A$ | Bensin habis → mobil mogok → terlambat kuliah | $B$ diketahui |
| Diverging | $C\leftarrow B\to A$ | Jarum bensin ← tangki kosong → mobil mogok | $B$ diketahui |
| Converging | $C\to B\leftarrow A$ | Pencurian → alarm berbunyi ← gempa | $B$ dan keturunannya tidak diketahui |

Pada koneksi converging, pencurian dan gempa semula tidak berhubungan. Namun, begitu alarm diketahui berbunyi, keduanya menjadi bergantung: bila ternyata ada gempa, peluang pencurian turun karena alarm sudah terjelaskan.

Aturan ini dirangkum dalam d-separation. Dua variabel $A$ dan $B$ d-separated jika pada setiap jalur di antara keduanya terdapat variabel tengah $V$ yang memenuhi salah satu syarat berikut: koneksinya serial atau diverging dan $V$ diketahui, atau koneksinya converging dan baik $V$ maupun keturunannya tidak diketahui. Dua variabel yang tidak d-separated disebut d-connected.

> [!warning] Miskonsepsi umum
> Mengetahui variabel tengah tidak selalu memutus ketergantungan. Pada koneksi converging, mengetahui $B$ justru membuka ketergantungan antara kedua induknya.

## Inferensi pada Bayesian network

Contoh icy roads memakai struktur diverging: jalan licin ($I$) memengaruhi kecelakaan Holmes ($H$) dan kecelakaan Watson ($W$). Diketahui $P(I)=0{,}7$, $P(W\mid I)=P(H\mid I)=0{,}8$, dan $P(W\mid\neg I)=P(H\mid\neg I)=0{,}1$.

> [!example] Contoh
> Dari slide.
> Pertama, $P(W)=0{,}8\cdot0{,}7+0{,}1\cdot0{,}3=0{,}59$. Kemudian, dengan Bayes' rule, $P(I\mid W)=0{,}8\cdot0{,}7/0{,}59=0{,}95$, sehingga kabar kecelakaan Watson menaikkan keyakinan jalan licin dari 0,7 menjadi 0,95. Selanjutnya, $P(H\mid W)=0{,}8\cdot0{,}95+0{,}1\cdot0{,}05=0{,}765$, naik dari $P(H)=0{,}59$. Terakhir, bila jalan diketahui tidak licin, $P(H\mid W,\neg I)=P(H\mid\neg I)=0{,}1$, karena $H$ dan $W$ d-separated oleh $I$.

### Klasifikasi dengan Bayesian network

Contoh klasifikasi ikan memakai variabel kelas $X$ (salmon $x_1$ atau sea bass $x_2$) dengan dua induk, yaitu musim $A$ (seragam, masing-masing 0,25) dan wilayah $B$ ($P(b_1)=0{,}6$ untuk Atlantik utara), serta dua anak, yaitu kecerahan $C$ dan ketebalan $D$. Klasifikasi memilih kelas dengan maximum a posteriori probability. Variabel yang tidak diketahui dimarginalkan, lalu hasilnya dinormalisasi dengan konstanta $\alpha$.

$$
P(x_1\mid c_1,b_2)=\alpha\,P(b_2)P(c_1\mid x_1)\Big[\sum_aP(a)P(x_1\mid a,b_2)\Big]\Big[\sum_dP(d\mid x_1)\Big]
$$

> [!example] Contoh
> Dari slide.
> Ikan cerah ($c_1$) dari Atlantik selatan ($b_2$), dengan musim dan ketebalan tidak diketahui. Untuk salmon, $0{,}4\cdot0{,}6\cdot0{,}25(0{,}7+0{,}8+0{,}1+0{,}3)\cdot1=0{,}114$. Untuk sea bass, $0{,}4\cdot0{,}2\cdot0{,}25(0{,}3+0{,}2+0{,}9+0{,}7)\cdot1=0{,}042$. Setelah normalisasi, $P(x_1\mid c_1,b_2)=0{,}73$ dan $P(x_2\mid c_1,b_2)=0{,}27$, sehingga ikan diklasifikasikan sebagai salmon.

Jumlah $\sum_dP(d\mid x)$ selalu bernilai 1. Akibatnya, variabel anak yang tidak teramati tidak memengaruhi hasil klasifikasi.

## Belajar Bayesian network dari data

Bayesian network yang dibangun pakar menghadapi knowledge acquisition bottleneck: prosesnya lambat, pakar sulit mengungkapkan pengetahuannya, dan estimasi peluang sulit diandalkan. Pembagian kerja yang baik adalah manusia memberi struktur, sedangkan data memberi angka.

Bila struktur diketahui, parameter diestimasi dengan menghitung frekuensi pada data, misalnya $P(V_i=T\mid V_j=T)=\#(V_i=T,V_j=T)/\#(V_j=T)$. Smoothing ditambahkan agar tidak ada peluang bernilai nol.

Bila struktur belum diketahui, tentukan himpunan variabel dan urutannya $X_1,\dots,X_m$, lalu untuk setiap $X_i$ pilih induk dari $X_1,\dots,X_{i-1}$. Berdasarkan pengetahuan kausal, pertanyaannya adalah apakah suatu variabel menjadi induk variabel lain. Berdasarkan data, pertanyaannya adalah uji independensi, misalnya apakah $P(B\mid A)=P(B)$. Urutan variabel memengaruhi struktur yang dihasilkan; urutan yang tidak mengikuti sebab dan akibat menghasilkan graf yang lebih rapat.

## Naive Bayes sebagai Bayesian network khusus

Naive Bayes adalah Bayesian network dengan struktur paling sederhana: kelas $X$ menjadi satu-satunya induk setiap feature, dan semua feature conditionally independent bila kelas diketahui.

$$
P(X,A,B,C,D)=P(X)P(A\mid X)P(B\mid X)P(C\mid X)P(D\mid X)
$$

Klasifikasi memakai maximum a posteriori (MAP), yaitu memilih hipotesis $H$ dengan posterior terbesar. Karena penyebut $P(E)$ sama untuk setiap hipotesis, penyebut itu dapat dibuang.

$$
\hat H_{MAP}=\arg\max_H P(H\mid E)=\arg\max_H P(E\mid H)P(H)
$$

> [!example] Contoh
> Dari slide.
> Data Play Tennis berisi 9 Yes dan 5 No. Untuk instance $\langle$Sunny, Cool, High, True$\rangle$, skor Yes adalah $\frac{9}{14}\cdot\frac29\cdot\frac39\cdot\frac39\cdot\frac39=0{,}0053$ dan skor No adalah $\frac5{14}\cdot\frac35\cdot\frac15\cdot\frac45\cdot\frac35=0{,}0206$. Prediksinya No.

### Laplace smoothing

Masalah muncul bila suatu nilai tidak pernah muncul bersama sebuah kelas. Untuk instance $\langle$Overcast, Hot, High, Strong$\rangle$, $P(Hot\mid Yes)=0/9$ dan $P(Overcast\mid No)=0/5$, sehingga kedua skor bernilai nol dan tidak ada keputusan. Laplace smoothing menambahkan 1 pada setiap hitungan.

$$
P(a\mid c)=\frac{n_{a,c}+1}{n_c+|V_a|},\qquad P(c)=\frac{n_c+1}{N+|C|}
$$

Di sini $|V_a|$ adalah banyak nilai attribute dan $|C|$ adalah banyak kelas.

> [!example] Contoh
> Dari slide.
> Setelah smoothing, prior menjadi $10/16$ dan $6/16$, $P(Overcast\mid Yes)=(4+1)/(9+3)=5/12$, dan $P(Strong\mid Yes)=(3+1)/(9+2)=4/11$. Skor Yes adalah $\frac5{12}\cdot\frac1{12}\cdot\frac4{11}\cdot\frac4{11}\cdot\frac{10}{16}=0{,}00295$ dan skor No adalah $\frac18\cdot\frac38\cdot\frac57\cdot\frac47\cdot\frac6{16}=0{,}00683$, sehingga prediksinya No.

Dalam implementasi, perkalian banyak peluang kecil dapat menyebabkan underflow. Karena itu, log-peluang dijumlahkan, lalu dinormalisasi dengan log-sum-exp.

> [!warning] Miskonsepsi umum
> Naive Bayes tetap dapat mengklasifikasi dengan baik meskipun asumsi independensi dilanggar, tetapi posteriornya cenderung terlalu ekstrem. Feature yang redundan, misalnya total malam yang merupakan jumlah dua feature lain, membuat informasi yang sama dihitung dua kali.

Soal terkait ada pada Peta Soal, bagian Latihan Bayesian Network dan Naive Bayes.
