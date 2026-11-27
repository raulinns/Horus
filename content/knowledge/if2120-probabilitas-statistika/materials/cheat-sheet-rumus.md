---
title: Cheat Sheet Rumus
---

## Cara memakai halaman ini

Halaman ini merangkum rumus dari empat materi inferensi: distribusi sampel, estimasi parameter populasi, pengujian hipotesis, dan simple linear regression. Rumus disusun menurut pertanyaan yang muncul saat membaca soal, yaitu "statistik apa yang berdistribusi apa", "bagaimana selangnya", "bagaimana ujinya", dan "bagaimana garisnya". Tiap bagian berakhir dengan syarat pemakaian, karena kesalahan paling umum pada ujian adalah memakai rumus yang benar pada kondisi yang salah. Penjelasan dan turunan ada pada materi masing-masing.

## Rumus Dasar

| Besaran | Rumus |
|---|---|
| Rataan sampel | $\bar x = \dfrac{1}{n}\sum x_i$ |
| Variansi sampel | $s^2 = \dfrac{\sum (x_i - \bar x)^2}{n-1} = \dfrac{n\sum x_i^2 - (\sum x_i)^2}{n(n-1)}$ |
| Simpangan baku | $s = \sqrt{s^2}$ |
| Baku (standardisasi) | $z = \dfrac{x - \mu}{\sigma}$ |
| Galat baku rataan | $\sigma_{\bar X} = \dfrac{\sigma}{\sqrt n}$, ditaksir $\dfrac{s}{\sqrt n}$ |
| Proporsi sampel | $\hat p = x/n$, $\hat q = 1 - \hat p$ |
| Binomial → normal | $\mu = np$, $\sigma = \sqrt{npq}$, koreksi kontinuitas $\pm 0.5$ |
| Variansi gabungan | $s_p^2 = \dfrac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1+n_2-2}$ |

Mengubah tingkat kepercayaan atau signifikansi menjadi kolom tabel: dua sisi memakai $\alpha/2$ di tiap ekor, satu sisi memakai $\alpha$ di satu ekor. Peluang normal sering ditanyakan dalam bentuk **jumlah** sampel; ubah ke rataan dengan membagi $n$, dan ke galat baku jumlah $\sigma\sqrt n$.

## Distribusi Sampel

| Statistik | Syarat | Distribusi | Rataan dan sebaran |
|---|---|---|---|
| $\bar X$ | normal, atau $n \ge 30$ (Teorema Limit Pusat) | $N$ | $\mu_{\bar X} = \mu$, $\sigma_{\bar X} = \sigma/\sqrt n$ |
| $\bar X_1 - \bar X_2$ | dua sampel bebas | $N$ | $\mu_1 - \mu_2$, $\sqrt{\sigma_1^2/n_1 + \sigma_2^2/n_2}$ |
| $T = \dfrac{\bar X - \mu}{S/\sqrt n}$ | populasi normal, $\sigma$ tidak diketahui | $t(n-1)$ | simetris, ekor lebih berat dari $z$ |
| $\chi^2 = \dfrac{(n-1)S^2}{\sigma^2}$ | populasi normal | $\chi^2(n-1)$ | tidak simetris, nilai $\ge 0$ |
| $F = \dfrac{S_1^2/\sigma_1^2}{S_2^2/\sigma_2^2}$ | dua populasi normal, bebas | $F(n_1-1, n_2-1)$ | nilai $\ge 0$ |

Hubungan kebalikan $F$: $f_{1-\alpha}(v_1, v_2) = \dfrac{1}{f_\alpha(v_2, v_1)}$.

## Membaca Tabel

| Tabel | Isi | Cara baca |
|---|---|---|
| A.3 | luas kiri $P(Z < z)$, normal baku | baris = satuan dan desimal pertama $z$, kolom = desimal kedua. Luas kanan $= 1 - $ luas kiri. $P(Z < -z) = 1 - P(Z < z)$ |
| A.4 | $t_\alpha(v)$: luas $\alpha$ di **kanan** | baris $v$, kolom $\alpha$. Kolom hanya 0.40 sampai 0.0005, nilai-P hanya dapat diapit |
| A.5 | $\chi^2_\alpha(v)$: luas $\alpha$ di **kanan** | untuk ekor kiri pakai kolom $1 - \alpha$ |
| A.6 | $f_\alpha(v_1, v_2)$ untuk $\alpha = 0.05$ dan $0.01$ | $v_1$ = derajat bebas pembilang (kolom), $v_2$ = penyebut (baris) |
| A.7 | faktor toleransi $k$ | masukkan $n$, $\gamma$ (kepercayaan), $1-\alpha$ (cakupan), satu atau dua sisi |

Nilai kritis yang sering muncul:

| $\alpha$ | $z_\alpha$ | $z_{\alpha/2}$ | $\alpha$ | $z_\alpha$ | $z_{\alpha/2}$ |
|---|---|---|---|---|---|
| 0.10 | 1.282 | 1.645 | 0.02 | 2.054 | 2.326 |
| 0.05 | 1.645 | 1.96 | 0.01 | 2.326 | 2.576 |
| 0.04 | 1.751 | 2.054 | 0.005 | 2.576 | 2.807 |

| $v$ | 5 | 9 | 11 | 14 | 19 | 24 | 29 |
|---|---|---|---|---|---|---|---|
| $t_{0.05}$ | 2.015 | 1.833 | 1.796 | 1.761 | 1.729 | 1.711 | 1.699 |
| $t_{0.025}$ | 2.571 | 2.262 | 2.201 | 2.145 | 2.093 | 2.064 | 2.045 |

## Estimasi: Selang Kepercayaan $100(1-\alpha)\%$

| Parameter | Syarat | Selang | $v$, tabel |
|---|---|---|---|
| $\mu$ | $\sigma$ diketahui | $\bar x \pm z_{\alpha/2}\dfrac{\sigma}{\sqrt n}$ | A.3 |
| $\mu$ | $\sigma$ tidak diketahui, normal | $\bar x \pm t_{\alpha/2}\dfrac{s}{\sqrt n}$ | $n-1$, A.4 |
| $x_0$ (pengamatan baru) | normal | $\bar x \pm t_{\alpha/2}\, s\sqrt{1 + 1/n}$ | $n-1$ |
| $\mu_1-\mu_2$ | $\sigma$ diketahui | $(\bar x_1-\bar x_2) \pm z_{\alpha/2}\sqrt{\sigma_1^2/n_1 + \sigma_2^2/n_2}$ | A.3 |
| $\mu_1-\mu_2$ | tak diketahui, sama | $(\bar x_1-\bar x_2) \pm t_{\alpha/2}s_p\sqrt{1/n_1 + 1/n_2}$ | $n_1+n_2-2$ |
| $\mu_1-\mu_2$ | tak diketahui, beda | $(\bar x_1-\bar x_2) \pm t_{\alpha/2}\sqrt{s_1^2/n_1 + s_2^2/n_2}$ | Satterthwaite |
| $\mu_D$ | berpasangan | $\bar d \pm t_{\alpha/2}\, s_d/\sqrt n$ | $n-1$ |
| $p$ | $n\hat p, n\hat q \ge 5$ | $\hat p \pm z_{\alpha/2}\sqrt{\hat p\hat q/n}$ | A.3 |
| $p_1-p_2$ | sampel bebas | $(\hat p_1-\hat p_2) \pm z_{\alpha/2}\sqrt{\hat p_1\hat q_1/n_1 + \hat p_2\hat q_2/n_2}$ | A.3 |
| $\sigma^2$ | normal | $\dfrac{(n-1)s^2}{\chi^2_{\alpha/2}} < \sigma^2 < \dfrac{(n-1)s^2}{\chi^2_{1-\alpha/2}}$ | $n-1$, A.5 |
| $\sigma_1^2/\sigma_2^2$ | dua normal | $\dfrac{s_1^2}{s_2^2}\dfrac{1}{f_{\alpha/2}(v_1,v_2)} < \cdot < \dfrac{s_1^2}{s_2^2}f_{\alpha/2}(v_2,v_1)$ | A.6 |
| Limit toleransi | normal | $\bar x \pm ks$ | A.7 |

**Ukuran sampel** (dibulatkan ke atas): rataan $n = \left(\dfrac{z_{\alpha/2}\sigma}{e}\right)^2$; proporsi $n = \dfrac{z_{\alpha/2}^2\hat p\hat q}{e^2}$, atau $\dfrac{z_{\alpha/2}^2}{4e^2}$ bila $\hat p$ tidak diketahui. Galat maksimum $e$ untuk rataan $= z_{\alpha/2}\sigma/\sqrt n$.

## Uji Hipotesis

| Uji | Statistik | Daerah kritis |
|---|---|---|
| $\mu$, $\sigma$ diketahui | $z = \dfrac{\bar x - \mu_0}{\sigma/\sqrt n}$ | $z > z_\alpha$ ; $z < -z_\alpha$ ; $\lvert z\rvert > z_{\alpha/2}$ |
| $\mu$, $\sigma$ tak diketahui | $t = \dfrac{\bar x - \mu_0}{s/\sqrt n}$, $v = n-1$ | seperti di atas dengan $t$ |
| $\mu_1-\mu_2$, $\sigma$ diketahui | $z = \dfrac{(\bar x_1-\bar x_2) - d_0}{\sqrt{\sigma_1^2/n_1 + \sigma_2^2/n_2}}$ | seperti uji $z$ |
| $\mu_1-\mu_2$, sama | $t = \dfrac{(\bar x_1-\bar x_2) - d_0}{s_p\sqrt{1/n_1 + 1/n_2}}$, $v = n_1+n_2-2$ | seperti uji $t$ |
| $\mu_1-\mu_2$, beda | $t' = \dfrac{(\bar x_1-\bar x_2) - d_0}{\sqrt{s_1^2/n_1 + s_2^2/n_2}}$, $v$ Satterthwaite | seperti uji $t$ |
| berpasangan | $t = \dfrac{\bar d - d_0}{s_d/\sqrt n}$, $v = n-1$ | seperti uji $t$ |
| $p$ | $z = \dfrac{\hat p - p_0}{\sqrt{p_0q_0/n}}$ | seperti uji $z$ |
| $p_1-p_2$ | $z = \dfrac{\hat p_1 - \hat p_2}{\sqrt{\hat p\hat q(1/n_1+1/n_2)}}$, $\hat p = \dfrac{x_1+x_2}{n_1+n_2}$ | seperti uji $z$ |
| $\sigma^2$ | $\chi^2 = \dfrac{(n-1)s^2}{\sigma_0^2}$, $v = n-1$ | $< \chi^2_{1-\alpha}$ ; $> \chi^2_\alpha$ ; dua sisi |
| $\sigma_1^2 / \sigma_2^2$ | $f = s_1^2/s_2^2$, $(n_1-1, n_2-1)$ | $> f_\alpha$ ; $< f_{1-\alpha}$ ; dua sisi |
| kecocokan | $\chi^2 = \sum \dfrac{(o-e)^2}{e}$, $v = k-1-m$ | $\chi^2 > \chi^2_\alpha$ |
| independensi, homogenitas | $\chi^2 = \sum \dfrac{(o-e)^2}{e}$, $e_{ij} = \dfrac{\text{total baris}\times\text{total kolom}}{n}$, $v = (r-1)(c-1)$ | $\chi^2 > \chi^2_\alpha$ |

**Kesalahan:** $\alpha = P(\text{tolak } H_0 \mid H_0 \text{ benar})$, $\beta = P(\text{gagal tolak } H_0 \mid H_1 \text{ benar pada nilai tertentu})$, power $= 1 - \beta$. Untuk uji rataan dua sisi dengan daerah penerimaan $(a, b)$: $\alpha = P(\bar X \notin (a,b) \mid \mu_0)$ dan $\beta = P(a < \bar X < b \mid \mu_1)$.

**Nilai-P:** kanan $P(Z > z)$, kiri $P(Z < z)$, dua sisi $2P(Z > \lvert z\rvert)$. Tolak $H_0$ bila nilai-P $< \alpha$.

**Ukuran sampel uji rataan:** $n = \dfrac{(z_\alpha + z_\beta)^2\sigma^2}{\delta^2}$ (satu arah).

## Regresi dan Korelasi

$$
S_{xx} = \sum x^2 - \frac{(\sum x)^2}{n}, \quad S_{xy} = \sum xy - \frac{\sum x\sum y}{n}, \quad S_{yy} = \sum y^2 - \frac{(\sum y)^2}{n}
$$

$$
b_1 = \frac{S_{xy}}{S_{xx}}, \qquad b_0 = \bar y - b_1\bar x, \qquad \hat y = b_0 + b_1 x
$$

$$
SST = S_{yy}, \quad SSR = b_1 S_{xy}, \quad SSE = SST - SSR, \quad R^2 = \frac{SSR}{SST}, \quad r = \frac{S_{xy}}{\sqrt{S_{xx}S_{yy}}} = b_1\frac{s_x}{s_y}
$$

| Hal | Rumus |
|---|---|
| Taksiran variansi galat | $s^2 = SSE/(n-2)$ |
| Uji $\beta_1 = 0$ | $t = \dfrac{b_1}{s/\sqrt{S_{xx}}}$, $v = n-2$; $F = SSR/s^2 = t^2$ |
| Selang $\beta_1$ | $b_1 \pm t_{\alpha/2}\, s/\sqrt{S_{xx}}$ |
| Selang rataan di $x_0$ | $\hat y_0 \pm t_{\alpha/2}\, s\sqrt{\dfrac{1}{n} + \dfrac{(x_0-\bar x)^2}{S_{xx}}}$ |
| Selang prediksi di $x_0$ | $\hat y_0 \pm t_{\alpha/2}\, s\sqrt{1 + \dfrac{1}{n} + \dfrac{(x_0-\bar x)^2}{S_{xx}}}$ |
| Uji $\rho = 0$ | $t = \dfrac{r\sqrt{n-2}}{\sqrt{1-r^2}}$, $v = n-2$ |
| Dari ringkasan $\bar x, \bar y, \sum x^2, \sum xy, n$ | $S_{xx} = \sum x^2 - n\bar x^2$, $S_{xy} = \sum xy - n\bar x\bar y$ |

Transformasi: eksponensial $\ln y$ lawan $x$; pangkat $\log y$ lawan $\log x$; kebalikan $y$ lawan $1/x$; hiperbolik $1/y$ lawan $1/x$.

## Pengecekan Cepat Sebelum Menjawab

1. Garis regresi melalui $(\bar x, \bar y)$, jadi $\bar y = b_0 + b_1\bar x$. Dari satu titik data tunggal tidak dapat disimpulkan apa pun tentang $b_0$.
2. $\lvert r\rvert \le 1$, $0 \le R^2 \le 1$, $SSE \le SST$. Hasil di luar batas ini pasti salah hitung atau data mustahil.
3. $\hat p \in [0, 1]$ dan selang proporsi dipotong pada batas itu bila melewatinya.
4. Selang prediksi lebih lebar daripada selang rataan, dan selang dengan kepercayaan lebih tinggi lebih lebar.
5. $\alpha$ kecil memperbesar $\beta$; $n$ besar memperkecil keduanya.
6. Uji dua arah memakai $\alpha/2$ per ekor; nilai-P dua arah $= 2 \times$ nilai-P satu arah.
7. Selalu kuadratkan $s$ saat rumus meminta $s^2$ dan sebaliknya (soal sering memberi simpangan baku).
8. Derajat bebas: $t$ satu sampel $n-1$; $t$ dua sampel gabungan $n_1+n_2-2$; regresi $n-2$; $\chi^2$ tabel kontingensi $(r-1)(c-1)$; kecocokan $k-1$.

Soal terkait: soal pemilihan rumus untuk halaman ini ada pada halaman Latihan Cheat Sheet Rumus di Question Map.
