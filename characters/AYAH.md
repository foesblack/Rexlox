# AYAH — Character Bible (Desain Keluarga v1.1)

## §0 Status dan aturan prioritas
- Status: **Desain v1.1**, disetujui pemilik proyek.
- Acuan gambar:
  - `references/characters/character-sheet-v1.1.png`: lembar karakter v1.1 (arah desain).
  - `references/characters/ayah-concept.svg` / `.png`: konsep tampak depan versi SVG.
- Urutan prioritas: **teks bible ini → konsep SVG → lembar v1.1.** Lembar v1.1 adalah gambar arah desain dan detailnya bisa tidak konsisten antar panel. Jangan menyalin detail dari sana yang tidak tertulis di sini.
- Badan, rig, gaya render, ekspresi, dan kedip memakai sistem Rexlox (`REXLOX_CHARACTER_BIBLE.md` §3 dan §6, `CHARACTER_SYSTEM.md`). Outline wajib memakai token dari `src/style/tokens.ts`.
- Detail bertanda **BELUM DITENTUKAN** tidak boleh dikarang.

## §1 Bagian tubuh
- **Kulit:** kuning klasik keluarga Rexlox.
- **Rambut:** hitam, pendek, rapi, menyapu ke kanan gambar. Menutup bagian atas kepala sampai sedikit di atas alis.
- **Wajah:**
  - Alis hitam tebal.
  - Mata sama dengan Rexlox Style Pass v2.
  - **Kacamata kotak berbingkai hitam tebal** dengan sudut membulat, lensa hampir bening, tangkai sampai tepi kepala.
  - **Brewok tipis**: titik-titik kecil kuning tua di rahang dan dagu, tidak menutupi mulut.
  - Tanpa kumis.
- **Pakaian atas:** kemeja kotak-kotak hijau **lengan pendek**, kerah hijau tua, saku dada berujung runcing di sisi kanan gambar.
  - **Garis kancing:** garis vertikal di tengah, dari bawah kerah sampai bawah kemeja. **4 kancing putih** di sebelah kanan garis (sisi kanan gambar).
- **Lengan:** lengan kemeja hijau sekitar 45% panjang lengan, sisanya kulit kuning.
- **Celana:** panjang, cokelat.
- **Sepatu:** cokelat tua.

## §2 Proporsi (H = lebar kepala = 250 unit)
Ayah sedikit lebih besar dari Rexlox.

| Bagian | Lebar | Tinggi |
|---|---|---|
| Kepala | 1.00H | ≈0.98H |
| Torso | ≈1.09H (272) | ≈1.01H (252) |
| Lengan (termasuk tangan) | ≈0.46H (114) | ≈1.00H (250); lengan kemeja 110 |
| Kaki (masing-masing, termasuk sepatu) | ≈0.54H (136) | ≈0.87H (218) |
| Sepatu (bagian dari kaki) | lebar kaki − 8 (128) | ≈0.17H (42), termasuk dalam tinggi kaki |

Kaki diukur **termasuk sepatu** (konvensi sistem, sama seperti Rexlox). Tinggi sepatu adalah bagian dari panjang kaki, bukan tambahan. Lebar sepatu = lebar kaki − 8 (konvensi sistem).

## §3 Palet

| Elemen | Dasar | Bayangan | Kilap |
|---|---|---|---|
| Kulit | token `PALETTE.skin` (`src/style/tokens.ts`), sama persis dengan kulit Rexlox | dari token | dari token |
| Brewok | #B8860F (80%) | — | — |
| Rambut | #1E1A26 | #0E0B12 | #4A4258 |
| Alis | warna outline (`OUTLINE.color`), karena rambutnya hitam | — | — |
| Bingkai kacamata | outline | — | — |
| Kemeja | #18A04E | #0F7A39 | #5FCB85 |
| Garis kotak | #0F7A39 (50%) | — | #9BE0B3 |
| Kerah dan saku | #14904A | — | — |
| Kancing | #FFFFFF | — | — |
| Celana | #8C5530 | #6B3E22 | #B07A50 |
| Sepatu | #4A2E1C | #331F12 | — |

## §4 Tampak depan
Berdiri tegak, kedua lengan turun dan sedikit terbuka (±6°), kaki rapat, bayangan elips di lantai.

## §5 Ekspresi
- Memakai 5 ekspresi dan kedip dari sistem Rexlox.
- **Senang khas Ayah:** mata terbuka, mulut terbuka lebar dengan gigi atas dan lidah.
- Kacamata dan brewok ikut grup kepala.

## §6 Kepribadian dan peran
- Ayah Rexlox. Bersemangat, lucu, agak gaptek, selalu ingin ikut main.

## §7 BELUM DITENTUKAN
1. Nama di nametag.
2. Tampak samping dan belakang (turnaround di lembar v1.1 hanya gambaran kasar).
3. Properti yang dipegang.
4. Suara dan gaya bicara.

## §8 Kostum tukang bangunan (dunia Roblox) — permintaan pemilik, EP007
- Preset: `src/characters/presets/ayahTukang.ts` (`AYAH_TUKANG`). Dipakai **hanya di dunia Roblox**. Di dunia nyata Ayah memakai pakaian biasanya (§1, preset `AYAH`).
- **Yang tidak berubah** (diambil langsung dari preset `AYAH`): kulit, proporsi, kepala, rambut, alis, kacamata, brewok, ekspresi. **Tanpa kumis** (§1).
- **Yang berganti:** kemeja kerja biru lengan pendek (panjang lengan sama dengan §1), rompi keselamatan oranye dengan dua garis reflektif, celana kerja abu tua dengan sabuk perkakas dan kantong, sepatu cokelat tua (sama §3), **helm proyek kuning** (aksesori `hardhat`, rambut samping tetap terlihat di bawah pinggiran helm).
- Warna: token `PALETTE.tukang*` di `src/style/tokens.ts`.
- **Properti palu** (EP007): dipegang di tangan, digambar oleh episode (`hold: 'hammer'`). Ukuran dan cara memegang palu di luar EP007 masih BELUM DITENTUKAN (§7.3).
