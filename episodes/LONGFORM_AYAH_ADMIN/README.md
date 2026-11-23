# REXLOX LONGFORM: Bagaimana Jika AYAH Jadi ADMIN ROBLOX Selama 24 Jam?! (revisi 3D)

- **Engine:** Remotion 4 sebagai pengatur waktu dan audio, ditambah **Three.js lewat @remotion/three / React Three Fiber**. Animasi **Roblox R6 3D**: balok volumetrik, bisa dilihat dari depan, tiga perempat, samping dan belakang.
- **Pengecualian aturan proyek:** larangan 3D di CLAUDE.md dikecualikan **hanya untuk episode ini**, atas permintaan pemilik (revisi 21 Nov 2026).
- **Format:** 3840×2160 (4K UHD, 16:9), 30 fps, composition `REXLOX-LONGFORM-AYAH-ADMIN`.
- **Durasi:** 13059 frame (**435,30 detik**, ±7:15).
  - Timeline referensi 11656 frame + 1403 frame aksi tanpa dialog.
  - Revisi 3D menambah 150 frame supaya aksi terbaca: merangkak/bersin S07, kejaran S05, menyeberang S09, montase bangun S10.
- **Suara:** 103 MP3 dialog final, **tidak diubah** (SHA-256 dicek). Tanpa narator. Rexlox = Rehan, Ayah = Mizani, Ibu = Zorin.

> ⚠ **Status:** kode revisi 3D lengkap dan lulus validasi non-render, tetapi **render, still dan preview BELUM pernah dijalankan oleh Claude** (sesuai brief). Kualitas gerak, clipping, pencahayaan dan identitas dari sudut lain **belum terbukti**. Periksa dulu empat cuplikan di bawah sebelum render penuh.

Versi 2D sebelumnya masih ada di `src/scenes/` sebagai referensi, tetapi tidak dipakai Film.tsx. Videonya: `F:\Rexlox\outputs\REXLOX_LONGFORM_AYAH_ADMIN_v1.mp4`.

## Menjalankan di laptop

Jalankan semua perintah **di dalam folder ini** (`episodes/LONGFORM_AYAH_ADMIN`), dengan repo Rexlox lengkap, karena karakter master dibaca dari `../../src`.

```powershell
npm install
```
```powershell
npx playwright install chromium
```
```powershell
npm run validate
```

Render memakai WebGL. `remotion.config.ts` sudah menyetel `setChromiumOpenGlRenderer('angle')` dan concurrency 2. Laptop tanpa GPU yang layak bisa mengganti `'angle'` ke `'swangle'`, tetapi jauh lebih lambat.

## Periksa 4 cuplikan dulu (sebelum render penuh)

Tiap perintah membuat MP4 setengah ukuran (1920×1080) di `out/REXLOX_LONGFORM_AYAH_ADMIN_test_<nama>.mp4`. Rentang frame dihitung dari production timeline.

| Cuplikan | Perintah | Frame | Waktu | Yang diperiksa |
|---|---|---|---|---|
| Pembuka (S01) | `npm run render:test -- opening` | 0–619 | 0:00–0:20,6 | Panel ditekan di detik pertama; wajah Rexlox tiga perempat di ±0,6 s; NPC bereaksi berbeda; kaki tidak meluncur saat Rexlox melangkah; wajah tetap di kepala saat menoleh |
| Kejaran (S05) | `npm run render:test -- chase` | 5377–5918 | 2:59,2–3:17,3 | Sapu berbalik dari buku ke pemain; Rexlox berbelok, Ayah telat berbelok; ayunan langkah lari sesuai kecepatan; masuk ke bawah meja tanpa kepala menembus meja; Budi/Sinta tersapu ke ruang tunggu |
| Klimaks (S09) | `npm run render:test -- climax` | 9809–11226 | 5:27,0–6:14,2 | Meja dibalik dan menapak di dua sisi jurang; Ayah merangkak (torso mendatar) dengan goyangan; buku tersangkut; sapu berbalik; close-up dan POV rumah sebelum tombol; countdown 3-2-1 lalu sapu membeku sebelum menyentuh Ayah |
| Ending (S10) | `npm run render:test -- ending` | 12404–13058 | 6:53,5–7:15,3 | Montase membangun bersama; rumah nyata sore; koran Ayah dan PR Ibu di tangan; punchline "Yaaah!"; tanpa CTA |

```powershell
npm run render:test -- opening
```
```powershell
npm run render:test -- chase
```
```powershell
npm run render:test -- climax
```
```powershell
npm run render:test -- ending
```

Untuk mengecek satu frame 4K (PNG di `out/stills/`), pakai `npm run still -- <frame…>`. Tanpa argumen, perintah ini membuat satu frame per adegan.

```powershell
npm run still -- 30 1203 2837 3899 5545 6700 7470 9080 10376 12600
```

Kalau keempat cuplikan sudah baik, jalankan render penuh (4K H.264 + AAC → `out/REXLOX_LONGFORM_AYAH_ADMIN.mp4`). Kalau drive C: penuh, arahkan `TEMP`/`TMP` ke drive lain dulu.

```powershell
npm run render
```

## Perintah

| Perintah | Isi |
|---|---|
| `npm run validate` | Cek non-render: sinkron master, timeline vs referensi, SHA-256 103 MP3, urutan scene → turn, SRT global, 4K/30 fps, composition, 10 adegan 3D di Film.tsx, cue musik/SFX, character lock, 3D deterministik (tanpa Math.random/Date.now/useFrame), tanpa model eksternal/path absolut/kredensial, shot list manual (semua ref valid, tanpa autoShots), `tsc` |
| `npm run check:framing` | Pemeriksaan numerik setiap frame (framing, occlusion, OTS, kontak, state UI, kontras, kaki) dengan kamera final; tulis `docs/FRAMING_REPORT.md` (±10 menit, tanpa render) |
| `npm run shotlist` | Tulis ulang `docs/SHOTLIST.md` dari data kamera + catatan per shot (pandangan, kontak, NPC, UI, alasan cut, kamera final dari laporan) |
| `npm run timeline` | Bangun ulang production timeline + SRT global dari `reference/package/timing.json` + `src/data/pacing.json` |
| `npm run render:test -- <opening\|chase\|climax\|ending>` | Cuplikan uji setengah ukuran |
| `npm run render` | Film penuh 4K |
| `npm run dev` | Remotion Studio |

## Struktur revisi 3D

```
src/three/Rig3D.tsx        rig R6 3D: ukuran, warna, rambut dan dekal dari master (lihat docs/MAPPING_3D.md)
src/three/paint.ts         path SVG master → Shape 3D; dekal torso + wajah master → tekstur
src/three/motion.ts        pustaka aksi spesifik (jalan/lari dengan kaki menapak, merangkak, dorong, tekan tombol,
                           tumpuk buku, uji pijakan, geser buku, seimbang, bersin, tangan di bahu, …)
src/three/performer.ts     blocking + akting per frame: path, arah hadap, aksi, pandangan, ekspresi, kedip, mulut
src/three/props3d.tsx      panel ADMIN holo, tablet, buku, meja, sapu robot, gerbang, pos reset, rumah, sekolah, …
src/three/sets3d.tsx       Arena3D (satu geografi tetap) dan Home3D
src/three/Stage3D.tsx      ThreeCanvas, cahaya berarah + bayangan, kamera dari shot list
src/three/shots/Sxx.ts     shot list MANUAL per adegan (data yang sama untuk kamera dan dokumen)
src/scenes3d/Sxx.tsx       sepuluh adegan 3D
docs/SHOTLIST.md           157 shot: tujuan, frame, framing, kamera/target/lensa, aksi, pendengar, prop, transisi, audio
docs/CHECKLIST_3D.md       checklist S01–S10 + risiko yang harus dilihat saat render tes
docs/MAPPING_3D.md         pemetaan master 2D → 3D
```

## Aturan yang tetap berlaku

- **Audio dan timing:**
  - Timestamp lokal MP3 tidak berubah. Posisi global diurutkan scene → turn.
  - Retiming hanya lewat `src/data/pacing.json` + `npm run timeline`. Audio, SRT, cue dan event ikut bergeser bersama.
  - `reference_timeline.mp3` tidak dipakai.
- **Caption:** hanya saat diucapkan, maksimal 2 baris. Tag ekspresi tidak ditampilkan.
- **Determinisme:** semua gerak dihitung dari nomor frame (tanpa wall clock, delta time, atau physics). Render paralel menghasilkan frame yang sama.

Lihat [CHARACTERS.md](CHARACTERS.md), [LICENSES.md](LICENSES.md), [docs/MAPPING_3D.md](docs/MAPPING_3D.md), [docs/CHECKLIST_3D.md](docs/CHECKLIST_3D.md), [docs/SHOTLIST.md](docs/SHOTLIST.md).
