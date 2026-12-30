# REXLOX — Character Bible

Dokumen ini menetapkan desain resmi **Rexlox**, karakter utama permanen semua episode REXLOX.
Semua animasi wajib mengikuti dokumen ini.

**Sumber kebenaran utama:** [`references/rexlox-master.png`](references/rexlox-master.png)

---

## 0. Aturan Utama (Wajib)

1. **Gambar master `references/rexlox-master.png` adalah sumber kebenaran utama desain Rexlox.**
   - Gambar master berlaku di atas teks dokumen ini. Kalau ada perbedaan, ikuti gambar master, lalu perbarui dokumen ini.
   - **Pengecualian yang disetujui (Style Pass v2, 13 November 2026):** proporsi torso, lengan, dan kaki (§2) serta ukuran dan arah pupil (§1, §6) **sengaja berbeda dari gambar master** dan mengikuti dokumen ini. Untuk keempat hal ini, dokumen ini yang berlaku. Untuk semua hal lain, gambar master tetap berlaku.
   - Gambar master **tidak boleh ditafsirkan ulang secara bebas**. Jangan mengganti gaya, menambah detail, atau "memperbaiki" desainnya.
   - Detail yang tidak terlihat jelas di gambar master ditandai **BELUM DITENTUKAN**. Detail seperti itu tidak boleh dikarang. Minta konfirmasi atau referensi tambahan dulu.
2. **Rexlox adalah satu-satunya karakter utama permanen.** Jangan membuat karakter utama baru atau versi alternatif Rexlox.
3. **Desain master tidak boleh diubah.** Bentuk, warna, proporsi, dan aksesori tetap sama di setiap episode dan setiap scene.
   - **Pengecualian: kostum mengikuti tema** (keputusan pemilik, 29 Desember 2026). Ciri tetap Rexlox hanya **goggles biru** dan **rambut hitam runcing** (bentuk dan warnanya mengikuti dokumen ini), ditambah gaya wajah §1 dan §6. **Warna kulit, baju, celana, dan sepatu mengikuti tema episode** (contoh: jaket seragam di episode akademi). Dalam satu episode kostumnya tetap sama di setiap scene. Logo "R" **tidak dipakai** pada kostum tema (keputusan pemilik, 30 Desember 2026).
4. Gaya visual **2D SVG, blocky ala Roblox R6**, dengan outline gelap tegas. Tidak memakai gambar AI dan tidak memakai anatomi manusia realistis.
   - **Pengecualian: Gaya 3D** (keputusan pemilik, 5 Desember 2026). Di episode bergaya 3D ([`STYLE_3D.md`](STYLE_3D.md)), Rexlox digambar sebagai **model 3D** (§9). Desainnya tetap sama: warna, proporsi, tampak depan, dan aksesori mengikuti dokumen ini. Yang berbeda hanya cara render: cahaya dan bayangan lembut, tanpa outline.
5. Semua bagian tubuh harus selalu ada dan konsisten, kecuali naskah secara eksplisit meminta sebaliknya.

### Catatan tentang gambar master
- Resolusinya kecil (**124x150 px**). Ukuran dan warna di dokumen ini adalah **hasil pengukuran perkiraan**, dengan toleransi sekitar ±1–2 px pada gambar asli.
- Gambar master hanya memperlihatkan **tampak depan**, **satu ekspresi (senang/tersenyum)**, dan **satu pose** (lengan kanan karakter, yang ada di sisi kiri gambar, turun; lengan kiri karakter terangkat melambai).
  - Sudut lengan pada pose master (**perkiraan**): lengan kanan karakter miring sekitar 6° ke luar dari posisi tegak lurus ke bawah; lengan kiri karakter terangkat sekitar 57° dari posisi turun (kira-kira 33° di bawah garis horizontal).
- Latar belakang gambar (ruangan, lantai/platform ungu) **bukan bagian dari karakter**.

---

## 1. Detail Desain (sesuai gambar master)

### Kepala
- Kotak kuning berbentuk **persegi panjang dengan sudut membulat**. Sudut bawah cukup membulat.
- Lebar torso **sedikit lebih besar** dari lebar kepala (≈1.04H, lihat §2). *(Pengecualian §0.1: di gambar master kepala sedikit lebih lebar.)*
- Bagian atas kepala tertutup rambut, sehingga **bentuk puncak kepala BELUM DITENTUKAN**.
- Tidak ada leher. Kepala langsung menempel di atas hoodie.

### Wajah (ekspresi default: senang)
- **Mata:** dua mata besar berbentuk oval putih (sedikit lebih tinggi daripada lebarnya) dengan outline hitam, pupil hitam **bulat dan besar**, dan satu titik highlight putih di kanan atas pupil. Pupil **menatap lurus ke depan** (berada di tengah mata). *(Pengecualian §0.1: di gambar master pupil lebih kecil dan melirik ke atas.)*
  - Ukuran: mata ≈0.25H lebar × ≈0.30H tinggi (**perkiraan dari master**); diameter pupil ≈0.18H (sekitar 72% lebar mata) dan diameter titik highlight ≈0.04H (**keputusan desain Style Pass v2**).
- **Alis:** hitam tebal, **hampir lurus** (lengkungnya sangat tipis), tepat di bawah cincin lensa goggles dan tepat di atas mata.
- **Mulut:** satu garis senyum melengkung tipis berwarna hitam.
- Hidung, telinga, dan pipi: tidak terlihat (tidak ada).

### Rambut
- Hitam (sedikit kebiruan/keunguan gelap), **runcing mengarah ke atas**. Sekitar 5–6 spike terlihat dari depan, dengan spike tengah yang paling tinggi.
- Rambut menutupi bagian atas kepala dan turun sedikit di sisi kiri-kanan sampai sejajar goggles.
- Ada kilap/highlight gelap kebiruan yang **samar** di dalam rambut. Kilapnya tidak membentuk garis tegas.
- Bentuk rambut dari samping dan belakang: **BELUM DITENTUKAN**.

### Goggles
- Dipakai **di dahi**, di atas alis dan di batas bawah rambut, bukan di depan mata.
- **Strap/band biru tua** melintang horizontal di depan kepala, dengan **blok biru lebih terang** di ujung kiri, di antara kedua lensa, dan di ujung kanan.
- **Dua lensa bundar** biru muda/cyan dengan highlight putih. Susunannya dari luar ke dalam: outline gelap, **cincin bingkai abu-abu keperakan**, garis gelap tipis, lalu lensa cyan.
- Kelanjutan strap ke samping dan belakang kepala: **BELUM DITENTUKAN**.

### Hoodie
- Biru, dengan sisi kiri gambar lebih terang dan sisi kanan lebih gelap (shading dua sisi).
- **Kerah/garis leher** gelap tepat di bawah dagu.
- **Dua tali hoodie putih** tipis yang menggantung vertikal di kiri dan kanan logo, dengan ujung berupa titik bulat kecil.
- **Kantong kanguru** berbentuk trapesium biru lebih tua di bagian bawah depan.
- **Logo "R"** putih, besar, dengan huruf tebal bergaya blok dan outline gelap. Posisinya tegak (tidak miring) di tengah dada, sedikit di atas kantong.
- Lengan hoodie panjang, biru, dengan highlight vertikal lebih terang.
- Tudung (hood) di belakang kepala: **tidak terlihat, BELUM DITENTUKAN**.
- Bentuk persis huruf R dan jenis font-nya: **BELUM DITENTUKAN** secara presisi (perlu referensi resolusi lebih tinggi).

### Tangan
- **Balok kuning** dengan sudut membulat di ujung lengan, tanpa jari.
- Warnanya sama dengan warna kepala.

### Celana
- Hitam, berbentuk dua balok kaki dengan celah/garis pemisah di tengah.
- Ada garis highlight abu-abu vertikal di sisi kiri tiap kaki.
- Ada **gesper kecil** abu-abu terang di tengah atas celana (dekat pinggang). Bentuk dan ukurannya mengikuti detail di gambar master (balok kecil vertikal). Gesper adalah bagian pinggul, jadi **tidak ikut bergerak bersama kaki**. *(Keputusan desain Style Pass v2.)*

### Sepatu
- **Putih**, berupa pita/balok pendek di ujung bawah tiap kaki, selebar kaki.
- Dari depan tidak terlihat ujung sepatu (toe) yang menonjol.
- Detail sol, tali sepatu, dan bentuk sepatu dari samping: **BELUM DITENTUKAN**.

### Outline
- Semua bagian memakai **outline gelap (hampir hitam/biru tua)** yang tegas dan rata.
- Tebalnya sekitar 1–1.5 px pada gambar 124x150, atau kira-kira **3% dari lebar kepala**.
- Ada garis gelap pemisah antara kepala dan hoodie, antara lengan dan torso, dan antara hoodie dan celana.

---

## 2. Proporsi (diukur dari gambar master)

Satuan **H = lebar kepala**. Pada gambar master, 1H ≈ 42 px.

**Semua angka di tabel ini perkiraan**, hasil pengukuran gambar master 124x150 px (toleransi ±1–2 px ≈ ±0.03–0.05H), bukan spesifikasi final.

| Bagian | Lebar | Tinggi | Catatan |
|---|---|---|---|
| Rambut + goggles (puncak spike sampai bawah band goggles) | ≈1.0H | ≈0.57H | Spike tengah tertinggi |
| Kepala bagian wajah (bawah goggles sampai dagu) | 1.0H | ≈0.74H | Tinggi total kepala tertutup rambut |
| Torso (hoodie) | **≈1.04H** (Style Pass v2) | ≈0.93H | Sedikit lebih lebar dari kepala |
| Lengan (termasuk tangan) | **≈0.44H** (Style Pass v2) | ≈0.98H | Kurang lebih sepanjang torso; menempel ke bahu tanpa celah |
| Telapak tangan | **≈0.44H** (Style Pass v2) | ≈0.29H | Balok kuning, selebar lengan |
| Kaki/celana (masing-masing, termasuk sepatu) | **≈0.52H** (Style Pass v2) | **≈0.67H** (Style Pass v2) | Dua kaki ≈ selebar torso |
| Sepatu | **≈0.52H** | **≈0.17H** | Bagian bawah kaki |

- **Tinggi total** ≈ 2.9H (puncak rambut sampai bawah sepatu).
- **Pembagian tinggi:** kepala termasuk rambut ≈ 45%, torso ≈ 32%, kaki ≈ 23%.
- Angka bertanda "Style Pass v2" adalah **keputusan desain yang disetujui** (pengecualian §0.1), bukan hasil ukur dari gambar master. Kesan keseluruhannya lebih gemuk dan pendek, sesuai siluet R6 di referensi gaya.
- Kesan keseluruhan: **pendek, blocky, kepala besar**, bukan proporsi manusia realistis.
- Saat diskalakan di frame 1080x1920, **perbandingan di atas harus tetap**. Ukuran absolut dalam piksel menyesuaikan kebutuhan scene.

---

## 3. Palet Warna (sampel dari gambar master)

Warna diambil dari piksel dominan di gambar master. Karena gambarnya kecil dan terkompresi, nilainya bisa bergeser sedikit. **Semua kode warna di tabel ini perkiraan hasil sampling, bukan spesifikasi final.**

| Elemen | Warna utama | Terang / bayangan | Status |
|---|---|---|---|
| Kulit (kepala, tangan) | `#F8D038` | bayangan ≈ `#EDB529` | Perkiraan (sampel) |
| Rambut | `#181020` | highlight ≈ `#29353A` | Perkiraan (sampel) |
| Goggles: strap (dasar) | ≈ `#183070` | segmen terang ≈ `#2F4FC0` (sampel `#294FC0` / `#3B4DB2`) | Perkiraan (sampel) |
| Goggles: cincin bingkai lensa | abu-abu keperakan ≈ `#737E84` | — (sampel `#778187` / `#717164` / `#616E74`) | Perkiraan (sampel) |
| Goggles: lensa | `#38C8E8` | highlight ≈ `#A8F0F8` | Perkiraan (sampel) |
| Hoodie (mid) | `#2865E8` | terang ≈ `#5888F8`, gelap ≈ `#2050D0` | Perkiraan (sampel) |
| Kerah hoodie | ≈ `#1B46B7` | — | Perkiraan (sampel) |
| Kantong kanguru | `#1048B0` | — | Perkiraan (sampel) |
| Tali hoodie, logo "R" | `#FFFFFF` | — | Perkiraan (sampel) |
| Celana | `#181820` | highlight abu-abu ≈ `#737279`; gesper ≈ `#949199` | Perkiraan (sampel) |
| Sepatu | `#F8F8F8` | — | Perkiraan (sampel) |
| Mata (putih) | `#FFFFFF` | — | Perkiraan |
| Pupil, alis, mulut | hitam ≈ `#0F121C` | — | Perkiraan (sampel) |
| Outline | hitam/biru sangat tua ≈ `#0F121C` | — | Perkiraan |

- Shading bersifat **flat (cel shading)**: satu warna utama ditambah satu tingkat terang/gelap.

### Palet bayangan dan kilap resmi (Style Pass v2)

Warna bayangan dan kilap yang dipakai komponen ([`src/style/tokens.ts`](src/style/tokens.ts)). Yang bertanda "turunan" **tidak disampling dari gambar master**; warnanya dibuat satu tingkat lebih gelap atau lebih terang dari warna dasarnya dan **ditetapkan sebagai palet resmi Style Pass v2**.

| Elemen | Warna dasar | Bayangan cel | Kilap | Asal bayangan / kilap |
|---|---|---|---|---|
| Kulit (kepala, tangan) | `#F8D038` | `#EDB529` | `#FCE68C` | bayangan: sampel master; kilap: turunan |
| Rambut | `#181020` | `#0B0812` | `#29353A` | bayangan: turunan; kilap: sampel master |
| Goggles: strap | `#183070` | — (tidak ada bayangan, sesuai master) | segmen `#2F4FC0` | sampel master |
| Goggles: cincin bingkai lensa | `#737E84` | `#5A646A` | — | turunan |
| Goggles: lensa | `#38C8E8` | `#22A3C4` | `#A8F0F8` | bayangan: turunan; kilap: sampel master |
| Hoodie (torso, lengan) | `#2865E8` | `#2050D0` | `#5888F8` | sampel master |
| Kerah hoodie | `#1B46B7` | — | — | sampel master |
| Kantong kanguru | `#1048B0` | `#0B3A93` | — | turunan |
| Celana | `#181820` | `#0C0C11` | `#737279` | bayangan: turunan; kilap: sampel master |
| Sepatu | `#F8F8F8` | `#CDD5E0` | — | turunan |
| Bayangan lantai | `#0F121C`, opasitas 18% | — | — | turunan (bukan bagian karakter) |
| Kelopak mata (kedip, ekspresi) | `#F8D038` (kulit) | `#EDB529` | — | sama dengan kulit; garis tepi `#0F121C` tebal 4 unit |
| Bagian dalam mulut (Kaget) | `#3A1424` | — | — | Style Pass v2, keputusan desain |
| Gigi (Marah) | `#FFFFFF` | `#CDD5E0` | — | Style Pass v2, keputusan desain |
| FX: air mata (Sedih) | `#9BE3F7` | `#52BCE3` | `#FFFFFF` | Style Pass v2, keputusan desain |
| FX: urat marah (Marah) | `#E5384B` | `#B3203A` | — | Style Pass v2, keputusan desain |
| FX: tanda tanya (Penasaran) | `#E5384B` | `#B3203A` | — | Desain Keluarga v1.1, sama dengan urat marah |

### Aturan gaya render (Style Pass v2)

Aturan ini mengatur **cara menggambar**, bukan desain karakter. Acuan gayanya `references/style/style_reference.png`.

- **Outline:** `#0F121C`, tebal seragam 8 unit (≈3.2% lebar kepala) untuk siluet setiap bagian tubuh dan 6 unit untuk detail dalam (mata, mulut, logo, kantong). Sambungan dan ujung garis membulat (round).
- **Cahaya dari kiri atas.** Setiap bagian tubuh digambar 3 lapis: warna dasar, **satu** bayangan cel tegas di sisi kanan dan/atau bawah, lalu outline.
- **Kilap:** setiap balok **boleh** punya **satu** pita kilap tegas di sisi terang (kiri), berbentuk pita membulat. Pita kilap tidak menambah bentuk baru pada siluet.
- **Bayangan kepala** jatuh ke bagian atas hoodie. **Bayangan elips di lantai** ada di bawah kaki dan tetap di lantai saat karakter bergerak.
- **Dilarang:** titik bintang/sparkle, garis efek, tekstur, atau detail lain yang tidak ada di gambar master.
  - **Pengecualian resmi (FxLayer, Style Pass v2):** efek ekspresi yang tertulis di §6, yaitu **satu tetes air mata** (Sedih), **simbol urat marah** (Marah), dan **tanda tanya merah** (Penasaran). Efek lain tetap dilarang.
- **Kode warna final: perlu dikonfirmasi** dengan file master beresolusi lebih tinggi atau dengan kode warna resmi, kalau ada.

---

## 4. Tampak Depan

Mengikuti gambar master secara langsung (lihat `references/rexlox-master.png`). Urutan dari atas ke bawah:

1. Rambut hitam runcing ke atas
2. Band goggles biru tua bersegmen dengan dua lensa bundar cyan bercincin abu-abu
3. Alis hitam tebal, mata besar putih dengan pupil hitam besar yang menatap lurus, mulut senyum
4. Kepala kuning dengan sudut membulat dan tanpa leher
5. Hoodie biru: kerah gelap, dua tali putih, logo "R" putih besar, dan kantong kanguru biru tua
6. Lengan biru dengan tangan balok kuning di kedua sisi
7. Celana hitam dua kaki dengan highlight abu-abu
8. Sepatu putih

---

## 5. Tampak Samping (Profil)

**BELUM DITENTUKAN.** Gambar master tidak memperlihatkan tampak samping.

Yang masih belum diketahui: kedalaman kepala dan torso, bentuk rambut dari samping, strap goggles di samping, tudung hoodie, dan bentuk sepatu dari samping.
**Jangan membuat tampak samping, 3/4, atau belakang sebelum ada referensi tambahan atau konfirmasi.**

---

## 6. Ekspresi Wajah

Gaya wajah resmi mengikuti gambar master: **mata oval putih besar dengan pupil hitam dan highlight, alis hitam tebal, mulut garis hitam**. Bentuk kepala tidak berubah. Hanya fitur wajah yang berubah.

| Ekspresi | Status |
|---|---|
| **Senang** | **Ditentukan** oleh gambar master, dengan pupil sesuai §1 (Style Pass v2): senyum tipis melengkung, alis tebal hampir lurus, mata terbuka lebar dengan pupil besar yang menatap lurus |
| **Sedih** | **Ditentukan** (Style Pass v2, keputusan desain): alis ujung dalam naik miring ke tengah; kelopak atas turun sedikit, pupil agak ke bawah; mulut melengkung ke bawah; FX: satu tetes air mata biru muda di sudut bawah mata |
| **Kaget** | **Ditentukan** (Style Pass v2, keputusan desain): alis naik tinggi melengkung; mata membesar ±1.2×, pupil mengecil ke ≈0.12H; mulut oval "O" terbuka dengan bagian dalam gelap; FX: tidak ada |
| **Marah** | **Ditentukan** (Style Pass v2, keputusan desain): alis turun tajam ke tengah (bentuk V); kelopak atas datar menutup sepertiga atas mata, pupil lurus; mulut gigi terkatup (persegi putih dengan garis tengah); FX: simbol urat marah merah di sudut atas dahi |
| **Tekad** | **Ditentukan** (Style Pass v2, keputusan desain): alis sedikit turun ke tengah (lebih ringan dari Marah); mata sedikit menyipit (kelopak bawah naik), pupil lurus; mulut senyum miring ke satu sisi; FX: tidak ada |
| **Penasaran** | **Ditentukan** (Desain Keluarga v1.1, `characters/ADIK.md` §5; **untuk sekarang hanya dipakai Adik**): satu alis naik (kanan gambar), satu turun miring; mata terbuka, pupil melirik ke atas samping ke arah alis yang naik; mulut kecil miring ke satu sisi; FX: tanda tanya merah di kanan atas kepala, dekat pita. Pose tangan di dagu bukan bagian ekspresi dan BELUM DITENTUKAN |

Ekspresi lain di luar tabel ini **tidak boleh dikarang bebas**. Setiap ekspresi memakai komponen wajah yang sama (bentuk mata, pupil, alis, dan mulut dari master); hanya posisi, ukuran, atau lengkungannya yang diubah, ditambah kelopak dan efek yang tertulis di atas. Warna kelopak, bagian dalam mulut, gigi, dan efek ada di §3.

### Keputusan posisi resmi (Style Pass v2)

- **Air mata (Sedih):** di **mata kanan karakter** (sisi kiri gambar), di sudut bawah luar mata.
- **Urat marah (Marah):** di **sudut kanan atas dahi** (sisi kanan gambar).
- **Senyum miring (Tekad):** ujung senyum **naik ke sisi kanan gambar**.
- **Penasaran:** alis yang naik, arah lirikan pupil, dan ujung mulut yang lebih tinggi semuanya di **sisi kanan gambar**. Tanda tanya di **kanan atas kepala**, dekat pita Adik.
- **Alis Kaget tetap di bawah goggles.** Lensa goggles berada tepat di atas mata, jadi alis tidak boleh naik sampai tertutup atau menimpa goggles. Kesan kaget dibuat lewat **lengkung alis yang kuat** dan **mata yang membesar** (±1.2×).

### Kedip

- Kelopak **berwarna kulit** (warna kulit + bayangan dari §3) turun menutupi putih mata, dengan **garis lengkung tipis** di tepi bawahnya.
- **Setengah kedip diperbolehkan.**
- Kedip singkat dipakai sebagai transisi saat ganti ekspresi.

---

## 7. Konsistensi per Episode

- Gunakan **satu komponen SVG master** untuk Rexlox yang dipakai ulang di semua episode, dibuat berdasarkan gambar master. Jangan menggambar ulang karakter per episode.
  - Komponen master: [`src/characters/Rexlox.tsx`](src/characters/Rexlox.tsx) (tampak depan, pose master). Ekspresi §6 dipilih lewat prop `expression` (wajah: [`src/characters/base/face/`](src/characters/base/face/)). Data desainnya ada di preset [`src/characters/presets/rexlox.ts`](src/characters/presets/rexlox.ts), digambar oleh badan R6 bersama ([`CHARACTER_SYSTEM.md`](CHARACTER_SYSTEM.md)).
- Variasi yang diizinkan: pose, ekspresi yang sudah ditentukan, skala, dan rotasi anggota tubuh untuk animasi.
- Variasi yang **tidak diizinkan**: mengganti warna, mengganti bentuk rambut, melepas goggles, mengganti hoodie/logo, mengubah proporsi, atau menambah aksesori permanen.
- Properti/kostum sementara yang diminta naskah boleh ditambahkan sebagai **lapisan terpisah**, dan desain dasar di bawahnya tetap utuh.

---

## 9. Rexlox 3D (Gaya 3D)

**Disetujui pemilik, 5 Desember 2026**, lewat tes 10 detik "Jangan Menoleh". Model: [`episodes/_TEMPLATE_3D/src/three/rexlox3d.ts`](episodes/_TEMPLATE_3D/src/three/rexlox3d.ts). Satuan H = lebar kepala = 1 unit.

Untuk **gaya 3D saja**, keputusan di bawah ini menjawab beberapa butir BELUM DITENTUKAN (§8). Untuk gaya 2D, butir-butir itu tetap belum ditentukan.

| Bagian | Bentuk 3D |
|---|---|
| Kepala | Balok kuning bersudut membulat, 1,0 × 0,95 × 0,92 H (lebar × tinggi × kedalaman), radius sudut 0,2 |
| Puncak kepala, rambut samping & belakang | Topi rambut hitam 1,06 × 0,3 × 0,98 H di atas kepala, dua sisi rambut turun sampai goggles, dan **±13 spike kerucut** dalam tiga baris (depan, tengah, belakang). Spike tengah paling tinggi (±0,62 H), condong sedikit ke luar |
| Strap goggles | Melingkar penuh di sekeliling kepala setinggi 0,13 H, dengan tiga segmen biru terang di depan |
| Lensa goggles | Silinder: cincin abu-abu keperakan (r 0,165 H) dan lensa cyan mengilap (r 0,12 H) dengan titik highlight |
| Torso | 1,04 × 0,93 × 0,52 H. Kerah, tali, kantong kanguru, dan logo "R" sebagai decal di depan. Belakang polos biru. **Tanpa tudung** |
| Lengan | 0,44 × 0,69 × 0,44 H biru, ditambah tangan kuning 0,43 × 0,3 × 0,43 H, berporos di bahu |
| Kaki | 0,5 × 0,5 × 0,5 H hitam, ditambah sepatu putih 0,51 × 0,17 × 0,54 H (sedikit menonjol ke depan), berporos di pinggul |
| Wajah | Decal datar di depan kepala: mata, alis, mulut, dan keringat sesuai §1 dan §6. Ekspresi 3D yang tersedia: senang, datar/curiga, kaget, dan melirik |
| Material | Plastik halus (roughness 0,45–0,7), tanpa outline |

### 9.1 Revisi 6 Desember 2026 (keputusan pemilik, berlaku mulai episode setelah EP009)
Pengecualian §0.1 yang disetujui: **"pokoknya terlihat Roblox"**.

| Bagian | Bentuk baru |
|---|---|
| Kepala | **Silinder kepala Roblox klasik**: radius 0,5 H, tinggi 0,95 H, tepi atas dan bawah membulat (bevel 0,16 H). Menggantikan balok |
| Wajah | Decal **melengkung** mengikuti silinder (radius 0,503 H), tidak lagi bidang datar |
| Rambut | Topi rambut silinder r 0,535 H, rambut samping melengkung, dan **rambut menutup seluruh belakang kepala** (r 0,545 H, y 0,29–0,91 H) dengan 6 ujung spike menggantung di tengkuk. Spike atas tetap ±13 |
| Strap goggles | Melingkar penuh **di atas rambut** (r 0,56 H), terlihat dari samping dan belakang. Tiga segmen biru terang di depan dan kedua sisi |
| Lensa goggles | Menempel di strap, mengikuti lengkung kepala |
| Tudung hoodie | **Ada**: tudung biru terlipat di punggung atas (0,78 × 0,34 × 0,22 H) |

Tokoh lain (keluarga) memakai kepala silinder. NPC boleh **campuran silinder dan balok** supaya bervariasi (`Spec.head: 'cyl' | 'box'`). EP009 tetap memakai bentuk lama.

---

## 8. Daftar BELUM DITENTUKAN (perlu konfirmasi)

> Untuk gaya 3D, butir 1–4, 8, dan 9 sudah dijawab oleh §9.

1. Bentuk puncak kepala (tertutup rambut)
2. Rambut dari samping dan belakang
3. Kelanjutan strap goggles di samping/belakang kepala
4. Tudung hoodie (ada atau tidak, dan bentuknya)
5. Bentuk presisi dan font huruf "R"
6. *(Selesai, Style Pass v2)* Detail kecil abu-abu di tengah atas celana: **gesper kecil** (§1)
7. Warna final highlight celana (sementara memakai sampel perkiraan ≈ `#737279`)
8. Detail sepatu (sol, tali, bentuk samping)
9. Tampak samping, 3/4, dan belakang
10. *(Selesai, Style Pass v2)* Ekspresi sedih, kaget, marah, dan tekad (§6)
11. Kode warna final (sampel sekarang dari gambar 124x150 yang terkompresi, termasuk cincin lensa abu-abu dan segmen strap goggles)
12. Ukuran dan proporsi final (angka sekarang hasil ukur perkiraan dari gambar 124x150, kecuali angka Style Pass v2 yang merupakan keputusan desain)
13. Pose tangan di dagu untuk Penasaran (Adik)
