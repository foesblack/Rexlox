# REXLOX EP012 — Bagaimana Jika IBU Kamu Ikut Main ROBLOX?! 🛒😂

Episode Shorts REXLOX dengan **gaya v2**, gerakan halus (§0.13), dan suasana hidup (§0.14) ([`SCENE_STYLE.md`](../../SCENE_STYLE.md)). Dibangun dari sistem EP011: master rig Rexlox, Ibu, dan Ayah, kamera, caption Lilita One, SFX sintetis, dan dunia Roblox yang ramai NPC.

Remotion, SVG 2D, semua digambar dengan kode (tanpa AI, tanpa 3D). Format **1080 × 1920, 30 fps**. Tanpa end screen.

- Composition: **`REXLOX-EPISODE`**
- Durasi: **2779 frame = 92,63 detik = durasi `narasi.mp3`** (92,604 detik). Tidak dipaksa jadi 58 detik.
- Timing mengikuti `narasi.srt` (44 kalimat). Audio tidak diubah dan hash-nya dikunci di `scripts/input.lock.json`.
- Branch: `episode-012-ibu-main-roblox`

## Render (di laptop)

Dari root repository:

```
.\render-episode.cmd EP012
```

Atau per langkah di `episodes\EP012`:

```
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1760 2450 2950
npm run render:test
npm run render
```

- `npm run validate`: input + hash, audio, SRT, naskah per pembicara (format header baru `[NARATOR - Ganesh]`), shot, SFX < narasi, caption 1–2 kata, durasi = MP3, **beat cerita EP012** (kunci emas Hari 1 → ketemu Hari 4, topi bebek, server memanggil IBU, Domino Crown, tas jatuh, split screen), master, dependensi, typecheck.
- `npm run still` melewati frame di luar 0–2778 dengan pesan.
- Hasil: `out/REXLOX_EP012_test.mp4` (uji, setengah resolusi) dan `out/REXLOX_EP012.mp4` (final, H.264 + AAC).

## Storyboard (28 shot)

| Shot | Kalimat | Isi |
|---|---|---|
| S01 | 1 | Hook: ruang tamu, Rexlox main, Ibu masuk penasaran "?" |
| S02 | 2–3 | Rexlox mengejek (menunjuk, tertawa) → Ibu percaya diri; **blok biru langsung ke Roblox** (tanpa insert layar/HP) |
| S03 | 4–5 | **HARI 1**: Ibu spawn dengan nametag **IbuRexlox**, bingung, lalu **jalan mundur** menjauhi kamera (kamera mengikuti) |
| S04 | 6 | **BONK!** menabrak pohon (pohon bergoyang, daun jatuh), quick zoom + shake |
| S05 | 7 | Rexlox tertawa, menunjuk, tombol **W** muncul dan ditekan |
| S06 | 8 | Ibu akhirnya berjalan normal, kamera mengikuti, Rexlox bersorak |
| S07 | 9 | **Misi kunci emas**: Rexlox mencari, panel "MISI REXLOX — CARI KUNCI EMAS" dengan siluet kunci "?" (lokasi dirahasiakan) |
| S08 | 10–11 | **HARI 2**: masuk TOKO TOPI, melihat topi bebek, close-up harga **1.000 R$** |
| S09 | 12–14 | "SERIBU?!" kaget → tawar "200 AJA, BANG!" → "BELI 2!" (bubble chat) |
| S10 | 15–16 | Penjual terdiam "..." berkeringat → push-in, mengangguk, harga berubah **1.000 → 200 R$**, DEAL! |
| S11 | 17–18 | Rexlox "HAH?!" → Ibu bangga memakai topi bebek |
| S12 | 19–20 | **HARI 3**: dua pemain tarik-menarik pedang |
| S13 | 21–22 | Ibu menegur "EH!" → "GANTIAN!" (shake), pedang jatuh |
| S14 | 23 | Keduanya menunduk "MAAF, BU..." |
| S15 | 24–25 | Wide: satu server berlari berkumpul; chat **BU! / BU, MAU CURHAT! / PR-KU GIMANA?** |
| S16 | 26 | Rexlox panik "BU! INI ROBLOX, BUKAN SEKOLAH!" |
| S17 | 27 | **CTA**: Ibu membuka tangan (pelukan), hati, tombol subscribe |
| S18 | 28–29 | **HARI 4**: rumah Roblox, peti sudah dibongkar, Rexlox menyerah (karpet ada di tengah) |
| S19 | 30–31 | Rexlox frustrasi → Ibu menawarkan bantuan |
| S20 | 32–33 | Tiga langkah (penghitung 1·2·3) → **mengangkat karpet** |
| S21 | 34–35 | **KETEMU!**: kilat, sinar emas, sparkle, GameBanner, dramatic zoom → reaksi Rexlox |
| S22 | 36 | Ibu menunjuk mata sambil memegang kunci: "pakai MATA!" |
| S23 | 37 | Malam: pintu terbuka, Ayah pulang membawa tas kerja |
| S24 | 38 | Ayah lelah dan lapar ("KRUUUK"), Ibu asyik dengan laptop |
| S25 | 39–40 | "Sebentar, Pak!" → **Domino Crown** + label **RARE LIMITED** + bubble tawar |
| S26 | 41 | Ayah kaget, **tas jatuh** (BRUK!), quick zoom, shake, flash |
| S27 | 42–43 | Rexlox tertawa → **split screen**: Ibu menawar sayur di pasar / menawar Domino Crown di Roblox → kembali ke Rexlox |
| S28 | 44 | Panel komentar **IBU**, keluarga di ruang tamu malam. Tanpa end screen |

Watermark hanya di S01, S17, S28.

## Rig dan pose baru (reusable, `src/rig/poses.ts`)

`walkBack`, `bump(at, rest)`, `bargain`, `raiseTwo`, `offerHug`, `bow`, `tug(dir)`, `liftCarpet(at)`, `pointEyes`, `tiredBag`, `typing`. Semua hanya memakai nilai `Pose` master rig (pivot anatomis, tidak ada bagian tubuh terlepas) dan disaring halus oleh `Actor`.

`Actor` sekarang punya:
- `hat="duck" | "domino"` + `hatIn` (0..1): aksesori di atas kepala yang ikut `headRotate` di sekitar pivot leher dan ikut gerak badan;
- `hold="goldkey" | "briefcase"`.

Pose yang dipakai dari sistem lama: idle, walk/run, laugh, shrug (bingung), shock, proud, angry/protest (frustrasi), scold, command, pointLeft/Right, holdUp (memegang kunci), slump, panicHead, celebrate, wave, gesture, offer.

## Props dan set baru

- `src/props/Ep12Props.tsx`: GoldenKey, KeyQuest, Sparkles, KeyCap (W), DuckHat, BigPriceTag, PriceSwap, ChatBubble (termasuk "..."), Sword, Carpet (bisa diangkat, kunci di bawahnya), StepCounter, Briefcase, DominoCrown, RareLimited, VeggieCrate.
- `src/sets/Ep12Sets.tsx`: BumpTree, RobloxWorld (plaza + awan + bunting + kerumunan), HatShop + ShopCounter + DuckDisplay, RobloxHouse, NightTint, NightWindow, MarketStall, BlockCover (kebalikan BlockWipe).
- SFX baru (sintetis, `npm run sfx`): `sparkle.wav`, `laugh.wav`, `bagdrop.wav`.

## Caption dan audio

- Caption 1–2 kata, Lilita One, y 1250: **hijau** untuk Robux/harga (ROBUX, SERIBU, RATUS, NAWAR, DITAWAR), **merah** untuk panik (BERANTEM, NGGAK, KETEMU-KETEMU, BUKAN SEKOLAH, HAAH, MUNDUR, NABRAK, POHON, GANTIAN, SELANGKA), **kuning** untuk kata kapital lain (kejutan), **putih** untuk kata biasa.
- 70 SFX, volume 0,07–0,22 (selalu di bawah narasi 1,0): langkah, tabrakan pohon, klik UI, kasir, notifikasi chat, pop, sparkle, reveal kunci, tas jatuh, impact, tawa.

## Catatan

1. Brief meminta transisi langsung dari keluarga ke Roblox tanpa insert layar/HP, jadi EP012 **tidak memakai dive ke laptop** (§0.14). Rumah → blok biru → Roblox.
2. **Domino Crown**: halaman Rolimons hanya menyebut "golden crown" hadiah Domino Rally Building Contest 2007 (Roblox Limited). Gambar thumbnail tidak bisa dibaca dari lingkungan ini, jadi bentuknya adalah **versi SVG dari deskripsi** (mahkota emas dengan pita kartu domino). Periksa di render uji dan sesuaikan `DominoCrown` di `src/props/Ep12Props.tsx` kalau perlu.
3. Adegan menawar (topi bebek dan Domino Crown) adalah komedi fiksi, bukan fitur resmi Marketplace/limited Roblox.
4. Ibu memakai master `IBU` tanpa perubahan kostum, di dunia nyata maupun Roblox. Nametag `IbuRexlox` dari brief.
5. NPC (dua pemain, penjual, kerumunan) memakai NPC **sementara** `src/npc/temporary.ts`.

## Status (di lingkungan pembuatan)

- `npm run validate` ✓ (termasuk typecheck)
- `remotion bundle` ✓
- **Tidak ada render, still, atau preview** yang dijalankan.
