---
title: Simple Linear Regression and Correlation
---

## Gambaran besar

Regresi linear sederhana (simple linear regression) mencari garis lurus terbaik yang menghubungkan satu peubah bebas $x$ dengan satu peubah respons $Y$, lalu memakai garis itu untuk memprediksi $Y$. Korelasi mengukur seberapa kuat hubungan linear itu dengan satu bilangan antara $-1$ dan $1$. Pada ujian, soal hampir selalu meminta tiga hal: **menghitung garis regresi** dari data atau ringkasan data, **mengukur kecocokan** dengan $R^2$ atau $r$, dan **memprediksi** nilai $Y$ untuk $x$ tertentu. Soal pilihan ganda sering menguji sifat garis, misalnya garis selalu melalui $(\bar x, \bar y)$. Materi ini memakai rumus rataan dan variansi dari materi sebelumnya, serta uji $t$ dan $F$ untuk inferensi pada koefisien.

## Model Regresi Linear Sederhana

Hubungan antara $x$ dan $Y$ tidak pasti: rumah dengan luas sama tidak selalu berharga sama. Model memisahkan bagian yang sistematis dari bagian acak:

$$
Y = \beta_0 + \beta_1 x + \varepsilon.
$$

| Simbol | Arti |
|---|---|
| $\beta_0$ | intersep populasi (nilai $Y$ rata-rata saat $x = 0$) |
| $\beta_1$ | kemiringan populasi (perubahan rata-rata $Y$ bila $x$ naik satu satuan) |
| $\varepsilon$ | galat acak, dengan $E(\varepsilon) = 0$ dan $\mathrm{Var}(\varepsilon) = \sigma^2$ |

Asumsi dasar: $x$ bukan peubah acak (diukur tanpa galat berarti), galat $\varepsilon_i$ saling bebas dengan variansi sama $\sigma^2$, dan untuk inferensi ($t$, $F$, selang) galat berdistribusi normal. $Y$ adalah peubah acak karena $\varepsilon$ acak. Garis sebenarnya $\mu_{Y\mid x} = \beta_0 + \beta_1 x$ tidak pernah teramati, sehingga hanya dapat ditaksir.

## Garis Taksiran dan Residual

Dari sampel $\{(x_i, y_i)\}$ ditaksir $b_0$ untuk $\beta_0$ dan $b_1$ untuk $\beta_1$. Garis taksiran dan nilai prediksinya

$$
\hat y = b_0 + b_1 x, \qquad \hat y_i = b_0 + b_1 x_i.
$$

**Residual** adalah galat pada titik sampel: $e_i = y_i - \hat y_i$. Residual besar menandakan kecocokan buruk, residual kecil menandakan kecocokan baik. Jumlah kuadrat residual disebut **SSE** (sum of squares error): $SSE = \sum e_i^2$.

## Metode Kuadrat Terkecil

**Kuadrat terkecil** (least squares) memilih $b_0$ dan $b_1$ yang membuat $SSE$ minimum. Menurunkan $SSE$ terhadap $b_0$ dan $b_1$ dan menyamakan dengan nol memberi dua persamaan normal, yang penyelesaiannya

$$
b_1 = \frac{n\sum x_i y_i - \left(\sum x_i\right)\left(\sum y_i\right)}{n\sum x_i^2 - \left(\sum x_i\right)^2} = \frac{S_{xy}}{S_{xx}}, \qquad b_0 = \bar y - b_1 \bar x.
$$

Dengan besaran bantu

$$
S_{xx} = \sum x_i^2 - \frac{\left(\sum x_i\right)^2}{n}, \quad S_{xy} = \sum x_i y_i - \frac{\left(\sum x_i\right)\left(\sum y_i\right)}{n}, \quad S_{yy} = \sum y_i^2 - \frac{\left(\sum y_i\right)^2}{n}.
$$

Bila soal hanya memberi ringkasan $n$, $\bar x$, $\bar y$, $\sum x_i^2$, dan $\sum x_i y_i$, pakai bentuk yang setara $S_{xx} = \sum x_i^2 - n\bar x^2$ dan $S_{xy} = \sum x_i y_i - n\bar x\bar y$.

Beberapa sifat garis kuadrat terkecil yang sering ditanyakan:

1. Garis **selalu melalui titik $(\bar x, \bar y)$**. Karena itu $\bar y = b_0 + b_1\bar x$, dan bila $x = \bar x$ maka $\hat y = \bar y$.
2. Jumlah residual nol: $\sum e_i = 0$.
3. $b_0$ dan $b_1$ adalah penaksir tak bias bagi $\beta_0$ dan $\beta_1$.
4. Tanda $b_1$ menentukan arah hubungan: $b_1 > 0$ naik, $b_1 < 0$ turun.
5. Satu titik data **tidak harus** terletak pada garis. Bila soal hanya menyebut "salah satu data adalah $(4.3, 33)$", itu tidak menentukan $b_0$.

> [!example] Contoh
> Dibuat penulis. Data $x = 1, 2, 3, 4, 5$ dan $y = 2, 4, 5, 4, 5$. Maka $\bar x = 3$, $\bar y = 4$, $S_{xx} = 10$, $S_{xy} = (-2)(-2) + (-1)(0) + 0 + (1)(0) + (2)(1) = 6$. Jadi $b_1 = 6/10 = 0.6$ dan $b_0 = 4 - 0.6(3) = 2.2$, sehingga $\hat y = 2.2 + 0.6x$. Untuk $x = 4$, $\hat y = 4.6$.

## Menaksir Variansi Galat

Variansi galat $\sigma^2$ ditaksir dari $SSE$ dengan pembagi $n - 2$, sebab dua parameter ($b_0$ dan $b_1$) sudah ditaksir dari data:

$$
s^2 = \frac{SSE}{n - 2}, \qquad SSE = S_{yy} - b_1 S_{xy}.
$$

Akar $s$ disebut galat baku regresi. Variansi penaksir kemiringan $\mathrm{Var}(b_1) = \sigma^2/S_{xx}$, sehingga galat bakunya ditaksir $s_{b_1} = s/\sqrt{S_{xx}}$. Untuk intersep, $s_{b_0} = s\sqrt{\sum x_i^2/(n S_{xx})}$.

## Inferensi pada Koefisien Regresi

Bila galat normal, statistik berikut berdistribusi $t$ dengan $v = n - 2$:

$$
T = \frac{b_1 - \beta_{10}}{s/\sqrt{S_{xx}}}, \qquad T = \frac{b_0 - \beta_{00}}{s\sqrt{\sum x_i^2/(nS_{xx})}}.
$$

- **Uji kemiringan.** $H_0: \beta_1 = 0$ berarti $x$ tidak berpengaruh linear pada $Y$. Dengan $\beta_{10} = 0$, $T = b_1/s_{b_1}$, dan daerah kritis dua arah $\lvert t\rvert > t_{\alpha/2}$ dari Tabel A.4.
- **Selang kepercayaan $100(1-\alpha)\%$ untuk $\beta_1$:** $b_1 \pm t_{\alpha/2}\, s/\sqrt{S_{xx}}$, dan untuk $\beta_0$: $b_0 \pm t_{\alpha/2}\, s\sqrt{\sum x_i^2/(nS_{xx})}$.

### Prediksi

Untuk nilai $x_0$ tertentu, $\hat y_0 = b_0 + b_1 x_0$ dipakai untuk dua tujuan yang berbeda:

$$
\text{rataan } \mu_{Y\mid x_0}: \quad \hat y_0 \pm t_{\alpha/2}\, s\sqrt{\frac{1}{n} + \frac{(x_0 - \bar x)^2}{S_{xx}}},
$$

$$
\text{satu pengamatan baru } y_0: \quad \hat y_0 \pm t_{\alpha/2}\, s\sqrt{1 + \frac{1}{n} + \frac{(x_0 - \bar x)^2}{S_{xx}}}.
$$

Selang untuk satu pengamatan baru selalu lebih lebar karena memuat variasi galat individu. Keduanya paling sempit di $x_0 = \bar x$ dan melebar menjauhi $\bar x$.

> [!warning] Miskonsepsi umum
> Dari buku teks. Garis regresi hanya sahih pada rentang $x$ yang dicakup data. Memprediksi di luar rentang itu (ekstrapolasi) dapat memberi hasil yang tidak masuk akal, misalnya prediksi negatif untuk besaran yang tidak mungkin negatif.

## Ukuran Kecocokan: Koefisien Determinasi

Variasi total $Y$ terurai menjadi bagian yang dijelaskan garis dan bagian sisa:

$$
SST = SSR + SSE, \qquad SST = \sum (y_i - \bar y)^2 = S_{yy}, \quad SSR = \sum (\hat y_i - \bar y)^2 = b_1 S_{xy}.
$$

**Koefisien determinasi** adalah porsi variasi $Y$ yang dijelaskan oleh regresi:

$$
R^2 = \frac{SSR}{SST} = 1 - \frac{SSE}{SST}, \qquad 0 \le R^2 \le 1.
$$

- $R^2 = 1$: garis cocok sempurna, $SSE = 0$.
- $R^2 = 0$: garis tidak menjelaskan apa pun, $SSE = SST$.
- Selalu berlaku $SSE \le SST$. Bila sebuah soal memberi $SSE > SST$, data itu mustahil.

**Pendekatan analisis variansi.** Uji $H_0: \beta_1 = 0$ dapat dilakukan dengan $F = SSR/s^2$ pada derajat bebas $(1, n-2)$. Statistik ini sama dengan kuadrat statistik $t$ kemiringan: $F = T^2$, sehingga kedua uji memberi keputusan yang sama.

## Korelasi

Kovariansi $\sigma_{XY}$ mengukur kecenderungan $X$ dan $Y$ bergerak bersama. **Koefisien korelasi populasi** membakukannya:

$$
\rho_{XY} = \frac{\sigma_{XY}}{\sigma_X \sigma_Y}, \qquad -1 \le \rho \le 1.
$$

**Koefisien korelasi sampel**

$$
r = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sqrt{\sum (x_i - \bar x)^2 \sum (y_i - \bar y)^2}} = \frac{S_{xy}}{\sqrt{S_{xx} S_{yy}}} = b_1\frac{s_x}{s_y}.
$$

Sifat dan hubungan dengan regresi:

1. $r$ bertanda sama dengan $b_1$. $r = 0$ bila $b_1 = 0$ (garis datar, $x$ tidak berguna untuk memprediksi $Y$).
2. $r = +1$ bila semua titik tepat pada garis naik, $r = -1$ pada garis turun.
3. $r^2 = R^2$. Jadi $\lvert r\rvert = \sqrt{R^2}$, dengan tanda dari $b_1$.
4. Karena $\lvert r\rvert \le 1$, dari $b_1 = r\, s_y/s_x$ diperoleh $\lvert b_1\rvert \le s_y/s_x$. Bila $s_y/s_x = 1$, maka kemiringan tidak mungkin $3$.
5. Uji $H_0: \rho = 0$ ekuivalen dengan uji $H_0: \beta_1 = 0$, dengan $T = r\sqrt{n-2}/\sqrt{1 - r^2}$ pada $v = n - 2$.

> [!warning] Miskonsepsi umum
> Dari buku teks. Korelasi tinggi tidak membuktikan sebab-akibat, dan $r$ hanya mengukur hubungan **linear**. Data yang jelas melengkung dapat memiliki $r$ mendekati nol.

## Transformasi untuk Hubungan Tidak Linear

Bila diagram pencar menunjukkan kurva, sering kali data dapat **dilinearkan** dengan mentransformasi $x$, $y$, atau keduanya. Model tersebut tetap disebut regresi linear karena linear dalam parameter setelah transformasi. Setelah transformasi, seluruh rumus kuadrat terkecil dipakai pada peubah yang sudah ditransformasi, lalu hasilnya dikembalikan ke skala semula.

| Bentuk kurva | Persamaan | Transformasi | Bentuk linear |
|---|---|---|---|
| Eksponensial | $y = \beta_0 e^{\beta_1 x}$ | $y' = \ln y$ | $y' = \ln\beta_0 + \beta_1 x$ |
| Pangkat | $y = \beta_0 x^{\beta_1}$ | $y' = \log y$, $x' = \log x$ | $y' = \log\beta_0 + \beta_1 x'$ |
| Kebalikan | $y = \beta_0 + \beta_1 \dfrac{1}{x}$ | $x' = 1/x$ | $y = \beta_0 + \beta_1 x'$ |
| Hiperbolik | $y = \dfrac{x}{\beta_0 + \beta_1 x}$ | $y' = 1/y$, $x' = 1/x$ | $y' = \beta_1 + \beta_0 x'$ |

Setelah garis pada skala transformasi diperoleh, prediksi pada skala asli dihitung dengan membalik transformasi, misalnya $\hat y = e^{b_0 + b_1 x}$ untuk model eksponensial. Nilai $R^2$ yang dilaporkan berlaku pada skala transformasi.

> [!example] Contoh
> Dibuat penulis. Data $x = 1, \dots, 6$ dan $y = 2.7, 4.1, 6.8, 10.9, 18.0, 29.5$ tumbuh makin cepat sehingga diduga eksponensial. Regresi $\ln y$ terhadap $x$ memberi $b_1 = 0.4819$ dan $b_0 = 0.4776$, sehingga $\hat y = e^{0.4776}\, e^{0.4819x} = 1.612\, e^{0.4819x}$. Prediksi untuk $x = 7$ adalah $\hat y = 47.0$.

## Prosedur Mengerjakan Soal Regresi

1. Tuliskan $n$, $\sum x$, $\sum y$, $\sum xy$, $\sum x^2$, dan bila perlu $\sum y^2$. Dari tabel data, hitung kolom $x$, $y$, $xy$, $x^2$, $y^2$.
2. Hitung $S_{xx}$, $S_{xy}$, dan $S_{yy}$.
3. Hitung $b_1 = S_{xy}/S_{xx}$ lalu $b_0 = \bar y - b_1\bar x$, dan tulis $\hat y = b_0 + b_1 x$.
4. Prediksi: substitusikan $x_0$ ke $\hat y$.
5. Kecocokan: $SST = S_{yy}$, $SSR = b_1 S_{xy}$, $SSE = SST - SSR$, $R^2 = SSR/SST$, $r = \mathrm{tanda}(b_1)\sqrt{R^2}$.
6. Inferensi (bila diminta): $s^2 = SSE/(n-2)$, lalu $t = b_1/(s/\sqrt{S_{xx}})$ dengan $v = n - 2$.
7. Tafsirkan dalam konteks: arah hubungan, besar perubahan per satu satuan $x$, dan peringatan ekstrapolasi.

## Regresi Linear Berganda

Bila terdapat lebih dari satu peubah bebas, modelnya menjadi $Y = \beta_0 + \beta_1 x_1 + \cdots + \beta_k x_k + \varepsilon$ dan koefisien dihitung dengan aljabar matriks. Pembahasan di kelas hanya memperkenalkan konsepnya, sehingga rumus kuadrat terkecil untuk satu peubah di atas tetap menjadi fokus ujian.

Soal terkait: latihan dan soal UAS tahun lalu untuk materi ini ada pada halaman Latihan Simple Linear Regression and Correlation di Question Map.
