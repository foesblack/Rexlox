# CHARACTER_SYSTEM — Sistem Karakter R6

Semua karakter REXLOX memakai **satu badan R6 bersama**: bentuk badan, rig (idle, wave, walk), cel shading, wajah, ekspresi, dan kedip yang sama dengan Rexlox. Yang berbeda per karakter hanya **data** di sebuah `CharacterSpec`.

Wajib dibaca bersama:
- `REXLOX_CHARACTER_BIBLE.md` §3 (gaya render) dan §6 (ekspresi, kedip).
- Bible karakter di `characters/*.md`. Urutan prioritas: **teks bible → konsep SVG → lembar v1.1**.
- Detail bertanda **BELUM DITENTUKAN** tidak boleh dikarang. Tanyakan dulu.

## 1. Struktur file

```
src/characters/
  base/
    R6Character.tsx   komponen <R6Character spec /> dan <R6CharacterRig spec />
    types.ts          CharacterSpec dan semua tipe bagiannya
    layout.ts         ukuran badan dari scale, pivot, anchor, viewBox
    rig.ts            pose dan animasi (createRig(spec))
    primitives.tsx    Layered (3 lapis cel shading), decal
    parts/head.tsx    Head, Hair, HairBack, Bun, Pigtails, Ribbon, Goggles
    parts/body.tsx    Arm, Leg, Torso, ApronBib, ApronLower, Skirt
    face/expressions.ts  ekspresi, kedip, varian mata senyum
    face/Face.tsx     mata, alis, mulut, bulu mata, kacamata, brewok, FX
  presets/
    rexlox.ts         preset Rexlox (data saja, tanpa JSX)
  Rexlox.tsx, RexloxRig.tsx, rexloxPoses.ts   pembungkus Rexlox (API lama tetap jalan)
```

Preset hanya berisi data, sehingga file-nya `.ts`. Warna diambil dari `src/style/tokens.ts`, termasuk outline (`OUTLINE`). Jangan menulis warna outline sendiri.

## 2. Menambah karakter baru

1. **Baca bible karakternya** dan catat bagian yang BELUM DITENTUKAN.
2. **Tambah warna** ke `PALETTE` di `src/style/tokens.ts`, kalau perlu (format `Tone`: `base`, `shade`, `highlight`).
3. **Buat preset** `src/characters/presets/<nama>.ts`:

```ts
import { PALETTE } from '../../style/tokens';
import type { CharacterSpec } from '../base/types';

export const NAMA: CharacterSpec = {
  name: 'Nama',
  skin: PALETTE.skin,
  masterPose: { armRight: 6, armLeft: -6 },   // kedua lengan turun ±6°
  scale: { torso: { w: 272 / 260, h: 252 / 238 } }, // opsional
  hair: { tone: …, shape: { type: 'path', d: '…' }, shade: […], shine: {…}, top: { x, y } },
  top: { tone: …, sleeve: { length: 'short' } },
  bottom: { kind: 'pants', tone: … },
  shoes: { tone: … },
  face: { senang: { eyes: 'smile' } },
};
```

4. **Pakai di scene**:

```tsx
<R6Character spec={NAMA} height={900} expression="kaget" />
<R6CharacterRig spec={NAMA} animation="wave" durationInFrames={90} unitScale={1.2} />
```

Untuk pose manual: `const rig = createRig(NAMA); rig.poseToPartTransforms(pose)`.

5. **Cek visual** dengan membandingkan hasilnya terhadap konsep SVG di `references/characters/`.
6. **Jalankan `npm run typecheck`.**

## 3. Koordinat

- Satuan: unit viewBox badan dasar. **1H = lebar kepala = 250 unit** (gambar master Rexlox ×6).
- **Kepala sama untuk semua karakter**: x 205..455, bawah y 350. Mata di x 272 dan 385, y 236.
- Torso selalu mulai di y 342 dan berpusat di x 331. Badan di bawahnya mengikuti `scale`.
- Konsep SVG keluarga (700×860) dipindah ke koordinat ini dengan mencocokkan mata: kira-kira **x − 20**, lalu y digeser sampai mata konsep jatuh di y 236.

## 4. Scale per bagian

`scale` membuat badan lebih besar atau kecil **tanpa rig baru**. Semua nilai relatif terhadap badan Rexlox:

| Bagian | Acuan (scale 1) | Contoh |
|---|---|---|
| `torso` `{ w, h }` | 260 × 238 | Ayah `{ w: 272/260, h: 252/238 }`, Adik `{ w: 230/260, h: 180/238 }` |
| `arm` `{ w, h }` | 110 × 250 (termasuk tangan) | Adik `{ w: 96/110, h: 190/250 }` |
| `leg` `{ w, h }` | lebar = torso/2, tinggi terlihat 168 (termasuk sepatu) | Ayah `{ h: 218/168 }`, Adik `{ h: 152/168 }` |
| `shoe` `{ w, h }` | lebar = kaki − 8, tinggi 42 | Adik `{ h: 38/42 }` |

Angka tunggal (`arm: 0.9`) mengubah lebar dan tinggi sekaligus.

Yang dihitung ulang otomatis dari scale (`base/layout.ts`):
- Pivot bahu kanan, engsel ketiak bahu kiri, titik gantung lengan kiri, pivot pinggul.
- Posisi kaki dan sepatu, anchor kaki, bayangan tanah, dan viewBox.
- Decal torso dan pinggul (ditulis dalam koordinat acuan) dipetakan ke torso baru, dengan tebal garis tetap.

Ketebalan outline, lebar pita bayangan, dan radius sudut **tidak** ikut di-scale (aturan gaya §3).

Supaya ukuran antar karakter tetap benar dalam satu shot, pakai **`unitScale` yang sama** (piksel per unit), bukan `height` yang sama. Anchor dan viewBox setiap karakter tersedia lewat `describeCharacter(spec)`.

## 5. Isi CharacterSpec

| Field | Isi |
|---|---|
| `skin`, `eyelid` | Warna kulit. `eyelid` default = kulit |
| `masterPose` | Sudut lengan pose acuan (0 = turun lurus). Rexlox `{ 6, -57 }` (melambai), dewasa `{ 6, -6 }`, Adik `{ 9, -9 }` |
| `hair` | Rambut utama: `shape`, `shade` (bayangan, default warna `tone.shade`), `shine` (garis kilap), `top` (anchor nametag) |
| `hairBack` | Rambut panjang di belakang bahu, digambar di belakang badan, ikut kepala |
| `bun` | Sanggul bulat `{ cx, cy, r }` dengan `tie` (ikat rambut) opsional, di belakang rambut. `tieY` opsional memindah ikat ke atas garis rambut supaya terlihat (Ibu Guru) |
| `pigtails` | Dua kuncir samping (cermin), `tie` opsional, di belakang kepala |
| `ribbon` | Pita: sayap dekat (`base`), sayap jauh (`shade`), simpul (`highlight`) |
| `headAccessories` | Aksesori di atas rambut. Saat ini: `goggles` |
| `top` | Pakaian atas: `tone`, `sleeve.length` (`'long'` ≈ 70%, `'short'` ≈ 45%, atau pecahan 0..1), `sleeve.tone`, decal `inner` (di dalam clip torso) dan `outer` (di atas outline) |
| `apron` | Celemek: bib trapesium, tali bahu, satu kantong, bagian bawah menutup `legCover` kaki (default 0.45) |
| `bottom` | `{ kind: 'pants', tone, details }` atau `{ kind: 'skirt', tone, legCover, flare, pleats }`. Dengan rok, kaki memakai warna kulit |
| `shoes` | `tone` dan `sole` (warna sol) opsional |
| `face` | Lihat §6 |

**Decal** adalah bentuk data (`rect`, `circle`, `ellipse`, `polygon`, `path`, `line`) dengan cat (`fill`, `stroke`, …), atau `{ type: 'layered', shape, base, inner }` untuk bagian bercel-shading 3 lapis. Contoh lengkapnya ada di hoodie Rexlox di `presets/rexlox.ts` (kerah, tali, logo R, kantong).

## 6. Wajah dan ekspresi

- Lima ekspresi bible §6 (Senang, Sedih, Kaget, Marah, Tekad) dan kedip berlaku untuk semua karakter.
- `face.brow`: warna dan tebal alis (default outline, 13).
- `face.eyelashes`: `1` atau `2` bulu mata di sudut luar. Bulu mata ikut turun bersama kelopak saat berkedip.
- `face.glasses`: kacamata kotak `{ frame, lensOpacity, width }`. Posisinya tetap di kepala, tidak ikut ukuran mata.
- `face.beard`: titik-titik brewok `{ color, opacity }`, digambar di bawah mulut.
- `face.senang`: Senang khas karakter.
  - `eyes: 'smile'`: **mata senyum** (lengkung tertutup "^ ^"). Saat ganti ekspresi, mata ditukar ketika mata tertutup kedip.
  - `mouth`: mulut pengganti, misalnya `{ kind: 'grin', cx: 330, y, w, h }` (mulut terbuka lebar dengan gigi atas dan lidah) atau `{ kind: 'curve', … }` (senyum tipis).
- `face.expressions`: override ekspresi lain per karakter (sebagian `FacePose`).
- Ekspresi baru (misalnya Penasaran Adik) atau FX baru (garis kejut Ibu Guru) **belum ada** di sistem. Tambahkan ke `face/expressions.ts` hanya setelah desainnya disetujui.

## 7. Grup dan rig

Urutan gambar (belakang → depan): bayangan tanah, `hairBack`, lengan, kaki, `hips` (rok, celemek bawah, gesper), `torso` (atasan, bib celemek), lalu grup `head`.

Grup `head` berisi, berurutan: sanggul dan kuncir, kepala, `face`, `hair`, `accessories` (pita, goggles), dan `fx`. Rambut dan aksesori adalah komponen terpisah **di dalam grup kepala**, jadi otomatis ikut setiap gerakan kepala.

Rig (`createRig(spec)`) memutar setiap grup di sekitar pivot dari layout karakter itu sendiri, jadi semua scale memakai idle, wave, dan walk yang sama.

## 8. Rexlox tidak boleh berubah

`presets/rexlox.ts` dengan semua scale = 1 harus menghasilkan render yang **identik piksel** dengan komponen master (commit `5f4aa63`). Angka acuan di `base/layout.ts` (`REF`) dan preset Rexlox jangan "dirapikan". Setelah mengubah `base/`, render ulang semua composition Rexlox dan bandingkan pikselnya dengan versi sebelumnya.
