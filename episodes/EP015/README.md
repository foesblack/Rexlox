# REXLOX EP015 — Bagaimana Jika Kamu Bisa Mengambil APA PUN dari Dalam TV?! 📺😱

Short 9:16, Remotion + TypeScript, SVG 2D flat, Roblox R6 (master rig), 1080 × 1920, 30 fps, tanpa end screen.

| | |
|---|---|
| Komposisi | **`RexloxTv30Detik`** (`src/Root.tsx`) |
| Branch / basis | `episode/tv-30-detik` dari `origin/main` **7dd50999daace475e895892037aff24b622cb21b** |
| Durasi | **1497 frame = 49,90 s** (audio 49,868 s, dibulatkan ke atas) |
| Output render | `out/REXLOX_EP015.mp4` (H.264 + AAC) |
| Narasi | `public/narasi.mp3` (ZIP V5 revisi iPhone, SHA-256 `aae478d6…a75ab5`, utuh, tidak di-encode ulang) |
| Timing | `public/narasi.srt` (24 cue, satu ujaran per cue) + onset kata `src/data/words.json` |
| Penutur | Ganesh = narator (di luar layar), Rehan = Rexlox, Mizani = Ayah, Zorin = Ibu |

## Perintah (PowerShell, di folder episode)

```powershell
cd "F:\Rexlox\work\Rexlox-TV-30-Detik\episodes\EP015"
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1100 1250 1450
npm run render:test
npm run render
```

`still` menerima indeks frame berbasis nol. Frame di luar 0–1496 dilewati dengan pesan; frame 1760, 2450 dan 2950 dari `RENDER_INSTRUCTIONS.md` ada di luar durasi aktual. Frame pengganti yang dekat dengan onset cue: 1100 (portal menutup), 1250 ("Siapa yang menghancurkan sofa?!"), dan 1450 (CTA + panel komentar). Frame lain yang berguna diperiksa: 115 (tangan + riak, angka 30), 330 (kardus keluar), 470 (moncong keluar, Ayah memegang kap), 566/580 (benturan + sofa patah), 644 (remote menekan tombol), 760 (gigitan), 990 (tarik-menarik, "dua"), 1040 (Ayah selamat, mobil masuk).

## Yang diperiksa `npm run validate` (tanpa render)

| Langkah | Isi |
|---|---|
| `scripts/validate.mjs` | Hash input dikunci; MP3 diukur per frame MPEG; SRT berurutan, tidak tumpang-tindih, ada di dalam audio; teks SRT = naskah per penutur; shot mencakup semua cue; caption 1–2 kata yang mengikuti onset kata rekaman; durasi = audio; aset master ada; tidak ada override desain karakter; komposisi `RexloxTv30Detik`, 1080×1920, 30 fps. Kalau audio/SRT belum ada, muncul pesan **PRAPRODUKSI** yang jelas. |
| `tsc --noEmit` | TypeScript episode + master. |
| `scripts/check-tree.mjs` | Semua 1497 frame dirender ke markup (tanpa gambar): wajah di area aman, caption/UI tidak menutupi wajah, wajah tidak saling menutup, HTML tidak ada di dalam SVG, lembar blocking ada di setiap cut, beat countdown dan panel komentar ada pada cue yang benar. |
| `scripts/check-world.mjs` | Semua frame di **world space (cm)** dan **screen space** (setelah kamera, termasuk shake): skala, pijakan, tabrakan (badan, TV, ramp, mobil, spion, sofa, tanaman, lampu, dinding, prop di lantai), genggaman, penyeberangan portal (penampang mobil di dalam aperture, roda bertumpu), T-Rex hanya di dunia TV, batas rig, kecepatan, titik aksi tidak tertutup caption/UI, titik wajib tetap di dalam frame, lapisan portal, berkas SFX dan sinkron transient. Pengecualian hanya untuk pasangan dan interval yang tercatat. Laporan: `out/validation/check-world.json`. |
| `scripts/check-mix.mjs` | Mix offline narasi + semua SFX (volume, ducking, fade yang sama): sample peak, perkiraan true peak (≤ −1 dBTP), clipping, jarak VO di atas SFX per cue (≥ 6 dB), sisa bunyi setelah cue terakhir. Laporan: `out/validation/mix-report.json`. `node scripts/check-mix.mjs --wav` membuat `out/validation/mix-preview.wav` untuk didengar. |

`npm run docs` menulis ulang [`docs/EXCEPTIONS_SFX.md`](docs/EXCEPTIONS_SFX.md), berisi tabel pengecualian per shot dengan frame, tabel cut, dan daftar SFX.

## Struktur

| Folder | Isi |
|---|---|
| `src/world/` | Satuan cm + kamera pinhole tetap (`space.ts`), poligon flat SVG untuk prop balok (`poly.ts`), geometri rig dalam cm (`body.ts`), ruang tamu, TV + masking aperture, sprite, `WorldView` (urutan kedalaman). |
| `src/story/` | Logika cerita **murni** per frame global, dipakai bersama oleh gambar dan checker: `beats.ts` (frame dari rekaman), `car.ts` (mobil, sofa, puing), `cast.ts` (blocking, pose, tangan), `props.ts` (remote, ayam, kardus, T-Rex, riak, kanal), `sfx.ts`, `exceptions.ts`. |
| `src/shots/` | `cuts.tsx` memuat 36 cut TV-01 sampai TV-10 dengan kamera dan lembar blocking; `TV01.tsx` sampai `TV10.tsx`. |
| `scripts/` | validate, check-tree, check-world, check-mix, make-sfx-tv, still, render. |

## Skala (satu sistem satuan)

Semua objek ditempatkan dalam **cm** dan diproyeksikan oleh satu kamera tetap. Shot hanya melakukan zoom, pan, atau shake pada seluruh gambar; tidak ada aset yang diskalakan sendiri.

- Konversi karakter: Character Bible tidak memberi tinggi absolut. Acuannya **Ayah = 175 cm**, dan Ayah = 752 unit rig (anchor master), jadi 1 cm = 4,297 unit. Rexlox menjadi 172 cm dan Ibu 176 cm (termasuk sanggul). Rasio resmi tidak diubah.
- TV 150″ 16:9: aperture **332 × 187 cm**, bezel 6/8 cm, kedalaman 8 cm, kaki 4 cm.
- Mobil: 480 × 203 cm (227 cm dengan spion) × 114 cm, roda Ø 68 cm, desain balok sendiri tanpa logo. Mobil keluar menyerong 30° ke kiri kamera; penampangnya di bidang portal 262 cm, jadi masih ada sisa 35 cm di tiap sisi aperture. Roda bertumpu pada ramp portal (12 cm → lantai dalam 60 cm), dengan tapak ban selalu di titik tanah tertinggi.
- Sofa 220 × 90 cm, dudukan 44 (+14) cm, sandaran 85 cm. Ruang tamu lebar 940 cm, pintu Ibu di dinding kanan.
- T-Rex: kepala 150 × 90 cm, hanya kepala dan sebagian leher yang terlihat, dan selalu di dalam dunia TV (terpotong aperture).

## Keputusan blocking

- **Batas rig master:** lengan kanan hanya bisa meraih ke kiri gambar, lengan kiri ke kanan gambar (maks. 30° ke dalam). Karena itu tidak ada barang yang dioper antartangan:
  - Rexlox meraih ke dalam TV dengan tangan kanan, sementara remote ada di tangan kiri sejak awal.
  - Ayam goreng dilempar ke sofa. Saat sofa patah, ayam jatuh ke lantai.
  - Kardus diletakkan di lantai sebelum Rexlox ikut menarik mobil.
- **Ayah dan Rexlox menarik dari dua sisi mobil:** Ayah di sisi kanan mobil (kiri kamera) memegang tepi kap dengan tangan kiri, Rexlox di sisi kiri yang terlihat memegang dengan tangan kanan. Moncong menyembul sekitar 2 m dulu, baru Ayah memegang kap, karena di sisi itu ruang ke dinding TV terlalu sempit.
- **Penyelamatan:** Rexlox berlari memutar di depan semua orang (dekat kamera) supaya wajahnya tidak pernah menutupi wajah Ayah, lalu menangkap tangan kanan Ayah pada "Tiga".
- **Duduk di lantai tidak dipakai:** rig R6 hanya punya tampak depan, sehingga kaki akan menembus lantai. Setelah selamat, keduanya berdiri terengah.
- **Countdown:** muncul saat portal aktif. Angka jangkar 30/25/15/3/2/1 dicocokkan dengan onset kata ("30" f112, "25" f227, "15" f489, "Tiga" f962, "dua" f986, "satu" f1011). Angka tidak pernah naik dan hilang setelah portal menutup (f1097, saat Ayah sudah aman sejak f1046).
- **Penutup:** CTA di ruang tamu yang sama, dengan panel komentar resmi (`CommentsPanel`, sama seperti episode lain). Watermark disembunyikan saat panel muncul. Video selesai saat audio selesai.

## Masih perlu dicek di mesin lokal

- Belum ada yang melihat frame atau memutar video ini. Checker hanya mengukur geometri dan markup, tidak menilai tampilan. Silakan periksa still di atas lalu tonton `render:test` di ponsel.
- Transkripsi otomatis berbeda dari naskah di beberapa tempat ("di larang menonton" vs "dilarang nonton", "lambur jini" = Lamborghini, "Sekor" = Seekor). Teks SRT tetap mengikuti naskah; dengarkan apakah rekamannya memang sesuai.
- SFX adalah Foley sintetis berlapis buatan sendiri (`scripts/make-sfx-tv.mjs`), bukan rekaman Foley asli. Dengarkan dengan headphone dan speaker ponsel (mono). Jika tersedia rekaman berlisensi, file di `public/sfx/` bisa diganti dengan nama yang sama.
- Perkiraan true peak berasal dari mix offline; mixer Remotion bisa sedikit berbeda. Konfirmasi tidak ada clipping pada hasil render.
