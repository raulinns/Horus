---
title: Pengukuran Kinerja Model
---

## Evaluasi dalam CRISP-DM

Setelah model dilatih, kinerjanya harus diukur sebelum model dipakai. Pengukuran ini termasuk tahap modeling dan evaluation pada CRISP-DM, dan terdiri atas dua keputusan, yaitu skema validasi (bagaimana data dibagi) dan metrik evaluasi (apa yang dihitung).

## Skema validasi

Ada tiga skema validasi utama, yaitu hold-out validation, k-fold cross validation, dan bootstrapping validation.

### Hold-out validation

Hold-out validation berjalan dalam tiga langkah.

1. Bagi dataset secara acak menjadi training data, validation data, dan test data.
2. Untuk setiap konfigurasi parameter, latih model, lalu hitung kinerjanya pada validation data.
3. Pilih konfigurasi terbaik, latih ulang pada training data saja atau training dan validation data, lalu hitung kinerjanya satu kali pada test data.

Contoh slide membagi dataset iris berukuran 150 baris dengan rasio 60:20:20, sehingga diperoleh 90 baris training, 30 baris validation, dan 30 baris test.

### k-fold cross validation

k-fold cross validation juga memisahkan test data lebih dahulu. Sisa data dibagi menjadi $k$ partisi; pada setiap putaran, satu partisi menjadi validation data dan $k-1$ partisi lainnya menjadi training data. Konfigurasi dengan rata-rata kinerja terbaik kemudian dilatih pada seluruh training data dan diukur pada test data. Skema ini memakai setiap baris sebagai validation tepat satu kali, sehingga estimasinya lebih stabil daripada satu kali hold-out.

### Bootstrapping validation

Bootstrapping mengambil sampel dengan pengembalian berukuran sama dengan dataset. Baris yang tidak terambil menjadi test data. Sampel bootstrap lebih banyak tumpang tindih daripada sampel cross validation, dan skema ini paling cocok untuk dataset yang sangat kecil.

> [!warning] Miskonsepsi umum
> Test data bukan alat untuk memilih hyperparameter. Jika konfigurasi dipilih berdasarkan skor test, skor tersebut menjadi terlalu optimistis. Pemilihan memakai validation data atau cross validation, sedangkan test data hanya dipakai sekali di akhir.

## Metrik klasifikasi

Pada klasifikasi biner, kelas positif adalah kelas yang ingin dideteksi. Confusion matrix mencatat empat kemungkinan: true positive (TP), false positive (FP), false negative (FN), dan true negative (TN). Dari keempatnya diperoleh metrik berikut.

$$
\text{Akurasi}=\frac{TP+TN}{TP+TN+FP+FN},\qquad \text{Precision}=\frac{TP}{TP+FP}
$$

$$
\text{Recall}=TPR=\frac{TP}{TP+FN},\qquad F_1=\frac{2\cdot\text{Precision}\cdot\text{Recall}}{\text{Precision}+\text{Recall}}
$$

| Metrik | Pertanyaan yang dijawab |
| --- | --- |
| Akurasi | Berapa bagian semua prediksi yang benar? |
| Precision | Dari yang diprediksi positif, berapa yang benar positif? |
| Recall (sensitivity, true positive rate) | Dari yang benar positif, berapa yang terdeteksi model? |
| F1-score | Harmonic mean precision dan recall, sehingga keduanya seimbang |

Precision dan recall biasanya saling tarik. Model yang hanya menandai positif pada kasus paling yakin akan memiliki precision tinggi, tetapi banyak positif terlewat sehingga recall rendah.

## ROC dan AUC

Model probabilistik menghasilkan peluang, lalu sebuah threshold mengubah peluang itu menjadi label. Kurva Receiver Operating Characteristic (ROC) memplot true positive rate terhadap false positive rate, $FPR=FP/(FP+TN)$, untuk berbagai threshold. Sisi kiri kurva berasal dari threshold tinggi: recall lebih rendah dan FP lebih sedikit. Sisi kanan berasal dari threshold rendah yang lebih longgar.

> [!example] Contoh
> Dari slide.
> Data berisi 900 positif dan 9.100 negatif. Pada threshold 0,5, $TPR=800/900=0{,}89$ dan $FPR=500/9.100=0{,}06$. Pada threshold 0,8, $TPR=600/900=0{,}67$ dan $FPR=100/9.100=0{,}01$. Pada threshold 0,95, $TPR=200/900=0{,}22$ dan $FPR=10/9.100=0{,}001$. Menaikkan threshold menurunkan TPR dan FPR bersamaan.

Area Under Curve (AUC) adalah luas di bawah kurva ROC. Nilai 1,0 berarti sempurna, yaitu TPR selalu 1 dengan FPR 0, sedangkan nilai 0,5 setara dengan tebakan acak. Kelebihan AUC adalah menilai model pada semua threshold sekaligus; kekurangannya, AUC lebih sulit ditafsirkan daripada akurasi. Secara setara, AUC adalah peluang model memberi skor lebih tinggi pada contoh positif acak daripada contoh negatif acak.

## Metrik regresi

Untuk regresi, galat diukur dari selisih target $y_i$ dan prediksi $\hat y_i$.

$$
MAE=\frac1n\sum_i|y_i-\hat y_i|,\qquad MSE=\frac1n\sum_i(y_i-\hat y_i)^2,\qquad RMSE=\sqrt{MSE}
$$

$$
MAPE=\frac{100\%}{n}\sum_i\left|\frac{y_i-\hat y_i}{y_i}\right|,\qquad R^2=1-\frac{\sum_i(y_i-\hat y_i)^2}{\sum_i(y_i-\bar y)^2}
$$

Contoh slide dengan enam data menghasilkan MAE 0,22, MAPE 24,17%, dan MSE 0,11, sehingga RMSE sekitar 0,33. MSE menghukum galat besar lebih berat karena galat dikuadratkan. Slide juga menyebut metrik untuk clustering (silhouette score, Davies-Bouldin index, inertia) dan untuk time series forecasting (MAPE, MSLE).

## Data tidak seimbang

Akurasi dapat menipu ketika proporsi kelas tidak seimbang. Contoh slide memakai prediksi churn dengan rasio positif dan negatif 1:9. Classifier A dan B sama-sama berakurasi 80% pada sampel seimbang 500:500. Namun, A mengenali semua positif dan hanya 30% negatif, sedangkan B mengenali semua negatif dan hanya 30% positif.

> [!example] Contoh
> Dari slide, dengan perhitungan penulis.
> Pada populasi representatif berisi 100 positif dan 900 negatif, A benar pada $100+0{,}3\times900=370$ data, sehingga akurasinya 37%. B benar pada $0{,}3\times100+900=930$ data, sehingga akurasinya 93%.

Akurasi yang sama pada sampel seimbang ternyata menyembunyikan jenis kesalahan yang sangat berbeda. Oleh karena itu, metrik dipilih sesuai distribusi data nyata dan biaya setiap jenis kesalahan.

## Uji statistik McNemar

Uji statistik memeriksa apakah hasil dua classifier berbeda secara signifikan. Langkahnya adalah sebagai berikut.

1. Tulis null hypothesis $H_0$ bahwa perbedaan tidak signifikan.
2. Pilih level of significance $\alpha$.
3. Pilih uji yang sesuai, misalnya McNemar test.
4. Hitung statistik, lalu bandingkan dengan critical value chi-square berderajat bebas 1.

McNemar memakai tabel dua baris dua kolom berisi benar dan salah kedua model. Hanya sel ketidaksepakatan yang dipakai: $b$ adalah banyak kasus model pertama benar dan model kedua salah, sedangkan $c$ adalah kebalikannya.

$$
\chi^2=\frac{(b-c)^2}{b+c}
$$

Jika $\chi^2$ lebih besar daripada critical value, $H_0$ ditolak dan perbedaan dianggap signifikan. Critical value untuk derajat bebas 1 adalah 3,841 pada $\alpha=0{,}05$, 6,635 pada $\alpha=0{,}01$, dan 10,828 pada $\alpha=0{,}001$.

> [!example] Contoh
> Dari slide.
> Statistik $(121-59)^2/(121+59)=21{,}35$ lebih besar daripada 10,828, sehingga pada $\alpha=0{,}001$ $H_0$ ditolak. Statistik $(6-16)^2/(6+16)=4{,}55$ tidak melebihi 6,635, sehingga pada $\alpha=0{,}01$ $H_0$ diterima.

Uji statistik tidak membuktikan bahwa hipotesis benar; uji hanya menunjukkan seberapa banyak sampel mendukung hipotesis tersebut.

## Evaluasi dan analisis hasil

Setelah eksperimen selesai, hasil ditinjau terhadap target kinerja, model-model dibandingkan, pentingnya feature diperiksa, dan trade-off seperti waktu komputasi dipertimbangkan. Analisis error kemudian memeriksa confusion matrix atau residual untuk mencari pola kesalahan. Pada contoh slide, classifier kucing sering gagal pada kucing putih, anjing yang mirip kucing, dan latar gelap; perbaikan dimulai dari kelompok error terbesar agar dampaknya paling besar.

Evaluasi juga harus selaras dengan tujuan bisnis, mengidentifikasi risiko seperti bias atau sensitivitas terhadap outlier beserta mitigasinya, dan memperhatikan aspek etis seperti diskriminasi. Selain error, kriteria pemilihan algoritma mencakup risiko, waktu dan ruang pelatihan, waktu dan ruang pengujian, interpretability, dan kemudahan pemrograman. Karena pembelajaran mesin bersifat iteratif, eksperimen pertama sebaiknya memakai tidak lebih dari 25% sumber daya, dan seluruh proses perlu didokumentasikan.

Soal terkait ada pada Peta Soal, bagian Latihan Pengukuran Kinerja Model.
