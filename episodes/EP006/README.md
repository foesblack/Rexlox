# REXLOX EP006 — Bagaimana Jika IBU Jadi GURU di Roblox?!

Episode Shorts REXLOX 2D (Remotion, SVG 2D). **1080 × 1920, 30 fps, H.264 + AAC.** Durasi mengikuti `narasi.mp3` (59,43 detik, 1783 frame). Tanpa end screen.

## Render

Buka terminal **di folder ini** (`episodes/EP006`), lalu:

```
npm install
npm run render
```

Hasil: **`out/REXLOX_EP006.mp4`**.

`npm run render` otomatis:
1. menyalin font Fredoka dari master repository (`public/fonts`);
2. menjalankan validasi (`scripts/validate.mjs`), dan berhenti kalau ada yang salah;
3. merender seluruh episode ke `out/REXLOX_EP006.mp4` (H.264, AAC, yuv420p).

> Folder ini **harus tetap berada di dalam repository Rexlox** (`episodes/EP006`), karena karakter, rig, caption, kamera, dan token gaya diambil langsung dari `../../src`.

Perintah lain:

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Remotion Studio untuk preview |
| `npm run validate` | Validasi saja |
| `npm run typecheck` | Pemeriksaan TypeScript (episode + master) |
| `npm test` | Validasi + TypeScript |
| `npm run still` | Render satu frame ke `out/still.png` |

## Input (dari `REXLOX_EPISODE_PRODUCTION.zip`)

| File | Isi |
|---|---|
| `public/narasi.mp3` | Audio final ElevenLabs. **Tidak diubah** (dicek dengan SHA-256 di `scripts/input.lock.json`). |
| `public/narasi.srt` | Timestamp 36 kalimat. Sumber semua timing. |
| `public/naskah.txt` | Naskah final. Dipakai untuk mencocokkan kalimat dan pembicara. |

## Struktur

```
episodes/EP006/
  package.json, tsconfig.json, remotion.config.ts
  public/          narasi.mp3, narasi.srt, naskah.txt, sfx/*.wav (fonts/ disalin otomatis)
  scripts/
    validate.mjs     validasi + membuat src/generated/episode.json dari SRT
    sync-master.mjs  menyalin font dari master
    make-sfx.mjs     membuat SFX (sintesis sendiri, tanpa lisensi pihak ketiga)
    input.lock.json  SHA-256 input
  src/
    index.ts, Root.tsx       composition REXLOX-EP006
    Episode.tsx              shot, caption, narasi, SFX
    master.ts                SATU-SATUNYA pintu ke master repository (../../src)
    engine.tsx               timing dari SRT, konteks shot, envelope lip-sync
    data/timeline.json       pembicara per kalimat, daftar shot, daftar SFX
    generated/episode.json   HASIL validate.mjs (jangan diedit)
    rig/Actor.tsx            karakter master + rig + ekspresi + kedip + lip-sync
    rig/poses.ts             pose episode (hanya nilai Pose rig master)
    npc/temporary.ts         NPC SEMENTARA (lihat di bawah)
    sets/Sets.tsx            rumah, sekolah, kelas, jendela, meja
    props/Props.tsx          badge HARI, rapor, poster, pagar, toast, dll.
    shots/S01..S21.tsx       21 shot, satu per kalimat/rangkaian kalimat SRT
```

## Karakter

Dari master repository (tidak digambar ulang, tidak diubah warnanya):
- **Rexlox** (`presets/rexlox.ts`): kulit kuning, rambut hitam runcing, goggles biru, hoodie biru logo R, celana hitam, sepatu putih.
- **Ibu Guru** (`presets/ibuGuru.ts`): pembicara "IBU GURU (ZORIN)".
- **Ibu** (`presets/ibu.ts`): muncul di shot pembuka, lalu "poof" berubah jadi Ibu Guru (ganti avatar).
- **Ayah** (`presets/ayah.ts`).

Lip-sync: mulut karakter mengikuti amplitudo `narasi.mp3`, **hanya** selama kalimat SRT miliknya (Ibu Guru, Rexlox, Ayah). Kalimat Narator (Ganesh) tidak menggerakkan mulut siapa pun.

## ⚠ Kekurangan master (perlu keputusan desain)

Repository **belum punya master/preset** untuk NPC yang dibutuhkan naskah ini. `characters/NPC.md` baru berupa daftar, dan generator NPC belum dibuat. Untuk EP006 dibuat **NPC SEMENTARA** di `src/npc/temporary.ts` (bukan master resmi, tidak dipindah ke `src/characters/presets`):

| NPC | Dasar | Bagian yang dikarang sementara |
|---|---|---|
| Noob | tampilan avatar default generik (kepala kuning, badan biru, kaki hijau) | semua (belum ada bible) |
| Budi, Sinta, Dani (murid) | NPC.md §1–§2: kemeja putih, dasi merah, lencana perisai oranye; Budi rambut duri oranye, Sinta rambut hitam panjang + pita merah | bawahan seragam (merah, sesuai usulan NPC.md), sepatu hitam, bentuk lencana, Dani |
| Builderman | tukang bangunan generik (helm kuning, rompi oranye) | semua (belum ada bible) |

Hal lain yang **BELUM DITENTUKAN** di bible sehingga **tidak** dipakai: nama di nametag Ibu Guru/Ayah, tongkat penunjuk Ibu Guru, efek garis kejut merah, tampak samping (push-up Builderman digambar sebagai gerakan naik-turun tampak depan).

## Audio

- Narasi volume 1.0. SFX 0.16–0.28 (selalu di bawah narasi, dicek validator).
- SFX dibuat oleh `scripts/make-sfx.mjs` (osilator + noise ber-seed), jadi bebas lisensi dan selalu sama.
