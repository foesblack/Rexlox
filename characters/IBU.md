# IBU — Character Bible (Desain Keluarga v1.1)

## §0 Status dan aturan prioritas
- Status: **Desain v1.1**, disetujui pemilik proyek.
- Acuan gambar:
  - `references/characters/character-sheet-v1.1.png`: lembar karakter v1.1 (arah desain).
  - `references/characters/ibu-concept.svg` / `.png`: konsep tampak depan versi SVG.
- Urutan prioritas: **teks bible ini → konsep SVG → lembar v1.1.** Jangan menyalin detail dari lembar v1.1 yang tidak tertulis di sini.
- Badan, rig, gaya render, ekspresi, dan kedip memakai sistem Rexlox (`REXLOX_CHARACTER_BIBLE.md` §3 dan §6, `CHARACTER_SYSTEM.md`). Outline wajib memakai token dari `src/style/tokens.ts`.
- Detail bertanda **BELUM DITENTUKAN** tidak boleh dikarang.

## §1 Bagian tubuh
- **Kulit:** kuning klasik keluarga Rexlox.
- **Rambut:** cokelat, **sanggul bulat** di puncak kepala (sedikit ke kanan gambar), poni menyapu ke samping, rambut samping turun membingkai wajah sampai setinggi mulut, dan rambut belakang panjang terlihat di belakang bahu.
- **Wajah:**
  - Alis cokelat gelap, tipis.
  - Mata sama dengan Rexlox Style Pass v2, ditambah **satu bulu mata** di sudut luar tiap mata.
- **Pakaian atas:** kaos krem dengan kerah bulat putih, ditutup **celemek peach** bertali bahu.
  - Bagian dada celemek berbentuk trapesium, melebar ke bawah.
  - **Satu kantong besar** di tengah bawah celemek.
  - Celemek berlanjut menutupi sekitar 45% bagian atas kaki.
- **Lengan:** lengan kaos krem sekitar 48% panjang lengan, sisanya kulit kuning.
- **Celana:** panjang, cokelat (warna sama dengan celana Ayah).
- **Sepatu:** cokelat.

## §2 Proporsi (H = lebar kepala = 250 unit)
Sama dengan Rexlox Style Pass v2.

| Bagian | Lebar | Tinggi |
|---|---|---|
| Kepala | 1.00H | ≈0.98H |
| Sanggul | diameter ≈0.35H | — |
| Torso | ≈1.04H (260) | ≈0.95H (238) |
| Lengan (termasuk tangan) | ≈0.44H (110) | ≈0.98H (245); lengan kaos 118 |
| Kaki (masing-masing, termasuk sepatu) | ≈0.52H (130) | ≈0.67H (168) |
| Sepatu (bagian dari kaki) | lebar kaki − 8 (122) | ≈0.17H (42), termasuk dalam tinggi kaki |

Kaki diukur **termasuk sepatu** (konvensi sistem, sama seperti Rexlox). Tinggi sepatu adalah bagian dari panjang kaki, bukan tambahan. Lebar sepatu = lebar kaki − 8 (konvensi sistem). Celemek menutupi sekitar 45% dari panjang kaki ini.

## §3 Palet

| Elemen | Dasar | Bayangan | Kilap |
|---|---|---|---|
| Kulit | token `PALETTE.skin` (`src/style/tokens.ts`), sama persis dengan kulit Rexlox | dari token | dari token |
| Rambut | #7A4B2E | #5E3720 | #A8714A |
| Kaos | #F5DEB8 | #DCC096 | #FFF1DA |
| Alis | #5E3720 (= bayangan rambut), tebal 10. Konsep SVG menggambar alis dengan warna outline; itu kesalahan gambar konsep, jangan ditiru. | — | — |
| Kerah kaos | #FFFFFF | — | — |
| Celemek | #F98F5C | #DD7243 | #FDB48C |
| Kantong celemek | #DD7243 | — | — |
| Celana | #8C5530 | #6B3E22 | #B07A50 |
| Sepatu | #5C3A22 | #3E2616 | — |

## §4 Tampak depan
Berdiri tegak, kedua lengan turun dan sedikit terbuka (±6°), kaki rapat, bayangan elips di lantai.

## §5 Ekspresi
- Memakai 5 ekspresi dan kedip dari sistem Rexlox.
- **Senang khas Ibu (baru):** **mata senyum** (dua lengkung tertutup seperti "^ ^", bulu mata tetap di sudut luar) dan senyum tipis melengkung. Bentuk mata ini belum ada di sistem dan harus ditambahkan sebagai varian mata untuk ekspresi Senang.
- Sanggul dan rambut ikut grup kepala.

## §6 Kepribadian dan peran
- Ibu Rexlox. Hangat, rajin memasak, tegas soal PR dan jam tidur.

## §7 BELUM DITENTUKAN
1. Nama di nametag.
2. Tampak samping dan belakang (turnaround di lembar v1.1 hanya gambaran kasar).
3. Bentuk tali celemek di belakang.
4. Properti yang dipegang.
5. Suara dan gaya bicara.
