---
title: Support Vector Machine
---

## Mengapa Support Vector Machine

Support Vector Machine (SVM) diperkenalkan oleh Boser, Guyon, dan Vapnik pada 1992, lalu diperluas dengan soft margin oleh Cortes dan Vapnik pada 1995. Pada 1980-an, decision tree dan neural network sudah mampu mempelajari pola nonlinear, tetapi dasar teorinya lemah dan pelatihannya dapat terjebak pada local minimum. SVM menjawab kelemahan itu dengan quadratic optimization, sehingga solusi optimumnya tunggal, dan dengan fungsi kernel untuk menangani daerah yang tidak terpisah linear.

## Linear classifier

Pada klasifikasi biner, linear classifier memisahkan dua kelas dengan hyperplane $w^Tx+b=0$. Dalam dua dimensi, hyperplane ini berupa garis, $w$ adalah weight vector yang tegak lurus garis, dan $b$ adalah bias. Berbeda dengan kNN yang harus membawa seluruh data latih, linear classifier memakai data latih hanya untuk mempelajari $w$ dan $b$, lalu data itu tidak diperlukan lagi saat klasifikasi.

## Margin maksimum dan support vector

Pada data yang terpisah linear, banyak garis dapat memisahkan kedua kelas dengan benar. Semua garis itu valid pada data latih, tetapi pada data nyata garis yang jauh dari kedua kelas lebih andal. Karena itu, SVM mencari optimal hyperplane, yaitu hyperplane dengan margin terbesar.

Margin dibatasi oleh dua bidang sejajar. Bidang pertama, $w^Tx+b=+1$, membatasi kelas positif, sedangkan bidang kedua, $w^Tx+b=-1$, membatasi kelas negatif. Tidak ada data latih di antara kedua bidang tersebut. Data latih yang tepat berada pada salah satu bidang pembatas disebut support vector, karena data itulah yang menopang letak pemisah.

$$
y_i(w^Tx_i+b)=1 \text{ untuk support vector},\qquad y_i(w^Tx_i+b)\ge1 \text{ untuk semua data}
$$

Jarak antara kedua bidang pembatas adalah $m=2/\|w\|$. Memaksimalkan margin dengan demikian setara dengan meminimalkan $\|w\|$, dengan syarat semua data latih tetap terklasifikasi benar.

Margin terbesar dipilih karena dua alasan. Pertama, generalisasinya lebih baik, sebab titik yang dekat dengan pemisah menyatakan klasifikasi yang tidak yakin. Kedua, model hanya bergantung pada support vector, sehingga ruang penyimpanannya kecil.

> [!warning] Miskonsepsi umum
> Margin bukan jarak dari pemisah ke titik terdekat, melainkan jarak antara dua bidang pembatas, yaitu $2/\|w\|$. Jarak dari pemisah ke satu bidang pembatas hanya $1/\|w\|$.

## Bentuk primal dan dual

Bentuk primal SVM untuk data yang terpisah linear adalah berikut.

$$
\min_{w,b}\ \frac12\|w\|^2\quad\text{dengan syarat}\quad y_i(w^Tx_i+b)\ge1,\ i=1,\dots,n
$$

Dengan Lagrange multiplier $\alpha_i\ge0$, turunan terhadap $w$ dan $b$ menghasilkan $w=\sum_i\alpha_iy_ix_i$ dan $\sum_i\alpha_iy_i=0$. Substitusi kedua hasil itu ke primal memberi bentuk dual berikut.

$$
\max_{\alpha}\ \sum_i\alpha_i-\frac12\sum_i\sum_j\alpha_i\alpha_jy_iy_j\,x_i^Tx_j\quad\text{dengan syarat}\quad \alpha_i\ge0,\ \sum_i\alpha_iy_i=0
$$

Bentuk dual adalah quadratic programming, yaitu optimasi fungsi kuadratik dengan kendala linear. Setelah $\alpha$ diperoleh, hipotesisnya adalah $f(x)=\operatorname{sign}\left(\sum_i\alpha_iy_i\,x_i^Tx+b\right)$. Hanya data dengan $\alpha_i>0$ yang ikut menentukan $f$, dan data itulah support vector. Bentuk dual juga penting karena data hanya muncul sebagai inner product $x_i^Tx_j$, yang nantinya dapat diganti kernel.

> [!example] Contoh
> Dari slide.
> Kelas $+1$ berisi $(3,1)$, $(3,-1)$, $(6,1)$, $(6,-1)$, sedangkan kelas $-1$ berisi $(1,0)$, $(0,1)$, $(0,-1)$, $(-1,0)$. Support vector-nya adalah $(1,0)$, $(3,1)$, dan $(3,-1)$. Perhitungan penulis menghasilkan $w=(1,0)$ dan $b=-2$, sehingga pemisahnya $x_1=2$ dan marginnya $2/\|w\|=2$. Titik $(3,1)$ memberi $3-2=1$ dan titik $(1,0)$ memberi $1-2=-1$, sesuai syarat support vector.

## Data yang tidak terpisah linear

Data dapat tidak terpisah linear karena dua sebab, yaitu adanya noise dan batas alami yang memang nonlinear. Kedua sebab itu ditangani dengan cara berbeda.

### Slack variable untuk noise

Slack variable $\xi_i\ge0$ mengizinkan sebuah titik masuk ke dalam margin atau bahkan berada di sisi yang salah. Pelanggaran itu dikenai biaya $C$ pada fungsi tujuan.

$$
\min\ \frac12\|w\|^2+C\sum_i\xi_i\quad\text{dengan syarat}\quad y_i(w^Tx_i+b)\ge1-\xi_i,\ \xi_i\ge0
$$

Bentuk dualnya sama dengan sebelumnya, hanya kendala $\alpha_i$ menjadi $0\le\alpha_i\le C$. Nilai $C$ yang besar menghukum pelanggaran dengan keras, sehingga margin menyempit dan risiko overfitting naik. Sebaliknya, nilai $C$ yang kecil mengizinkan lebih banyak pelanggaran, sehingga margin melebar dan model lebih halus, tetapi model dapat underfit.

### Transformasi untuk batas nonlinear

Data yang tidak terpisah linear pada dimensi rendah dapat menjadi terpisah linear setelah dipetakan ke dimensi lebih tinggi dengan $x\mapsto\varphi(x)$. Karena bentuk dual hanya memakai inner product, pemetaan $\varphi$ tidak perlu dihitung secara eksplisit. Cukup hitung kernel $K(x_i,x_j)=\varphi(x_i)^T\varphi(x_j)$; cara ini disebut kernel trick.

## Kernel

| Kernel | Rumus | Bentuk batas |
| --- | --- | --- |
| Linear | $K(x,z)=x^Tz$ | Garis atau bidang datar |
| Polynomial | $K(x,z)=(\gamma x^Tz+r)^d$ | Kurva berderajat $d$ |
| Gaussian (RBF) | $K(x,z)=\exp(-\gamma\|x-z\|^2)$ | Daerah lokal yang tertutup |

Slide memperlihatkan bahwa ketiga kernel menghasilkan bentuk batas berbeda pada data yang sama. Pada kernel Gaussian, $\gamma$ yang besar membuat pengaruh setiap titik sangat lokal, sehingga batas berkelok dan mudah overfit.

> [!example] Contoh
> Dari slide.
> Data satu dimensi $x=1,2,4,5,6$ berlabel $1,1,-1,-1,1$ tidak dapat dipisahkan oleh satu threshold, karena kelas $-1$ berada di tengah. Dengan kernel polynomial derajat dua, data ini menjadi terpisah.

## SVM untuk multi-class

SVM pada dasarnya biner, sehingga klasifikasi $k$ kelas dilakukan dengan menggabungkan beberapa SVM biner. Ada tiga metode umum.

| Metode | Banyak model | Pelatihan | Klasifikasi |
| --- | --- | --- | --- |
| One-against-all | $k$ | Kelas $i$ melawan semua kelas lain, memakai seluruh data | Kelas dengan $f_i(x)$ terbesar |
| One-against-one | $k(k-1)/2$ | Setiap pasangan kelas, hanya memakai data kedua kelas itu | Voting mayoritas |
| DAG-SVM | $k(k-1)/2$ | Sama dengan one-against-one | Menelusuri DAG; setiap simpul membuang satu kelas, sehingga cukup $k-1$ evaluasi |

Soal terkait ada pada Peta Soal, bagian Latihan Support Vector Machine.
