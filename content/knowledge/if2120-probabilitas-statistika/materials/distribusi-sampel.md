---
title: Distribusi Sampel
---

## Gambaran besar

Sebuah statistik, seperti rataan sampel, berubah dari satu sampel ke sampel lain. Karena itu statistik adalah variabel random, dan distribusi peluangnya disebut distribusi sampling. Halaman berikutnya membahas empat distribusi sampling, yaitu normal, khi-kuadrat, $t$, dan $F$. Pada ujian, peluangnya dibaca dari tabel lampiran buku Walpole (Tabel A.3 sampai A.6), sehingga setiap distribusi disertai cara membaca tabelnya.

## Populasi, Sampel Acak, dan Statistik

**Populasi** adalah keseluruhan pengamatan yang menjadi perhatian; **sampel** adalah himpunan bagian dari populasi. Ukuran sampel ditulis $n$.

Bilangan yang menggambarkan populasi disebut **parameter**, misalnya rataan $\mu$, variansi $\sigma^2$, atau proporsi $p$. Bilangan yang dihitung dari sampel disebut **statistik**, misalnya rataan sampel $\bar X$, variansi sampel $S^2$, atau proporsi sampel $\hat P$. Slide mendefinisikan statistik sebagai fungsi (besaran) dari suatu sampel acak.

Gagasan kunci materi ini: karena sampel diambil secara acak, nilai statistik berubah dari satu sampel ke sampel lain. Jadi statistik adalah **variabel random** dan memiliki distribusi peluang. Konvensi notasi: huruf besar ($\bar X$, $S^2$) untuk variabel random, huruf kecil ($\bar x$, $s^2$) untuk nilai yang sudah terhitung dari satu sampel.

Prosedur pengambilan sampel yang secara konsisten menghasilkan inferensi terlalu tinggi atau terlalu rendah disebut **bias**. Seluruh rumus di materi ini mengandaikan **sampel acak**: pengamatan $X_1, \ldots, X_n$ saling bebas dan berdistribusi sama dengan populasi.

## Statistik Lokasi dan Sebaran Sampel

Ada dua kelompok ukuran:

| Kelompok | Statistik | Rumus/definisi |
|---|---|---|
| Lokasi (pusat) | Rataan | $\bar X = \frac{1}{n}\sum_{i=1}^{n} X_i$ |
| | Median | nilai tengah data terurut (rata-rata dua nilai tengah bila $n$ genap) |
| | Modus | nilai yang paling sering muncul |
| Sebaran | Jangkauan | $J = X_{(n)} - X_{(1)}$ (terbesar dikurangi terkecil) |
| | Variansi sampel | $S^2 = \frac{1}{n-1}\sum_{i=1}^{n}(X_i - \bar X)^2$ |
| | Simpangan baku | $S = \sqrt{S^2}$ |
| | Kuartil, IQR | $Q_1, Q_2, Q_3$ pada posisi 25%, 50%, 75% data terurut; $Q_2$ = median; $IQR = Q_3 - Q_1$ |
| Posisi relatif | Nilai $z$ | $Z = (X - \mu)/\sigma$; positif bila di atas rataan, negatif bila di bawah |

Untuk hitungan tangan, **rumus cepat variansi** lebih praktis karena tidak perlu menghitung selisih satu per satu:

$$
s^2 = \frac{n\sum x_i^2 - \left(\sum x_i\right)^2}{n(n-1)}.
$$

Pembagi $n-1$ (bukan $n$) dipakai agar $S^2$ menjadi penaksir tak bias bagi $\sigma^2$; buktinya ada pada materi Estimasi Parameter Populasi.

Materi juga memperkenalkan dua ukuran bentuk. **Kemiringan (skewness)** $Sk = \dfrac{\frac{1}{n}\sum(X_i-\bar X)^3}{(S^2)^{3/2}}$ bernilai 0 untuk distribusi normal; positif bila ekor kanan lebih panjang. **Keruncingan (kurtosis)** $Kur = \dfrac{\frac{1}{n}\sum(X_i-\bar X)^4}{S^4}$ bernilai 3 untuk distribusi normal.

> [!example] Contoh
> Dari slide. Data: 3, 2, 3, 2, 3, 4, 4, 2, 3, 4 ($n = 10$). Jumlah $\sum x_i = 30$, jumlah kuadrat $\sum x_i^2 = 96$. Rataan $\bar x = 3$, median 3, modus 3. Dengan rumus cepat, $s^2 = \dfrac{10(96) - 30^2}{10 \cdot 9} = \dfrac{60}{90} \approx 0.667$ (slide menulis 0,66).

> [!warning] Miskonsepsi umum
> Dari slide. Slide menyimpulkan "data berdistribusi normal karena rataan = median = modus". Kesamaan ketiganya hanya menunjukkan data kira-kira **simetris** dan unimodal. Distribusi simetris unimodal lain (misalnya distribusi segitiga simetris atau distribusi $t$) juga memenuhinya. Kesamaan itu syarat perlu untuk normal, bukan syarat cukup. Pemeriksaan kenormalan memerlukan bentuk distribusi (histogram, plot peluang normal), bukan hanya tiga ukuran pusat.

## Distribusi Sampling

**Distribusi sampling** adalah distribusi peluang suatu statistik. Bayangkan eksperimen diulang berkali-kali, selalu dengan ukuran sampel $n$, dan setiap kali dihitung $\bar x$. Kumpulan nilai $\bar x$ itu membentuk distribusi sampling rataan. Distribusi ini menggambarkan seberapa jauh nilai statistik biasanya menyimpang dari parameternya.

Bentuk distribusi sampling bergantung pada tiga hal: distribusi populasi, ukuran sampel $n$, dan cara pengambilan sampel. Materi ini mempelajari empat distribusi sampling yang dipakai pada materi estimasi dan seterusnya:

| Statistik | Distribusi (dengan syaratnya) | Tabel |
|---|---|---|
| $\bar X$, $\bar X_1 - \bar X_2$ ($\sigma$ diketahui) | normal (eksak bila populasi normal; hampiran bila $n$ besar) | A.3 |
| $S^2$ | khi-kuadrat, $v = n-1$ (populasi normal) | A.5 |
| $\bar X$ dengan $S$ menggantikan $\sigma$ | $t$, $v = n-1$ (populasi normal) | A.4 |
| $S_1^2 / S_2^2$ | $F$, $(v_1, v_2) = (n_1-1, n_2-1)$ (populasi normal) | A.6 |

## Membaca Tabel A.3 (Normal Baku)

Semua peluang yang melibatkan distribusi normal dihitung dengan **standardisasi**: ubah nilai $x$ menjadi $z = (x - \text{rataan})/\text{simpangan baku}$, lalu baca tabel normal baku $Z \sim n(z; 0, 1)$.

**Isi Tabel A.3**: luas di **sebelah kiri** $z$, yaitu $P(Z < z)$. Baris memuat $z$ sampai satu desimal (−3.4 sampai 3.4), kolom memuat digit desimal kedua (.00 sampai .09). Halaman pertama berisi $z$ negatif, halaman kedua $z$ positif.

Contoh pembacaan $P(Z < 1.33)$: buka halaman $z$ positif, cari baris **1.3**, kolom **.03**, hasilnya 0.9082.

Empat pola yang hampir selalu muncul:

| Yang ditanya | Cara baca |
|---|---|
| $P(Z < a)$ | langsung dari tabel |
| $P(Z > a)$ | $1 - P(Z < a)$ |
| $P(a < Z < b)$ | $P(Z < b) - P(Z < a)$ |
| cari $z$ dengan luas kiri $L$ (invers) | cari entri tabel yang paling dekat dengan $L$ di badan tabel, lalu baca baris + kolomnya |

Nilai kritis ditulis $z_\alpha$: nilai yang meninggalkan luas $\alpha$ di **kanan**, sehingga luas kirinya $1 - \alpha$. Untuk membaca $z_\alpha$ dari Tabel A.3, cari luas kiri $1-\alpha$ di badan tabel. Nilai yang sering dipakai:

| $\alpha$ | luas kiri yang dicari | $z_\alpha$ |
|---|---|---|
| 0.05 | 0.9500 (di antara 0.9495 dan 0.9505) | 1.645 |
| 0.025 | 0.9750 | 1.96 |
| 0.02 | 0.9800 (0.9798 paling dekat) | 2.05 |
| 0.005 | 0.9950 (di antara 0.9949 dan 0.9951) | 2.575 |

Bila luas yang dicari tepat di tengah dua entri, buku memakai titik tengah (misalnya 1.645 dan 2.575).

**Tabel yang dilampirkan di ujian bisa terpotong.** Pada soal UAS lama, lampiran UAS 2024/2025 adalah fotokopi halaman Tabel A.3 (dua halaman) dan Tabel A.5 lanjutan ($\alpha$ 0.30–0.001), sedangkan lampiran UAS 2017/2018 dan 2018/2019 hanya memuat Tabel A.4 untuk $v \le 20$ dan $\alpha$ 0.40–0.025, serta Tabel A.5 untuk $v \le 10$ dan $\alpha$ 0.995–0.50. Akibatnya: (1) hafalkan nilai kritis yang sering dipakai (1.645, 1.96, 2.05, 2.33, 2.575); (2) pahami simetri $t_{1-\alpha} = -t_\alpha$ dan $z_{1-\alpha} = -z_\alpha$ agar setengah tabel cukup; (3) tabel lengkapnya ada di Lampiran A buku Walpole, jadi saat belajar selalu pakai versi buku; bila kolom yang dibutuhkan tidak dilampirkan di ujian, nyatakan nilai yang dipakai beserta sumbernya. Ini pengamatan atas soal lama, bukan aturan resmi ujian tahun ini.

> [!example] Contoh
> Dibuat penulis. Hitung $P(-1.25 < Z < 0.84)$. Baris 0.8 kolom .04: $P(Z<0.84) = 0.7995$. Baris −1.2 kolom .05: $P(Z<-1.25) = 0.1056$. Hasil $0.7995 - 0.1056 = 0.6939$.

> [!warning] Miskonsepsi umum
> Dibuat penulis. Tabel A.3 memberi luas **kiri**, sedangkan Tabel A.4, A.5, dan A.6 memberi nilai kritis dengan luas $\alpha$ di **kanan**. Kesalahan paling umum adalah membaca $P(Z > 2.5)$ langsung sebagai 0.9938. Nilai 0.9938 adalah $P(Z < 2.5)$; jawaban yang benar $1 - 0.9938 = 0.0062$.

## Distribusi Sampel Rataan

Ambil sampel acak berukuran $n$ dari populasi **normal** dengan rataan $\mu$ dan variansi $\sigma^2$. Setiap $X_i$ berdistribusi normal yang sama. Karena kombinasi linear variabel normal yang saling bebas tetap normal, rataan sampel $\bar X$ berdistribusi normal **tepat** untuk ukuran $n$ berapa pun, dengan:

$$
\mu_{\bar X} = \mu, \qquad \sigma_{\bar X}^2 = \frac{\sigma^2}{n}, \qquad \sigma_{\bar X} = \frac{\sigma}{\sqrt n}.
$$

Besaran $\sigma/\sqrt n$ disebut **galat baku** (standard error) rataan. Rumus ini menjelaskan mengapa sampel besar lebih teliti: sebaran $\bar X$ mengecil sebanding $1/\sqrt n$. Untuk menghitung peluang, standardisasikan:

$$
Z = \frac{\bar X - \mu}{\sigma/\sqrt n}.
$$

Langkah baku soal peluang rataan:

1. Tentukan $\mu_{\bar X} = \mu$ dan $\sigma_{\bar X} = \sigma/\sqrt n$.
2. Ubah batas $\bar x$ menjadi $z$.
3. Baca Tabel A.3 dengan salah satu dari empat pola di atas.
4. Tafsirkan peluangnya dalam konteks soal.

> [!example] Contoh
> Dari slide dan buku Walpole. Umur bola lampu hampir normal dengan $\mu = 800$ jam dan $\sigma = 40$ jam. Peluang 16 bola lampu memiliki rataan umur kurang dari 775 jam: $\sigma_{\bar X} = 40/\sqrt{16} = 10$, $z = (775 - 800)/10 = -2.5$. Tabel A.3 baris −2.5 kolom .00 memberi $P(\bar X < 775) = P(Z < -2.5) = 0.0062$.

Bila variabel diukur pada skala kontinu tetapi dibulatkan, buku menerapkan koreksi batas. Pada contoh buku, waktu tempuh dibulatkan ke menit terdekat, sehingga "rataan lebih dari 30 menit" diperlakukan sebagai $\bar x \ge 30.5$. Dengan $\mu = 28$, $\sigma = 5$, $n = 40$: $z = (30.5-28)/(5/\sqrt{40}) = 3.16$ dan $P(Z \ge 3.16) = 1 - 0.9992 = 0.0008$.

## Teorema Limit Pusat

Bagaimana jika populasi **tidak** normal? Teorema Limit Pusat menjawabnya:

> Jika $\bar X$ adalah rataan sampel acak berukuran $n$ dari populasi dengan rataan $\mu$ dan variansi $\sigma^2$ yang **berhingga**, maka bentuk limit distribusi $Z = \dfrac{\bar X - \mu}{\sigma/\sqrt n}$ untuk $n \to \infty$ adalah normal baku $n(z; 0, 1)$.

Teorema ini adalah satu argumen dengan dua premis yang harus berlaku bersama: variansi populasi berhingga **dan** $n$ cukup besar. Kesimpulannya: $\bar X$ berdistribusi **hampir** normal dengan rataan $\mu$ dan variansi $\sigma^2/n$.

Pedoman praktis buku:

| Situasi | Distribusi $\bar X$ |
|---|---|
| Populasi normal, $n$ berapa pun | normal tepat |
| Populasi tidak normal, $n \ge 30$, tidak terlalu miring | hampir normal (TLP) |
| Populasi tidak normal, $n < 30$ | hampiran baik hanya bila populasi tidak jauh dari normal |

Teorema ini juga menjelaskan pendekatan normal untuk binomial: proporsi $X/n$ adalah rataan dari data 0/1, sehingga untuk $n$ besar ($np \ge 5$ dan $nq \ge 5$) $X/n$ hampir normal. Fakta ini dipakai lagi untuk selang proporsi pada materi Estimasi Parameter Populasi.

> [!example] Contoh
> Dari buku Walpole. Proses produksi seharusnya menghasilkan diameter rata-rata $\mu = 5.0$ mm dengan $\sigma = 0.1$ mm. Sampel 100 komponen memberi $\bar x = 5.027$. Peluang menyimpang sejauh itu bila $\mu = 5.0$: $P(|\bar X - 5| \ge 0.027) = 2P\!\left(Z \ge \dfrac{0.027}{0.1/\sqrt{100}}\right) = 2P(Z \ge 2.7) = 2(1 - 0.9965) = 0.007$. Hanya sekitar 7 dari 1000 percobaan yang akan menghasilkan penyimpangan sebesar ini, sehingga data tidak mendukung dugaan $\mu = 5.0$.

> [!warning] Miskonsepsi umum
> Dibuat penulis. Teorema Limit Pusat menyatakan **rataan sampel** mendekati normal, bukan bahwa **data** atau populasinya menjadi normal bila $n$ besar. Sebaran tiap pengamatan tetap $\sigma^2$; hanya sebaran $\bar X$ yang mengecil menjadi $\sigma^2/n$.

## Distribusi Sampel Selisih Dua Rataan

Untuk membandingkan dua populasi, ambil dua sampel **saling bebas**: berukuran $n_1$ dari populasi dengan $(\mu_1, \sigma_1^2)$ dan $n_2$ dari populasi dengan $(\mu_2, \sigma_2^2)$. Menurut teorema selisih dua rataan, $\bar X_1 - \bar X_2$ berdistribusi hampir normal dengan

$$
\mu_{\bar X_1 - \bar X_2} = \mu_1 - \mu_2, \qquad
\sigma^2_{\bar X_1 - \bar X_2} = \frac{\sigma_1^2}{n_1} + \frac{\sigma_2^2}{n_2},
$$

$$
Z = \frac{(\bar X_1 - \bar X_2) - (\mu_1 - \mu_2)}{\sqrt{\sigma_1^2/n_1 + \sigma_2^2/n_2}}.
$$

Kesimpulan ini memerlukan tiga premis bersama: kedua sampel bebas, masing-masing rataan hampir normal (TLP atau populasi normal), dan sifat reproduktif normal. Perhatikan bahwa **variansi dijumlahkan** walaupun rataannya dikurangkan. Hampiran sangat baik bila $n_1, n_2 \ge 30$; bila kedua populasi normal, hasilnya eksak untuk ukuran berapa pun.

> [!example] Contoh
> Dari slide. Populasi 1 normal $\mu_1 = 50$, $\sigma_1^2 = 9$, $n_1 = 5$; populasi 2 normal $\mu_2 = 40$, $\sigma_2^2 = 4$, $n_2 = 4$. Rataan selisih $10$, variansi $9/5 + 4/4 = 2.8$. Untuk $P(\bar X_1 - \bar X_2 < 8.2)$: $z = (8.2 - 10)/\sqrt{2.8} = -1.08$. Tabel A.3 baris −1.0 kolom .08 memberi $0.1401$.

> [!example] Contoh
> Dari slide dan buku Walpole. Komponen pabrik P: $\mu_1 = 6.5$, $\sigma_1 = 0.9$, $n_1 = 36$; pabrik Q: $\mu_2 = 6.0$, $\sigma_2 = 0.8$, $n_2 = 49$. Peluang rataan P minimal 1 tahun lebih lama: $\sigma_{\bar X_1-\bar X_2} = \sqrt{0.81/36 + 0.64/49} = 0.189$, $z = (1.0 - 0.5)/0.189 = 2.65$, $P(Z > 2.65) = 1 - 0.9960 = 0.0040$.

## Distribusi Sampel Variansi (Khi-Kuadrat, Tabel A.5)

Untuk menarik kesimpulan tentang **sebaran** populasi, dipakai distribusi sampling $S^2$. Teorema distribusi $S^2$:

> Jika $S^2$ adalah variansi sampel acak berukuran $n$ dari populasi **normal** dengan variansi $\sigma^2$, maka
> $$\chi^2 = \frac{(n-1)S^2}{\sigma^2}$$
> berdistribusi khi-kuadrat dengan derajat bebas $v = n - 1$.

Satu derajat bebas "hilang" karena $\mu$ diganti $\bar x$ ketika menghitung $S^2$. Distribusi khi-kuadrat hanya bernilai positif dan **tidak simetris** (miring ke kanan), sehingga ekor kiri dan ekor kanannya harus dibaca terpisah.

**Isi Tabel A.5**: entri tabel adalah nilai $\chi^2_\alpha$ yang meninggalkan luas $\alpha$ di **kanan**. Baris = derajat bebas $v$ (1–30, 40, 50, 60). Kolom = $\alpha$, terbagi dua halaman: halaman pertama $\alpha$ = 0.995 sampai 0.50 (ekor kiri, nilai kecil), halaman kedua $\alpha$ = 0.30 sampai 0.001 (ekor kanan, nilai besar). Entri seperti "0.0⁴393" berarti 0.0000393.

Contoh pembacaan dari buku: $v = 7$, $\alpha = 0.05$ → baris 7, kolom 0.05 → $\chi^2_{0.05} = 14.067$. Karena tidak simetris, ekor kiri dibaca sendiri: $\chi^2_{0.95} = 2.167$ (bukan negatif dari 14.067).

Tepat 95% distribusi berada di antara $\chi^2_{0.975}$ dan $\chi^2_{0.025}$. Nilai $\chi^2$ hitung di luar rentang itu menandakan dugaan $\sigma^2$ kemungkinan salah.

Dua jenis pertanyaan tabel:

1. **Peluang dari nilai**: hitung $\chi^2$, cari di baris $v$ kolom mana nilai itu berada. Bila tepat sama dengan entri kolom $\alpha$, $P(\chi^2 > \text{nilai}) = \alpha$. Bila di antara dua kolom, peluangnya di antara kedua $\alpha$.
2. **Nilai dari peluang**: ubah syarat menjadi luas kanan, lalu baca entri.

> [!example] Contoh
> Dari slide dan buku Walpole. Pabrik menjamin $\sigma = 1$ tahun. Lima baterai berumur 1.9, 2.4, 3.0, 3.5, 4.2 tahun. $\sum x = 15$, $\sum x^2 = 48.26$, $s^2 = \dfrac{5(48.26) - 15^2}{5 \cdot 4} = 0.815$. Statistik $\chi^2 = (4)(0.815)/1 = 3.26$ dengan $v = 4$. Tabel A.5 baris 4: kolom 0.975 = 0.484, kolom 0.025 = 11.143. Karena $0.484 < 3.26 < 11.143$, nilai itu wajar; tidak ada alasan mencurigai $\sigma \ne 1$.

## Distribusi t (Tabel A.4)

Dalam praktik $\sigma$ jarang diketahui dan diganti $S$. Statistik yang dipakai menjadi $T = (\bar X - \mu)/(S/\sqrt n)$. Untuk $n$ kecil, $S$ sangat berfluktuasi sehingga $T$ tidak lagi normal baku.

Definisi: bila $Z$ normal baku dan $V$ khi-kuadrat dengan $v$ derajat bebas **saling bebas**, maka

$$
T = \frac{Z}{\sqrt{V/v}}
$$

berdistribusi $t$ dengan $v$ derajat bebas. Penerapannya pada rataan sampel: dari populasi **normal**, $\bar X$ normal tepat, $(n-1)S^2/\sigma^2$ khi-kuadrat dengan $v = n-1$, dan keduanya saling bebas. Keempat premis itu bersama-sama menghasilkan

$$
T = \frac{\bar X - \mu}{S/\sqrt n} \sim t_{v = n-1}.
$$

Sifat penting:

- Simetris di sekitar 0, berbentuk lonceng, tetapi lebih menyebar daripada $Z$; makin besar $v$, makin mirip $Z$ (baris $v = \infty$ pada Tabel A.4 sama dengan nilai $z$).
- Simetri memberi $t_{1-\alpha} = -t_\alpha$, misalnya $t_{0.95} = -t_{0.05}$.
- Distribusi $t$ mensyaratkan populasi normal; pemakaiannya **tidak** bersandar pada Teorema Limit Pusat. Pemakaian $z$ untuk $n \ge 30$ hanya karena $S$ sudah cukup dekat dengan $\sigma$.

**Isi Tabel A.4**: entri = $t_\alpha$ dengan luas $\alpha$ di **kanan**. Baris = $v$ (1–30, 40, 60, 120, $\infty$). Kolom $\alpha$: halaman pertama 0.40 sampai 0.025, halaman kedua 0.02 sampai 0.0005. Contoh baca: $v = 10$, $\alpha = 0.025$ → baris 10 kolom 0.025 → 2.228.

Tabel $t$ hanya memuat nilai kritis, sehingga **peluang** dari nilai $t$ hitung biasanya hanya dapat dibatasi: cari di baris $v$ dua kolom yang mengapit nilai $t$, lalu peluang ekor kanannya berada di antara kedua $\alpha$.

> [!example] Contoh
> Dari buku Walpole. (1) $v = 14$, luas 0.025 di kiri: $t_{0.975} = -t_{0.025} = -2.145$. (2) $P(-t_{0.025} < T < t_{0.05}) = 1 - 0.025 - 0.05 = 0.925$. (3) Sampel $n = 15$ ($v = 14$), cari $k$ dengan $P(k < T < -1.761) = 0.045$. Baris 14: 1.761 ada di kolom 0.05, jadi $-1.761 = -t_{0.05}$. Luas kiri $-1.761$ adalah 0.05, sehingga luas kiri $k$ adalah $0.05 - 0.045 = 0.005$, yaitu $k = -t_{0.005} = -2.977$.

> [!example] Contoh
> Dari slide dan buku Walpole. Klaim $\mu = 500$ g/ml; sampel 25 batch memberi $\bar x = 518$, $s = 40$. Insinyur puas bila $t$ di antara $\pm t_{0.05}$. Tabel A.4 baris $v = 24$ kolom 0.05: $t_{0.05} = 1.711$. Statistik $t = (518 - 500)/(40/\sqrt{25}) = 2.25 > 1.711$. Di baris 24, 2.25 terletak di antara kolom 0.02 (2.172) dan 0.015 (2.307), jadi $P(T \ge 2.25)$ di antara 0.015 dan 0.02 (buku: kira-kira 0.02). Kesimpulan: data lebih cocok dengan $\mu > 500$; proses kemungkinan menghasilkan lebih dari yang diklaim.

## Distribusi F (Tabel A.6)

Distribusi $F$ dipakai untuk **membandingkan dua variansi**. Definisi: bila $U$ dan $V$ khi-kuadrat saling bebas dengan derajat bebas $v_1$ dan $v_2$, maka

$$
F = \frac{U/v_1}{V/v_2}
$$

berdistribusi $F$ dengan derajat bebas $(v_1, v_2)$. **Urutan penting**: $v_1$ milik pembilang, $v_2$ milik penyebut.

Untuk dua sampel bebas dari populasi normal, substitusi $U = (n_1-1)S_1^2/\sigma_1^2$ dan $V = (n_2-1)S_2^2/\sigma_2^2$ menghasilkan teorema rasio dua variansi:

$$
F = \frac{S_1^2/\sigma_1^2}{S_2^2/\sigma_2^2} = \frac{\sigma_2^2 S_1^2}{\sigma_1^2 S_2^2}, \qquad v_1 = n_1 - 1,\; v_2 = n_2 - 1.
$$

**Isi Tabel A.6**: entri = $f_\alpha(v_1, v_2)$ dengan luas $\alpha$ di **kanan**, dan hanya untuk $\alpha = 0.05$ (dua halaman pertama) dan $\alpha = 0.01$ (dua halaman berikutnya). **Kolom = $v_1$** (pembilang: 1–10, 12, 15, 20, 24, 30, 40, 60, 120, $\infty$), **baris = $v_2$** (penyebut). Contoh baca: $f_{0.05}(6, 10)$ → halaman $\alpha = 0.05$, kolom 6, baris 10 → 3.22.

Ekor kiri ($f_{0.95}$ atau $f_{0.99}$) tidak ada di tabel. Gunakan kesimetrisan distribusi $F$:

$$
f_{1-\alpha}(v_1, v_2) = \frac{1}{f_\alpha(v_2, v_1)}.
$$

Perhatikan bahwa derajat bebasnya **ditukar**.

Bila $v_1$ yang dibutuhkan tidak ada sebagai kolom (misalnya 14), lakukan **interpolasi linear** antara dua kolom terdekat. Contoh pada materi Estimasi Parameter Populasi memakai cara ini: $f_{0.01}(14, 11)$ diinterpolasi dari kolom 12 (4.40) dan 15 (4.25) pada baris 11, menjadi $4.40 - \tfrac{2}{3}(0.15) = 4.30$.

> [!example] Contoh
> Dari slide dan buku Walpole. Cari $f_{0.95}$ dengan $v_1 = 6$, $v_2 = 10$. Tukar derajat bebas: $f_{0.05}(10, 6)$ = kolom 10, baris 6 pada halaman $\alpha = 0.05$ = 4.06. Maka $f_{0.95}(6, 10) = 1/4.06 = 0.246$.

> [!warning] Miskonsepsi umum
> Dibuat penulis. Menukar kolom dan baris pada Tabel A.6. $f_{0.05}(6, 10) = 3.22$ tetapi $f_{0.05}(10, 6) = 4.06$. Selalu baca **kolom = derajat bebas pembilang**, **baris = derajat bebas penyebut**. Kesalahan kedua: memakai $1/f_\alpha(v_1, v_2)$ tanpa menukar derajat bebas.

Buku teks juga menyebut bahwa distribusi $F$ adalah dasar analisis variansi untuk membandingkan lebih dari dua rataan; materi itu di luar cakupan UAS ini.

## Peta Pemilihan Statistik dan Tabel

Langkah pertama setiap soal adalah mengenali **statistik apa yang ditanyakan** dan **apa yang diketahui**. Tabel berikut merangkum seluruh materi:

| Ditanya tentang | Diketahui/syarat | Statistik | Derajat bebas | Tabel | Arah luas tabel |
|---|---|---|---|---|---|
| $\bar X$ | $\sigma$ diketahui; populasi normal atau $n \ge 30$ | $Z = \dfrac{\bar X - \mu}{\sigma/\sqrt n}$ | — | A.3 | kiri |
| $\bar X_1 - \bar X_2$ | $\sigma_1, \sigma_2$ diketahui; sampel bebas | $Z = \dfrac{(\bar X_1-\bar X_2)-(\mu_1-\mu_2)}{\sqrt{\sigma_1^2/n_1+\sigma_2^2/n_2}}$ | — | A.3 | kiri |
| $\bar X$ | $\sigma$ tidak diketahui (pakai $s$); populasi normal | $T = \dfrac{\bar X - \mu}{S/\sqrt n}$ | $n-1$ | A.4 | kanan |
| $S^2$ | populasi normal | $\chi^2 = \dfrac{(n-1)S^2}{\sigma^2}$ | $n-1$ | A.5 | kanan |
| $S_1^2/S_2^2$ | dua sampel bebas, populasi normal | $F = \dfrac{S_1^2/\sigma_1^2}{S_2^2/\sigma_2^2}$ | $(n_1-1, n_2-1)$ | A.6 | kanan, hanya $\alpha$ 0.05 dan 0.01 |

Soal terkait: latihan dan soal UAS tahun lalu untuk materi ini ada pada halaman Latihan Distribusi Sampel di Question Map.
