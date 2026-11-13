# IBU GURU — Character Bible (Desain Keluarga v1.1)

## §0 Status dan aturan prioritas
- Status: **Desain v1.1**, disetujui pemilik proyek. Guru di sekolah Rexlox (bukan anggota keluarga).
- Acuan gambar:
  - `references/characters/character-sheet-v1.1.png`: lembar karakter v1.1 (arah desain).
  - `references/characters/ibu_guru-concept.svg` / `.png`: konsep tampak depan versi SVG.
- Urutan prioritas: **teks bible ini → konsep SVG → lembar v1.1.** Jangan menyalin detail dari lembar v1.1 yang tidak tertulis di sini.
- Badan, rig, gaya render, ekspresi, dan kedip memakai sistem Rexlox (`REXLOX_CHARACTER_BIBLE.md` §3 dan §6, `CHARACTER_SYSTEM.md`). Outline wajib memakai token dari `src/style/tokens.ts`.
- Detail bertanda **BELUM DITENTUKAN** tidak boleh dikarang.

## §1 Bagian tubuh
- **Kulit:** kuning langsat (lebih terang dan lebih hangat dari kuning keluarga Rexlox).
- **Rambut:** cokelat tua, **sanggul bulat** di puncak kepala dengan **ikat rambut pink**, poni menyapu ke samping, rambut samping turun sampai setinggi mulut.
- **Wajah:**
  - Alis cokelat tua tebal, miring turun ke tengah (kesan tegas).
  - Mata sama dengan Rexlox Style Pass v2, ditambah **satu bulu mata** di sudut luar tiap mata.
  - **Kacamata kotak merah** berbingkai tebal, lensa hampir bening.
- **Pakaian atas:** **kemeja batik cokelat keemasan lengan panjang**, kerah kemeja, deretan 4 kancing emas, **papan nama hitam** di dada sisi kiri gambar.
  - Motif batik: motif sederhana berulang berwarna cokelat tua dan emas. Motif ini buatan sendiri dan tidak meniru motif batik tertentu.
- **Lengan:** batik sampai tangan. Tangan kuning langsat.
- **Bawahan:** rok hitam selutut berbentuk trapesium. Kaki bawah kuning langsat.
- **Sepatu:** cokelat tua.
- **Properti khas:** tongkat penunjuk kuning (lihat §7).

## §2 Proporsi (H = lebar kepala = 250 unit)
Sama dengan Rexlox Style Pass v2.

| Bagian | Lebar | Tinggi |
|---|---|---|
| Kepala | 1.00H | ≈0.98H |
| Sanggul | diameter ≈0.37H | — |
| Torso | ≈1.04H (260) | ≈0.95H (238) |
| Lengan (termasuk tangan) | ≈0.44H (110) | ≈0.98H (245) |
| Kaki (masing-masing, termasuk sepatu) | ≈0.52H (130) | ≈0.67H (168) |
| Rok | ≈1.04H di atas, ≈1.14H di bawah | ≈0.42H |
| Sepatu (bagian dari kaki) | lebar kaki − 8 (122) | ≈0.17H (42), termasuk dalam tinggi kaki |

Kaki diukur **termasuk sepatu** (konvensi sistem, sama seperti Rexlox). Tinggi sepatu adalah bagian dari panjang kaki, bukan tambahan. Lebar sepatu = lebar kaki − 8 (konvensi sistem). Rok menutupi persentase yang sama dari panjang kaki ini.

## §3 Palet

| Elemen | Dasar | Bayangan | Kilap |
|---|---|---|---|
| Kulit | #F2C08A | #D9A06B | #FADBB3 |
| Rambut | #6B4026 | #4E2D19 | #93613E |
| Alis | #4E2D19 (= bayangan rambut), tebal 12. Konsep SVG menggambar alis dengan warna outline; itu kesalahan gambar konsep, jangan ditiru. | — | — |
| Ikat rambut | #F06BB4 | — | — |
| Kacamata | #E0322F | — | — |
| Batik | #C7832E | #9E6420 | #E7AE5E |
| Motif batik | #6B3F14 (85%), #EDB55A | — | — |
| Kerah | #9E6420 | — | — |
| Kancing | #F2C14E | — | — |
| Papan nama | #1E1B2E, garis #FFFFFF | — | — |
| Rok | #2E252B | #1C161A | #4C4148 |
| Sepatu | #5C3A22 | #3E2616 | — |
| Tongkat penunjuk | BELUM DITENTUKAN (kuning) | — | — |

## §4 Tampak depan
Berdiri tegak, kedua lengan turun dan sedikit terbuka (±6°), kaki rapat, bayangan elips di lantai. Tongkat penunjuk tidak dipegang di pose acuan.

## §5 Ekspresi
- Memakai 5 ekspresi dan kedip dari sistem Rexlox.
- **Senang khas Ibu Guru:** mata terbuka, senyum tipis melengkung.
- Ekspresi yang paling sering dipakai: Marah (tegur murid) dan Kaget. Di lembar v1.1 ia muncul dengan efek garis kejut merah, tapi efek itu belum ada di sistem (lihat §7).
- Kacamata dan sanggul ikut grup kepala.

## §6 Kepribadian dan peran
- Guru di sekolah Rexlox. Tegas tapi adil, gampang kaget dengan kelakuan murid.

## §7 BELUM DITENTUKAN
1. Nama di nametag dan tulisan di papan nama.
2. Tampak samping dan belakang (turnaround di lembar v1.1 hanya gambaran kasar).
3. Tongkat penunjuk: ukuran, warna pasti, dan cara memegang.
4. Efek garis kejut merah (FX baru) untuk Kaget dan Marah.
5. Suara dan gaya bicara.
