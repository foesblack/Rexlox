# ADIK — Character Bible (Desain Keluarga v1.1)

## §0 Status dan aturan prioritas
- Status: **Desain v1.1**, disetujui pemilik proyek. Adik perempuan Rexlox.
- Acuan gambar:
  - `references/characters/character-sheet-v1.1.png`: lembar karakter v1.1 (arah desain).
  - `references/characters/adik-concept.svg` / `.png`: konsep tampak depan versi SVG.
- Urutan prioritas: **teks bible ini → konsep SVG → lembar v1.1.** Jangan menyalin detail dari lembar v1.1 yang tidak tertulis di sini.
- Badan, rig, gaya render, ekspresi, dan kedip memakai sistem Rexlox (`REXLOX_CHARACTER_BIBLE.md` §3 dan §6, `CHARACTER_SYSTEM.md`). Ukuran badan lebih kecil lewat scale per bagian, bukan rig baru. Outline wajib memakai token dari `src/style/tokens.ts`.
- Detail bertanda **BELUM DITENTUKAN** tidak boleh dikarang.

## §1 Bagian tubuh
- **Kulit:** kuning klasik keluarga Rexlox.
- **Rambut:** cokelat (warna sama dengan Ibu), poni di tengah, **dua kuncir samping** (pigtail) yang keluar dari kedua sisi atas kepala dan melengkung turun sampai setinggi dagu. Ikat rambut pink kecil di pangkal tiap kuncir.
- **Pita pink besar** di kanan atas kepala (sisi kanan gambar), dua sayap pita dan simpul bulat di tengah.
- **Wajah:**
  - Alis cokelat gelap, tipis.
  - Mata sama dengan Rexlox Style Pass v2.
- **Pakaian atas:** kaos pink **lengan pendek**, kerah bulat, **gambar hati putih** di tengah dada.
- **Lengan:** lengan kaos sekitar 40% panjang lengan, sisanya kulit kuning.
- **Rok:** ungu, **berlipit**, berbentuk trapesium, menutupi sekitar 50% bagian atas kaki. Kaki bawah kulit kuning.
- **Sepatu:** pink dengan sol putih.

## §2 Proporsi (H = lebar kepala = 250 unit)
Kepala sama besar dengan Rexlox, badan lebih kecil.

| Bagian | Lebar | Tinggi |
|---|---|---|
| Kepala | 1.00H | ≈0.98H |
| Torso | ≈0.92H (230) | ≈0.72H (180) |
| Lengan (termasuk tangan) | ≈0.38H (96) | ≈0.76H (190); lengan kaos 76 |
| Kaki (masing-masing, termasuk sepatu) | ≈0.46H (115) | ≈0.61H (152) |
| Sepatu (bagian dari kaki) | lebar kaki − 8 (107) | ≈0.15H (38), termasuk dalam tinggi kaki |

Kaki diukur **termasuk sepatu** (konvensi sistem, sama seperti Rexlox). Tinggi sepatu adalah bagian dari panjang kaki, bukan tambahan. Lebar sepatu = lebar kaki − 8 (konvensi sistem). Rok menutupi sekitar 50% dari panjang kaki ini.

- Tinggi total ≈ 2.3H (Rexlox ≈ 2.95H). Puncak kepala Adik kira-kira setinggi mata Rexlox.

## §3 Palet

| Elemen | Dasar | Bayangan | Kilap |
|---|---|---|---|
| Kulit | token `PALETTE.skin` (`src/style/tokens.ts`), sama persis dengan kulit Rexlox | dari token | dari token |
| Rambut | #7A4B2E | #5E3720 | #A8714A |
| Alis | #5E3720 (= bayangan rambut, sama dengan Ibu), tebal 10. Konsep SVG menggambar alis dengan warna outline; itu kesalahan gambar konsep, jangan ditiru. | — | — |
| Pita dan ikat rambut | #F06BB4 | #E0559E | #F48CC6 (simpul) |
| Kaos | #F46BBE | #D64B9F | #FBA3D8 |
| Hati | #FFFFFF | — | — |
| Rok | #96479E | #74347B | #B677BD |
| Sepatu | #F46BBE | #D64B9F | — |
| Sol sepatu | #FFFFFF | — | — |

## §4 Tampak depan
Berdiri tegak, kedua lengan turun dan sedikit lebih terbuka dari orang dewasa (±9°), kaki rapat, bayangan elips di lantai.

## §5 Ekspresi
- Memakai 5 ekspresi dan kedip dari sistem Rexlox, ditambah satu ekspresi baru.
- **Senang khas Adik (baru):** **mata senyum** (dua lengkung tertutup "^ ^", sama dengan varian Ibu) dan mulut terbuka lebar dengan gigi atas dan lidah.
- **Penasaran (ekspresi baru, khusus Adik untuk sekarang):**
  - Alis: satu naik (kanan gambar), satu turun miring.
  - Mata: terbuka, pupil melirik ke atas samping (ke arah alis yang naik).
  - Mulut: kecil, miring ke satu sisi.
  - FX: tanda tanya merah di kanan atas kepala, di dekat pita.
  - Tangan di dagu adalah **pose**, bukan bagian ekspresi, dan masih BELUM DITENTUKAN.
- Pita dan kuncir ikut grup kepala.

## §6 Kepribadian dan peran
- Adik perempuan Rexlox. Ceria, penasaran, selalu ingin ikut kakaknya.

## §7 BELUM DITENTUKAN
1. Nama di nametag.
2. Tampak samping dan belakang (turnaround di lembar v1.1 hanya gambaran kasar).
3. Pose tangan di dagu untuk Penasaran.
4. Gerakan sekunder kuncir (bergoyang atau diam).
5. Suara dan gaya bicara.
