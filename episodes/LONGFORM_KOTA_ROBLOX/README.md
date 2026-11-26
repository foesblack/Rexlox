# LONGFORM_TERKAYA — Bagaimana Jika Kamu Jadi Pemain TERKAYA di Roblox?!

Film 3D Roblox R6 (Remotion + Three.js), **3840×2160, 16:9, 30 fps, 18.931 frame (10:31,03)**, 15 adegan, 127 MP3 dialog individual.
Komposisi: `REXLOX-LONGFORM-TERKAYA`. Output: `out/REXLOX_LONGFORM_TERKAYA.mp4`.

## Render (dijalankan pemilik)

Di folder ini (`episodes/LONGFORM_TERKAYA`):

```powershell
npm install
npm run render
```

`npm run render` = validasi lalu `scripts/render-chunks.mjs`: merender per adegan ke `out/chunks/`, audio sekali, lalu menggabungkan tanpa encode ulang. Kalau terhenti, jalankan perintah yang sama: adegan yang sudah jadi dilewati. Kalau kode berubah, potongan lama dibuang otomatis.

| Perintah | Isi |
|---|---|
| `npm run validate` | cek non-render (audio, subtitle, timeline, cue, cast, shot list, TypeScript) |
| `npm run check:framing [-- S08]` | pemeriksaan numerik setiap frame (tanpa render) |
| `npm run still -- 60 300 1000 1760 2450 2950` | gambar diam 4K ke `out/stills/` |
| `npm run render:test -- S08` | satu adegan skala ½ (atau `opening` / `ending`) |
| `npm run render:single` | satu kali jalan tanpa potongan |
| `npm run timeline` / `npm run shotlist` | buat ulang timeline + SRT / docs/SHOTLIST.md |

`npx playwright install chromium` tidak wajib: Remotion memakai Chrome Headless Shell miliknya sendiri.

## Sumber data

- `reference/package/` = data paket pemilik (tidak diubah; path lokal komputer di manifest dibuang).
- `public/audio/dialogue`, `public/subtitles/dialogue` = MP3 dan SRT lokal asli (SHA-256 dicek).
- `src/data/pacing.json`: `inserts` menambah frame sunyi sebelum sebuah dialog; timeline, subtitle global, cue dan total frame ikut bergeser bersama. Sekarang kosong: waktu sama persis dengan `timing.json`.
- `narasi.mp3` / `reference_timeline.mp3` tidak disalin dan tidak diputar.

## Struktur

`src/scenes3d/Sxx.tsx` (blocking + akting + properti), `src/three/shots/Sxx.ts` (shot list manual), `src/three/sets3d.tsx` (toko, ruang pengelolaan, arena telur, kebun, arena acara), `src/npc/cast.ts` (avatar; Rexlox = master), `src/three/uiPanel.ts` (panel), `src/three/director.ts` (memperbaiki kamera tertulis bila wajah terhalang / terpotong).

Dokumen: `docs/SHOTLIST.md`, `docs/FRAMING_REPORT.md`, `docs/CONTINUITY.md`, `docs/CHECKLIST_VISUAL.md`, `docs/cast_visual.json`, `LICENSES.md`.
