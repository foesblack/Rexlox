# LONGFORM_KOTA_ROBLOX — Seluruh Kotaku Berubah Jadi Roblox!

Film 3D Roblox R6 (Remotion + Three.js), **3840×2160, 16:9, 30 fps, 18.543 frame (10:18,10)**, 15 adegan,
121 penempatan dialog (117 rekaman unik + 4 pengulangan cold open di S08, byte-identik dengan S01).
Komposisi: `REXLOX-LONGFORM-KOTA-ROBLOX`. Output: `out/REXLOX_LONGFORM_KOTA_ROBLOX.mp4`.

## Render (dijalankan pemilik)

Di folder ini (`episodes/LONGFORM_KOTA_ROBLOX`):

```powershell
npm install
npm run render
```

`npm run render` = validasi lalu `scripts/render-chunks.mjs`: merender per adegan ke `out/chunks/`, audio sekali, lalu menggabungkan tanpa encode ulang. Kalau terhenti, jalankan perintah yang sama: adegan yang sudah jadi dilewati. Kalau kode berubah, potongan lama dibuang otomatis.

| Perintah | Isi |
|---|---|
| `npm run validate` | cek non-render (audio, subtitle, timeline, cue, cast, angka respawn, shot list, TypeScript) |
| `npm run check:tree` | membangun pohon React tiap adegan di Node (tanpa render) — galat / NaN |
| `npm run check:framing [-- S08]` | pemeriksaan numerik setiap frame (kamera, wajah, kontak, slip kaki; tanpa render) |
| `npm run still -- 2000 9000` | gambar diam 4K ke `out/stills/` (pemeriksaan visual oleh pemilik) |
| `npm run render:test -- S08` | satu adegan skala ½ |
| `npm run timeline` / `npm run shotlist` | buat ulang timeline + SRT / docs/SHOTLIST.md |

## Sumber data

- `reference/package/` = data paket pemilik (tidak diubah; path lokal komputer di manifest dikosongkan; `narasi.mp3` dan audio referensi tidak disalin dan tidak diputar).
- `public/audio/dialogue`, `public/subtitles/dialogue` = MP3 dan SRT lokal asli (SHA-256 dicek; 4 pengulangan S08 dicek identik dengan sumber S01).
- `src/data/pacing.json` kosong: waktu sama persis dengan `timing.json` paket (10:18,10).
- `src/data/respawn.json` = satu sumber angka RESPAWN KOTA (100 → 99 → … → 2 → 1, setiap langkah satu kegagalan yang terlihat).
- `src/data/cues.json` = musik + SFX (file sintesis yang sudah ada di repo, tanpa audio baru).

## Struktur

`src/scenes3d/Sxx.tsx` (blocking + akting + properti), `src/three/shots/Sxx.ts` (shot list manual),
`src/three/sets3d.tsx` (kamar, jalan, pasar, pusat kota, jalan bermain, jalan layang, jalur sakelar, game obby),
`src/three/city3d.tsx` (bus, balok, tuas, menara angka, gedung, kerumunan jauh), `src/scenes3d/kota.tsx` (angka respawn bersama, HUD, kegagalan jauh),
`src/scenes3d/overpass.tsx` / `routes.ts` (geografi bersama S01/S08/S09 dan S11–S13), `src/npc/cast.ts` (avatar; Rexlox = master).

Dokumen: `docs/PLAN.md`, `docs/SHOTLIST.md`, `docs/FRAMING_REPORT.md`, `docs/CONTINUITY.md`, `docs/CHECKLIST_VISUAL.md`, `docs/cast_visual.json`, `LICENSES.md`.
