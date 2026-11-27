---
title: Estimasi Parameter Populasi
---

## Gambaran besar

Parameter populasi hampir tidak pernah diketahui, sehingga harus ditaksir dari sampel. Hampir semua selang pada materi ini dibangun dengan resep yang sama: ambil statistik pivot dari distribusi sampel, tulis peluang $1-\alpha$ bahwa pivot berada di antara dua nilai kritis, lalu susun ulang ketidaksamaan hingga parameter berada di tengah. Akibatnya, tugas utama pada ujian adalah memilih pivot yang tepat dan membaca nilai kritisnya dari Tabel A.3 sampai A.7. Materi ini memakai distribusi sampel dari materi sebelumnya.

## Taksiran Titik dan Taksiran Interval

Menaksir parameter populasi berarti memakai statistik sampel dan teori distribusi sampling untuk menduga nilai parameter. Ada dua bentuk:

- **Taksiran titik**: satu nilai statistik, misalnya $\bar x = 2.6$ sebagai taksiran $\mu$. Statistiknya ($\hat\Theta$, huruf besar) disebut **penaksir**; nilainya ($\hat\theta$) disebut **taksiran**.
- **Taksiran interval**: selang $\hat\theta_L < \theta < \hat\theta_U$ yang batasnya bergantung pada statistik dan distribusi samplingnya.

Penaksir alami untuk parameter pada materi ini:

| Parameter | Penaksir titik |
|---|---|
| $\mu$ | $\bar X$ |
| $\mu_1 - \mu_2$ | $\bar X_1 - \bar X_2$ |
| $\mu_D$ (berpasangan) | $\bar D$ |
| $p$ | $\hat P = X/n$ |
| $p_1 - p_2$ | $\hat P_1 - \hat P_2$ |
| $\sigma^2$ | $S^2$ |
| $\sigma_1^2/\sigma_2^2$ | $S_1^2/S_2^2$ |

Materi juga merangkum parameter tiap distribusi yang sudah dipelajari, misalnya binomial ($n$, $p$), Poisson ($\lambda t$ = rataan = variansi), normal ($\mu$, $\sigma^2$), dan eksponensial ($\beta$ = rataan). Rangkuman itu mengingatkan bahwa yang ditaksir selalu **parameter** suatu model populasi.

Taksiran titik hampir tidak pernah tepat sama dengan parameter. Taksiran interval menambahkan informasi tentang ketelitian: makin sempit selangnya, makin teliti taksirannya.

## Penaksir Tak Bias dan Paling Efisien

**Tak bias.** Statistik $\hat\Theta$ adalah penaksir tak bias bagi $\theta$ jika $\mu_{\hat\Theta} = E(\hat\Theta) = \theta$. Artinya, rata-rata penaksir atas pengambilan sampel berulang sama dengan parameternya.

**Bukti $S^2$ tak bias bagi $\sigma^2$**. Bukti ini memakai tiga premis bersama: definisi tak bias, identitas jumlah kuadrat, dan variansi $X_i$ serta $\bar X$.

1. Identitas: $\sum (X_i - \bar X)^2 = \sum (X_i - \mu)^2 - n(\bar X - \mu)^2$.
2. Ambil ekspektasi: $E(S^2) = \dfrac{1}{n-1}\left[\sum E(X_i - \mu)^2 - n E(\bar X - \mu)^2\right] = \dfrac{1}{n-1}\left[\sum \sigma^2_{X_i} - n\sigma^2_{\bar X}\right]$.
3. Substitusi $\sigma^2_{X_i} = \sigma^2$ dan $\sigma^2_{\bar X} = \sigma^2/n$: $E(S^2) = \dfrac{1}{n-1}\left[n\sigma^2 - \sigma^2\right] = \sigma^2$.

Inilah alasan pembagi $n - 1$. Walau $S^2$ tak bias, $S$ umumnya bias bagi $\sigma$; biasnya kecil untuk sampel besar.

**Paling efisien.** Di antara semua penaksir tak bias bagi $\theta$, yang variansinya terkecil disebut penaksir paling efisien. Untuk populasi normal, $\bar X$ dan median sampel sama-sama tak bias bagi $\mu$, tetapi variansi $\bar X$ lebih kecil sehingga $\bar X$ lebih efisien.

> [!example] Contoh
> Dari slide dan buku Walpole. Tiga penaksir $\hat\Theta_1$, $\hat\Theta_2$, $\hat\Theta_3$. Distribusi $\hat\Theta_1$ dan $\hat\Theta_2$ berpusat di $\theta$ (tak bias); $\hat\Theta_3$ berpusat di tempat lain (bias). $\hat\Theta_1$ lebih sempit daripada $\hat\Theta_2$, jadi $\hat\Theta_1$ adalah pilihan terbaik di antara ketiganya.

## Selang Kepercayaan dan Tafsirannya

Jika dari distribusi sampling dapat ditentukan $\hat\Theta_L$ dan $\hat\Theta_U$ dengan

$$
P(\hat\Theta_L < \theta < \hat\Theta_U) = 1 - \alpha, \qquad 0 < \alpha < 1,
$$

maka selang $\hat\theta_L < \theta < \hat\theta_U$ yang dihitung dari satu sampel disebut **selang kepercayaan $100(1-\alpha)\%$**; $1 - \alpha$ disebut koefisien atau tingkat kepercayaan, dan $\hat\theta_L$, $\hat\theta_U$ disebut batas bawah dan atas.

**Tafsiran yang benar.** Yang acak adalah batas selang, bukan parameternya. Bila pengambilan sampel diulang berkali-kali dan setiap kali dibangun selang dengan cara yang sama, sekitar $100(1-\alpha)\%$ dari selang-selang itu memuat parameter.

**Dari tingkat kepercayaan ke tabel.** Selang dua sisi membagi $\alpha$ sama rata ke kedua ekor, sehingga nilai kritis yang dicari adalah yang meninggalkan luas $\alpha/2$ di **kanan**:

| Kepercayaan | $\alpha$ | $\alpha/2$ | $z_{\alpha/2}$ (Tabel A.3) |
|---|---|---|---|
| 90% | 0.10 | 0.05 | 1.645 |
| 95% | 0.05 | 0.025 | 1.96 |
| 96% | 0.04 | 0.02 | 2.05 |
| 98% | 0.02 | 0.01 | 2.33 |
| 99% | 0.01 | 0.005 | 2.575 |

Nilai untuk 98% dibaca dari luas kiri 0.99: entri 0.9901 ada di baris 2.3 kolom .03, sehingga $z_{0.01} \approx 2.33$ (baris $\infty$ Tabel A.4 kolom 0.01 memberi 2.326).

Makin tinggi kepercayaan, makin lebar selangnya. Idealnya selang pendek dengan kepercayaan tinggi; untuk mencapai keduanya perlu sampel lebih besar.

> [!warning] Miskonsepsi umum
> Dari slide. Slide menulis bahwa selang kepercayaan 95% "artinya 95% dari seluruh data terletak pada interval tersebut". Itu keliru. Selang kepercayaan menaksir **parameter** (misalnya $\mu$), bukan lokasi data; untuk $n$ besar selangnya sangat sempit dan jelas tidak memuat 95% data. Selang yang memuat proporsi tertentu dari data populasi adalah [limit toleransi](#user-content-limit-toleransi-tabel-a7). Tafsiran yang benar: 95% dari selang yang dibangun dengan prosedur yang sama dari sampel berulang memuat $\mu$.

## Rataan Satu Populasi, $\sigma$ Diketahui

Bila sampel berasal dari populasi normal, atau $n$ cukup besar sehingga Teorema Limit Pusat berlaku, $Z = (\bar X - \mu)/(\sigma/\sqrt n)$ hampir normal baku dan $P(-z_{\alpha/2} < Z < z_{\alpha/2}) = 1 - \alpha$. Menyusun ulang ketidaksamaan menghasilkan:

$$
\bar x - z_{\alpha/2}\frac{\sigma}{\sqrt n} < \mu < \bar x + z_{\alpha/2}\frac{\sigma}{\sqrt n}.
$$

**Galat.** Bila $\bar x$ dipakai menaksir $\mu$, dengan kepercayaan $100(1-\alpha)\%$ galatnya $|\bar x - \mu|$ tidak melebihi $e = z_{\alpha/2}\,\sigma/\sqrt n$.

**Ukuran sampel.** Agar galat tidak melebihi $e$:

$$
n = \left(\frac{z_{\alpha/2}\,\sigma}{e}\right)^2, \quad \text{bulatkan ke ATAS.}
$$

Pembulatan ke atas menjamin kepercayaan tidak turun di bawah $100(1-\alpha)\%$. Bila $\sigma$ tidak diketahui, pakai $s$ dari sampel awal berukuran $n \ge 30$ sebagai hampiran.

**Batas satu sisi.** Bila hanya batas atas atau bawah yang penting, seluruh $\alpha$ diletakkan di satu ekor:

$$
\text{batas atas: } \bar x + z_\alpha \frac{\sigma}{\sqrt n}, \qquad \text{batas bawah: } \bar x - z_\alpha \frac{\sigma}{\sqrt n}.
$$

Perhatikan indeksnya $z_\alpha$, bukan $z_{\alpha/2}$: batas atas 95% memakai $z_{0.05} = 1.645$.

> [!example] Contoh
> Dari slide dan buku Walpole. Rataan kadar seng dari 36 lokasi $\bar x = 2.6$ g/ml, $\sigma = 0.3$. Galat baku $0.3/\sqrt{36} = 0.05$. Selang 95%: $2.6 \pm 1.96(0.05)$, yaitu $2.50 < \mu < 2.70$. Selang 99%: $2.6 \pm 2.575(0.05)$, yaitu $2.47 < \mu < 2.73$. Dengan 95% kepercayaan, galat tidak melebihi $0.098 \approx 0.1$.

> [!example] Contoh
> Dari slide dan buku Walpole. Agar galat taksiran pada contoh seng kurang dari 0.05 dengan kepercayaan 95%: $n = (1.96 \times 0.3/0.05)^2 = 138.3$, dibulatkan ke atas menjadi **139**.

> [!example] Contoh
> Dari buku Walpole. Waktu reaksi 25 subjek, $\sigma^2 = 4$, $\bar x = 6.2$ detik. Batas atas 95%: $6.2 + 1.645\sqrt{4/25} = 6.858$ detik. Dengan 95% kepercayaan, rataan waktu reaksi kurang dari 6.858 detik.

## Rataan Satu Populasi, $\sigma$ Tidak Diketahui

Bila $\sigma$ tidak diketahui dan sampel berasal dari populasi **normal**, pivotnya $T = (\bar X - \mu)/(S/\sqrt n)$ yang berdistribusi $t$ dengan $v = n - 1$:

$$
\bar x - t_{\alpha/2}\frac{s}{\sqrt n} < \mu < \bar x + t_{\alpha/2}\frac{s}{\sqrt n}, \qquad v = n - 1.
$$

Membaca $t_{\alpha/2}$: Tabel A.4, baris $v = n - 1$, kolom $\alpha/2$. Batas satu sisi: $\bar x + t_\alpha s/\sqrt n$ (atas) dan $\bar x - t_\alpha s/\sqrt n$ (bawah).

**Selang sampel besar.** Bila $n \ge 30$ dan populasi tidak terlalu miring, $s$ cukup dekat dengan $\sigma$, sehingga selang $\bar x \pm z_{\alpha/2}\, s/\sqrt n$ boleh dipakai walau normalitas tidak dapat diasumsikan; ini hanya hampiran.

**Galat baku.** Galat baku penaksir adalah simpangan bakunya. Untuk $\bar X$, $\text{s.e.}(\bar x) = \sigma/\sqrt n$, atau ditaksir dengan $s/\sqrt n$. Semua selang rataan dan proporsi berbentuk **taksiran titik $\pm$ (nilai kritis) $\times$ s.e.**. Lebar selang langsung mencerminkan kualitas taksiran titik.

> [!example] Contoh
> Dari buku Walpole. Isi 7 wadah asam sulfat: 9.8, 10.2, 10.4, 9.8, 10.0, 10.2, 9.6 liter. $\bar x = 10.0$, $s = 0.283$. Tabel A.4 baris $v = 6$ kolom 0.025: $t_{0.025} = 2.447$. Selang 95%: $10.0 \pm 2.447(0.283/\sqrt 7)$, yaitu $9.74 < \mu < 10.26$.

> [!example] Contoh
> Dari buku Walpole. Nilai SAT matematika 500 siswa: $\bar x = 501$, $s = 112$. Karena $n$ besar, pakai $z$: $501 \pm 2.575(112/\sqrt{500}) = 501 \pm 12.9$, yaitu $488.1 < \mu < 513.9$.

## Interval Prediksi Pengamatan Baru

Kadang yang dibutuhkan bukan rataan, melainkan perkiraan **satu pengamatan berikutnya** $x_0$ (misalnya pelanggan membeli satu komponen). Taksiran titiknya tetap $\bar x$, tetapi ketidakpastiannya lebih besar karena ada dua sumber variasi: variasi menaksir rataan ($\sigma^2/n$) dan variasi satu pengamatan ($\sigma^2$).

Argumennya memerlukan dua premis bersama: $x_0$ bebas dari $\bar x$, sehingga $\text{Var}(x_0 - \bar x) = \sigma^2(1 + 1/n)$, **dan** $x_0$ berasal dari populasi normal yang sama. Teorema Limit Pusat tidak menolong di sini karena $x_0$ adalah satu pengamatan, bukan rataan.

| Kondisi | Interval prediksi $100(1-\alpha)\%$ bagi $x_0$ |
|---|---|
| $\sigma$ diketahui | $\bar x \pm z_{\alpha/2}\,\sigma\sqrt{1 + 1/n}$ |
| $\sigma$ tidak diketahui | $\bar x \pm t_{\alpha/2}\,s\sqrt{1 + 1/n}$, $v = n - 1$|

Batas satu sisi memakai $t_\alpha$ di tempat $t_{\alpha/2}$.

**Deteksi pencilan.** Suatu pengamatan dianggap pencilan bila berada di luar interval prediksi yang dihitung **tanpa** pengamatan tersebut.

> [!example] Contoh
> Dari buku Walpole. Interval prediksi 99%: $96.2 \pm 2.756(0.8)\sqrt{1 + 1/30}$, yaitu $(93.96,\ 98.44)$. Bungkus baru dengan kadar di luar rentang ini dapat dianggap pencilan.

## Limit Toleransi (Tabel A.7)

Jenis selang ketiga menjawab pertanyaan "di mana **sebagian besar** populasi berada?", misalnya untuk spesifikasi produksi. Bila $\mu$ dan $\sigma$ diketahui, $\mu \pm 1.96\sigma$ memuat tepat 95% populasi normal. Karena keduanya biasanya tidak diketahui, dipakai $\bar x \pm ks$, dan cakupannya sendiri menjadi acak.

**Definisi**: untuk populasi normal dengan $\mu$ dan $\sigma$ tidak diketahui, limit toleransi adalah $\bar x \pm ks$, dengan $k$ dipilih sehingga kita **$100(1-\gamma)\%$ yakin** bahwa batas itu memuat **sedikitnya proporsi $1-\alpha$** dari pengukuran.

**Membaca Tabel A.7**. Ada empat masukan:

1. Dua sisi ($\bar x \pm ks$) atau satu sisi ($\bar x + ks$ atau $\bar x - ks$): menentukan setengah tabel.
2. $\gamma$: 0.05 (yakin 95%) atau 0.01 (yakin 99%): menentukan kelompok kolom.
3. $1 - \alpha$: proporsi populasi yang ingin dicakup (0.90, 0.95, 0.99): kolom di dalam kelompok.
4. $n$: baris.

Contoh: dua sisi, yakin 99% ($\gamma = 0.01$), cakupan 95% ($1-\alpha = 0.95$), $n = 9$ → $k = 4.550$.

Perhatikan bahwa pada Tabel A.7, $\alpha$ berarti proporsi populasi di luar batas, sedangkan tingkat keyakinan diberi lambang $\gamma$. Ini berbeda dari peran $\alpha$ pada selang kepercayaan.

**Membedakan tiga jenis selang**:

| Selang | Yang dibatasi | Rumus ($\sigma$ tidak diketahui) | Tabel |
|---|---|---|---|
| Kepercayaan | parameter $\mu$ | $\bar x \pm t_{\alpha/2}\, s/\sqrt n$ | A.4 |
| Prediksi | satu pengamatan baru $x_0$ | $\bar x \pm t_{\alpha/2}\, s\sqrt{1+1/n}$ | A.4 |
| Toleransi | proporsi $1-\alpha$ populasi | $\bar x \pm ks$ | A.7 |

> [!example] Contoh
> Dari slide dan buku Walpole. Diameter 9 kepingan logam: $\bar x = 1.0056$, $s = 0.0246$; Tabel A.4 baris 8 kolom 0.005: $t = 3.355$.
> (a) Selang kepercayaan 99% bagi $\mu$: $1.0056 \pm 3.355(0.0246/3)$ = $(0.9781,\ 1.0331)$.
> (b) Interval prediksi 99% satu kepingan: $1.0056 \pm 3.355(0.0246)\sqrt{1 + 1/9}$ = $(0.9186,\ 1.0926)$.
> (c) Limit toleransi 99% untuk 95% kepingan: Tabel A.7 dua sisi, $\gamma = 0.01$, $1-\alpha = 0.95$, $n = 9$ → $k = 4.550$; $1.0056 \pm 4.550(0.0246)$ = $(0.8937,\ 1.1175)$.
> Ketiganya "99%", tetapi lebarnya sangat berbeda karena menjawab pertanyaan berbeda.

> [!example] Contoh
> Dari buku Walpole. Data daging pada contoh interval prediksi ($n = 30$, $\bar x = 96.2$, $s = 0.8$). Batas dua sisi dengan keyakinan 95% untuk 90% populasi: Tabel A.7 dua sisi, $\gamma = 0.05$, $1-\alpha = 0.90$, $n = 30$ → $k = 2.14$. Limit $96.2 \pm 2.14(0.8)$ = $(94.5,\ 97.9)$.

Pada Tabel A.7 bagian satu sisi dengan $\gamma = 0.01$ terdapat dua entri yang tampak salah cetak karena tidak monoton terhadap $n$: $n = 14$, $1-\alpha = 0.95$ tertulis 1.189 (nilai sekitarnya menunjukkan sekitar 3.19) dan $n = 20$, $1-\alpha = 0.99$ tertulis 1.832 (sekitar 3.83). Bila soal tepat memakai sel itu, tanyakan atau gunakan nilai yang konsisten dengan baris sekitarnya.

## Selisih Dua Rataan (Sampel Bebas)

Penaksir titik $\mu_1 - \mu_2$ adalah $\bar x_1 - \bar x_2$ dari dua sampel **bebas**. Pilihan rumus bergantung pada apa yang diketahui tentang variansi.

**Kasus 1: $\sigma_1^2$ dan $\sigma_2^2$ diketahui**. Menurut teorema selisih dua rataan:

$$
(\bar x_1 - \bar x_2) \pm z_{\alpha/2}\sqrt{\frac{\sigma_1^2}{n_1} + \frac{\sigma_2^2}{n_2}}.
$$

Bila variansi tidak diketahui tetapi $n_1, n_2 > 30$, $s_1$ dan $s_2$ boleh menggantikan $\sigma_1, \sigma_2$ sebagai hampiran.

**Kasus 2: variansi tidak diketahui tetapi sama** ($\sigma_1^2 = \sigma_2^2$), populasi normal. Gabungkan kedua variansi sampel, berbobot derajat bebasnya:

$$
s_p^2 = \frac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1 + n_2 - 2}, \qquad
(\bar x_1 - \bar x_2) \pm t_{\alpha/2}\, s_p\sqrt{\frac{1}{n_1} + \frac{1}{n_2}}, \quad v = n_1 + n_2 - 2.
$$

**Kasus 3: variansi tidak diketahui dan tidak sama**, populasi normal. Pakai pendekatan Satterthwaite:

$$
(\bar x_1 - \bar x_2) \pm t_{\alpha/2}\sqrt{\frac{s_1^2}{n_1} + \frac{s_2^2}{n_2}}, \qquad
v = \frac{(s_1^2/n_1 + s_2^2/n_2)^2}{\dfrac{(s_1^2/n_1)^2}{n_1-1} + \dfrac{(s_2^2/n_2)^2}{n_2-1}}.
$$

$v$ jarang bulat; **bulatkan ke bawah** ke bilangan bulat terdekat sebelum membaca Tabel A.4. Selang ini hanya hampiran.

**Tafsiran.** Bila seluruh selang bernilai positif, cukup yakin $\mu_1 > \mu_2$; bila seluruhnya negatif, $\mu_1 < \mu_2$; bila memuat 0, data tidak menunjukkan perbedaan yang jelas. Untuk memutuskan apakah variansi boleh dianggap sama, gunakan [selang rasio variansi](#user-content-rasio-dua-variansi-tabel-a6): bila selang $\sigma_1^2/\sigma_2^2$ memuat 1, anggapan variansi sama dapat diterima. Bila $n_1 = n_2$, selang pooled tetap cukup baik walau variansi cukup berbeda.

> [!example] Contoh
> Dari buku Walpole. Mesin A: $n = 50$, $\bar x = 36$, $\sigma = 6$; mesin B: $n = 75$, $\bar x = 42$, $\sigma = 8$. Selang 96% bagi $\mu_B - \mu_A$: $z_{0.02} = 2.05$; $6 \pm 2.05\sqrt{64/75 + 36/50}$, yaitu $3.43 < \mu_B - \mu_A < 8.57$.

> [!example] Contoh
> Dari buku Walpole. Indeks keragaman hilir: $n_1 = 12$, $\bar x_1 = 3.11$, $s_1 = 0.771$; hulu: $n_2 = 10$, $\bar x_2 = 2.04$, $s_2 = 0.448$; variansi dianggap sama. $s_p^2 = \dfrac{11(0.771^2) + 9(0.448^2)}{20} = 0.417$, $s_p = 0.646$. Selang 90%: Tabel A.4 baris $v = 20$ kolom 0.05: 1.725. $1.07 \pm 1.725(0.646)\sqrt{1/12 + 1/10}$, yaitu $0.593 < \mu_1 - \mu_2 < 1.547$. Kedua batas positif, jadi rataan indeks di hilir lebih besar.

> [!example] Contoh
> Dari slide dan buku Walpole. Ortofosfor stasiun 1: $n_1 = 15$, $\bar x_1 = 3.84$, $s_1 = 3.07$; stasiun 2: $n_2 = 12$, $\bar x_2 = 1.49$, $s_2 = 0.80$; variansi tidak sama. $v = 16.3$, dibulatkan ke bawah menjadi 16. Tabel A.4 baris 16 kolom 0.025: 2.120. Selang 95%: $2.35 \pm 2.120\sqrt{3.07^2/15 + 0.80^2/12}$, yaitu $0.60 < \mu_1 - \mu_2 < 4.10$.

## Observasi Berpasangan

Pada observasi berpasangan, setiap unit percobaan menghasilkan **dua** pengukuran, satu untuk tiap kondisi (misalnya berat badan sebelum dan sesudah diet pada orang yang sama). Kedua sampel **tidak bebas**, sehingga rumus selisih rataan di atas tidak boleh dipakai.

Caranya: hitung selisih tiap pasangan $d_i = x_{1i} - x_{2i}$. Selisih ini dianggap sampel acak dari populasi normal dengan rataan $\mu_D = \mu_1 - \mu_2$. Masalah dua sampel berubah menjadi masalah **satu sampel**:

$$
\bar d \pm t_{\alpha/2}\frac{s_d}{\sqrt n}, \qquad v = n - 1, \quad n = \text{banyak pasangan}.
$$

Pemasangan menguntungkan bila unit-unit homogen di dalam pasangan tetapi sangat berbeda antarpasangan, karena kovariansi positif di dalam pasangan menurunkan $\sigma_D^2$. Imbalannya, derajat bebas turun dari $n_1 + n_2 - 2$ menjadi $n - 1$.

Cara mengenali soal berpasangan: data disajikan per subjek/unit dengan dua kolom (sebelum–sesudah, kiri–kanan, plasma–lemak), dan banyak pengamatan kedua kelompok sama.

> [!example] Contoh
> Dari buku Walpole. Kadar TCDD pada plasma dan jaringan lemak 20 veteran. Selisih plasma − lemak: $\bar d = -0.87$, $s_d = 2.9773$. Tabel A.4 baris $v = 19$ kolom 0.025: 2.093. Selang 95%: $-0.87 \pm 2.093(2.9773/\sqrt{20})$, yaitu $-2.2634 < \mu_D < 0.5234$. Selang memuat 0, jadi tidak ada perbedaan rataan yang berarti.

## Proporsi Satu Populasi

Penaksir titik proporsi $p$ dalam percobaan binomial adalah $\hat p = x/n$. Karena $\hat P$ adalah rataan data 0/1, untuk $n$ besar Teorema Limit Pusat memberi $\hat P$ hampir normal dengan rataan $p$ dan variansi $pq/n$. Bila $n\hat p \ge 5$ dan $n\hat q \ge 5$, $\hat p$ dapat menggantikan $p$ di bawah akar dengan galat kecil. Kedua premis itu bersama-sama menghasilkan selang hampiran $100(1-\alpha)\%$:

$$
\hat p - z_{\alpha/2}\sqrt{\frac{\hat p\hat q}{n}} < p < \hat p + z_{\alpha/2}\sqrt{\frac{\hat p\hat q}{n}}, \qquad \hat q = 1 - \hat p.
$$

**Metode 2** menyelesaikan ketidaksamaan kuadrat terhadap $p$ secara langsung dan sedikit lebih akurat, tetapi lebih rumit; untuk $n$ besar hasilnya hampir sama. Dianjurkan metode 1 dalam praktik dan latihannya memakai metode 1 kecuali diminta lain:

$$
\frac{\hat p + \dfrac{z_{\alpha/2}^2}{2n}}{1 + \dfrac{z_{\alpha/2}^2}{n}} \pm \frac{z_{\alpha/2}}{1 + \dfrac{z_{\alpha/2}^2}{n}}\sqrt{\frac{\hat p\hat q}{n} + \frac{z_{\alpha/2}^2}{4n^2}}.
$$

**Galat dan ukuran sampel**:

| | Rumus |
|---|---|
| Galat maksimum (kepercayaan $100(1-\alpha)\%$) | $e = z_{\alpha/2}\sqrt{\hat p\hat q/n}$ |
| Ukuran sampel bila ada taksiran awal $\hat p$ | $n = \dfrac{z_{\alpha/2}^2\,\hat p\hat q}{e^2}$ |
| Ukuran sampel tanpa taksiran awal (paling aman) | $n = \dfrac{z_{\alpha/2}^2}{4e^2}$ |

Rumus terakhir berasal dari $\hat p\hat q \le 1/4$ (maksimum di $\hat p = 1/2$), sehingga memberi kepercayaan **sedikitnya** $100(1-\alpha)\%$. Semua $n$ dibulatkan ke atas.

> [!example] Contoh
> Dari buku Walpole. Dari 500 keluarga, 340 berlangganan HBO: $\hat p = 0.68$. Selang 95% metode 1: $0.68 \pm 1.96\sqrt{0.68(0.32)/500}$, yaitu $0.6391 < p < 0.7209$ (metode 2: $0.6378 < p < 0.7194$). Agar galat paling besar 0.02: dengan taksiran awal, $n = 1.96^2(0.68)(0.32)/0.02^2 = 2089.8 \to 2090$; tanpa taksiran awal, $n = 1.96^2/(4 \cdot 0.02^2) = 2401$.

## Selisih Dua Proporsi

Untuk dua sampel bebas berukuran $n_1$ dan $n_2$ dengan $\hat p_1 = x_1/n_1$ dan $\hat p_2 = x_2/n_2$, $\hat P_1 - \hat P_2$ hampir normal dengan rataan $p_1 - p_2$ dan variansi $p_1q_1/n_1 + p_2q_2/n_2$. Bila $n_1\hat p_1$, $n_1\hat q_1$, $n_2\hat p_2$, $n_2\hat q_2$ semuanya $\ge 5$, selang hampirannya:

$$
(\hat p_1 - \hat p_2) \pm z_{\alpha/2}\sqrt{\frac{\hat p_1\hat q_1}{n_1} + \frac{\hat p_2\hat q_2}{n_2}}.
$$

Tafsiran: bila selang memuat 0, tidak ada bukti perbedaan proporsi.

Selang rataan, selisih rataan, proporsi, dan selisih proporsi semuanya berbentuk **taksiran titik $\pm$ K $\times$ s.e.** karena distribusi $Z$ dan $t$ simetris. Bentuk ini **tidak** berlaku untuk variansi dan rasio variansi, seperti terlihat di bagian berikut.

> [!example] Contoh
> Dari buku Walpole. Proses lama: 75 cacat dari 1500 ($\hat p_1 = 0.05$); proses baru: 80 cacat dari 2000 ($\hat p_2 = 0.04$). Selang 90%: $z_{0.05} = 1.645$, $1.645\sqrt{0.05(0.95)/1500 + 0.04(0.96)/2000} = 0.0117$. Selang: $-0.0017 < p_1 - p_2 < 0.0217$. Selang memuat 0, jadi tidak ada alasan menyimpulkan proses baru menurunkan proporsi cacat secara berarti.

## Variansi Satu Populasi (Tabel A.5)

Untuk sampel dari populasi normal, $X^2 = (n-1)S^2/\sigma^2$ berdistribusi khi-kuadrat dengan $v = n - 1$, sehingga $P(\chi^2_{1-\alpha/2} < X^2 < \chi^2_{\alpha/2}) = 1 - \alpha$. Membagi dengan $(n-1)S^2$ lalu membalik setiap suku (arah ketidaksamaan berbalik) menghasilkan:

$$
\frac{(n-1)s^2}{\chi^2_{\alpha/2}} < \sigma^2 < \frac{(n-1)s^2}{\chi^2_{1-\alpha/2}}, \qquad v = n - 1.
$$

**Pasangan yang sering tertukar:** nilai khi-kuadrat **besar** ($\chi^2_{\alpha/2}$) menghasilkan batas **bawah**, nilai **kecil** ($\chi^2_{1-\alpha/2}$) menghasilkan batas **atas**, karena keduanya berada di penyebut. Kedua nilai dibaca dari Tabel A.5 baris $v = n-1$: $\chi^2_{\alpha/2}$ di halaman kedua (misalnya kolom 0.025), $\chi^2_{1-\alpha/2}$ di halaman pertama (misalnya kolom 0.975). Selang untuk $\sigma$: ambil akar kedua batas.

Selang ini tidak simetris di sekitar $s^2$ karena distribusi khi-kuadrat tidak simetris.

> [!example] Contoh
> Dari slide dan buku Walpole. Berat 10 paket benih: 46.4, 46.1, 45.8, 47.0, 46.1, 45.9, 45.8, 46.9, 45.2, 46.0. $\sum x = 461.2$, $\sum x^2 = 21{,}273.12$, $s^2 = \dfrac{10(21{,}273.12) - 461.2^2}{10 \cdot 9} = 0.286$. Tabel A.5 baris 9: $\chi^2_{0.025} = 19.023$, $\chi^2_{0.975} = 2.700$. Selang 95%: $\dfrac{9(0.286)}{19.023} < \sigma^2 < \dfrac{9(0.286)}{2.700}$, yaitu $0.135 < \sigma^2 < 0.953$. (Tanpa membulatkan $s^2 = 0.28622$ lebih dulu, batas atas menjadi 0.954; selisihnya hanya akibat pembulatan antara.)

> [!example] Contoh
> Dari slide dan buku Walpole. Klaim pabrik baterai $\sigma^2 = 1$; data 1.9, 2.4, 3.0, 3.5, 4.2 tahun memberi $s^2 = 0.815$, $v = 4$. Tabel A.5 baris 4: $\chi^2_{0.025} = 11.143$, $\chi^2_{0.975} = 0.484$. Selang 95%: $\dfrac{4(0.815)}{11.143} < \sigma^2 < \dfrac{4(0.815)}{0.484}$, yaitu $0.293 < \sigma^2 < 6.736$. Nilai 1 berada di dalam selang, jadi klaim dapat diterima.

## Rasio Dua Variansi (Tabel A.6)

Penaksir titik $\sigma_1^2/\sigma_2^2$ adalah $s_1^2/s_2^2$. Untuk dua sampel bebas dari populasi normal, $F = \dfrac{\sigma_2^2 S_1^2}{\sigma_1^2 S_2^2}$ berdistribusi $F$ dengan $v_1 = n_1 - 1$ dan $v_2 = n_2 - 1$. Dari $P[f_{1-\alpha/2}(v_1, v_2) < F < f_{\alpha/2}(v_1, v_2)] = 1 - \alpha$, susun ulang dan pakai $f_{1-\alpha/2}(v_1, v_2) = 1/f_{\alpha/2}(v_2, v_1)$:

$$
\frac{s_1^2}{s_2^2}\cdot\frac{1}{f_{\alpha/2}(v_1, v_2)} < \frac{\sigma_1^2}{\sigma_2^2} < \frac{s_1^2}{s_2^2}\, f_{\alpha/2}(v_2, v_1).
$$

Batas bawah memakai $f$ dengan derajat bebas $(v_1, v_2)$; batas atas memakai $f$ dengan derajat bebas **ditukar** $(v_2, v_1)$. Selang untuk $\sigma_1/\sigma_2$: ambil akar kedua batas.

**Keterbatasan Tabel A.6.** Tabel hanya memuat $\alpha = 0.05$ dan $0.01$, sehingga dengan tabel ini selang yang dapat dibuat adalah **90%** ($\alpha/2 = 0.05$) dan **98%** ($\alpha/2 = 0.01$). Soal selang rasio variansi 95% atau 99% memerlukan tabel lain atau perangkat lunak. Bila derajat bebas yang dibutuhkan tidak ada sebagai kolom ($v_1$), interpolasi linear antara dua kolom terdekat pada baris $v_2$.

**Tafsiran.** Bila selang $\sigma_1^2/\sigma_2^2$ memuat 1, anggapan variansi sama dapat dipertahankan (pakai selang pooled); bila tidak, pakai Satterthwaite.

> [!example] Contoh
> Dari slide dan buku Walpole. Data ortofosfor: $n_1 = 15$, $s_1 = 3.07$; $n_2 = 12$, $s_2 = 0.80$. Selang 98% ($\alpha/2 = 0.01$), $v_1 = 14$, $v_2 = 11$.
> Membaca $f_{0.01}(14, 11)$: halaman $\alpha = 0.01$, baris 11; kolom 14 tidak ada, jadi interpolasi kolom 12 (4.40) dan 15 (4.25): $4.40 - \tfrac{2}{3}(0.15) = 4.30$.
> Membaca $f_{0.01}(11, 14)$: baris 14; kolom 11 di antara kolom 10 (3.94) dan 12 (3.80): $3.87$.
> Rasio $s_1^2/s_2^2 = 9.4249/0.64 = 14.73$. Selang: $14.73/4.30 < \sigma_1^2/\sigma_2^2 < 14.73(3.87)$, yaitu $3.425 < \sigma_1^2/\sigma_2^2 < 56.991$, dan $1.851 < \sigma_1/\sigma_2 < 7.549$. Selang tidak memuat 1, jadi anggapan variansi **tidak** sama pada contoh ortofosfor dibenarkan.

> [!warning] Miskonsepsi umum
> Dibuat penulis. Memakai $f_{\alpha/2}(v_1, v_2)$ di kedua batas, atau membagi di batas atas. Batas atas **mengalikan** dengan $f_{\alpha/2}(v_2, v_1)$ (derajat bebas ditukar). Pemeriksaan cepat: batas bawah harus lebih kecil dari $s_1^2/s_2^2$ dan batas atas lebih besar.

## Peta Pemilihan Rumus dan Tabel

Langkah membaca soal: (1) tentukan **parameter** yang ditanya; (2) tentukan **kondisi** ($\sigma$ diketahui? populasi normal? sampel bebas atau berpasangan? variansi sama?); (3) pilih rumus dan derajat bebas; (4) ubah tingkat kepercayaan menjadi kolom tabel ($\alpha/2$ untuk dua sisi, $\alpha$ untuk satu sisi); (5) hitung dan tafsirkan.

| Parameter | Kondisi | Selang $100(1-\alpha)\%$ | $v$ | Tabel |
|---|---|---|---|---|
| $\mu$ | $\sigma$ diketahui; normal atau $n \ge 30$ | $\bar x \pm z_{\alpha/2}\,\sigma/\sqrt n$ | — | A.3 |
| $\mu$ | $\sigma$ tidak diketahui; populasi normal | $\bar x \pm t_{\alpha/2}\, s/\sqrt n$ | $n-1$ | A.4 |
| $\mu$ | $\sigma$ tidak diketahui; $n \ge 30$ (hampiran) | $\bar x \pm z_{\alpha/2}\, s/\sqrt n$ | — | A.3 |
| $x_0$ (pengamatan baru) | normal; $\sigma$ diketahui / tidak | $\bar x \pm z_{\alpha/2}\sigma\sqrt{1+1/n}$ / $\bar x \pm t_{\alpha/2}s\sqrt{1+1/n}$ | — / $n-1$ | A.3 / A.4 |
| proporsi $1-\alpha$ populasi | normal; $\mu, \sigma$ tidak diketahui | $\bar x \pm ks$ | — | A.7 ($n$, $\gamma$, $1-\alpha$, sisi) |
| $\mu_1 - \mu_2$ | $\sigma_1, \sigma_2$ diketahui (atau $n_1, n_2 > 30$) | $(\bar x_1-\bar x_2) \pm z_{\alpha/2}\sqrt{\sigma_1^2/n_1+\sigma_2^2/n_2}$ | — | A.3 |
| $\mu_1 - \mu_2$ | tidak diketahui, sama; normal | $(\bar x_1-\bar x_2) \pm t_{\alpha/2}s_p\sqrt{1/n_1+1/n_2}$ | $n_1+n_2-2$ | A.4 |
| $\mu_1 - \mu_2$ | tidak diketahui, tidak sama; normal | $(\bar x_1-\bar x_2) \pm t_{\alpha/2}\sqrt{s_1^2/n_1+s_2^2/n_2}$ | Satterthwaite, bulatkan ke bawah | A.4 |
| $\mu_D$ | berpasangan; selisih normal | $\bar d \pm t_{\alpha/2}s_d/\sqrt n$ | $n-1$ (pasangan) | A.4 |
| $p$ | $n\hat p, n\hat q \ge 5$ | $\hat p \pm z_{\alpha/2}\sqrt{\hat p\hat q/n}$ | — | A.3 |
| $p_1 - p_2$ | sampel bebas; keempat $n\hat p, n\hat q \ge 5$ | $(\hat p_1-\hat p_2) \pm z_{\alpha/2}\sqrt{\hat p_1\hat q_1/n_1+\hat p_2\hat q_2/n_2}$ | — | A.3 |
| $\sigma^2$ | populasi normal | $\dfrac{(n-1)s^2}{\chi^2_{\alpha/2}} < \sigma^2 < \dfrac{(n-1)s^2}{\chi^2_{1-\alpha/2}}$ | $n-1$ | A.5 |
| $\sigma_1^2/\sigma_2^2$ | dua sampel bebas, normal | $\dfrac{s_1^2}{s_2^2 f_{\alpha/2}(v_1,v_2)} < \cdot < \dfrac{s_1^2}{s_2^2}f_{\alpha/2}(v_2,v_1)$ | $(n_1-1, n_2-1)$ | A.6 (hanya 90%/98%) |

Untuk ukuran sampel: rataan $n = (z_{\alpha/2}\sigma/e)^2$; proporsi $n = z_{\alpha/2}^2\hat p\hat q/e^2$ atau $z_{\alpha/2}^2/(4e^2)$; semuanya dibulatkan ke atas.

Soal terkait: latihan dan soal UAS tahun lalu untuk materi ini ada pada halaman Latihan Estimasi Parameter Populasi di Question Map.
