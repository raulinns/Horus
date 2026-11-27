---
title: Linear Regression dan Logistic Regression
---

## Regression: memprediksi nilai dari feature

Regression adalah supervised learning yang mencari rumus pada feature untuk memperkirakan sebuah nilai. Pada slide, seorang agen properti ingin memperkirakan harga rumah baru dengan membandingkannya dengan rumah lain, sehingga ia mencari rumus harga dari banyak kamar. Variabel yang diprediksi (harga) disebut dependent variable atau response, sedangkan variabel yang dipakai untuk memprediksi (banyak kamar) disebut independent variable, regressor, atau predictor.

Bentuk hubungan yang paling sederhana adalah hubungan linear, yaitu $Y=\beta_0+\beta_1 x$. Di sini $\beta_0$ adalah intercept (titik potong dengan sumbu $Y$) dan $\beta_1$ adalah slope (kemiringan garis). Setelah rumus diperoleh, prediksi dilakukan dengan mensubstitusikan nilai feature.

> [!example] Contoh
> Dari slide.
> Garis hasil training adalah $Price=100+50\times(\text{banyak kamar})$. Untuk rumah dengan 4 kamar, prediksi harganya $100+50\times 4=300$.

## Simple dan multivariate linear regression

Simple linear regression memakai satu feature. Multivariate linear regression memakai beberapa feature, dengan hypothesis berbentuk jumlah berbobot:

$$
h_\theta(x)=\theta_0+\theta_1x_1+\dots+\theta_nx_n=\sum_{i=0}^{n}\theta_i x_i=\theta^{T}x
$$

Pada rumus ini $x_0=1$ sehingga $\theta_0$ berperan sebagai intercept.

Slide mengilustrasikan keduanya dengan data emisi CO2 mobil (1067 baris, 13 kolom). Model univariat memakai `ENGINESIZE` saja. Model multivariat memakai `ENGINESIZE`, `CYLINDERS`, dan `FUELCONSUMPTION_COMB`, dengan hasil $y=64{,}98+11{,}37x_1+7{,}26x_2+9{,}58x_3$. Pada pengujian, model multivariat lebih baik: MAE 15,20, MSE 443,90, dan $R^2=0{,}87$, dibandingkan MAE 22,50, MSE 840,97, dan $R^2=0{,}73$ pada model univariat.

> [!warning] Miskonsepsi umum
> Slide menampilkan dua pasang angka untuk model univariat: koefisien hasil kode 39,435 dengan intercept 124,416, dan teks pada gambar $y=125{,}49+39{,}14x$. Angka pada kode adalah keluaran program, sehingga pasangan itulah yang konsisten dengan perhitungan dari awal pada slide yang sama. Selisih keduanya tidak dijelaskan slide.

## Least Squares Estimator

Parameter dicari dengan meminimalkan sum of squared errors (SSE), yaitu jumlah kuadrat residual antara nilai sebenarnya $y_i$ dan prediksi $\hat y_i$:

$$
SSE=\sum_{i=1}^{n}e_i^2=\sum_{i=1}^{n}(y_i-\hat y_i)^2=\sum_{i=1}^{n}(y_i-b_0-b_1x_i)^2
$$

Menurunkan SSE terhadap $b_0$ dan $b_1$ lalu menyamakannya dengan nol memberi solusi analitik untuk simple linear regression:

$$
b_1=\frac{n\sum x_iy_i-\left(\sum x_i\right)\left(\sum y_i\right)}{n\sum x_i^2-\left(\sum x_i\right)^2}=\frac{\sum (x_i-\bar x)(y_i-\bar y)}{\sum (x_i-\bar x)^2}=\frac{\sigma_{XY}}{\sigma_X^2},\qquad b_0=\bar y-b_1\bar x
$$

Dengan kata lain, slope adalah covariance $X$ dan $Y$ dibagi variance $X$, dan garis selalu melewati titik rata-rata $(\bar x,\bar y)$. Pada data emisi, slide menghitung $cov(X,Y)=78{,}956$ dan $var(X)=2{,}00217$, sehingga $b_1=39{,}435$ dan $b_0=124{,}416$, sama dengan hasil pustaka `sklearn`.

![Garis least squares, residual, rumus slope dan intercept, serta ukuran evaluasi](diagrams/linear-regression.svg)

Bila $\nabla J(\theta)=0$ tidak dapat diselesaikan secara analitik, parameter dicari secara iteratif dengan metode numerik. Metode yang paling sederhana adalah gradient descent.

Untuk simple linear regression dengan $J=MSE$, gradien terhadap kedua parameter adalah $\partial J/\partial b_0=-\frac{2}{n}\sum_i(y_i-\hat y_i)$ dan $\partial J/\partial b_1=-\frac{2}{n}\sum_i(y_i-\hat y_i)x_i$, sehingga satu langkah gradient descent dengan learning rate $\eta$ adalah $b_j\leftarrow b_j-\eta\,\partial J/\partial b_j$. Turunan ini hasil penulis, bukan tertulis pada slide. Karena langkahnya dihitung berulang, learning rate yang terlalu besar membuat koefisien menjauh dari solusi, sedangkan yang terlalu kecil membuat konvergensi lambat.

[Buka demo linear regression](linear-regression.js). Bandingkan solusi analitik dengan gradient descent pada titik data buatan, dan baca MAE, MSE, dan $R^2$-nya.

## Mengevaluasi regression

Model diuji pada data uji dengan tiga ukuran. Mean Absolute Error (MAE) adalah rata-rata selisih mutlak. Mean Squared Error (MSE) adalah rata-rata selisih kuadrat. Koefisien determinasi $R^2$ membandingkan galat model dengan galat prediksi rata-rata.

$$
MAE=\frac1n\sum_{i=1}^{n}|y_i-\hat y_i|,\qquad MSE=\frac1n\sum_{i=1}^{n}(y_i-\hat y_i)^2,\qquad R^2=1-\frac{\sum (y_i-\hat y_i)^2}{\sum (y_i-\bar y)^2}
$$

MAE dan MSE yang lebih kecil menandakan prediksi lebih dekat ke nilai sebenarnya, sedangkan $R^2$ yang lebih dekat ke 1 menandakan model menjelaskan lebih banyak variasi data.

## Dari regression ke klasifikasi

Regression juga dapat dipakai untuk klasifikasi. Pada contoh slide, dataset 200 siswa memiliki target `hon` (1 bila siswa masuk kelas honors, 0 bila tidak). Model linear memprediksi nilai pada sumbu $Y$, lalu aturannya: bila nilai prediksi lebih dari 0,5, siswa diprediksi masuk honors, selain itu tidak. Model semacam ini disebut linear model, linear discriminant function, atau linear classifier.

Bentuk umum discriminant function adalah kombinasi linear dari komponen $x$ dengan $x_0=1$:

$$
g(x)=w_0x_0+w_1x_1+\dots+w_dx_d=w^{T}x
$$

Aturan keputusannya: pilih kelas $\omega_1$ bila $g(x)>0$ dan kelas $\omega_2$ bila $g(x)<0$. Himpunan titik $g(x)=0$ disebut decision surface, yang berupa hyperplane dan membagi ruang feature menjadi dua daerah.

## Logistic Regression

Pada klasifikasi, keluaran linear regression dapat bernilai di bawah 0 atau di atas 1 sehingga tidak dapat dibaca sebagai probabilitas. Logistic regression mengatasi hal ini dengan mengestimasi probabilitas kelas melalui logistic (sigmoid) function. Perbedaan keduanya diringkas pada tabel berikut.

| Aspek | Linear Regression | Logistic Regression |
| --- | --- | --- |
| Response variable | Normal (kontinu) | Biner |
| Variance | Konstan | Tidak konstan |
| Metode estimasi | Least squares | Maximum likelihood |
| Keluaran | Nilai numerik | Probabilitas kelas |

Model logistic regression adalah model linear pada log odds. Dengan input $x=(1,x_1,\dots,x_d)$ dan model $b=(b_0,b_1,\dots,b_d)$:

$$
\hat y=\log\frac{p}{1-p}=b^{T}x=b_0+b_1x_1+\dots+b_dx_d,\qquad p=P(y=1\mid x,b)=\frac{1}{1+e^{-b^{T}x}}
$$

Odds of success adalah $p/(1-p)$. Karena itu koefisien $b_j$ menyatakan perubahan log odds untuk setiap kenaikan satu unit $x_j$. Pada slide, koefisien 0,08 pada `write` berarti kenaikan satu unit `write` menaikkan log odds sebesar 0,08. Kelas prediksi ditentukan dari $p$: kelas 1 bila $p\ge 0{,}5$, dan kelas 0 bila $p<0{,}5$. Karena $p\ge 0{,}5$ ekuivalen dengan $b^{T}x\ge 0$, batas keputusan logistic regression tetap linear.

![Fungsi logistic, batas keputusan 0,5, dan hubungan feature ke probabilitas kelas](diagrams/fungsi-logistic.svg)

Logistic regression adalah linear model, melakukan binary classification, dan menghasilkan soft classification, yaitu keluaran berupa probabilitas dan bukan hanya label.

> [!warning] Miskonsepsi umum
> Logistic regression bukan regression untuk memprediksi angka bebas. Walaupun namanya regression, tugasnya adalah klasifikasi biner, dan keluarannya baru menjadi label setelah dibandingkan dengan ambang 0,5.

## Training dengan Stochastic Gradient Ascent

Koefisien dipelajari dengan maximum likelihood estimator, yaitu memilih $b$ yang memaksimalkan peluang gabungan seluruh contoh training. Menurut Elkan (2014) pada slide, tujuannya memaksimalkan conditional log likelihood (LCL):

$$
LCL=\sum_{i:\,y_i=1}\log p_i+\sum_{i:\,y_i=0}\log(1-p_i),\qquad \frac{\partial LCL}{\partial b_j}=\sum_i (y_i-p_i)x_{ij}
$$

Karena tujuannya memaksimalkan, bukan meminimalkan, metodenya disebut gradient ascent. Varian stochastic memakai satu contoh yang dipilih acak pada satu waktu sebagai pendekatan acak atas turunan sebenarnya. Pembaruan setiap koefisien dengan learning rate $\eta$ adalah:

$$
b_j\leftarrow b_j+\eta\,(y_i-p_i)\,x_{ij}
$$

Algoritmanya sebagai berikut. Pertama, inisialisasi $b$. Kedua, ulangi untuk $t=1,\dots,T$: untuk setiap contoh $\langle x_i,y_i\rangle$ (dalam urutan acak), hitung $p_i$ dengan koefisien saat ini, lalu perbarui setiap $b_j$ dengan rumus di atas. Satu iterasi $t$ (satu putaran seluruh contoh) disebut satu epoch. Pembaruan dilakukan setelah setiap contoh, bukan setelah seluruh data, sehingga urutan contoh memengaruhi hasil.

![Alur stochastic gradient ascent untuk logistic regression](diagrams/alur-sga.svg)

> [!example] Contoh
> Dari slide.
> Data $D=\{\langle[52,41],0\rangle,\langle[62,58],1\rangle\}$, $T=1$, $\eta=0{,}1$, dan $b=[0,0,0]$. Contoh $\langle[62,58],1\rangle$ memberi $p=0{,}5$, sehingga $b_0=0{,}05$, $b_1=3{,}1$, $b_2=2{,}9$. Contoh $\langle[52,41],0\rangle$ memberi $p\approx 1$, sehingga $b_0=-0{,}05$, $b_1=-2{,}1$, $b_2=-1{,}2$. Dengan model ini kedua contoh diprediksi kelas 0 ($p_1\approx 1{,}53\times10^{-69}$ dan $p_2\approx 1{,}61\times10^{-87}$), sehingga akurasi training $1/2=50\%$.

Contoh tersebut menunjukkan dua hal. Pertama, akurasi training dihitung dengan memprediksi ulang seluruh contoh training memakai model akhir. Kedua, satu epoch dengan learning rate besar relatif terhadap skala feature dapat membuat koefisien melompat jauh dan menghasilkan model yang buruk.

[Buka demo logistic regression](logistic-regression-sga.js). Pilih contoh slide dengan urutan terbalik untuk mereproduksi dua langkah di atas, lalu naikkan learning rate untuk melihat koefisien melompat.
