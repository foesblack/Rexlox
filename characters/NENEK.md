# NENEK — Character Bible (DRAFT v1)

## §0 Status dan aturan prioritas
- Status: **DRAFT v1, menunggu persetujuan pemilik proyek.** Jangan dipakai di episode yang diunggah sebelum disetujui.
- Acuan gambar: `references/characters/drafts/nenek-draft-v1.png` (render dari preset, composition `NenekPreview`).
- Preset: `src/characters/presets/nenek.ts`.
- Badan, rig, gaya render, ekspresi, dan kedip memakai sistem Rexlox (`REXLOX_CHARACTER_BIBLE.md` §3 dan §6, `CHARACTER_SYSTEM.md`). Outline wajib memakai token dari `src/style/tokens.ts`.
- Detail bertanda **BELUM DITENTUKAN** tidak boleh dikarang.

## §1 Bagian tubuh
- **Kulit:** kuning klasik keluarga Rexlox (token `PALETTE.skin`).
- **Rambut:** abu-abu keperakan, disisir ke belakang menjadi **sanggul bulat** di tengah puncak kepala. Rambut samping turun sampai setinggi mulut. Tanpa rambut belakang panjang dan tanpa ikat rambut.
- **Wajah:**
  - Alis abu-abu tipis.
  - Mata sama dengan Rexlox Style Pass v2, ditambah **satu bulu mata** di sudut luar tiap mata.
  - **Kacamata baca kotak** berbingkai cokelat tipis, lensa hampir bening.
- **Pakaian atas:** **kebaya lavender lengan panjang**, dengan pinggiran **putih berbentuk V** di leher dan **tiga bros emas** berderet di bukaan depan.
- **Lengan:** kebaya sampai mendekati tangan (173 dari 245). Tangan kuning.
- **Bawahan:** **kain jarik cokelat** panjang sampai mata kaki, lurus (sedikit melebar), dengan 3 garis wiru (lipatan) di depan.
- **Sepatu:** cokelat tua (warna sama dengan sepatu Ibu).

## §2 Proporsi (H = lebar kepala = 250 unit)
Sama dengan Ibu (badan Rexlox Style Pass v2).

| Bagian | Lebar | Tinggi |
|---|---|---|
| Kepala | 1.00H | ≈0.98H |
| Sanggul | diameter ≈0.38H (96) | — |
| Torso | ≈1.04H (260) | ≈0.95H (238) |
| Lengan (termasuk tangan) | ≈0.44H (110) | ≈0.98H (245); lengan kebaya 173 |
| Kaki (masing-masing, termasuk sepatu) | ≈0.52H (130) | ≈0.67H (168) |
| Jarik | ≈1.04H di atas, ≈1.08H di bawah | menutupi ≈80% kaki |

## §3 Palet

| Elemen | Dasar | Bayangan | Kilap |
|---|---|---|---|
| Kulit | token `PALETTE.skin` | dari token | dari token |
| Rambut | #D8D5CF | #AEA9A1 | #F4F2EE |
| Alis | #8E8880, tebal 10 | — | — |
| Kacamata | #8A5A3A, tebal 7 | — | — |
| Kebaya | #B48ACB | #92689F | #D3B5E2 |
| Pinggiran kebaya | #FFFFFF | — | — |
| Bros | #F2C14E | — | — |
| Jarik | #7A4B2E | #5E3720 | #A8714A |
| Sepatu | #5C3A22 (= sepatu Ibu) | #3E2616 | — |

## §4 Tampak depan
Berdiri tegak, kedua lengan turun dan sedikit terbuka (±6°), kaki rapat, bayangan elips di lantai.

## §5 Ekspresi
- Memakai 5 ekspresi dan kedip dari sistem Rexlox.
- **Senang khas Nenek:** mata senyum "^ ^" (bulu mata tetap) dan senyum tipis melengkung, sama dengan Ibu.

## §6 Kepribadian, peran, dan suara
- Nenek Rexlox. Hangat dan penyayang, tapi tegas soal jam tidur. Peduli pada semua orang.
- **Suara:** ElevenLabs **Ningsih - Warm and Witty** (voice ID `bJDJ2culDF5curzpPboT`), dipilih pemilik 16 Desember 2026. Huruf ID baris naskah: **E**.

## §7 BELUM DITENTUKAN
1. Hubungan keluarga yang tepat (ibu dari Ibu atau dari Ayah).
2. Nama di nametag.
3. Tampak samping dan belakang.
4. Motif pada jarik (sekarang polos dengan garis wiru).
5. Properti yang dipegang (misalnya tas, kipas, piring rendang untuk EP Nenek).
