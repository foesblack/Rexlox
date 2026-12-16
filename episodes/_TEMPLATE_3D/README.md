# REXLOX — Template Episode Gaya 3D

Template untuk episode bergaya 3D ([`STYLE_3D.md`](../../STYLE_3D.md)), dibuat dengan Remotion + three.js, 1080×1920, 30 fps. Isi bawaannya adalah demo 10 detik **"Jangan Menoleh"**: Rexlox pulang di malam hari dan diikuti Bayangan.

## Membuat episode baru

1. **Salin folder ini**: `episodes/_TEMPLATE_3D` → `episodes/EPxxx`.
2. **Ganti input di `public/`:**
   - `narasi.mp3` (audio final, **jangan diubah**);
   - `narasi.srt` (timestamp per kalimat);
   - `bed.wav` (ambience + SFX, lebih pelan dari narasi).
   - Lalu hapus `scripts/input.lock.json` supaya narasi baru dikunci ulang.
3. **Isi `src/data/timeline.json`**: `"episode": "EPxxx"` dan `"title"`.
4. **Tulis sutradaranya di [`src/episode/world.ts`](src/episode/world.ts):** set yang dipakai, tokoh, daftar shot (`SHOTS`: kamera per ±1,2 detik; wajib lolos `node scripts/cut-check.mjs`: rata-rata ≤ 1,25 detik dan tidak ada shot > 1,8 detik, lihat [`STYLE_3D.md` §3](../../STYLE_3D.md)), akting (jalan, ekspresi), dan isyarat cahaya. Waktunya diambil dari `narasi.srt`. Bagian lain biasanya tidak perlu diubah.
5. **Render** dari root repo: `.\render-episode.cmd EPxxx`, atau di folder episode:

```
npm install
npm run render
```

Hasilnya `out/REXLOX_EPxxx.mp4` (H.264 + AAC).

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Remotion Studio |
| `npm run validate` | Cek input, kunci SHA-256 `narasi.mp3`, buat caption dari SRT (`src/generated/captions.json`) |
| `npm run typecheck` | TypeScript |
| `npm run still -- 40 100 200` | PNG pratinjau di `out/stills/` |
| `npm run render:test` | Video uji setengah resolusi |

## Isi folder

| File | Isi |
|---|---|
| `src/three/rexlox3d.ts` | Rexlox 3D: model, wajah (`setFace`), jalan (`walk`) |
| `src/three/nightStreet.ts` | Set jalan perumahan malam, lampu (`setLamp`, `flicker`) |
| `src/three/bayangan.ts` | Tokoh demo "Bayangan" |
| `src/three/post.ts` | Lensa: depth of field, vignette, grain |
| `src/three/util.ts` | Bantuan: part membulat, tekstur kanvas, `makeRng` |
| `src/episode/world.ts` | **Sutradara episode** (shot, akting, cahaya) |
| `src/Stage3D.tsx` | Kanvas three.js yang dirender per frame Remotion |
| `src/Captions3D.tsx` | Caption satu kata |

## Catatan render
- Default WebGL `angle` memakai GPU di Windows.
- Tanpa GPU: `set REXLOX_GL=swangle` (Windows) atau `REXLOX_GL=swangle` (Linux).
- Kalau Remotion tidak bisa mengunduh browser-nya sendiri, arahkan ke Chrome Headless Shell lain dengan `REXLOX_BROWSER=<path>`.

## Figuran klasik dan detail set (mulai EP010)

- **Figuran Roblox klasik** di `src/three/r6.ts`: `hair: 'bacon' | 'pony' | 'cap' | 'bald'`, `faceStyle: 'classic'` (wajah default: dua mata oval kecil + senyum tipis), `capColor`, serta tekstur baju `stripesTex()` dan `starTex()`. Noob: kulit kuning, baju biru, celana hijau, `hair: 'bald'`. Semua dibuat di kode.
- **Nenek** (desain v1, [`characters/NENEK.md`](../../characters/NENEK.md)): `buildR6(SPECS.nenek)`. Kulit kuning keluarga, kebaya lavender (`kebayaTex`), jarik cokelat lurus, sanggul perak di tengah, kacamata cokelat. Cek visual: composition `NENEK` (frame 0 lineup, frame 30 depan/samping/belakang).
- **Rok 3D** (perbaikan 16 Desember 2026): rok tidak lagi miring seperti jajaran genjang. `skirt.top` / `skirt.bottom` opsional mengatur lebar rok (default 0,62 / 0,74).
- **Dina** (EP011, siap pakai): `buildR6(SPECS.dina)`. Kulit putih, pipi merona (`blush: true`), kuncir dua dengan pita pink (`hair: 'pigtails'`, `bow`), bulu mata, baju pink bergambar hati (`heartTex()`), dan rok pink.
- **Detail set** di `src/three/dressing.ts`: `dressTown(town.town)` (lampu jalan, tong sampah, hidran, kotak surat, pot bunga, semak, kerucut, ring basket, mobil parkir, daun gugur, daun jatuh, burung), `dressClass(cls.g)` (jam berputar, poster, rak buku, tanaman, kipas angin), `dressHome(home.g)` (jam, foto, karpet, tanaman, rak buku). Panggil `update(t)` tiap frame. Benda yang bergerak/datar diberi `userData.decor = true` supaya tidak dihitung sebagai penghalang.
