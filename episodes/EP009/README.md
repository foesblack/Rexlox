# REXLOX EP009 — Bagaimana Jika Kamu Menemukan TOKO yang Menjual Semua Barang Cuma 1 ROBUX?!

Episode Shorts REXLOX dengan **gaya v2**, gerakan halus (§0.13), dan suasana hidup (§0.14) ([`SCENE_STYLE.md`](../../SCENE_STYLE.md)). Dibangun langsung dari sistem EP008: rig, kamera, caption Lilita One, SFX sintetis, dan komponen suasana.

Remotion, SVG 2D, semua digambar dengan kode (tanpa gambar AI, tanpa 3D, tanpa gambar stok). Format **1080 × 1920, 30 fps**. Tanpa end screen.

- Composition: **`REXLOX-EPISODE`**
- Durasi: **3047 frame = 101,57 detik = durasi `narasi.mp3`** (101,566 detik). Tanpa jeda tambahan.
- Timing mengikuti `narasi.srt` (54 kalimat). Audio tidak diubah dan hash-nya dikunci.
- Seluruh cerita terjadi di **dunia nyata bergaya kartun R6** (bukan map Roblox): jalan kota, toko misterius, rumah, dan sekolah. Robux adalah uang ajaib toko itu.

## Render (di laptop)

Dari **root repository** (folder `Rexlox`), sekali jalan:

```
.\render-episode.cmd EP009
```

Atau per langkah, **di folder ini** (`episodes\EP009`):

```
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1760 2450 2950
npm run render:test
npm run render
```

| Perintah | Hasil |
|---|---|
| `npm install` | Remotion 4.0.543, React 19, font Lilita One, dan lain-lain (versi dikunci). |
| `npx playwright install chromium` | Tersedia (Playwright 1.55.0). Remotion **tidak** memerlukannya karena memakai Chrome Headless Shell sendiri. |
| `npm run validate` | Memeriksa input dan hash, MP3, struktur SRT, kecocokan naskah dan pembicara, shot dan registrasinya, SFX (file ada dan volume di bawah narasi), caption 1–2 kata, durasi = audio, aset master, konsistensi karakter, konfigurasi render dan composition, **dependensi** (`node_modules` sesuai versi), dan **typecheck** (`tsc --noEmit`). |
| `npm run still -- 60 300 …` | PNG di `out/stills/`. Frame di luar 0–3046 dilewati dengan pesan. |
| `npm run render:test` | Video uji 540×960: `out/REXLOX_EP009_test.mp4` |
| `npm run render` | Final **H.264 + AAC**: `out/REXLOX_EP009.mp4` |
| `npm run semua` | `npm install` + `npm run render` sekaligus. |

## Storyboard (29 shot, ±60 cut)

| Shot | Kalimat | Lokasi | Isi |
|---|---|---|---|
| S01 | 1 | Jalan → toko | Hook: dolly in ke toko misterius (lampu papan berkedip, sinar ungu), Rexlox kaget, pan etalase penuh barang mahal berlabel **1 R$** |
| S02 | 2–3 | Jalan sore | **HARI 1**: Rexlox pulang sekolah (pejalan kaki di latar), menemukan toko aneh |
| S03 | 4–5 | Toko depan | Kamera naik ke papan, spanduk **SEMUA BARANG 1 ROBUX!** muncul |
| S04 | 6–7 | Dalam toko | Mengambil sepatu emas, membayar di **KASIR AJAIB**: dompet 100 → **99**, KA-CHING |
| S05 | 8–9 | Dalam toko | "HAH?!" extreme close-up, mengangkat kotak sepatu |
| S06 | 10–12 | Jalan pagi → rumah → toko | **HARI 2**: Rexlox berlari keluar pintu rumah, kembali ke toko |
| S07 | 13–14 | Dalam toko | Mobil sport merah berlabel 1 R$, bayar 99 → **98**, kunci diangkat |
| S08 | 15 | Jalan pagi | Menyetir ke sekolah (kamera mengikuti, asap knalpot, "BRUUUM!") |
| S09 | 16 | Depan sekolah | Mobil tiba, murid-murid **melongo** |
| S10 | 17 | Depan sekolah | Ibu Guru curiga: "KAMU DAPAT MOBIL DARI MANA?!" |
| S11 | 18–19 | Depan sekolah | Rexlox bangga di samping mobil, label 1 R$, kunci diangkat |
| S12 | 20–21 | Sekolah → kelas | **HARI 3**: Ibu Guru menunjuk papan **UJIAN MATEMATIKA**, murid kaget |
| S13 | 22 | Kelas | Ibu Guru tegas: "BESOK SEMUA WAJIB IKUT UJIAN!" |
| S14 | 23–24 | Kelas | Rexlox panik di meja, lalu bola lampu **IDE GILA** |
| S15 | 25–27 | Jalan sore → toko | Kembali ke toko, gedung sekolah muncul + **BUKTI PEMBELIAN** (stempel LUNAS), 98 → **97** |
| S16 | 28–29 | Toko → sekolah | Tertawa sambil mengangkat bukti pembelian, merayakan di depan sekolah **MILIK REXLOX** (konfeti) |
| S17 | 30 | Toko depan | **CTA**: kotak hadiah "1 BARANG GRATIS" dari toko, tombol subscribe ditekan (cerita lanjut) |
| S18 | 31–33 | Depan sekolah | **HARI 4**: Rexlox datang percaya diri, "MILIKKU!" |
| S19 | 34–35 | Kelas | "PERHATIAN SEMUA!", papan dicoret "UJIAN BATAL!" |
| S20 | 36 | Kelas | Murid bersorak, konfeti |
| S21 | 37–38 | Kelas | "Tapi tiba-tiba...", pintu terbuka, **Ibu Guru masuk tersenyum** (dramatic reveal) |
| S22 | 39–40 | Kelas | "Eits!" (menggoyang jari), "Siapa bilang ujiannya batal?" |
| S23 | 41–42 | Kelas | Rexlox protes sambil menunjukkan bukti pembelian |
| S24 | 43–44 | Kelas | Ibu Guru mengeluarkan **KARTU KEPALA SEKOLAH** (reveal, sinar, kilat) |
| S25 | 45–46 | Kelas | Kartu di samping wajah, close-up stiker **1 R$** di kartu |
| S26 | 47–48 | Kelas | "HAH?! IBU JUGA TAHU TOKO ITU?!" |
| S27 | 49–50 | Kelas | "SEKARANG SEMUA DUDUK!", murid duduk kecewa, "UJIAN TETAP DIMULAI!" |
| S28 | 51–53 | Kelas → sekolah → kelas | Rexlox lesu di depan kertas ujian, sekolah "miliknya", kembali ke ujian |
| S29 | 54 | Kelas | Panel komentar "TOKO" di atas kelas yang sedang ujian |

**Plot twist:** Ibu Guru **tidak** pernah ditampilkan membeli jabatan. Ia hanya mengeluarkan kartu yang sudah ia miliki, dan stiker kecil **1 R$** di kartu menjadi buktinya. Watermark REXLOX hanya muncul di S01, S17, dan S29. Tidak ada nama map Roblox.

## Gaya, caption, audio

- **Caption:** 1–2 kata, y 1250, Lilita One dengan outline hitam. Warnanya:
  - **hijau** untuk Robux, harga, dan keberhasilan (ROBUX, SATU, GRATIS, BELI, MILIKMU…);
  - **merah** untuk ancaman (UJIAN, WAJIB, DIBATALKAN, DUDUK, DIMULAI…);
  - **kuning** untuk kata kapital lain;
  - **putih** untuk kata biasa.
- **Kamera:** dolly, pan, tracking (berjalan, berlari, menyetir), reaction close-up, shake ringan, dan dramatic reveal (pintu kelas, kartu Kepala Sekolah).
- **SFX** (75 titik, volume 0,12–0,26, selalu di bawah narasi): langkah kaki, kasir dan koin, mesin mobil, pintu kelas, bel sekolah, sorakan, dramatic reveal, pop, boing, buzz, record scratch. Semuanya disintesis (`npm run sfx`). `engine`, `door`, `steps`, dan `reveal` baru dibuat untuk EP009.
- **Suasana hidup:**
  - awan berjalan, burung, pohon bergoyang, pejalan kaki di latar;
  - lampu papan toko berkedip, papan BUKA berayun, lampu gantung di dalam toko berayun;
  - bendera sekolah berkibar;
  - jam kelas berdetak dan debu melayang.

## Struktur

```
src/sets/Ep9Sets.tsx       Street (pagi/sore), ShopFront, ShopInterior, SchoolFront, SchoolBuilding, ClassroomLife, DeskRow, ShopItem, PriceTag
src/sets/HomeHallway.tsx   lorong rumah (dari EP008)
src/sets/Ambient.tsx       Crowd, Birds, SwayTree, … (suasana hidup)
src/props/Ep9Props.tsx     SportsCar, Exhaust, PrincipalCard, Deed, SneakerBox, CarKey, IdeaBulb, ExamPaper, Confetti
src/rig/Actor.tsx          + hold: card / deed / sneakers / key / paper (tegak, mengikuti tangan)
src/rig/poses.ts           + drive, holdUp, showCard, announce, protest, fingerWag, panicHead, slump, gesture, command
src/shots/ep9.tsx          ClassScene (kelas + murid duduk), BoardText, DrivingRexlox, Wallet
src/shots/S01…S29.tsx
src/data/timeline.json     pembicara, 29 shot, 75 SFX
```

## Status (di lingkungan pembuatan, tanpa render)

- `npm run validate` ✓ (termasuk dependensi dan typecheck)
- `remotion bundle` ✓
- **Belum dirender**, dan belum ada still atau preview, sesuai permintaan.
