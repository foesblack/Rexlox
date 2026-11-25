# REXLOX EP014 — Bagaimana Jika IBU GURU Kamu Ikut Main ROBLOX?!

Shorts REXLOX gaya v2 ([`SCENE_STYLE.md`](../../SCENE_STYLE.md)). Remotion, SVG 2D, semua digambar dengan kode (tanpa AI, tanpa 3D). **1080 × 1920, 30 fps**, tanpa end screen.

- Composition: **`REXLOX-EPISODE`**
- Durasi: **1602 frame = 53,40 detik = `narasi.mp3`** (53,394 detik). Audio final tidak diubah, hash dikunci di `scripts/input.lock.json`.
- Timing dari `narasi.srt` (23 cue). Naskah tidak diubah.
- Suara: Narator = Ganesh, Rexlox = Rehan, Ibu Guru = Zorin.
- Arahan asli: `docs/visual-direction.txt`, `docs/REXLOX_PRODUCTION_RULES.md`.

## Render (di laptop)

```
.\render-episode.cmd EP014
```

Atau di `episodes\EP014`:

```
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1760 2450 2950
npm run render:test
npm run render
```

`npm run still` melewati frame di luar 0–1601 (1760, 2450, 2950 pada contoh). Hasil: `out/REXLOX_EP014_test.mp4` dan `out/REXLOX_EP014.mp4` (H.264 + AAC).

## Komentar penonton (hook)

Kartu komentar YouTube mode gelap (`ViewerComment`) tampil dari **frame 0**, memudar mulai frame 81, dan tidak ada lagi sejak **frame 88**. "Hari pertama!" mulai di frame 89 (02,970). Hanya visual: tanpa suara, jeda, atau durasi tambahan, dan tidak muncul lagi. Screenshot asli (`viewer-comment.png`) **tidak ada di ZIP**, jadi avatarnya inisial generik.

## Storyboard (18 shot, 25 cut)

| Shot | Cue | Isi |
|---|---|---|
| S01 | 1 | Hook + komentar: Ibu Guru muncul sebagai pemain baru, Rexlox kaget |
| S02 | 2–3 | HARI 1: berjalan, salah langkah, **jatuh ke lava** (kamera mengikuti, percikan) |
| S03 | 4 | Terendam sedada, kaget lalu marah |
| S04 | 5 | Two-shot (baju menetes lava), Rexlox tertawa, papan OBBY |
| S05 | 6–7 | HARI 2: berlari dan melompati platform tanpa jatuh |
| S06 | 8 | **Sekolah terbangun bertahap** (fondasi, dinding, jendela, atap, papan nama), reaksi Rexlox |
| S07 | 9 | "SEMUA PEMAIN! MASUK KELAS!": NPC berlari ke pintu di belakangnya |
| S08 | 10 | Rexlox panik |
| S09 | 11–12 | HARI 3: satu server di kelas, **QUEST: KERJAKAN PR** |
| S10 | 13 | Rexlox mengendap ke pintu KELUAR, Ibu Guru sadar |
| S11–S12 | 14–15 | Kejar-kejaran, "HEI! PR KAMU BELUM SELESAI!" |
| S13 | 16 | CTA di kelas: **NILAI: 100** |
| S14 | 17–18 | HARI 4: keluar dari pintu sekolah, lega |
| S15 | 19 | "AKHIRNYA BEBAS!" zoom-out ringan |
| S16 | 20–21 | **[SYSTEM] ULANGAN DADAKAN BESOK!** (quick zoom), Ibu Guru mengumumkan |
| S17 | 22 | "HAAAAH?!" lalu two-shot |
| S18 | 23 | Panel komentar resmi (§0.9) dengan komentar **GURU** di atas kejar-kejaran |

Watermark hanya di S01, S13, S18.

## Blocking dan pemeriksaan framing

Setiap cut wajib punya lembar blocking (`CutShot meta`): tipe shot, target, pembicara, yang bereaksi, dan wajah yang harus utuh. Kamera ditulis dengan `at(frame, zoom, x, dagu)`, yang menaruh dagu di y 1010, di atas caption (y ≈ 1111–1290).

`npm run check:tree` (bagian dari `validate`) merender pohon React **menjadi teks HTML** tiap dua frame, tanpa browser dan **tanpa gambar**, lalu memeriksa dari pose rig dan transform kamera yang sebenarnya:
wajah di area aman dan tidak terpotong, wajah tidak saling menutupi, NPC tidak di depan tokoh, caption/UI tidak menimpa wajah atau satu sama lain, tidak ada elemen HTML di dalam SVG (tak terlihat), tidak ada NaN, waktu komentar, dan beat cerita benar-benar muncul.

Batasnya: yang dikotaki wajah (bukan lengan), teks efek komik tidak dikotaki, dan pemeriksaan ini tidak menilai keindahan.

## Komponen baru

- `src/props/Ep14Props.tsx`: ViewerComment, Platform, SignPost, LavaDrips, SchoolBuild, ExitDoor, QuestPanel, GradeCard, SystemPopup, UiBox.
- `src/sets/Ep14Sets.tsx`: ObbyWorld (lava digambar di depan tokoh), SchoolYard, ScrollStreet, ClassScene, RunToClass.
- `src/rig/poses.ts`: `fall`, `lavaRage`, `chase`, `write`. `Actor`: `id`, `shadow`.
- `scripts/check-tree.mjs`.

## Status

`npm run validate` (termasuk typecheck dan check:tree) ✓, `remotion bundle` ✓. **Tidak ada render, still, preview, atau contact sheet** yang dijalankan, jadi tampilannya belum dilihat mata.
