# REXLOX LONGFORM: Bagaimana Jika AYAH Jadi ADMIN ROBLOX Selama 24 Jam?!

- **Engine:** Remotion 4 + React + TypeScript. Semua visual SVG 2D.
- **Format:** 3840×2160 (4K UHD, 16:9), 30 fps. Komposisi dibuat langsung di 4K, bukan upscale 1080p.
- **Composition ID:** `REXLOX-LONGFORM-AYAH-ADMIN`
- **Durasi:** 12909 frame (**430,30 detik**, ±7:10). Durasi mengikuti production timeline. Timeline referensi 11656 frame ditambah 1253 frame aksi tanpa dialog.
- **Suara:** 103 MP3 dialog individual tanpa narator. Rexlox = Rehan, Ayah = Mizani, Ibu = Zorin.

> ⚠ **Status:** source code siap dijalankan, tetapi **preview visual dan render BELUM pernah dijalankan** (sesuai brief, Claude hanya melakukan validasi non-render). Cek hasilnya dulu dengan `npm run render:test` atau `npm run still` di laptop.

## Menjalankan di laptop

Semua perintah dijalankan **di dalam folder ini** (`episodes/LONGFORM_AYAH_ADMIN`), dengan repo Rexlox lengkap karena karakter master diimpor dari `../../src`.

```powershell
npm install
```
```powershell
npx playwright install chromium
```
```powershell
npm run validate
```
```powershell
npm run still -- 30 1070 2837 3682 5569 6542 7759 10209 10949 12457
```
```powershell
npm run render:test
```
```powershell
npm run render
```

| Perintah | Isi |
|---|---|
| `npm run validate` | Cek non-render: SHA-256 103 MP3 vs manifest, urutan scene → turn, production timeline vs timestamp lokal, SRT global, format 4K/30 fps, composition, cue musik/SFX, character lock, path relatif, tidak ada kredensial, `tsc`. |
| `npm run still -- <frame…>` | PNG 4K ke `out/stills/`. Frame di luar 0–12908 dilewati dengan pesan. Tanpa argumen: satu frame per adegan. |
| `npm run render:test` | Cuplikan 60 detik pertama (frame 0–1799: S01, S02, awal S03), skala 0,5 (1920×1080) → `out/REXLOX_LONGFORM_AYAH_ADMIN_test.mp4`. |
| `npm run render` | Film penuh 4K, H.264 + AAC → `out/REXLOX_LONGFORM_AYAH_ADMIN.mp4`. Render 4K berat, perkirakan waktu lama. Kalau drive C: penuh, arahkan `TEMP`/`TMP` ke drive lain sebelum render. |
| `npm run dev` | Remotion Studio, untuk melihat dan menggeser timeline. |
| `npm run timeline` | Membangun ulang `src/data/production_timeline.json` + SRT global dari `reference/package/timing.json` dan `src/data/pacing.json`. |
| `node scripts/make-sfx.mjs` / `node scripts/make-music.mjs` | Membuat ulang SFX/musik prosedural. Hasilnya sudah ada di `public/`. |

## Still per adegan

Frame global yang mewakili setiap adegan:

| Adegan | Frame | Isi |
|---|---|---|
| S01 | 30, 248 | Close-up wajah Rexlox + panel ADMIN (dalam 3 detik pertama); dialog di lapangan berseragam |
| S02 | 660, 1070, 1790 | Kartu "BEBERAPA MENIT SEBELUMNYA"; insert tablet (Ayah jatuh di lantai merah); hadiah ADMIN dipencet |
| S03 | 2107, 2837 | Gerbang terkunci + hujan buku PR; naik tangga buku melewati gerbang |
| S04 | 3352, 3682, 4272 | Kaki mencoba lompat tanpa terangkat; jembatan raksasa; teras + koran rumah Ayah |
| S05 | 4809, 5569, 5849 | Panel "HAPUS SEMUA OBJEK BERGERAK"; dikejar sapu; NPC tersapu ke ruang tunggu |
| S06 | 6542, 7097 | Panel merah penuh antrean; opsi TUNGGU ANTREAN / RESET SESI |
| S07 | 7424, 7759 | Gag bersin saat merangkak; jendela biru kamar Rexlox |
| S08 | 8534, 8814 | Wide pos reset di seberang jurang; Ayah gagal lompat |
| S09 | 9759, 10209, 10949, 11019 | Meja jatuh jadi titian; Ayah merangkak di meja; countdown konfirmasi; gelombang reset |
| S10 | 11137, 12367, 12457, 12887 | Pemain kembali dan bisa lompat; montase bangun rumah; Ibu datang membawa PR; akhir |

## Struktur

```
src/
  Root.tsx              composition 4K (ID di atas)
  Film.tsx              10 adegan, 103 Html5Audio dialog, caption, musik + SFX
  engine.tsx            production timeline, konteks adegan, lip-sync word_activity, ShotCam (cut keras + easing)
  acting.ts             akting otomatis dari tag ekspresi (pose/wajah pembicara + reaksi pendengar), autoShots
  stage.tsx             Stage = set + cast + kamera; CastMember (path, walk/run hanya saat bergerak, basePose)
  scenes/S01…S10.tsx    blocking per adegan; scenes/common.tsx untuk helper
  sets/Arena.tsx        server: sekolah + menara bel, gerbang obby, jurang, pos reset, rumah Ayah, ruang tunggu
  sets/Home4K.tsx       ruang keluarga nyata (4K)
  props/Admin.tsx       panel ADMIN, buku/tangga buku, meja/titian, sapu robot, gerbang, pos reset, tablet, rumah bangun
  ui.tsx                kartu judul, Pop, countdown, gelombang reset, watermark
  data/pacing.json      27 jendela aksi tanpa dialog (sumber retiming)
  data/production_timeline.json   SATU sumber timing produksi (hasil build-timeline)
  data/cues.json        musik + SFX, ditambatkan ke line/event/scene (ikut otomatis saat retiming)
public/audio/dialogue/  103 MP3 asli (tidak diubah; SHA-256 dicek)
public/subtitles/       SRT lokal per dialog + production_global.srt (SRT global produksi)
public/music, public/sfx  audio prosedural (lihat LICENSES.md)
reference/package/      paket asli (naskah, timing.json referensi, manifest, narasi.srt, …) — referensi, tidak diubah
```

## Aturan timing

- Timestamp lokal setiap MP3 tidak diubah. Posisi global diurutkan berdasarkan `scene_id` lalu `turn`, bukan nama file.
- Film diperpanjang hanya dengan jendela aksi tanpa dialog di `src/data/pacing.json`, tanpa filler.
- Untuk retiming, ubah `pacing.json`, lalu jalankan `npm run timeline`. Posisi audio, adegan, event (shot/aksi), cue musik/SFX, SRT global dan `durationInFrames` ikut bergerak bersama. `npm run validate` gagal kalau hasilnya tidak sinkron.
- `reference_timeline.mp3` tidak disertakan dan tidak dipakai. File itu hanya untuk referensi, jadi tidak diputar bersamaan dengan MP3 individual.
- Tag ekspresi (`[shocked]` dan sejenisnya) hanya arahan akting dan tidak pernah ditampilkan.

## Caption

- Caption hanya tampil selama kata diucapkan (dari timestamp lokal).
- Maksimal 2 baris seimbang (±42 karakter per baris), font Lilita One 108 px di bagian bawah.
- Warna per pembicara: Rexlox putih, Ayah kuning, Ibu pink.
- Adegan tanpa dialog tidak memakai caption.

## Catatan produksi

Lihat [CHARACTERS.md](CHARACTERS.md) untuk character lock dan hal yang belum ditentukan, dan [LICENSES.md](LICENSES.md) untuk sumber aset.
