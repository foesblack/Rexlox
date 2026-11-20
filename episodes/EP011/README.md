# REXLOX EP011 — Bagaimana Jika Setiap Kamu MENANGIS, Air Matamu Jadi ROBUX?!

Episode Shorts REXLOX dengan **gaya v2**, gerakan halus (§0.13), dan suasana hidup (§0.14) ([`SCENE_STYLE.md`](../../SCENE_STYLE.md)). Dibangun dari sistem EP010: master rig Rexlox dan Ayah, kamera, caption Lilita One, SFX sintetis, dan ruang tamu yang hidup.

Remotion, SVG 2D, semua digambar dengan kode (tanpa AI, tanpa 3D). Format **1080 × 1920, 30 fps**. Tanpa end screen dan tanpa judul panjang di awal: video langsung dibuka dengan hook visual.

- Composition: **`REXLOX-EPISODE`**
- Durasi: **2663 frame = 88,77 detik = durasi `narasi.mp3`** (88,764 detik). Durasinya tidak dipaksa jadi 58 detik.
- Timing mengikuti `narasi.srt` (42 kalimat). Audio tidak diubah dan hash-nya dikunci.
- Branch: `episode-011-crying-robux`

## Render (di laptop)

Dari root repository (folder `Rexlox`):

```
.\render-episode.cmd EP011
```

Atau per langkah di `episodes\EP011`:

```
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1760 2450 2950
npm run render:test
npm run render
```

- `npm run validate` memeriksa:
  - audio, hash, dan struktur SRT;
  - kecocokan naskah dan pembicara;
  - shot, termasuk **tidak ada shot berdurasi nol atau negatif**;
  - SFX lebih pelan dari narasi, caption;
  - durasi = MP3, aset master, konsistensi karakter, composition terdaftar;
  - dependensi dan **typecheck**.
- `npm run still` melewati frame di luar 0–2662 dengan pesan. Pada contoh di atas, frame 2950 dilewati.
- Hasil render ada di `out/REXLOX_EP011_test.mp4` (uji) dan `out/REXLOX_EP011.mp4` (final, H.264 + AAC).

## Sistem air mata → Robux (fitur utama, reusable)

`src/rig/Tears.tsx` + `<Actor tears={…} />`:

| Mode | Isi |
|---|---|
| `form` | Air mata menggenang di bawah mata (membesar), lalu menetes |
| `drip` | Tetes sesekali (kecewa) |
| `stream` | Menangis terus (crying loop) |
| `flood` | Menangis keras: tetesan menyembur ke kiri-kanan seperti cartoon sprinkler |

- `robux: true`: setiap tetes **berubah menjadi koin Robux** di udara, dengan pop dan cincin kilau.
- `coin: 'fly'`: koin terbang melengkung ke counter.
- `coin: 'fall'`: koin jatuh ke lantai.
- **Titik keluar air mata mengikuti rig.** Posisi mata master (x 272 / 385, y 266) diputar sesuai `headRotate` di sekitar pivot leher (330, 350), lalu digeser sesuai `bodyX/bodyY/torsoY/headY` **pada frame tetesan itu lahir**. Jadi air mata selalu keluar dari mata, walaupun kepala miring, badan memantul, atau karakter bernapas.
- **Deterministik:** semua "acak" memakai hash dari nomor frame, tidak memakai `Math.random()`.
- **`CoinFlood`** membuat tumpukan atau banjir koin yang naik bertahap. Bentuknya satu gundukan path ditambah ±70 koin permukaan, jadi ringan walaupun terlihat ratusan.
- **`quiver`:** mulut gemetar (berusaha menangis), dipakai bersama `eyesClosed` (mata dipejamkan).

## Storyboard (23 shot, ±45 cut)

| Shot | Kalimat | Isi |
|---|---|---|
| S01 | 1–2 | Hook: **close-up mata**, air mata menggenang dan menetes, lalu **berubah jadi koin**; kemudian terus menangis, koin terbang ke counter |
| S02 | 3–5 | **HARI 1**: main di laptop, **KALAH!** (layar game over), menangis, lalu "Tapi tiba-tiba..." push-in |
| S03 | 6–7 | **TING!**: tetes pertama jadi koin tepat di TING (kilat, shake), lalu semakin banyak |
| S04 | 8 | "HAH?! NANGIS BISA DAPAT ROBUX?!" kaget lalu kegirangan |
| S05 | 9–11 | **HARI 2**: berusaha menangis (mata dipejam, mulut gemetar), **air mata tidak keluar**, kesal |
| S06 | 12–13 | **Film sedih buatan sendiri** (anak anjing di bawah hujan melambai ke perahu kertas), lalu "HUAAAA!" |
| S07 | 14–15 | Air mata mengalir di depan TV, lalu **10.000 R$** |
| S08 | 16 | "HAHAHA! AKHIRNYA KAYA!" |
| S09 | 17–19 | **HARI 3**: maraton film sedih, counter terus naik |
| S10 | 20–22 | **100.000 → 500.000 → 1.000.000 R$** (satu cut per angka, quick zoom, banner) |
| S11 | 23–24 | Sudah hafal ("HAFAL..."), lalu **malah tertawa**, tanpa air mata |
| S12 | 25 | "ADUH! SEKARANG GIMANA CARA NANGIS?!" panik |
| S13 | 26 | **CTA**: kotak tisu muncul di samping Rexlox, "1 TISU GRATIS", tombol subscribe |
| S14 | 27–29 | **HARI 4**: ekspresi lucu berusaha menangis (mata, mulut gemetar, wajah sedih), **GAGAL!** |
| S15 | 30 | **Ayah** (master) masuk membawa kertas ujian |
| S16 | 31–32 | Ayah: "Nak... ini nilai ujian kamu?"; Rexlox gugup: "Hehe... kenapa, Yah?" |
| S17 | 33 | "MATEMATIKA KAMU DAPAT NOL?!": kertas **MATEMATIKA: 0** muncul besar |
| S18 | 34–35 | Narator berhenti: **dramatic zoom** ke wajah Rexlox, bibir gemetar, air mata menggenang |
| S19 | 36 | "HUAAAAAAAA!!!": **intense crying**, semburan koin, koin mulai menumpuk |
| S20 | 37–38 | **Banjir Robux** naik bertahap; Ayah terjebak; "SELURUH RUMAH PENUH ROBUX!" |
| S21 | 39 | Ayah panik (melambai), terjebak setinggi dada: "NAK! BERHENTI NANGIS! AYAH NGGAK BISA KELUAR!" |
| S22 | 40–41 | Koin terus naik, **Ayah tenggelam** (hanya kepala dan tangan), "TOLONG!" |
| S23 | 42 | Panel komentar **NANGIS** + Rexlox masih menangis koin. Tanpa end screen |

Watermark hanya muncul di S01, S13, dan S23.

## Caption, audio

- **Caption** 1–2 kata, Lilita One dengan outline hitam. Warnanya:
  - **hijau** untuk Robux dan angka uang (ROBUX, KAYA, GRATIS, SEPULUH/SERATUS/LIMA RATUS RIBU, SATU JUTA);
  - **merah** untuk bahaya dan panik (GAGAL, NOL, BANJIR, TENGGELAM, BERHENTI, ADUH…);
  - **kuning** untuk punchline (kata kapital lain);
  - **putih** untuk kata biasa.
- Posisi caption tetap y 1250. Counter ada di atas (y 300), atau di bawah (y 1480) pada S23 supaya tidak tertutup panel komentar.
- **SFX** (59 titik, volume 0,06–0,24, selalu di bawah narasi): isak pelan (`sob`), tetes (`drip`), `ting`, koin, `tick`, kasir, buzz gagal, kertas (`paper`), slam, longsoran koin (`avalanche`), boing, sorakan. Semuanya disintesis (`npm run sfx`). `paper`, `avalanche`, dan `sob` baru dibuat untuk EP011.

## Struktur

```
src/rig/Tears.tsx          TearLayer (form/drip/stream/flood → Robux), CoinFlood, EYE_SPOTS, rotateAroundNeck
src/rig/Actor.tsx          + tears, quiver, hold="score"
src/rig/poses.ts           + cryHands, wail, flail, strain
src/props/Ep11Props.tsx    SadMovie (film sedih buatan sendiri), SadTV, GameOverScreen, ScorePaper, ScoreReveal, TissueBox
src/shots/ep11.tsx         SofaRex (+ tears, layar laptop), Wallet, ClassScene, …
src/shots/S01…S23.tsx
src/data/timeline.json     pembicara, 23 shot, 59 SFX
```

## Status (di lingkungan pembuatan)

- `npm run validate` ✓ (termasuk durasi shot positif, dependensi, dan typecheck)
- `remotion bundle` ✓
- **Tidak ada render, still, atau preview** yang dijalankan.
