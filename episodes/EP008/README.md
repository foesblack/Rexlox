# REXLOX EP008 — Bagaimana Jika Kamu Menemukan TOMBOL yang Memberikan ROBUX?!

Episode Shorts REXLOX dengan **gaya v2**, gerakan halus (**§0.13**), dan **suasana hidup (§0.14)** ([`SCENE_STYLE.md`](../../SCENE_STYLE.md)). Dibuat dengan Remotion dan SVG 2D. Semua digambar dengan kode, tanpa gambar AI dan tanpa 3D. Format **1080 × 1920, 30 fps**, tanpa end screen.

Composition: **`REXLOX-EPISODE`**, **2714 frame = 90,47 detik = durasi `narasi.mp3`**. Tidak ada jeda tambahan. Timing mengikuti `narasi.srt` persis, dan audio tidak diubah.

**Gaya EP008 (mengikuti video referensi):**
- Cerita dimulai dari **suasana rumah**: keluarga di sofa, Ayah membaca koran, Rexlox main laptop. Tirai berayun, jam berdetak, awan lewat di jendela, dan uap naik dari mug.
- Lalu **kamera menyelam ke layar laptop** dan **masuk ke Roblox** (blok-blok biru menyusut). Pola ini dipakai di hook dan di setiap "Hari ke-n".
- Dunia Roblox **ramai NPC** yang berjalan, melambai, dan bersorak. Ada bendera hias, deretan rumah warna-warni, awan berjalan, serta pohon dan bunga yang bergoyang.
- Adegan Ayah datang, berbisik, dan penutup kembali ke rumah. Adegan kabur dan kejar-kejaran ada di lorong rumah.

## Render sekali jalan (paling mudah)

Dari **root repository** (folder `Rexlox`, tempat file `render-episode.cmd`), di terminal VS Code:

```
.\render-episode.cmd EP008
```

Perintah ini otomatis masuk ke `episodes\EP008`, menjalankan `npm install`, validasi, lalu render ke `episodes\EP008\out\REXLOX_EP008.mp4`. Tidak perlu `cd`.

Kalau sudah berada di dalam `episodes\EP008`, perintahnya `npm run semua` (= `npm install` + `npm run render`).

## Menjalankan per langkah (Windows, VS Code, PowerShell)

Buka terminal VS Code **di folder ini** (`episodes\EP008`):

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
| `npm install` | Memasang Remotion 4.0.543, React, dan font Lilita One (`@fontsource/lilita-one`). |
| `npx playwright install chromium` | Tersedia (Playwright 1.55.0), tapi **Remotion tidak memerlukannya**: Remotion mengunduh Chrome Headless Shell sendiri saat render pertama (`npm run browser`). Chromium Playwright masuk ke drive C: (±150 MB), jadi boleh dilewati kalau C: penuh. |
| `npm run validate` | Memeriksa file wajib, hash input, MP3, struktur SRT, naskah dan pembicara, shot dan registrasinya, SFX (file ada dan volume di bawah narasi), caption, durasi = audio (menolak `holds`), aset master, konsistensi karakter, serta registrasi composition `REXLOX-EPISODE`. Menulis `src/generated/episode.json`. |
| `npm run still -- 60 300 …` | Bundle sekali, lalu satu PNG per frame di `out/stills/`. Frame di luar 0–2713 dilewati dengan pesan (contoh: 2950). |
| `npm run render:test` | Video uji 540×960, encoding cepat: `out/REXLOX_EP008_test.mp4` |
| `npm run render` | Video final **H.264 + AAC, 1080×1920, 30 fps**: `out/REXLOX_EP008.mp4` |

Folder bundle sementara Remotion di Temp dihapus otomatis setelah render.

> Folder ini harus tetap di `episodes/EP008` di dalam repository Rexlox, karena karakter, rig, dan komponen gaya v2 diambil dari `../../src`.

## Storyboard (27 shot, ±60 cut; satu kalimat SRT = satu adegan)

| Shot | Kalimat | Dunia | Isi |
|---|---|---|---|
| S01 | 1 | **Rumah → Roblox** | Keluarga di sofa (Ayah membaca koran, Rexlox main laptop), kamera menyelam ke laptop, masuk Roblox: tombol merah raksasa di tengah kerumunan, teaser counter → 1.000.000 |
| S02 | 2–3 | Rumah → Roblox | **HARI 1** di rumah, menyelam ke laptop, Rexlox (nametag) berjalan di antara pemain, menemukan tombol |
| S03 | 4–6 | Roblox | Tekan sekali: kontak tepat di "TING!" (shake, kilat), counter → **100** |
| S04 | 7–8 | Roblox | "HAH?!" extreme close-up, menunjuk counter, memantul senang |
| S05 | 9–10 | Rumah → Roblox | **HARI 2**: Rexlox tidak sabar di sofa, menyelam, lalu berlari ke tombol |
| S06 | 11–12 | Roblox | "TING!" → counter **1.000** |
| S07 | 13–15 | Roblox | Lompat kegirangan, "WAAH!", "TOMBOL INI GOKIL!" |
| S08 | 16–18 | Rumah → Roblox | **HARI 3**: mengetik cepat di laptop, menyelam, lalu menekan tombol berkali-kali |
| S09 | 19–21 | Roblox | 10.000 → 50.000 → **100.000** + banner |
| S10 | 22–25 | **Rumah** | Ayah masuk ke ruang tamu, "Nak!", duduk menyempil dan menggeser Rexlox, lalu mengambil laptop |
| S11 | 26–28 | Roblox | Ayah menekan, "TIIING!" close-up tombol, counter → **1.000.000** |
| S12 | 29–30 | Roblox | "YAH! KITA JADI ORANG KAYA!" melompat dalam hujan koin |
| S13 | 31 | Roblox | **CTA:** Rexlox menawarkan tombol, stiker "1x PENCET GRATIS", tombol subscribe ditekan (cerita tidak berhenti) |
| S14 | 32–35 | Rumah → Roblox | **HARI 4**: Ayah menunjuk laptop, menyelam, lalu bergantian menekan, "Dan lagi!" ×2 |
| S15 | 36–40 | Roblox | 3 → 5 → 7 → **10 JUTA** (dramatic zoom, sinar, banner, badai koin) |
| S16 | 41–42 | Roblox | "YAH! KITA KAYA RAYA!!!" |
| S17 | 43–44 | Roblox | "Tapi tiba-tiba..." (record scratch), notifikasi misterius muncul |
| S18 | 45–47 | Roblox | "SELAMAT! MASA PERCOBAAN TOMBOL GRATIS SUDAH HABIS!", tagihan 10.000.000, counter **10.000.000 → 0** (sudden zoom, buzz) |
| S19 | 48–49 | Roblox | "HAH?! SEPULUH JUTA?!" Rexlox panik, counter 0 merah |
| S20 | 50 | **Rumah** | Ayah berbisik "ke warung dulu", lalu berjinjit pergi, Rexlox membeku di sofa |
| S21 | 51 | **Dunia nyata** | (record scratch) Ayah berjinjit di lorong menuju pintu, kamera mengikuti |
| S22 | 52–53 | Dunia nyata | Pintu terbuka, Ibu: "PAAAK! MAU KE MANA?!" |
| S23 | 54 | Dunia nyata | Ayah: "BELI GARAM, BUUU!" |
| S24 | 55–57 | Roblox | "HAHAHA!", saldo habis diputar ulang, keranjang kosong |
| S25 | 58 | Dunia nyata | Ayah kabur keluar pintu (lari, debu), Ibu kaget |
| S26 | 59–60 | Dunia nyata | "YAAAAH! BALIKIN ROBUX-KU!!!" Rexlox mengejar Ayah (kamera mengikuti) |
| S27 | 61 | **Rumah** | Ayah tertangkap di sofa, Ibu berjaga, Rexlox menunjuk laptop, panel komentar "TOMBOL" |

Tidak ada nama map Roblox. Watermark REXLOX hanya muncul di S01, S13, dan S27.

## Gaya, caption, audio

- **Caption:** 1–2 kata, y 1250, font **Lilita One** dengan outline hitam tebal. Warnanya:
  - **hijau** untuk Robux dan angka (ROBUX, RIBU, JUTA, SERATUS, KAYA, GRATIS…);
  - **merah** untuk bahaya (MERAH, HABIS, MEMBAYAR, MISTERIUS, NOTIFIKASI, PAAAK, KABUR, BALIKIN…);
  - **kuning** untuk kata kapital penting lainnya;
  - **putih** untuk kata biasa.
- **Kamera:** zoom, pan, dan tracking di setiap cut. Ada reaction close-up, shake di setiap kontak tombol, dramatic zoom di 10 juta, dan sudden zoom saat saldo jadi 0.
- **SFX** (96 titik, termasuk whoosh di setiap transisi masuk game, volume 0,12–0,26, selalu di bawah narasi 1,0): klik tombol, TING, tetes koin, counter naik, mesin kasir, notifikasi, buzz error, record scratch, langkah lari, pop, boing, sorakan. Semuanya disintesis sendiri (`npm run sfx`); `click`, `ting`, `tick`, `alert`, dan `run` baru dibuat untuk EP008. SFX kontak tombol jatuh di frame yang sama dengan kontak tangan.
- **Gerakan halus (§0.13):**
  - Pose disaring ±3 frame.
  - Karakter masuk pose dengan easing.
  - Ganti pose memakai `seq()` / `pressOnce()`.
  - Lip-sync kontinu.
  - Efek komik tumbuh masuk.

## Struktur

```
src/
  Episode.tsx, Root.tsx, engine.tsx, fonts.ts, master.ts
  data/timeline.json        pembicara per kalimat, 27 shot, 96 SFX (tanpa holds)
  generated/episode.json    dibuat oleh validate (jangan diedit)
  rig/Actor.tsx             + anim "run", animSpeed (mengendap)
  rig/poses.ts              + press / pressOnce / pressHits, run, panicRun, sneak, whisper, celebrate, nudged
  props/Ep8Props.tsx        RedButton, LightRays, NotificationPopup, StickerTag, EmptyCart, Flash
  props/Ui.tsx              RobuxCounter (+ danger = angka merah), Watermark, SubscribeButton
  props/Effects.tsx         CoinRain, DustCloud, Hearts…
  sets/Ambient.tsx          suasana hidup: Crowd, Bunting, DriftClouds, SwayTree, LivingRoomLife, MugSteam, Laptop, Newspaper, BlockWipe, diveKeys
  sets/Ep8Sets.tsx          Field (padang Roblox + NPC), ButtonField, HomeHallway (lorong rumah, jam & awan bergerak)
  shots/ep8.tsx             SofaFamily (keluarga di sofa), ButtonBeside, TwoPress, Hud
  shots/S01…S27.tsx
CHARACTERS.md               Character Bible yang dipakai dan aset yang kurang
```

## Status pengujian (di lingkungan pembuatan, tanpa render)

- `npm run validate` ✓
- `tsc --noEmit` ✓
- `remotion bundle` ✓ (tanpa browser)
- **Belum ada still atau video yang dibuat**, sesuai permintaan. Kualitas visual baru bisa dinilai setelah `npm run still` / `npm run render:test` di laptop.
