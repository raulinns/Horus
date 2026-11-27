---
title: Pengujian Hipotesis Statistik
---

## Gambaran besar

Pengujian hipotesis menjawab pertanyaan "apakah data sampel cukup kuat untuk menolak suatu dugaan tentang populasi?". Dugaan itu dinyatakan sebagai pernyataan tentang parameter, misalnya $\mu = 70$ atau $p = 0.6$. Seluruh uji pada materi ini dibangun dengan kerangka yang sama dengan estimasi: ambil statistik dari distribusi sampel, bandingkan nilainya dengan nilai kritis dari tabel, lalu simpulkan. Karena itu, kemampuan utama yang diuji adalah memilih statistik yang tepat dan membaca Tabel A.3 sampai A.6 dengan benar. Materi ini memakai distribusi sampel dan estimasi dari dua materi sebelumnya.

## Hipotesis Nol dan Hipotesis Alternatif

**Hipotesis statistik** adalah pernyataan tentang satu atau lebih populasi, biasanya tentang parameternya. **Uji hipotesis** adalah prosedur yang memakai sampel acak untuk memutuskan apakah pernyataan itu ditolak atau tidak.

- **Hipotesis nol** ($H_0$) adalah pernyataan yang diuji. Ia selalu memuat tanda sama dengan, misalnya $H_0: \mu = \mu_0$.
- **Hipotesis alternatif** ($H_1$) adalah pernyataan yang diterima bila $H_0$ ditolak. Bentuknya salah satu dari $\mu < \mu_0$, $\mu > \mu_0$, atau $\mu \ne \mu_0$.

Hasil uji hanya dua: **tolak $H_0$** (bukti cukup mendukung $H_1$) atau **gagal menolak $H_0$** (bukti tidak cukup). Gagal menolak $H_0$ tidak membuktikan bahwa $H_0$ benar; sampel hanya tidak memberi alasan yang cukup untuk membuangnya. Karena sifat ini, klaim yang ingin dibuktikan oleh peneliti diletakkan pada $H_1$, sedangkan klaim yang "dianggap benar sampai terbukti sebaliknya" diletakkan pada $H_0$.

| Kalimat soal | $H_0$ | $H_1$ |
|---|---|---|
| "apakah rataan lebih dari 70" | $\mu = 70$ | $\mu > 70$ |
| "apakah lebih cepat dari 35 menit" | $\mu = 35$ | $\mu < 35$ |
| "apakah ada perubahan" atau "apakah sama" | $\mu = \mu_0$ | $\mu \ne \mu_0$ |
| "paling banyak 25%" (klaim batas atas) | $p = 0.25$ | $p > 0.25$ |
| "lebih besar 0.15 tahun" | $\mu_1 - \mu_2 = 0.15$ | $\mu_1 - \mu_2 > 0.15$ |

## Kesalahan Tipe I dan Tipe II

Karena keputusan diambil dari sampel, keputusan itu dapat keliru. Ada dua jenis kekeliruan.

| Keputusan | $H_0$ benar | $H_0$ salah |
|---|---|---|
| Gagal menolak $H_0$ | Keputusan benar | **Kesalahan tipe II** |
| Tolak $H_0$ | **Kesalahan tipe I** | Keputusan benar |

- **Kesalahan tipe I** ($\alpha$): menolak $H_0$ padahal $H_0$ benar. Peluangnya disebut **tingkat signifikansi**: $\alpha = P(\text{tolak } H_0 \mid H_0 \text{ benar})$.
- **Kesalahan tipe II** ($\beta$): gagal menolak $H_0$ padahal $H_0$ salah. Nilainya bergantung pada nilai parameter yang benar, sehingga harus disebut "$\beta$ bila $\mu = \mu_1$": $\beta = P(\text{gagal tolak } H_0 \mid \mu = \mu_1)$.
- **Kekuatan uji (power)** adalah $1 - \beta$, yaitu peluang menolak $H_0$ bila nilai alternatif tertentu benar.

Hubungan keempat besaran itu menentukan banyak soal pilihan ganda:

1. $\alpha$ dan $\beta$ saling berlawanan. Memperkecil $\alpha$ dengan menggeser nilai kritis menjauhi nilai $H_0$ membuat $\beta$ membesar, dan sebaliknya.
2. Menambah ukuran sampel $n$ memperkecil $\alpha$ dan $\beta$ sekaligus, karena $\sigma_{\bar X} = \sigma/\sqrt n$ mengecil.
3. $\beta$ paling besar bila nilai $\mu$ yang benar dekat dengan $\mu_0$, dan makin kecil bila $\mu$ yang benar makin jauh dari $\mu_0$.
4. $\alpha$ ditentukan **lebih dahulu** oleh peneliti (nilai umum 0.05, 0.01, 0.10); $\beta$ dihitung kemudian untuk suatu nilai alternatif.
5. $\alpha$ tidak ditentukan oleh sampel yang sudah diambil, tetapi oleh aturan keputusan yang dipilih sebelum sampel diambil.

> [!warning] Miskonsepsi umum
> Dari soal ujian. "Jika $\alpha$ membesar maka $\beta$ juga membesar" salah. Keduanya berlawanan arah selama ukuran sampel tetap. Kedua kesalahan juga **bergantung pada ukuran sampel**, bukan terlepas darinya.

### Menghitung $\alpha$ dan $\beta$ untuk uji rataan dengan $\sigma$ diketahui

Soal jenis ini memberi **daerah kritis dalam bentuk $\bar x$** dan menanyakan peluangnya. Rumus dasarnya adalah standardisasi $z = (\bar x - \mu)/(\sigma/\sqrt n)$, dengan $\mu$ **disesuaikan dengan keadaan yang diandaikan**.

1. Hitung galat baku $\sigma_{\bar X} = \sigma/\sqrt n$.
2. Untuk $\alpha$: andaikan $H_0$ benar, jadi pakai $\mu = \mu_0$, lalu hitung peluang $\bar X$ jatuh di daerah kritis.
3. Untuk $\beta$: andaikan nilai alternatif benar, jadi pakai $\mu = \mu_1$, lalu hitung peluang $\bar X$ jatuh di daerah **penerimaan**, yaitu di luar daerah kritis.

Untuk uji dua sisi dengan daerah penerimaan $a < \bar x < b$:

$$
\alpha = P(\bar X < a \mid \mu_0) + P(\bar X > b \mid \mu_0), \qquad \beta = P(a < \bar X < b \mid \mu_1).
$$

> [!example] Contoh
> Dari slide dan buku teks. Mesin minuman: $\mu_0 = 200$ ml, $\sigma = 15$ ml, sampel $n = 9$, daerah penerimaan $191 < \bar x < 209$. Galat baku $= 15/3 = 5$. Untuk $\alpha$: $z = (209 - 200)/5 = 1.8$, sehingga $\alpha = 2P(Z < -1.8) = 2(0.0359) = 0.0718$. Untuk $\beta$ saat $\mu = 215$: $P(191 < \bar X < 209) = P(-4.8 < Z < -1.2) = 0.1151 - 0 = 0.1151$.

Untuk **proporsi**, $\alpha$ dan $\beta$ dihitung dari distribusi binomial bila $n$ kecil (daerah kritis berupa nilai $x$), atau dari hampiran normal dengan koreksi kontinuitas $\pm 0.5$ bila $n$ besar. Pada hampiran normal, $\mu = np$ dan $\sigma = \sqrt{npq}$ dihitung **dengan $p$ yang diandaikan** pada $\alpha$ maupun $\beta$.

## Daerah Kritis, Satu Arah, dan Dua Arah

**Daerah kritis** adalah himpunan nilai statistik uji yang menyebabkan $H_0$ ditolak. Batasnya disebut **nilai kritis**. Letaknya ditentukan oleh $H_1$.

| $H_1$ | Jenis uji | Daerah kritis (statistik $Z$) | Luas di ekor |
|---|---|---|---|
| $\theta > \theta_0$ | satu arah, kanan | $z > z_\alpha$ | $\alpha$ di kanan |
| $\theta < \theta_0$ | satu arah, kiri | $z < -z_\alpha$ | $\alpha$ di kiri |
| $\theta \ne \theta_0$ | dua arah | $z < -z_{\alpha/2}$ atau $z > z_{\alpha/2}$ | $\alpha/2$ di tiap ekor |

Pada uji dua arah, $\alpha$ dibagi dua sehingga nilai kritisnya lebih jauh dari pusat daripada uji satu arah dengan $\alpha$ yang sama. Nilai kritis normal baku yang paling sering dipakai:

| $\alpha$ | satu arah $z_\alpha$ | dua arah $z_{\alpha/2}$ |
|---|---|---|
| 0.10 | 1.282 | 1.645 |
| 0.05 | 1.645 | 1.96 |
| 0.025 | 1.96 | 2.24 |
| 0.01 | 2.326 | 2.576 |

Nilai $z_\alpha$ adalah nilai yang meninggalkan luas $\alpha$ di kanan, sehingga $P(Z < z_\alpha) = 1 - \alpha$ pada Tabel A.3.

## Nilai-P

**Nilai-P** adalah peluang, dengan $H_0$ dianggap benar, memperoleh statistik uji yang sama ekstrem atau lebih ekstrem daripada yang diamati. Dengan kata lain, nilai-P adalah taraf signifikansi terkecil yang masih menolak $H_0$ untuk data tersebut.

| $H_1$ | Nilai-P untuk statistik $Z$ yang teramati $z_{hit}$ |
|---|---|
| $\theta > \theta_0$ | $P(Z > z_{hit})$ |
| $\theta < \theta_0$ | $P(Z < z_{hit})$ |
| $\theta \ne \theta_0$ | $2P(Z > \lvert z_{hit}\rvert)$ |

**Aturan keputusan dengan nilai-P:** tolak $H_0$ bila nilai-P $< \alpha$. Aturan ini selalu memberi keputusan yang sama dengan aturan daerah kritis. Keunggulannya, nilai-P menyampaikan seberapa kuat bukti terhadap $H_0$, tidak hanya tolak atau gagal tolak.

Pada Tabel A.4 ($t$), A.5 ($\chi^2$), dan A.6 ($F$) hanya tersedia beberapa kolom $\alpha$, sehingga nilai-P hanya dapat **diapit**, misalnya "antara 0.025 dan 0.05". Itu cukup untuk memutuskan terhadap $\alpha$ yang diberikan.

> [!warning] Miskonsepsi umum
> Dari soal ujian dan slide. Slide menyebut kekuatan uji $1 - \beta$ dengan istilah "P-value dari tes". Pada beberapa soal ujian, kalimat "nilai power dari tes, P-value" memang berarti $1 - \beta$. Namun nilai-P dalam arti baku adalah peluang statistik ekstrem di bawah $H_0$, dan itulah yang dipakai pada uji hipotesis. Baca konteks soal: bila disebutkan "untuk hipotesis alternatif $p = 0.7$", itu power, bukan nilai-P baku.

## Langkah Baku Uji Hipotesis

1. Tentukan parameter yang diuji dan nyatakan $H_0$ dengan tanda sama dengan.
2. Pilih $H_1$ sesuai pertanyaan: $<$, $>$, atau $\ne$.
3. Tetapkan $\alpha$.
4. Pilih statistik uji dan distribusinya berdasarkan syarat soal (peta pemilihan di akhir materi), lalu tulis daerah kritisnya.
5. Hitung nilai statistik uji dari data sampel.
6. Hitung nilai-P atau bandingkan dengan nilai kritis.
7. Putuskan: tolak $H_0$ bila statistik berada di daerah kritis atau nilai-P $< \alpha$; jika tidak, gagal tolak $H_0$.
8. Tulis kesimpulan dalam kalimat konteks soal.

Langkah 4 menentukan segalanya. Salah memilih distribusi (misalnya memakai $z$ saat $\sigma$ tidak diketahui dan $n$ kecil) membuat seluruh langkah berikutnya salah.

## Uji Rataan Satu Populasi

### $\sigma$ diketahui

Bila populasi normal atau $n \ge 30$, statistik ujinya

$$
Z = \frac{\bar X - \mu_0}{\sigma/\sqrt n} \sim N(0,1) \text{ di bawah } H_0.
$$

Daerah kritis dan nilai-P mengikuti tabel pada bagian sebelumnya, dibaca dari Tabel A.3.

> [!example] Contoh
> Dari slide. Sampel $n = 100$ orang di suatu negara menunjukkan umur rata-rata $\bar x = 71.8$ tahun dengan $\sigma = 8.9$. Ujilah $H_0: \mu = 70$ terhadap $H_1: \mu > 70$ pada $\alpha = 0.05$. Daerah kritis $z > 1.645$. Statistik: $z = (71.8 - 70)/(8.9/10) = 2.02$. Karena $2.02 > 1.645$, tolak $H_0$. Nilai-P $= P(Z > 2.02) = 1 - 0.9783 = 0.0217 < 0.05$, keputusan sama.

### $\sigma$ tidak diketahui

Bila populasi normal dan $\sigma$ diganti $s$, statistik ujinya

$$
T = \frac{\bar X - \mu_0}{S/\sqrt n} \sim t(v = n - 1) \text{ di bawah } H_0.
$$

Nilai kritis $t_\alpha$ (satu arah) atau $t_{\alpha/2}$ (dua arah) dibaca dari Tabel A.4 pada baris $v = n - 1$. Bila $n \ge 30$, $t$ dapat dihampiri $z$ (hampiran, bukan keharusan).

## Uji Dua Rataan

Misalkan dua sampel bebas dengan $\bar x_1, \bar x_2$, dan hipotesis tentang selisih $\mu_1 - \mu_2$ terhadap nilai $d_0$ (biasanya $d_0 = 0$).

| Kondisi | Statistik uji | Derajat bebas | Tabel |
|---|---|---|---|
| $\sigma_1, \sigma_2$ diketahui | $Z = \dfrac{(\bar x_1 - \bar x_2) - d_0}{\sqrt{\sigma_1^2/n_1 + \sigma_2^2/n_2}}$ | — | A.3 |
| $\sigma_1^2 = \sigma_2^2$ tidak diketahui, normal | $T = \dfrac{(\bar x_1 - \bar x_2) - d_0}{s_p\sqrt{1/n_1 + 1/n_2}}$ | $v = n_1 + n_2 - 2$ | A.4 |
| $\sigma_1^2 \ne \sigma_2^2$ tidak diketahui, normal | $T' = \dfrac{(\bar x_1 - \bar x_2) - d_0}{\sqrt{s_1^2/n_1 + s_2^2/n_2}}$ | $v = \dfrac{(s_1^2/n_1 + s_2^2/n_2)^2}{\dfrac{(s_1^2/n_1)^2}{n_1 - 1} + \dfrac{(s_2^2/n_2)^2}{n_2 - 1}}$, bulatkan ke bawah | A.4 |
| Berpasangan | $T = \dfrac{\bar d - d_0}{s_d/\sqrt n}$ | $v = n - 1$ ($n$ pasangan) | A.4 |

Variansi gabungan pada baris kedua adalah $s_p^2 = \dfrac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}$.

**Berpasangan atau bebas?** Data berpasangan bila setiap pengamatan pada kelompok pertama berpasangan dengan tepat satu pengamatan pada kelompok kedua, misalnya mobil yang sama diuji dengan dua jenis ban. Pada kasus ini bentuk selisih $d_i = x_{1i} - x_{2i}$ diperlakukan sebagai **satu sampel** dan diuji dengan uji $t$ satu sampel. Variansi sama atau tidak diuji dengan uji rasio variansi (bagian berikutnya) sebelum memilih baris kedua atau ketiga.

> [!example] Contoh
> Dari slide dan buku teks. Dua kurikulum: lama $n_1 = 60$, $\bar x_1 = 4.5$, $\sigma_1 = 0.3$; baru $n_2 = 90$, $\bar x_2 = 4.3$, $\sigma_2 = 0.4$. Ujilah $H_0: \mu_1 - \mu_2 = 0.15$ terhadap $H_1: \mu_1 - \mu_2 > 0.15$ pada $\alpha = 0.05$. Karena $\sigma$ diketahui, pakai $Z$: galat baku $= \sqrt{0.09/60 + 0.16/90} = 0.0573$, $z = (0.2 - 0.15)/0.0573 = 0.873 < 1.645$. Gagal tolak $H_0$.

## Ukuran Sampel untuk Uji Rataan

Untuk uji rataan dengan $\sigma$ diketahui, peneliti dapat memilih $n$ agar $\alpha$ dan $\beta$ ditentukan sekaligus. Bila nilai alternatif berselisih $\delta = \mu_1 - \mu_0$ dari $\mu_0$:

$$
n = \frac{(z_\alpha + z_\beta)^2\sigma^2}{\delta^2} \text{ (satu arah)}, \qquad n \approx \frac{(z_{\alpha/2} + z_\beta)^2\sigma^2}{\delta^2} \text{ (dua arah)},
$$

dibulatkan ke atas. Rumus ini sejalan dengan hubungan $\alpha$, $\beta$, dan $n$: membuat keduanya kecil menuntut $n$ yang besar.

## Uji Proporsi Satu Populasi

Hipotesis: $H_0: p = p_0$. Statistik dasarnya adalah $X$, banyak keberhasilan pada $n$ percobaan, yang berdistribusi binomial$(n, p_0)$ di bawah $H_0$.

**Binomial eksak** (untuk $n$ kecil). Nilai-P dihitung langsung dari tabel binomial:

| $H_1$ | Nilai-P |
|---|---|
| $p < p_0$ | $P(X \le x \mid p_0)$ |
| $p > p_0$ | $P(X \ge x \mid p_0)$ |
| $p \ne p_0$ | $2P(X \le x \mid p_0)$ bila $x < np_0$; $2P(X \ge x \mid p_0)$ bila $x > np_0$ |

**Hampiran normal** (untuk $n$ besar, $np_0 \ge 5$ dan $nq_0 \ge 5$):

$$
Z = \frac{\hat p - p_0}{\sqrt{p_0 q_0/n}}, \qquad \hat p = \frac{x}{n}, \quad q_0 = 1 - p_0.
$$

Perhatikan bahwa galat baku memakai $p_0$ (nilai $H_0$), berbeda dengan selang kepercayaan yang memakai $\hat p$. Daerah kritis sama seperti uji $z$ lain: $z > z_\alpha$, $z < -z_\alpha$, atau $\lvert z\rvert > z_{\alpha/2}$.

> [!example] Contoh
> Dari slide dan buku teks. Obat lama dipercaya efektif $60\%$. Obat baru diberikan kepada $n = 100$ orang dan $70$ merasa lega. Apakah obat baru lebih unggul pada $\alpha = 0.05$? $H_0: p = 0.6$, $H_1: p > 0.6$, $\hat p = 0.7$. Galat baku $= \sqrt{0.6(0.4)/100} = 0.049$, $z = 0.1/0.049 = 2.04 > 1.645$. Nilai-P $= 1 - 0.9793 = 0.0207 < 0.05$. Tolak $H_0$: obat baru lebih unggul.

## Uji Dua Proporsi

Hipotesis: $H_0: p_1 = p_2$ (selisih nol). Di bawah $H_0$, kedua proporsi sama sehingga dipakai **proporsi gabungan**:

$$
\hat p = \frac{x_1 + x_2}{n_1 + n_2}, \qquad \hat q = 1 - \hat p, \qquad Z = \frac{\hat p_1 - \hat p_2}{\sqrt{\hat p\hat q\,(1/n_1 + 1/n_2)}}.
$$

Daerah kritis dan nilai-P sama seperti uji $z$. Syarat hampiran normal berlaku untuk kedua sampel.

> [!warning] Miskonsepsi umum
> Dari slide dan soal ujian. Galat baku uji dua proporsi memakai $\hat p$ **gabungan**, sedangkan galat baku selang kepercayaan selisih proporsi memakai $\hat p_1 \hat q_1/n_1 + \hat p_2 \hat q_2/n_2$ **terpisah**. Rumus keduanya tidak boleh ditukar.

## Uji Variansi Satu Populasi (Tabel A.5)

Untuk populasi normal dan $H_0: \sigma^2 = \sigma_0^2$:

$$
\chi^2 = \frac{(n - 1)s^2}{\sigma_0^2}, \qquad v = n - 1.
$$

| $H_1$ | Daerah kritis |
|---|---|
| $\sigma^2 < \sigma_0^2$ | $\chi^2 < \chi^2_{1-\alpha}$ |
| $\sigma^2 > \sigma_0^2$ | $\chi^2 > \chi^2_\alpha$ |
| $\sigma^2 \ne \sigma_0^2$ | $\chi^2 < \chi^2_{1-\alpha/2}$ atau $\chi^2 > \chi^2_{\alpha/2}$ |

Tabel A.5 memberi nilai $\chi^2_\alpha$ yang meninggalkan luas $\alpha$ di **kanan**, jadi $\chi^2_{1-\alpha}$ dibaca dari kolom $1 - \alpha$ (misalnya kolom $0.95$ untuk $\chi^2_{0.95}$). Soal dapat memberi simpangan baku; kuadratkan dahulu menjadi variansi.

> [!example] Contoh
> Dari slide dan buku teks. Pabrik aki mengklaim $\sigma = 0.9$ tahun. Sampel $n = 10$ aki memberi $s = 1.2$. Apakah $\sigma > 0.9$ pada $\alpha = 0.05$? $H_0: \sigma^2 = 0.81$, $H_1: \sigma^2 > 0.81$, $v = 9$, daerah kritis $\chi^2 > 16.919$. Statistik: $\chi^2 = 9(1.44)/0.81 = 16.0$. Karena $16.0 < 16.919$, gagal tolak $H_0$.

## Uji Rasio Dua Variansi (Tabel A.6)

Untuk dua populasi normal dan $H_0: \sigma_1^2 = \sigma_2^2$:

$$
F = \frac{s_1^2}{s_2^2}, \qquad v_1 = n_1 - 1,\; v_2 = n_2 - 1.
$$

| $H_1$ | Daerah kritis |
|---|---|
| $\sigma_1^2 < \sigma_2^2$ | $f < f_{1-\alpha}(v_1, v_2)$ |
| $\sigma_1^2 > \sigma_2^2$ | $f > f_\alpha(v_1, v_2)$ |
| $\sigma_1^2 \ne \sigma_2^2$ | $f < f_{1-\alpha/2}(v_1, v_2)$ atau $f > f_{\alpha/2}(v_1, v_2)$ |

Tabel A.6 hanya memuat ekor kanan $\alpha = 0.05$ dan $0.01$. Nilai ekor kiri diperoleh dari sifat kebalikan $f_{1-\alpha}(v_1, v_2) = 1/f_\alpha(v_2, v_1)$, sehingga urutan derajat bebas dibalik. Pada uji dua arah dengan $\alpha = 0.10$, tiap ekor memakai $\alpha/2 = 0.05$. Agar tidak memerlukan ekor kiri, banyak soal menaruh variansi yang **lebih besar** di pembilang, sehingga uji dua arah cukup membandingkan dengan $f_{\alpha/2}$ saja (lihat catatan pada contoh).

> [!example] Contoh
> Dari slide dan buku teks. Dua bahan: $n_1 = 12$, $s_1 = 4$; $n_2 = 10$, $s_2 = 5$. Apakah variansi sama pada $\alpha = 0.10$? $H_0: \sigma_1^2 = \sigma_2^2$, $H_1: \sigma_1^2 \ne \sigma_2^2$, $v = (11, 9)$. Batas kritis: $f_{0.05}(11, 9) = 3.10$ dan $f_{0.95}(11, 9) = 1/f_{0.05}(9, 11) = 1/2.90 = 0.34$. Statistik: $f = 16/25 = 0.64$. Karena $0.34 < 0.64 < 3.10$, gagal tolak $H_0$: variansi dapat dianggap sama.

## Uji Kecocokan (Goodness of Fit)

Uji ini membandingkan **frekuensi pengamatan** $o_i$ dengan **frekuensi harapan** $e_i$ menurut suatu distribusi yang dihipotesiskan (seragam, binomial, normal, dan seterusnya). $H_0$ menyatakan bahwa data mengikuti distribusi itu.

$$
\chi^2 = \sum_{i=1}^{k} \frac{(o_i - e_i)^2}{e_i}, \qquad v = k - 1 - (\text{banyak parameter yang ditaksir dari data}).
$$

Daerah kritis selalu satu sisi di kanan: $\chi^2 > \chi^2_\alpha$, sebab selisih besar antara pengamatan dan harapan menolak $H_0$. Syarat hampiran adalah setiap $e_i \ge 5$; sel yang terlalu kecil digabung dengan sel tetangganya. Pada distribusi seragam dengan $n$ pengamatan dan $k$ kategori, $e_i = n/k$.

Untuk menguji distribusi normal pada data berkelompok, $e_i = n \cdot P(\text{kelas } i)$ dihitung dari $\mu$ dan $\sigma$ yang diberikan atau ditaksir dari data (taksiran memotong derajat bebas, satu untuk $\mu$ dan satu untuk $\sigma$). Batas bawah kelas pertama dan batas atas kelas terakhir diperluas ke $-\infty$ dan $+\infty$.

> [!example] Contoh
> Dari slide dan buku teks. Sebuah dadu dilempar $120$ kali dengan hasil muka $1$ sampai $6$ berturut-turut $20, 22, 17, 18, 19, 24$. Apakah dadu seimbang pada $\alpha = 0.05$? Di bawah $H_0$ setiap muka diharapkan $20$ kali. $\chi^2 = (0 + 4 + 9 + 4 + 1 + 16)/20 = 1.7$. Derajat bebas $v = 5$, nilai kritis $\chi^2_{0.05} = 11.070$. Karena $1.7 < 11.070$, gagal tolak $H_0$: tidak cukup bukti bahwa dadu tidak seimbang.

## Uji Independensi, Homogenitas, dan Beberapa Proporsi

Ketiga uji ini memakai tabel kontingensi $r \times c$ dan statistik yang sama:

$$
\chi^2 = \sum_{\text{semua sel}} \frac{(o_{ij} - e_{ij})^2}{e_{ij}}, \qquad e_{ij} = \frac{(\text{total baris } i)(\text{total kolom } j)}{n}, \qquad v = (r - 1)(c - 1).
$$

Daerah kritis satu sisi kanan: $\chi^2 > \chi^2_\alpha$. Perbedaan ketiga uji ada pada cara sampel diambil dan bunyi hipotesisnya.

| Uji | Cara pengambilan sampel | $H_0$ |
|---|---|---|
| Independensi | Satu sampel, tiap subjek diklasifikasi menurut dua variabel | Kedua klasifikasi saling bebas |
| Homogenitas | Beberapa sampel dengan total baris atau kolom ditetapkan di awal | Proporsi tiap kategori sama di semua kelompok |
| Beberapa proporsi | Kasus khusus homogenitas dengan $k$ kelompok dan dua kategori (sukses atau gagal) | $p_1 = p_2 = \cdots = p_k$; $v = k - 1$ |

Hitung dahulu sel yang diperlukan dan peroleh sel lain dari pengurangan terhadap total. Untuk tabel $2 \times 2$ ($v = 1$) buku teks menyarankan **koreksi Yates**: $\chi^2 = \sum (\lvert o - e\rvert - 0.5)^2/e$. Koreksi ini memperkecil $\chi^2$ dan jarang mengubah keputusan.

> [!example] Contoh
> Dari slide dan buku teks. $1000$ pemilih diklasifikasi menurut tingkat pendapatan (rendah, sedang, tinggi) dan sikap terhadap reformasi pajak (setuju atau menolak). Jumlah baris: setuju $182, 213, 203$ (total $598$); menolak $154, 138, 110$ (total $402$). Total kolom: $336, 351, 313$. Frekuensi harapan sel pertama $= 598(336)/1000 = 200.93$. Setelah seluruh sel dihitung, $\chi^2 = 7.88$ dengan $v = (2-1)(3-1) = 2$. Pada $\alpha = 0.05$, nilai kritis $\chi^2_{0.05} = 5.991$. Karena $7.88 > 5.991$, tolak $H_0$: sikap terhadap reformasi tidak bebas dari pendapatan.

> [!warning] Miskonsepsi umum
> Dari soal ujian. Menolak $H_0$ pada uji independensi hanya menyimpulkan bahwa dua variabel **berhubungan**, bukan arah atau sebabnya. Pernyataan seperti "orang berpendapatan tinggi lebih menyukai rekreasi" tidak dapat disimpulkan dari uji ini saja.

## Peta Pemilihan Uji

Langkah membaca soal: (1) tentukan **parameter atau hubungan** yang diuji; (2) tentukan syarat ($\sigma$ diketahui? populasi normal? bebas atau berpasangan? variansi sama?); (3) pilih statistik, derajat bebas, dan tabel; (4) tentukan arah dari $H_1$; (5) hitung dan putuskan.

| Yang diuji | Kondisi | Statistik | $v$ | Tabel | Daerah kritis (menurut $H_1$) |
|---|---|---|---|---|---|
| $\mu$ | $\sigma$ diketahui | $Z = \dfrac{\bar x - \mu_0}{\sigma/\sqrt n}$ | — | A.3 | $z > z_\alpha$, $z < -z_\alpha$, $\lvert z\rvert > z_{\alpha/2}$ |
| $\mu$ | $\sigma$ tidak diketahui, normal | $T = \dfrac{\bar x - \mu_0}{s/\sqrt n}$ | $n-1$ | A.4 | sama dengan $t_\alpha$ atau $t_{\alpha/2}$ |
| $\mu_1 - \mu_2$ | $\sigma$ diketahui | $Z$ selisih | — | A.3 | seperti uji $z$ |
| $\mu_1 - \mu_2$ | tak diketahui, sama | $T$ dengan $s_p$ | $n_1+n_2-2$ | A.4 | seperti uji $t$ |
| $\mu_1 - \mu_2$ | tak diketahui, beda | $T'$ dengan Satterthwaite | $v$ dibulatkan ke bawah | A.4 | seperti uji $t$ |
| $\mu_D$ | berpasangan | $T = \dfrac{\bar d - d_0}{s_d/\sqrt n}$ | $n-1$ | A.4 | seperti uji $t$ |
| $p$ | $n$ kecil | $X$ binomial | — | binomial | nilai-P eksak |
| $p$ | $n$ besar | $Z = \dfrac{\hat p - p_0}{\sqrt{p_0q_0/n}}$ | — | A.3 | seperti uji $z$ |
| $p_1 - p_2$ | sampel bebas | $Z$ dengan $\hat p$ gabungan | — | A.3 | seperti uji $z$ |
| $\sigma^2$ | normal | $\chi^2 = \dfrac{(n-1)s^2}{\sigma_0^2}$ | $n-1$ | A.5 | $\chi^2 < \chi^2_{1-\alpha}$, $> \chi^2_\alpha$, atau dua sisi |
| $\sigma_1^2/\sigma_2^2$ | dua sampel normal | $F = s_1^2/s_2^2$ | $(n_1-1, n_2-1)$ | A.6 | $f > f_\alpha$, $f < f_{1-\alpha}$, atau dua sisi |
| Kecocokan distribusi | frekuensi harapan $\ge 5$ | $\chi^2 = \sum \dfrac{(o-e)^2}{e}$ | $k - 1 - m$ | A.5 | $\chi^2 > \chi^2_\alpha$ |
| Independensi atau homogenitas | tabel $r \times c$ | $\chi^2 = \sum \dfrac{(o-e)^2}{e}$ | $(r-1)(c-1)$ | A.5 | $\chi^2 > \chi^2_\alpha$ |

Soal terkait: latihan dan soal UAS tahun lalu untuk materi ini ada pada halaman Latihan Pengujian Hipotesis Statistik di Question Map.
