---
title: Decision Tree Learning
---

## Algoritma ID3

Materi sebelumnya menjelaskan bentuk decision tree. Pertanyaan berikutnya adalah bagaimana pohon itu dibangun dari training example. ID3 menjawabnya dengan top-down, greedy search: algoritma memulai dari root, memilih attribute terbaik, membagi contoh menurut nilai attribute tersebut, lalu mengulang langkah yang sama pada setiap subset. Kata greedy berarti pada setiap node algoritma hanya memilih yang terbaik saat itu dan tidak meninjau ulang pilihan sebelumnya.

Slide merangkum ID3 dalam empat langkah:

1. Pilih $A$ sebagai decision attribute terbaik untuk node berikutnya.
2. Tetapkan $A$ sebagai decision attribute untuk node tersebut.
3. Untuk setiap nilai $A$, buat descendant baru dari node.
4. Urutkan training example ke leaf node sesuai nilai $A$. Bila seluruh training example sudah terklasifikasi sempurna, berhenti; bila belum, ulangi langkah 1 sampai 4 pada setiap descendant.

Agar rekursinya selalu berhenti, versi pseudocode pada slide menambahkan aturan untuk empat kondisi berikut. Kondisi diperiksa berurutan pada setiap node.

1. Bila branch tidak memiliki contoh, buat leaf berisi kelas mayoritas (plurality) dari contoh di node induk.
2. Bila semua contoh di node berkelas sama, buat leaf dengan kelas tersebut.
3. Bila attribute sudah habis tetapi kelas masih bercampur, buat leaf berisi kelas mayoritas pada node itu. Jika jumlahnya sama, slide memilih secara acak.
4. Selain itu, pilih attribute terbaik, buat branch, dan ulangi pada setiap subset.

![Alur ID3 pada satu node: kasus dasar, pemilihan attribute dengan gain terbesar, cabang, dan rekursi](diagrams/alur-id3.svg)

> [!warning] Miskonsepsi umum
> Karena memilih attribute terbaik pada setiap node, ID3 sering dianggap menghasilkan pohon terkecil. Padahal pilihan terbaik secara lokal tidak menjamin pohon yang terbaik secara global.

ID3 dasar bekerja pada attribute discrete. Attribute continuous dan missing value membutuhkan penanganan tambahan yang dibahas pada bagian Isu dalam DTL.

## Contoh: memilih attribute pada data dining out

Sebelum membahas cara memilih attribute terbaik, kita perlu merasakan mengapa pilihan itu penting. Slide memakai data keputusan makan di luar (Dine out?) dengan tiga attribute: Food quality, Service speed, dan Price range.

Pada contoh pertama, dengan 12 restoran, hasil klasifikasi hanya bergantung pada Price range: semua restoran dengan harga `Proper` berlabel `Yes`, dan semua dengan harga `Unsuitable` berlabel `No`. Satu pengujian sudah cukup, sehingga pohonnya hanya berisi satu node.

Contoh kedua mengubah data (11 restoran) sehingga Price range saja tidak lagi cukup.

| Restoran | Food quality | Service speed | Price range | Dine out? |
| --- | --- | --- | --- | --- |
| P1 | Good | Strong | Proper | Yes |
| P2 | Good | Moderate | Proper | Yes |
| P3 | Good | Moderate | Unsuitable | Yes |
| P4 | Good | Weak | Unsuitable | No |
| P5 | Average | Strong | Proper | Yes |
| P6 | Average | Moderate | Proper | Yes |
| P7 | Average | Moderate | Unsuitable | Yes |
| P8 | Average | Weak | Unsuitable | No |
| P9 | Poor | Strong | Proper | Yes |
| P10 | Poor | Moderate | Unsuitable | No |
| P11 | Poor | Weak | Proper | Yes |

Cabang `Proper` tetap murni (`Yes`), tetapi cabang `Unsuitable` bercampur. Cabang itu harus dipecah lagi, yaitu oleh Service speed, lalu untuk nilai `Moderate` oleh Food quality. Hasilnya adalah pohon pada slide: `Weak` berujung `No`, `Moderate` berujung `Yes` untuk Food quality `Good` dan `Average` tetapi `No` untuk `Poor`, dan `Strong` berujung `No (?)`.

> [!example] Contoh
> Mengapa `Strong` bertanda tanya.
> Pada cabang `Unsuitable`, tidak ada restoran dengan Service speed `Strong`, sehingga branch tersebut tidak memiliki contoh. Berdasarkan aturan pertama ID3, leaf diisi kelas mayoritas dari node induk. Node induk berisi P3, P4, P7, P8, dan P10, yaitu 3 `No` dan 2 `Yes`, sehingga leaf tersebut `No`. Tanda tanya pada slide dapat dibaca sebagai penanda bahwa prediksi ini tidak berasal dari contoh yang diamati.

Contoh ini memunculkan pertanyaan yang menjadi inti ID3: attribute mana yang sebaiknya diuji lebih dulu? Secara ideal, attribute terbaik membagi training example menjadi subset yang masing-masing berkelas sama. Ukuran yang dipakai untuk menilai hal ini adalah information gain, yang dibangun di atas konsep entropy.

## Entropy dan information gain

### Entropy

Entropy adalah ukuran impurity, yaitu seberapa campur kelas pada suatu kumpulan contoh $S$. Secara informasi, entropy adalah jumlah bit minimum yang diperlukan untuk mengodekan kelas dari anggota $S$ yang dipilih sembarang. Dengan $c$ adalah banyak kelas dan $p_i$ adalah proporsi contoh di $S$ yang berkelas $i$:

$$H(S)=-\sum_{i=1}^{c} p_i\log_2 p_i,\qquad 0\log_2 0:=0.$$

Nilai entropy mengikuti tingkat kemurnian. Sampel yang sepenuhnya homogen memiliki entropy 0 karena kelasnya sudah pasti sehingga tidak ada pesan yang perlu dikirim. Untuk dua kelas, sampel yang terbagi sama rata memiliki entropy 1 bit. Untuk $c$ kelas, entropy maksimum adalah $\log_2 c$.

![Kurva entropy dua kelas dan tiga contoh nilai entropy](diagrams/kurva-entropy.svg)

> [!example] Contoh
> Dari slide.
> Empat data berlabel Y, Y, Y, Y memiliki entropy $-\frac44\log_2\frac44-\frac04\log_2\frac04=0$. Empat data berlabel Y, N, Y, N memiliki entropy $-\frac24\log_2\frac24-\frac24\log_2\frac24=1$. Proporsi 3:1 menghasilkan entropy sekitar 0,81, dan proporsi 2:4 sekitar 0,92; semakin timpang proporsinya, semakin rendah entropy-nya.

### Information gain

Entropy menilai satu kumpulan contoh, sedangkan kita ingin menilai attribute. Information gain $Gain(S,A)$ mengukur penurunan entropy yang diharapkan setelah $S$ dibagi menurut nilai attribute $A$. Entropy cabang-cabangnya dirata-ratakan dengan bobot ukuran cabang, lalu dikurangkan dari entropy awal:

$$Gain(S,A)=H(S)-\sum_{v\in Values(A)}\frac{|S_v|}{|S|}H(S_v).$$

Attribute terbaik pada sebuah node adalah attribute dengan $Gain(S,A)$ terbesar, dengan $S$ adalah contoh yang tiba di node tersebut.

> [!warning] Miskonsepsi umum
> Ada dua kekeliruan yang sering muncul. Pertama, entropy cabang dirata-ratakan tanpa bobot; padahal cabang yang memuat lebih banyak contoh harus berpengaruh lebih besar. Kedua, gain yang besar pada training data dianggap menjamin hasil baik pada data baru; padahal gain hanya diukur pada training data.

## Contoh: membangun pohon Play Tennis

Sekarang kita terapkan rumus tersebut pada data Play Tennis (14 contoh: 9 `Yes`, 5 `No`) yang menjadi asal pohon pada slide. Entropy awalnya adalah $H(S)=H(9/14,5/14)\approx0{,}940$.

Untuk Outlook, cabangnya adalah Sunny (2 `Yes`, 3 `No`), Overcast (4, 0), dan Rain (3, 2). Maka $H(Sunny)=H(Rain)\approx0{,}971$ dan $H(Overcast)=0$, sehingga:

$$Gain(S,Outlook)=0{,}940-\frac{5}{14}(0{,}971)-\frac{4}{14}(0)-\frac{5}{14}(0{,}971)\approx0{,}247.$$

Dengan cara yang sama, slide meminta kita membandingkan semua kandidat, yaitu $\max(Gain(S,Outlook),Gain(S,Temperature),Gain(S,Humidity),Gain(S,Wind))$.

| Attribute | Gain |
| --- | --- |
| Outlook | 0,247 |
| Humidity | 0,152 |
| Wind | 0,048 |
| Temperature | 0,029 |

Outlook memiliki gain terbesar, sehingga menjadi root. Cabang Overcast sudah murni (`Yes`), jadi menjadi leaf. Cabang Sunny dan Rain masih bercampur, sehingga prosesnya diulang pada subset masing-masing. Pada subset Sunny (5 contoh), gain Temperature sekitar 0,571, Humidity sekitar 0,971, dan Wind sekitar 0,020, sehingga Humidity dipilih. Pada subset Rain, Wind memisahkan contoh secara murni (`Weak` berlabel `Yes`, `Strong` berlabel `No`). Hasil akhirnya adalah pohon yang sama dengan pohon pada materi sebelumnya.

![Pembagian Play Tennis oleh Outlook, entropy tiap cabang, dan gain semua attribute](diagrams/gain-outlook.svg)

> [!warning] Miskonsepsi umum
> Gain dihitung ulang pada setiap node, dan hanya menggunakan contoh di node tersebut. Nilai gain pada root tidak dapat dipakai untuk memilih attribute pada Sunny atau Rain; karena itu Humidity yang hanya bergain 0,152 pada root menjadi pilihan terbaik pada subset Sunny.

Angka gain selain Outlook pada tabel dan pada subset adalah hasil perhitungan penulis dengan data yang sama, bukan nilai yang tertulis pada slide.

[Buka demo ID3](id3-entropy-gain.js). Telusuri pembangunan pohon Play Tennis dan Dining out node demi node, lalu bandingkan kriteria gain dengan gain ratio dan coba batas kedalaman maksimum.

## Isu dalam DTL

ID3 dasar memiliki beberapa keterbatasan. Slide merangkumnya dalam lima isu: overfitting terhadap training data, penanganan attribute continuous, penanganan missing attribute value, ukuran alternatif untuk memilih attribute, dan penanganan attribute dengan biaya berbeda. Bagian-bagian berikut membahasnya dengan urutan yang sama.

![Peta lima isu DTL beserta solusi dan rumusnya](diagrams/peta-isu-dtl.svg)

## Overfitting

Isu pertama adalah overfitting. Misalkan $h$ dan $h'$ adalah dua hipotesis dari hypothesis space $H$, dengan $error_{train}$ sebagai galat pada training example dan $error_D$ sebagai galat pada seluruh distribusi data $D$. Hipotesis $h$ dikatakan overfit terhadap training data bila:

$$error_{train}(h)<error_{train}(h')\quad\text{tetapi}\quad error_D(h)>error_D(h').$$

Artinya, $h$ tampak lebih baik pada training data, tetapi justru lebih buruk pada data secara umum. Slide mengilustrasikannya dengan contoh D15, yaitu data yang mengandung noise: `Outlook = Sunny`, `Temperature = Hot`, `Humidity = Normal`, `Wind = Strong`, `PlayTennis = No`. Untuk menyesuaikan diri dengan contoh yang menyimpang tersebut, pohon harus bertambah rumit.

Overfitting dapat terjadi walaupun training example bebas noise, terutama bila setiap leaf hanya terkait dengan sedikit contoh. Menurut slide, pada sebagian besar masalah hal ini menurunkan akurasi sekitar 10 sampai 25 persen.

> [!warning] Miskonsepsi umum
> Pohon yang mengklasifikasikan seluruh training data dengan benar sering dianggap pohon terbaik. Kecocokan sempurna pada training data tidak membuktikan kinerja yang baik pada data baru; justru dapat menandakan pohon menghafal contoh, termasuk noise-nya.

## Pruning

Dua pendekatan dapat mengatasi overfitting. Pendekatan pertama adalah pre-pruning, yaitu menghentikan pertumbuhan pohon lebih awal sebelum seluruh training data terklasifikasi sempurna. Pendekatan ini lebih langsung, tetapi sulit memperkirakan secara tepat kapan harus berhenti. Pendekatan kedua adalah post-pruning, yaitu membiarkan pohon overfit lalu memangkasnya. Menurut slide, pendekatan ini lebih berhasil dalam praktik, meskipun membutuhkan langkah lebih banyak.

![Akurasi training dan validation menurut ukuran pohon, serta pre-pruning dan post-pruning](diagrams/overfitting-pruning.svg)

Kedua pendekatan membutuhkan kriteria untuk menentukan ukuran akhir pohon yang tepat. Slide menyebut tiga kriteria:

1. Memakai contoh terpisah dari training example untuk mengevaluasi hasil pemangkasan, misalnya 2/3 sebagai training set dan 1/3 sebagai validation set.
2. Memakai seluruh data untuk training, lalu melakukan uji statistik, misalnya chi-square test, untuk menilai apakah memperluas atau memangkas node memberi perbaikan.
3. Memakai ukuran kompleksitas eksplisit untuk mengodekan training example dan pohon, yang dikenal sebagai Minimum Description Length Principle.

Dua teknik post-pruning dibahas pada slide. Teknik pertama adalah reduced-error pruning, yang memerlukan pemisahan data menjadi training set dan validation set. Setiap decision node dipertimbangkan sebagai kandidat pemangkasan: node (beserta subtree di bawahnya) diganti dengan leaf berisi klasifikasi paling umum pada node tersebut. Ulangi langkah berikut selama pemangkasan belum merugikan: evaluasi dampak pemangkasan setiap node terhadap validation set, lalu secara greedy pangkas node yang paling meningkatkan akurasi validation set. Teknik ini efektif bila data tersedia cukup banyak.

> [!example] Contoh
> Buatan penulis.
> Sebuah subtree memprediksi benar 7 dari 10 contoh validation. Setelah diganti leaf kelas mayoritas, prediksi benar 8 dari 10. Karena akurasi validation tidak menurun, pemangkasan diterima. Hasil ini belum menunjukkan akurasi pada data sebenarnya, sehingga estimasi akhir tetap harus memakai test set yang terpisah.

Teknik kedua adalah rule post-pruning, yang dipakai pada C4.5 (pengembangan ID3) dan sesuai untuk data yang terbatas. Pohon ditumbuhkan hingga training data terpenuhi sebaik mungkin dan dibiarkan overfit, lalu setiap jalur dari root ke leaf diubah menjadi satu aturan. Setiap aturan kemudian disederhanakan dengan membuang precondition yang meningkatkan estimasi akurasinya, dan aturan hasil pemangkasan diurutkan menurut estimasi akurasinya untuk dipakai saat mengklasifikasikan instance berikutnya.

> [!example] Contoh
> Dari slide.
> Aturan `If Outlook = Sunny and Humidity = High then No` dapat dipangkas menjadi `If Outlook = Sunny then No` atau `If Humidity = High then No`. Versi yang dipertahankan adalah yang meningkatkan akurasi pada validation set (atau pada training set, bila memakai C4.5).

Mengubah pohon menjadi aturan memiliki tiga keuntungan menurut slide: setiap jalur yang berbeda menjadi aturan yang berbeda sehingga dapat dipangkas secara independen, tidak ada pembedaan antara pengujian di dekat root dan di dekat leaf, dan aturan lebih mudah dibaca.

[Buka demo reduced-error pruning](reduced-error-pruning.js). Pangkas pohon Play Tennis yang overfit karena D15 dengan tiga validation set buatan penulis, lalu amati kapan pemangkasan diterima atau ditolak.

## Attribute continuous

Isu kedua adalah attribute continuous. Pohon membutuhkan nilai discrete, sehingga attribute continuous $A$ diubah menjadi attribute boolean yang bernilai benar bila $A<c$ dan salah bila $A\ge c$. Pertanyaannya adalah bagaimana menentukan threshold $c$ terbaik. Jawabannya adalah menghitung information gain untuk setiap kandidat threshold.

Kandidat diperoleh dengan empat langkah: urutkan nilai attribute, cari contoh bersebelahan yang kelasnya berbeda, ambil titik tengah antara nilai-nilai tersebut sebagai kandidat, lalu hitung gain setiap kandidat dan bandingkan dengan gain attribute discrete lain.

> [!example] Contoh
> Dari slide.
> Data Temperature terurut: 40 (No), 48 (No), 60 (Yes), 72 (Yes), 80 (Yes), 90 (No). Kelas berubah antara 48 dan 60, serta antara 80 dan 90, sehingga kandidat threshold adalah $(48+60)/2=54$ dan $(80+90)/2=85$. Entropy awalnya $H(S)=1$, karena ada 3 `Yes` dan 3 `No`.
>
> - Threshold 54: `<54` berisi (0 `Yes`, 2 `No`) dan `≥54` berisi (3, 1), sehingga $Gain=1-\frac26(0)-\frac46(0{,}811)\approx0{,}459$.
> - Threshold 85: `<85` berisi (3, 2) dan `≥85` berisi (0, 1), sehingga $Gain=1-\frac56(0{,}971)-\frac16(0)\approx0{,}191$.
>
> Threshold 54 memberi gain lebih besar sehingga dipilih di antara kedua kandidat.

![Garis nilai Temperature dengan dua kandidat threshold dan gain masing-masing](diagrams/threshold-continuous.svg)

Slide lain menyebut algoritma C4.5 untuk input non-kategorikal, yang membagi data menjadi kelompok dengan nilai $\le p$ dan $>p$ untuk setiap nilai $p$, lalu memilih partisi dengan gain ratio terbesar. Selama konsisten, pemilihan batas `<` atau `≤` hanya konvensi.

[Buka demo threshold](threshold-continuous.js). Ubah daftar nilai dan kelas untuk melihat kandidat threshold dan gainnya.

## Missing value

Isu ketiga adalah missing attribute value, yaitu contoh yang nilai salah satu attribute-nya tidak tercatat. Slide memberikan tiga strategi untuk mengisinya:

1. Isi dengan nilai paling umum pada node $n$ di antara contoh lain.
2. Isi dengan nilai paling umum pada node $n$ di antara contoh yang kelasnya sama dengan contoh tersebut, $c(x)$.
3. Berikan probabilitas $p_i$ pada setiap nilai $v_i$ yang mungkin dari $A$ (dipakai pada C4.5), lalu sebarkan contoh ke setiap branch dengan bobot tersebut.

> [!example] Contoh
> Dari slide.
> Dari 10 contoh yang nilai $A$-nya diketahui, 6 bernilai $v_1$ dan 4 bernilai $v_2$. Contoh ke-11 yang nilainya hilang dikirim ke branch $v_1$ dengan bobot $p_1=6/10$ dan ke branch $v_2$ dengan bobot $p_2=4/10$. Gain dihitung hanya dari contoh yang nilainya diketahui, lalu dikalikan proporsi contoh tersebut: $Gain(S,A)=\frac{10}{11}\left(Entropy(S)-\sum proporsi\times entropy_{known}\right)$.

Strategi kedua membutuhkan kelas contoh, sehingga tidak langsung dapat dipakai untuk instance baru yang kelasnya belum diketahui. Alternatif lain adalah memperlakukan missing value (ditulis `?`) sebagai nilai tersendiri, seperti pada C4.X. Namun, cara ini tidak tepat bila penyebab hilangnya berbeda-beda.

[Buka demo missing value](missing-value.js). Sembunyikan satu nilai pada data Play Tennis, pilih satu dari tiga strategi, lalu bandingkan gain Humidity atau attribute lain dengan gain pada data lengkap.

> [!warning] Miskonsepsi umum
> Nilai hilang tidak selalu berarti hal yang sama. Kadar gula darah dapat hilang justru karena nilainya sangat tinggi atau sangat rendah. Atribut IsPregnant yang kosong untuk pasien laki-laki bermakna "tidak" (tidak berlaku), sedangkan kosong untuk perempuan berusia 25 tahun bermakna "tidak diketahui". Menyamakan keduanya sebagai satu nilai `?` dapat menyesatkan.

## Gain ratio sebagai ukuran alternatif

Isu keempat adalah kelemahan information gain pada attribute dengan banyak nilai. Attribute seperti Date (misalnya 2021_Jan_31) hampir selalu menghasilkan gain terbesar karena setiap tanggal memisahkan satu contoh secara sempurna. Namun, attribute tersebut sangat buruk untuk memprediksi data baru karena nilai tanggal baru belum pernah dilihat.

Solusi dari C4.5 adalah gain ratio, yaitu gain yang dinormalisasi dengan informasi pemisahan sehingga memperhitungkan jumlah dan ukuran branch:

$$SplitInfo(S,A)=-\sum_v \frac{|S_v|}{|S|}\log_2\frac{|S_v|}{|S|},\qquad GainRatio(S,A)=\frac{Gain(S,A)}{SplitInfo(S,A)}.$$

Attribute dengan banyak branch kecil memiliki SplitInfo besar, sehingga rasionya turun. Sebaliknya, bila SplitInfo sama dengan nol atau sangat kecil (karena $|S_i|\approx|S|$), gain ratio tidak terdefinisi atau menjadi sangat besar. Sebagai heuristik, slide menyarankan menerapkan gain ratio hanya pada attribute dengan gain di atas rata-rata.

Ringkasnya, C4.5 adalah pengembangan ID3 yang memakai gain ratio untuk mengurangi bias dan overfitting, serta mampu menangani input continuous. Namun, hal ini tidak menjamin bebas dari overfitting.

[Buka demo gain ratio dan biaya](ukuran-pemilihan-attribute.js). Tambahkan attribute Date dan ubah biaya untuk membandingkan gain, gain ratio, dan dua skor berbiaya.

## Attribute dengan biaya berbeda

Isu terakhir muncul ketika setiap attribute memiliki biaya yang berbeda. Pada diagnosis medis, misalnya, Temperature, BiopsyResult, Pulse, dan BloodTestResults memiliki biaya berbeda, baik dari sisi uang maupun kenyamanan pasien. Prinsipnya adalah memakai attribute berbiaya rendah selama memungkinkan dan memakai attribute berbiaya tinggi hanya bila diperlukan untuk klasifikasi yang andal. Karena itu, biaya diperhitungkan saat menghitung gain setiap attribute.

Slide menunjukkan dua contoh skor, dengan $w\in[0,1]$ mengatur seberapa penting biaya:

$$\frac{Gain(S,A)^2}{Cost(A)}\qquad\text{dan}\qquad\frac{2^{Gain(S,A)}-1}{(Cost(A)+1)^w}.$$

Rumus pertama mensyaratkan $Cost(A)>0$, sedangkan rumus kedua tetap terdefinisi bila biaya tidak negatif. Kedua skor tersebut adalah alternatif pemilihan attribute, bukan definisi information gain standar.
