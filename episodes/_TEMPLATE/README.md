# REXLOX — Template Episode (Gaya v2)

Template untuk **setiap episode baru**. Sudah memakai **gaya REXLOX v2** ([`SCENE_STYLE.md` §0](../../SCENE_STYLE.md)): framing dekat, potongan cepat, caption 1–2 kata di tengah (y 1250), set rumah berlapis vs dunia Roblox dengan HUD, judul "HARI n", teks bunyi, efek komik, panel game, panel komentar, dan vignette.

## Membuat episode baru

1. **Salin folder ini**: `episodes/_TEMPLATE` → `episodes/EP007` (nomor episode berikutnya).
2. **Masukkan input** dari ZIP produksi ke `public/`:
   - `narasi.mp3` (audio final ElevenLabs, **jangan diubah**),
   - `narasi.srt` (timestamp per kalimat),
   - `naskah.txt` (naskah final).
3. **Isi `src/data/timeline.json`**:
   - `"episode": "EP007"`, `"title"`;
   - `"speakers"`: kunci pembicara → label persis seperti di naskah, misalnya `"IBU_GURU": "IBU GURU (ZORIN)"`;
   - `"cueSpeaker"`: nomor kalimat SRT → kunci pembicara;
   - `"shots"`: daftar shot, setiap shot memegang satu atau beberapa kalimat SRT berurutan;
   - `"sfx"`: file di `public/sfx/`, kalimat, offset (ms), volume (≤ 0,35, selalu di bawah narasi).
4. **Buat shot** `src/shots/S01.tsx`, `S02.tsx`, … Contoh lengkap: [`src/shots/_ContohShot.tsx`](src/shots/_ContohShot.tsx). Daftarkan setiap shot di [`src/shots/index.ts`](src/shots/index.ts).
5. **Render**, di folder episode:

```
npm install
npm run render
```

Hasil: `out/REXLOX_EP007.mp4` (H.264 + AAC, 1080×1920, 30 fps). Validasi jalan otomatis dulu, dan render berhenti kalau ada yang salah. Setelah render, folder bundle sementara Remotion di Temp dihapus otomatis supaya drive C: tidak penuh.

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Remotion Studio (episode + `StyleV2Preview`) |
| `npm run validate` | Validasi saja. Run pertama **mengunci** SHA-256 input di `scripts/input.lock.json`. |
| `npm run typecheck` | TypeScript (episode + master) |
| `npm test` | Validasi + TypeScript |
| `npm run preview` | Render `StyleV2Preview` (8 detik, semua bagian gaya v2) ke `out/StyleV2Preview.mp4` |
| `npm run still -- 60 300 1000` | PNG pratinjau per frame di `out/stills/` (bundle sekali; frame di luar durasi dilewati) |
| `npm run render:test` | Video uji setengah resolusi, encoding cepat: `out/REXLOX_EPxxx_test.mp4` |
| `npm run browser` | Unduh Chrome Headless Shell untuk Remotion (otomatis juga saat render pertama) |
| `npm run sfx` | Buat ulang SFX sintesis di `public/sfx/` |

## Aturan gaya v2 di kode

| Aturan | Di mana |
|---|---|
| Potongan ±1–1,5 detik | `<Cut from to>` dari `src/engine.tsx` di dalam shot. Di dalam Cut, frame dan `c(i)` dihitung relatif ke cut. |
| Wajah di atas caption | Bawah kepala = kaki y − 398 × unit ≤ 1050. Close-up: unit 1.6, kaki ±1680. Extreme close-up: unit 2.3, kaki ±1990. |
| Caption 1–2 kata, y 1250 | Dibuat `scripts/validate.mjs` dari SRT, dipasang di `src/Episode.tsx` |
| Dua dunia | Rumah: `HomeLivingRoom` + `HomeForeground` (setelah karakter). Game: `RobloxPlaza` + `RobloxHud`. Kelas: `Classroom` + `ClassroomForeground`. |
| Judul hari | `DayTitle` di atas shot establishing |
| Teks bunyi | `ComicText` (di dalam overlay SVG), di frame SFX yang sama |
| Efek komik | `<Actor fx={['sweat' \| 'steam' \| 'sparkle' \| 'rings' \| 'shock']} />` |
| Gerakan | `src/rig/poses.ts`: cheer, jump, point*, scold, shock, shrug, laugh, sit, give, wave, hammer (+ `hammerHits`), build, headTurn, bounce, angry, pointUp, proud, offer, press / pressOnce (+ `pressHits`), run, panicRun, sneak, whisper, celebrate, nudged. Lari: `anim="run"`; mengendap: `anim="walk" animSpeed={0.55}` |
| Properti di tangan | `<Actor hold="hammer" holdArm="left" />` (mengikuti sudut lengan) |
| Satu cut + kamera | `<CutShot from to keys={cam(z0, z1, x, y, dx, dy)} world screen />` dari `src/shots/kit.tsx`; `feetFor(unit)` menaruh wajah di atas caption |
| Panel game | `GameBanner` (`tone` good/bad/neutral, angka bisa menghitung) |
| Penutup | `CommentsPanel` (nama dan komentar buatan sendiri), tanpa end screen |
| Vignette | Otomatis di `src/Episode.tsx` |
| **Gerakan halus** (§0.13) | Otomatis di `Actor`: pose disaring ±3 frame, `enter` (masuk pose 7 frame), lip-sync kontinu. Ganti pose di tengah cut: `pose={seq([[0, proud], [24, shock]])}`. Ganti ekspresi: `expr={[[0, 'senang'], [24, 'kaget']]}`. Efek di tengah cut: `fx={['sweat']} fxAt={24}`. Jangan pakai `f < n ? A : B` untuk pose. |
| **Durasi = audio** (§0.13 B) | Tanpa jeda tambahan: validator menolak `"holds"`. Animasi harus muat di dalam timestamp SRT. `DayTitle` dipasang di level shot (di luar `<CutShot>`) supaya selalu selesai. |
| **Suasana hidup** (§0.14) | `src/sets/Ambient.tsx`: mulai dari rumah (`HomeScene`, `LivingRoomLife`, `MugSteam`, `Laptop`, `Newspaper`, `SofaSeatFront`), menyelam ke laptop (`diveKeys`) + `BlockWipe`, lalu Roblox yang ramai (`Crowd`, `Bunting`, `DriftClouds`, `Birds`, `SwayTree`). Setiap scene harus punya yang bergerak. Contoh lengkap: `episodes/EP008`. |
| **Render sekali jalan** | Dari root repo: `.\render-episode.cmd EPxxx`. Di dalam folder episode: `npm run semua` (install + render). |

Semua karakter, rig, dan komponen diambil dari master repository lewat **satu pintu**: [`src/master.ts`](src/master.ts). Validator gagal kalau ada file lain yang mengimpor preset langsung atau mengubah desain karakter master.

## Catatan

- **NPC**: master NPC belum ada di repository. `src/npc/temporary.ts` berisi NPC **SEMENTARA** (Noob, murid, Builderman), bukan master resmi.
- **Tampak belakang / samping** masih BELUM DITENTUKAN di bible, jadi jangan dipakai.
- Folder episode harus tetap di `episodes/EPxxx` di dalam repository, karena master diambil dari `../../src`.
