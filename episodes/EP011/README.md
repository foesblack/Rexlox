# EP011 — Di Kota Ini, JANGAN Main Petak Umpet Setelah Magrib!

Episode gaya 3D ([`STYLE_3D.md`](../../STYLE_3D.md)), 1080×1920, 30 fps, durasi 2:39 (= `narasi.mp3`, tidak diubah).

- **Sutradara:** [`src/episode/world.ts`](src/episode/world.ts) (±98 shot, waktu dari `narasi.srt`).
- **Tokoh** ([`src/three/r6.ts`](src/three/r6.ts) dan cast di `world.ts`): Rexlox, Ayah, Ibu, Pak RT, Bacon, Noob, si kembar, **Dina** (kulit putih, kuncir dua, pita pink, pipi merona, bulu mata), Ayah kecil dan Kakek (flashback), warga, NPC klasik.
- **Set:** kota sore → malam dengan lampu jalan menyala satu per satu ([`dressing.ts`](src/three/dressing.ts), mobil `car()`), kebun tua dengan langit malam, senter, dan sandal ([`kebun.ts`](src/three/kebun.ts)), jangkrik di rumput (`world.ts`).
- **HUD:** [`src/Hud.tsx`](src/Hud.tsx) ("DITEMUKAN 0/5" → "1/1").
- **Audio latar:** `public/bed.wav`, prosedural (jangkrik, angin, langkah, panggilan azan sintetis yang sayup), selalu lebih pelan dari narasi.

## Cek dan render
```
node scripts/validate.mjs        # narasi terkunci + caption
node scripts/visual-check.mjs    # ZERO pelanggaran visual, setiap frame
npx remotion render src/index.ts REXLOX-EPISODE out/EP011.mp4 --codec=h264 --audio-codec=aac --pixel-format=yuv420p --crf=23
```
Catatan audit: tempo EP011 rata-rata 1,62 detik per shot (terlalu lambat). Episode berikutnya wajib ±1,2 detik ([`STYLE_3D.md` §3](../../STYLE_3D.md), `scripts/cut-check.mjs` di template).
