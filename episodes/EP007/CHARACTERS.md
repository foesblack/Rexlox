# EP007 — Character Bible (yang dipakai di episode ini)

Semua karakter memakai **satu rig R6 bersama** dari repository (`src/characters/base/`): pivot bahu, ketiak, pinggul, dan leher sama untuk semua tokoh. Kepala, rambut, goggles/helm, dan wajah ada dalam **satu grup kepala**, jadi selalu bergerak bersama. Lengan dan kaki berputar dari pivot anatomisnya, dan rig membatasi sudutnya supaya badan tidak terlepas. Episode tidak menggambar ulang karakter: semuanya diambil lewat `src/master.ts`.

## Sumber resmi

| Tokoh | Preset | Bible | Dipakai di |
|---|---|---|---|
| **Rexlox** | `src/characters/presets/rexlox.ts` | `REXLOX_CHARACTER_BIBLE.md`, gambar master `references/rexlox-master.png` | Dunia Roblox dan dunia nyata (desain sama) |
| **Ayah** (pakaian biasa) | `src/characters/presets/ayah.ts` | `characters/AYAH.md` §1–§7 | Dunia nyata (ending) |
| **Ayah** (kostum tukang) | `src/characters/presets/ayahTukang.ts` | `characters/AYAH.md` §8 (baru, permintaan pemilik EP007) | Dunia Roblox |
| **Ibu** | `src/characters/presets/ibu.ts` | `characters/IBU.md` | Dunia nyata (ending) |
| Noob, Budi, Sinta | `episodes/EP007/src/npc/temporary.ts` | `characters/NPC.md` (daftar saja) | Pembeli, pemain, kerumunan |

### Rexlox
Kepala kotak kuning, rambut hitam runcing, goggles biru di dahi, hoodie biru dengan logo R putih, celana hitam, sepatu putih. Proporsi R6 pendek dan blocky. Validator memeriksa warnanya di setiap `npm run validate`.

### Ayah — wajah sama di dua dunia
- **Yang tidak pernah berubah:** kulit kuning keluarga, rambut hitam pendek yang menyapu ke kanan, alis hitam tebal, **kacamata kotak hitam**, **brewok tipis**, proporsi (sedikit lebih besar dari Rexlox), dan ekspresi. `AYAH_TUKANG` dibuat dengan `...AYAH`, jadi kepala dan wajahnya **identik** kode per kode.
- **Dunia Roblox:** kemeja kerja biru lengan pendek, rompi keselamatan oranye dengan garis reflektif, celana kerja abu tua, sabuk perkakas, sepatu cokelat tua, **helm proyek kuning**, dan palu di tangan.
- **Dunia nyata:** kemeja kotak-kotak hijau, celana cokelat (pakaian santai sesuai bible).

### Ibu
Rambut cokelat dengan sanggul, kaos krem, celemek peach, celana cokelat. Desainnya sama di setiap adegan.

## Gerakan (EP007)

| Gerakan | Implementasi |
|---|---|
| Idle / bernapas | Animasi `idle` rig master (dada naik turun, kepala sedikit bergoyang) |
| Jalan | Animasi `walk` rig master |
| Bicara | Lip-sync dari amplitudo `narasi.mp3`, hanya saat kalimat SRT milik tokoh itu |
| Kaget | Pose `shock`, ekspresi `kaget`, efek garis kaget dan keringat |
| Tertawa | Pose `laugh` (badan memantul cepat) |
| Marah | Pose `angry` / `pointUp`, ekspresi `marah`, efek uap |
| Menunjuk | `pointLeft`, `pointRight`, `pointUp` |
| Memalu | Pose `hammer(period, phase, arm)` + palu yang mengikuti sudut lengan, dengan `hammerHits()` untuk SFX dan teks "TOK!" |
| Membangun | Pose `build` (lengan bergantian naik, badan memantul) + rumah yang tersusun blok demi blok |
| Menoleh | `headTurn`: kepala miring + badan condong. Tampak samping masih BELUM DITENTUKAN, jadi bukan putaran profil. |
| Memantul | Pose `bounce` |

## ⚠ Yang tidak tersedia / yang perlu diketahui
1. **Kumis Ayah:** brief EP007 menyebut "kumis", tapi `characters/AYAH.md` §1 menulis **"Tanpa kumis"**. Yang dipakai adalah bible resmi (tanpa kumis). Kalau Ayah memang harus berkumis, bible-nya perlu diubah dulu.
2. **Kostum tukang Ayah dan helm proyek** belum ada sebelum EP007. Keduanya ditambahkan ke master atas permintaan EP007 (`AYAH.md` §8, aksesori `hardhat`).
3. **Palu:** properti yang dipegang Ayah masih BELUM DITENTUKAN di bible (§7.3). Palu digambar oleh episode (`<Actor hold="hammer">`) khusus untuk EP007.
4. **NPC** (Noob, Budi, Sinta) masih **SEMENTARA**, karena master NPC belum ada di repository.
5. **Tampak samping / belakang** semua tokoh masih BELUM DITENTUKAN, jadi semua adegan memakai tampak depan.
