# REXLOX — Scene Style Guide

Aturan gaya **scene** (caption, UI, latar, kamera) untuk semua video REXLOX. Desain karakter Rexlox tetap diatur oleh [`REXLOX_CHARACTER_BIBLE.md`](REXLOX_CHARACTER_BIBLE.md). Gaya render (outline gelap tebal, satu bayangan cel, satu pita kilap) mengikuti bible §3.

Semua nilai di dokumen ini berasal dari kode. Kalau ada yang berubah, ubah kodenya **dan** dokumen ini:
- warna dan font: [`src/style/tokens.ts`](src/style/tokens.ts) (`FONT`, `UI`, `SCENE`);
- komponen: [`src/components/`](src/components/).

Format frame: **1080x1920**, **30 fps** (CLAUDE.md). Semua angka posisi di bawah dalam piksel frame.

---

## 1. Font

| | Nilai |
|---|---|
| Font | **Fredoka** (variable, bobot 300–700), lisensi SIL OFL 1.1 |
| File | [`public/fonts/Fredoka-Variable.ttf`](public/fonts/Fredoka-Variable.ttf) + [`public/fonts/OFL.txt`](public/fonts/OFL.txt) |
| Pemuatan | [`src/style/fonts.ts`](src/style/fonts.ts) dengan `@remotion/fonts`, diimpor dari `src/Root.tsx`. `loadFont()` memakai `delayRender()`, jadi tidak ada frame yang dirender sebelum font siap. Render **tidak butuh internet**. |
| Bold (700) | Caption, angka StatCard |
| SemiBold (600) | Label StatCard, Nametag |

Ukuran font:

| Elemen | Ukuran | Outline |
|---|---|---|
| Caption | maks. **150 px**, mengecil otomatis supaya kata muat di lebar aman 940 px | 22 px |
| StatCard: label | 36 px, huruf kapital | 9 px |
| StatCard: angka | 70 px | 14 px |
| Nametag | 46 px | — (di atas pil gelap) |

## 2. Caption

- **Isi:** 1–3 kata per caption, timing dari `.srt` (CLAUDE.md). Komponen menampilkan **kata per kata**; waktu satu cue dibagi ke kata-katanya sesuai panjang kata. Cue berisi lebih dari 3 kata memunculkan peringatan di konsol.
- **Posisi:** tengah horizontal, **baseline y = 1700** (di bawah kaki karakter).
- **Gaya:** isi putih `#FFFFFF`, outline `#0F121C` 22 px (round join, digambar di belakang isi), bayangan bawah 10 px dengan opasitas 35%.
- **Pop saat kata muncul:** skala 0.55 → 1 dengan spring (damping 11, mass 0.55, stiffness 180) dan naik 30 px.
- **Warna kata (penanda di teks `.srt`):**

| Penanda | Warna |
|---|---|
| `{kata}` (aksen) | `#FFD43B` |
| `{kuning:kata}` | `#FFD43B` |
| `{hijau:kata}` | `#5EEA6A` |
| `{merah:kata}` | `#FF4B5C` |
| `{biru:kata}` | `#4CC9FF` |
| `{oranye:kata}` | `#FF9F2E` |

Satu penanda boleh mencakup beberapa kata, misalnya `{kuning:999 pemain}`.

## 3. Latar

| Elemen | Warna |
|---|---|
| Langit (gradasi atas → bawah) | `#79C6FF` → `#D6F0FF` |
| Lantai | `#F0DDB5` |
| Bayangan lantai (pita lembut di tepi belakang, genangan di bawah karakter) | `#D8BE8E` |
| Garis tepi lantai | `#C9AB78`, 8 px |

- Tepi belakang lantai default: **y = 1300**.
- Genangan bayangan di bawah karakter: elips lembut 860 × 180 px, berpusat di titik kaki.
- Latar digambar lebih besar dari frame (400 px tiap sisi), jadi zoom, pan, dan shake tidak memperlihatkan tepinya.

## 4. Panel UI (StatCard)

| Elemen | Nilai |
|---|---|
| Panel | dasar `#2F4FC0`, bayangan cel bawah `#213A96` (30 px), pita kilap `#5A7BEA` |
| Outline | `#0F121C`, 8 px, sudut membulat (radius 32 px) |
| Ukuran / posisi default | 620 × 150 px, pusat di (540, 260) |
| Angka | `#FFD43B`, Bold 70 px; dihitung naik dengan easing out-cubic mulai 6 frame setelah panel muncul |
| Pemisah ribuan | titik (`1.250`) |
| Muncul | pop spring (damping 12, mass 0.6), skala 0.4 → 1 |

## 5. Ikon

- Gaya: balok/bentuk sederhana, warna rata, outline `#0F121C` 6 px, sudut membulat. Tanpa gradasi, tanpa sparkle.
- Ikon duduk di **lingkaran putih** `#FFFFFF` (radius 52 px, outline 8 px) dengan setengah bawah berbayangan `#CDD5E0`.
- Ikon tersedia:

| Ikon | Warna |
|---|---|
| `coin` | koin `#FFE066`, celah `#E0A91E` |
| `heart` | `#FF4B5C` |
| `bolt` | `#FFFFFF` |
| `player` | badan biru hoodie `#2865E8`, kepala kuning kulit `#F8D038` |

## 6. Nametag

- Pil gelap transparan `rgba(15, 18, 28, 0.72)`, teks putih `#FFFFFF`, Fredoka SemiBold 46 px.
- Posisi: 28 px di atas puncak rambut karakter. `rexloxHeadTop(placement, pose)` menghitung titiknya dan ikut gerak kepala dari rig.

## 7. Kamera

CLAUDE.md: kamera dinamis, hindari shot statis yang lama. **Setiap shot harus punya gerak kamera.**

| | Default |
|---|---|
| Zoom | **push-in pelan 1.0 → 1.1** sepanjang shot |
| Pan | pelan, sekitar 30 px |
| Easing | in-out cubic |
| Titik pusat zoom | sekitar badan karakter, (540, 1000) |
| Shake (momen kaget/benturan) | 10 frame, amplitudo maks. 14 px, meluruh ke 0; acak tapi sama setiap render |

- Kamera hanya menggerakkan **lapisan dunia**: latar, karakter, nametag.
- Caption dan StatCard ada di **lapisan layar**, jadi tidak ikut ter-zoom.

## 8. Penempatan karakter (default)

| | Nilai |
|---|---|
| Tinggi komponen `<Rexlox>` | 940 px |
| Posisi kotak SVG | left 174.9, top 573 |
| Hasil | torso di tengah (x = 540), kaki di y ≈ 1480, tangan yang melambai tetap di dalam frame saat zoom 1.1 |

Caption (baseline 1700) selalu di bawah kaki, jadi tidak menabrak karakter.

## 9. Timing

Semua momen scene (mulai animasi, ganti ekspresi, kamera shake, StatCard muncul) diambil dari waktu cue di `.srt` lewat `cueStartFrame()` dan `cueEndFrame()`, bukan dari angka frame yang ditulis langsung.
