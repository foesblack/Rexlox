# REXLOX EP007 — Bagaimana Jika AYAH Jadi TUKANG BANGUNAN di Roblox?!

Episode Shorts REXLOX dengan **gaya v2** ([`SCENE_STYLE.md` §0](../../SCENE_STYLE.md)). Remotion, SVG 2D (semua digambar dengan kode, tanpa gambar AI, tanpa 3D), **1080 × 1920, 30 fps**. Durasi mengikuti `narasi.mp3`: **77,73 detik (2332 frame)**. Tanpa end screen.

## Menjalankan (Windows, VS Code, PowerShell)

Buka terminal VS Code **di folder ini** (`episodes/EP007`):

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
| `npm install` | Memasang Remotion 4.0.543, React, font Lilita One, dan lain-lain. |
| `npx playwright install chromium` | Tersedia seperti diminta (Playwright 1.55.0). **Remotion tidak memerlukannya.** Remotion mengunduh Chrome Headless Shell sendiri ke `node_modules/.remotion` saat pertama kali render (bisa juga dipicu dengan `npm run browser`). Chromium Playwright disimpan di `%LOCALAPPDATA%\ms-playwright` (drive C:, ±150 MB), jadi langkah ini boleh dilewati kalau C: hampir penuh. Tidak ada path browser yang dikunci di konfigurasi. |
| `npm run validate` | Memeriksa file, hash input, MP3, SRT, kecocokan naskah dan pembicara, shot, SFX, caption, aset master, konsistensi karakter, serta konfigurasi render. Menulis `src/generated/episode.json`. |
| `npm run still -- 60 300 …` | Bundle sekali, lalu satu PNG per frame di `out/stills/EP007_f0060.png` … Frame di luar durasi (0–2331) **dilewati dengan pesan**. Contoh: 2450 dan 2950 berada di luar 77,73 detik. |
| `npm run render:test` | Video uji setengah resolusi (540×960), encoding cepat: `out/REXLOX_EP007_test.mp4` |
| `npm run render` | Video final **H.264 + AAC, 1080×1920, 30 fps**: `out/REXLOX_EP007.mp4` |

Setelah render, folder bundle sementara Remotion di Temp dihapus otomatis.

> Folder ini harus tetap berada di `episodes/EP007` di dalam repository Rexlox, karena karakter, rig, dan komponen gaya v2 diambil dari `../../src`.

## Input

| File | Keterangan |
|---|---|
| `public/narasi.mp3` | Audio final, **tidak diubah** (SHA-256 dikunci di `scripts/input.lock.json`) |
| `public/narasi.srt` | 44 kalimat. **Satu entri SRT = satu adegan** (shot atau rangkaian cut). |
| `public/naskah.txt` | Naskah final, pembicara, dan arahan visual ending |

## Storyboard (27 shot, ±60 cut)

| Shot | Kalimat | Lokasi | Isi |
|---|---|---|---|
| S01 | 1 | Plot Roblox | Ayah muncul (POOF) dengan kostum tukang, close-up bangga, Rexlox kaget |
| S02 | 2–3 | Plot Roblox | **HARI 1**, Ayah membangun, rumah tersusun blok demi blok, palu "TOK!" |
| S03 | 4–6 | Plot Roblox | Rumah selesai → **BRUK!** atap roboh (shake besar), dinding runtuh, debu |
| S04 | 7–8 | Plot Roblox | Rexlox extreme close-up "YAH!", menunjuk reruntuhan |
| S05 | 9–10 | Plot Roblox | Ayah percaya diri, reruntuhan di belakang |
| S06 | 11–12 | Plot Roblox | **HARI 2**, rumah mewah dibangun cepat, reveal |
| S07 | 13 | Plot Roblox | Noob datang, **TERJUAL**, counter 0 → 10.000 Robux, KA-CHING |
| S08 | 14–15 | Plot Roblox | Rexlox "WADUH!", counter 10.000 |
| S09 | 16–17 | Jalan pertokoan | **HARI 3**, antrean pembeli, chat penuh pesanan |
| S10 | 18 | Plot / jalan / kastel | Rumah, toko, kastel: **LAKU!** (3 cut cepat) |
| S11 | 19 | Jalan pertokoan | Counter → **1.000.000**, banner, hujan koin |
| S12 | 20–21 | Jalan pertokoan | Rexlox "KITA KAYA!", hujan koin |
| S13 | 22 | Plot Roblox | **CTA:** Ayah menawarkan rumah hadiah berlabel GRATIS, tombol subscribe ditekan |
| S14 | 23–24 | Kota / proyek | **HARI 4**, banner "GEDUNG TERTINGGI", lantai bertambah, kamera naik |
| S15 | 25–26 | Kota / proyek | Hampir selesai → gedung **miring** (KREEEK!, shake) |
| S16 | 27–28 | Kota / proyek | Rexlox panik, menunjuk gedung miring |
| S17 | 29–30 | Kota / proyek | Ayah: kartu perbandingan gedung Ayah vs Menara Pisa, Italia |
| S18 | 31 | Kota / proyek | Pemain berkumpul, hati, chat "keren", **SUKA!** |
| S19 | 32 | Kota / proyek | **+2.000.000**, counter → 3.000.000 |
| S20 | 33–34 | Plaza | **HARI 5**, counter 3.000.000, kerumunan bersorak |
| S21 | 35 | Plaza | Chat memuji, banner "TUKANG TERHEBAT" |
| S22 | 36 | Plaza | "Tapi tiba-tiba..." Ayah merasa ada yang aneh |
| S23 | 37–38 | **Dunia nyata** | Potongan langsung + record scratch: Ayah (pakaian biasa) di sofa bermain Roblox, atap bocor, hujan, Ibu marah "PAAAK!" |
| S24 | 39–40 | Dunia nyata | Ayah bingung, air menetes ke kepalanya ("TES!") |
| S25 | 41 | Dunia nyata | Ibu extreme close-up "ITU DI ROBLOX, PAAAK!" |
| S26 | 42–43 | Dunia nyata | Rexlox tertawa, Ayah dengan ember di kepala, kartu "DI ROBLOX 3 JUTA vs DI RUMAH BOCOR!" |
| S27 | 44 | Dunia nyata | Panel komentar "AYAH" di atas keluarga. Selesai saat narasi selesai. |

Tidak ada adegan transisi memegang ponsel. Di ending Ayah terlihat bermain dengan perangkat kecil di pangkuan, tanpa close-up perangkat.

## Gaya, caption, audio

- **Caption:** 1–2 kata, y 1250, font **Lilita One** (SIL OFL 1.1, dari `@fontsource/lilita-one`, disalin ke `public/fonts` oleh `npm run sync`). Putih untuk kata biasa, **kuning** untuk kata kapital, **hijau** untuk uang dan keberhasilan (ROBUX, JUTA, KAYA, LAKU, SUKA…), **merah** untuk musibah (BRUK, ROBOH, HANCUR, MIRING, BOCOR, PAAAK…).
- **Kamera:** setiap cut punya zoom/pan. Ada tracking naik di gedung, reaction close-up, dan shake saat bangunan roboh atau gedung miring.
- **Lokasi Roblox berbeda-beda:** plot baseplate hijau, jalan pertokoan, lokasi proyek di kota, plaza. **Dunia nyata:** ruang tamu dengan atap bocor, hujan di jendela, tetesan, genangan, ember.
- **SFX** (70 titik, volume 0,14–0,30, selalu di bawah narasi 1,0): palu, bangunan runtuh, koin, mesin kasir, pop, boing, tetesan air, record scratch, derit, sorakan. Semuanya disintesis sendiri (`npm run sfx`), tanpa lisensi pihak ketiga.
- **Watermark REXLOX** hanya di beberapa shot (S01, S13, S27).

## Struktur

```
src/
  index.ts, Root.tsx, Episode.tsx   composition REXLOX-EPISODE (+ StyleV2Preview)
  master.ts                         satu-satunya pintu ke master repository
  engine.tsx                        timing dari SRT, <Cut>, lip-sync
  fonts.ts                          Lilita One
  data/timeline.json                pembicara per kalimat, 27 shot, 70 SFX
  generated/episode.json            dibuat oleh validate (jangan diedit)
  rig/Actor.tsx, rig/poses.ts       karakter + gerakan (memalu, membangun, dll.)
  props/                            bangunan, efek (debu, koin, hati, tetesan, hujan), UI (counter, stempel, watermark)
  sets/Ep7Sets.tsx                  lokasi EP007
  shots/S01…S27.tsx                 adegan
CHARACTERS.md                       Character Bible EP007 dan aset yang kurang
```

## Status pengujian (di lingkungan pembuatan)

- `npm run validate` ✓, `tsc --noEmit` ✓, `remotion bundle` ✓, `remotion compositions` ✓ (REXLOX-EPISODE 2332 frame).
- **Belum dirender**, sesuai permintaan. Render dan still dijalankan sendiri di laptop.
