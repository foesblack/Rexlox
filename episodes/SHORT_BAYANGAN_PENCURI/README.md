# REXLOX SHORT — Bayanganku Mencuri Semua Robuxku!

Komedi visual **tanpa dialog**: bayangan Rexlox mencuri koinnya, Rexlox mematikan lampu, lalu menyalakan lampu kedua sehingga dua bayangan berebut satu kantong. Kantong sobek, koin kembali, dan di akhir kedua bayangan berjabat tangan tanpa diketahui Rexlox.

- **Format:** vertikal 4K **2160×3840**, **30 fps**, **1320 frame (44 detik)**. Diambil dari `timing.json` paket, tanpa penambahan waktu.
- **Gaya:** 3D Roblox R6, memakai master Rexlox dari repo (`src/characters/presets/rexlox`) lewat `src/master.ts`. Master tidak diubah.
- **Tanpa narasi:** tidak ada narasi, SRT, caption, atau teks di layar. **Revisi V2: tanpa musik kontinu** — hanya SFX dari paket (WAV, identik byte-per-byte) pada frame kontak yang terlihat (`src/story/audio.ts`). `reference_sfx_music_only.wav` dan `cartoon_pluck_bed_44s.wav` **tidak** diputar.
- **Revisi V2 (audit render pertama):** tata ulang panggung, kamera disederhanakan, dan pemeriksa keterlihatan dari kamera. Lihat [`docs/REVISI_V2.md`](docs/REVISI_V2.md).
- **Paket asli:** ada di `reference/package/` (PROMPT_CLAUDE, storyboard, shot list, aturan bayangan, kontinuitas, cue).

## Perintah

Jalankan dari folder ini (`episodes/SHORT_BAYANGAN_PENCURI`):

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
npm run still -- 18 60 90 300 330 402 440 780 960 1030 1205 1290
```
```powershell
npm run render:test
```
```powershell
npm run render
```

| Perintah | Isi |
|---|---|
| `npm run validate` | Tanpa render. Memeriksa data paket dan aset audio (SHA-256), cue, larangan narasi/SRT/MP3, sumber yang deterministik, serta bahwa master dan episode lain tidak berubah (`validate.mjs`). Juga memeriksa daftar shot (`shotlist --check`), cerita dan cue audio (`check-story`), **keterlihatan dari kamera** (`check-visibility`, menulis `docs/VISIBILITY.md`), pohon adegan di Node (`check-tree`), dan `tsc`. |
| `npm run still -- …` | PNG 4K untuk frame yang disebut, disimpan di `out/stills/`. Tanpa argumen: dua belas frame audit di atas. |
| `npm run render:test` | Tes skala 0.5 untuk SH01–SH03. Bisa juga satu shot: `npm run render:test -- SH07`. |
| `npm run render` | Film penuh → `out/REXLOX_SHORT_BAYANGAN_PENCURI.mp4` (h264 + AAC, CRF 18). |

Jika render gagal dengan `Timed out … while trying to connect to the browser` (headless shell Remotion tidak mau start), pakai Chrome yang terpasang untuk run itu:

```powershell
$env:REXLOX_CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe'; npm run render
```

Komposisi: `REXLOX-SHORT-BAYANGAN-PENCURI` (satu-satunya di folder ini). Untuk Studio: `npm run dev`.

## Struktur

| Berkas | Isi |
|---|---|
| `src/story/stage.ts`, `geometry.ts` | Geografi panggung: dinding, pedestal P1 (C01/C06) dan P2 (tumpukan C02–C04), lampu A kiri-depan dan B (diparkir di kanan, lalu didorong ke sudut kanan-depan). Posisi berdiri Rexlox **dihitung dari properti yang disentuhnya**. |
| `src/story/ik.ts` | Lengan R6 diarahkan tepat ke properti (IK): bahu → titik genggam. |
| `src/story/rexlox.ts` | Akting Rexlox: jalan/lari dengan kaki terkunci, pose, tatapan, kontak tangan, wajah berlapis (tanpa lip-sync). |
| `src/story/shadows.ts` | Dua pencuri bayangan: pose sendiri, mode "meniru Rexlox", wajah, lengan karet di dinding, dan lengan yang keluar dari dinding (kurva). |
| `src/story/lamps.ts` | Kontroler lampu dan sakelar (event paket: 0, 474, 567, 762) serta kereta lampu B. |
| `src/story/coins.ts` | Kontroler **enam koin C01–C06** (satu pemilik tiap frame) dan **satu kantong**. |
| `src/story/bucket.ts` | **Satu ember**: diam, dibawa satu tangan, dipegang dua tangan, atau diangkat bibirnya oleh bayangan. |
| `src/story/camera.ts` | 12 shot dengan 16 setup kamera manual dari tiga jenis: medium 3/4, insert, wide terkunci (tanpa autoShots). |
| `src/story/audio.ts` | Cue SFX v2 yang dihitung dari kejadian cerita (tanpa musik). |
| `src/scene/ShadowActor.tsx` | Komponen bayangan yang bisa dipakai ulang: outline master R6 yang rata di dinding, mata dan mulut terang, tabung lengan keluar dinding. |
| `src/scene/Props.tsx`, `src/Film.tsx` | Set, properti 3D, dua spot, audio cue. |
| `src/checks/story.ts`, `visibility.ts`, `probes.ts`, `tree.tsx` | Pemeriksaan tanpa render (cerita, keterlihatan dari kamera, pohon adegan). |
| `docs/SHOTLIST.md` | Daftar shot (dibuat dari kode). `docs/CHECKLIST_VISUAL.md` berisi hal yang harus dicek setelah render. |

## Keputusan penting

- **Arah bayangan:** lampu A (kiri) → siluet A di **kanan** Rexlox; lampu B (kanan) → siluet B di **kiri**. Saat tarik-menarik, A menarik ke kanan dan B ke kiri. Naskah SH10 menulis "pertama menarik kiri, kedua kanan", tetapi geografi lampu dipertahankan supaya arah proyeksi tidak bersilang (sesuai PROMPT).
- **Lampu B di kereta beroda** dengan pegangan dorong selebar bahu Rexlox: tangan R6 yang lurus tidak bisa sama-sama memegang satu tiang di tengah tubuh. Kepala lampu B tidak berputar sendiri; kereta hanya bergerak saat kedua tangannya di pegangan.
- **Bayangan normal Rexlox** jatuh di lantai (bayangan lampu). Dinding tidak menerima shadow map, jadi satu-satunya figur di dinding adalah kedua pencuri.
- **Ember** lebih kecil dari usulan paket (r 0,36) supaya muat dipeluk dua tangan R6 tanpa menembus dada.
- **V2:** pencuri mengangkat bibir ember sisi kanan (sisi yang terlihat kamera), bukan sisi dinding. Saat payoff, Rexlox berdiri di kiri titik jatuh menghadap kanan, dan kantong baru dilepas setelah koin terakhir keluar.
