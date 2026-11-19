# REXLOX EP010 — Bagaimana Jika Kamu Mendapat 1 ROBUX Setiap Kali BERKEDIP?!

Episode Shorts REXLOX dengan **gaya v2**, gerakan halus (§0.13), dan suasana hidup (§0.14) ([`SCENE_STYLE.md`](../../SCENE_STYLE.md)). Dibangun dari sistem EP009: rig, kamera, caption Lilita One, SFX sintetis, dan set dunia nyata.

Remotion, SVG 2D, semua digambar dengan kode (tanpa AI, tanpa 3D, tanpa gambar stok). Format **1080 × 1920, 30 fps**. Tanpa end screen.

- Composition: **`REXLOX-EPISODE`**
- Durasi: **2685 frame = 89,50 detik = durasi `narasi.mp3`** (89,469 detik). Tanpa jeda tambahan.
- Timing mengikuti `narasi.srt` (51 kalimat). Audio tidak diubah dan hash-nya dikunci.
- Branch: `episode-010-blink-robux`

## Render (di laptop)

Dari root repository (folder `Rexlox`):

```
.\render-episode.cmd EP010
```

Atau per langkah di `episodes\EP010`:

```
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1760 2450 2950
npm run render:test
npm run render
```

- `npm run validate` memeriksa:
  - input dan hash, MP3, struktur SRT;
  - kecocokan naskah dan pembicara (parser sekarang juga mengenali format EP010 `NARATOR — Ganesh (…) [excited]` dan melewati baris `VISUAL —`);
  - shot, SFX, caption, durasi = audio, aset master, konsistensi karakter, konfigurasi render;
  - dependensi dan typecheck.
- `npm run still` melewati frame di luar 0–2684 dengan pesan. Pada contoh di atas, frame 2950 dilewati.
- Hasil render ada di `out/REXLOX_EP010_test.mp4` (uji) dan `out/REXLOX_EP010.mp4` (final, H.264 + AAC).

## Mekanik kedip

- **`<Actor blinks={[...]}>`** (rig): mata menutup penuh tepat di frame yang ditentukan, dengan buka-tutup halus (`blinkFrames`). Kedipan acak dimatikan.
- **`blinkTimes(from, to, gapAwal, gapAkhir)`** membuat rangkaian kedip yang makin cepat secara halus.
- **`PlusOnes`** memunculkan "+1 R$" di setiap frame kedip, dan **`Wallet`** menghitung saldo. SFX `ting` diletakkan di frame yang sama.
- **POV Rexlox** (papan tulis dan layar konfirmasi): `EyelidPOV` (kelopak menutup dari atas dan bawah) + `Blurred` (pandangan kabur).

## Storyboard (24 shot, ±50 cut)

| Shot | Kalimat | Lokasi | Isi |
|---|---|---|---|
| S01 | 1 | Ruang tamu | Hook: close-up kedipan → **+1 R$** |
| S02 | 2–3 | Ruang tamu | **HARI 1**, bersiap berkedip |
| S03 | 4–5 | Ruang tamu | Kedipan pertama **tepat di "TING!"**, saldo **1** |
| S04 | 6–7 | Ruang tamu | Montase kedip makin cepat (4 cut, jeda 9 → 3 frame), berhenti tepat di **1.000** |
| S05 | 8–9 | Ruang tamu | "HAHAHA! GAMPANG BANGET!" |
| S06 | 10–12 | **Kamar tidur** | **HARI 2**: weker berdering, bangun dan meregang, mata mulai **berkedip sendiri** |
| S07 | 13–16 | Kamar tidur | Makin cepat; **TING! TING! TING!** masing-masing satu kedip + shake |
| S08 | 17–18 | Kamar tidur | "WOI! MATAKU NGGAK BISA BERHENTI!" |
| S09 | 19–21 | Sekolah → kelas | **HARI 3**: berjalan ke sekolah, lalu **POV** papan tulis kabur + kelopak mata |
| S10 | 22 | Kelas | Ibu Guru kesal: "KENAPA KAMU KEDIP-KEDIP TERUS?!" |
| S11 | 23–24 | Kelas | "BU! INI BUKAN SENGAJA!" |
| S12 | 25 | Kelas | **1.000.000 R$** tepat saat "SATU JUTA" (zoom, banner, koin) |
| S13 | 26 | Ruang tamu | **CTA**: lencana mata berkedip, "1 KEDIPAN GRATIS", tombol subscribe |
| S14 | 27–29 | Ruang tamu | **HARI 4**: lelah, kesal, berkedip **tanpa henti** |
| S15 | 30–31 | Ruang tamu | Mencari cara di laptop, lalu **KETEMU!** layar konfirmasi muncul |
| S16 | 32–33 | Ruang tamu (POV) | Layar kabur dan bergoyang, kelopak menutup, **tulisan tidak terbaca** |
| S17 | 34–36 | Ruang tamu | **YA / TIDAK** terbaca sesaat, menekan YA, kedip terakhir **tepat di TING**, layar menutup, pandangan kembali tajam |
| S18 | 37–39 | Ruang tamu | "HUAAAH! AKHIRNYA SEMBUH!" + konfeti |
| S19 | 40–41 | Ruang tamu | Melihat saldo 1.000.000, lalu **langsung −9.000.000** (merah, tanpa angka perantara, sudden zoom) |
| S20 | 42–43 | Ruang tamu | "HAH?! KOK MINUS?!" |
| S21 | 44–45 | Ruang tamu | Tegang, lalu **rincian biaya pertama kali muncul** tepat saat "SEPULUH JUTA ROBUX!": *Biaya menghentikan kedipan −10.000.000 R$* |
| S22 | 46–47 | Ruang tamu | Menangis (air mata): "BUKANNYA UNTUNG, MALAH RUGI!!!" |
| S23 | 48–50 | Ruang tamu | "HAHAHA!", kenangan sepia saat kedip senang, stempel **UTANG!** pada saldo merah |
| S24 | 51 | Ruang tamu | Rexlox menangis + saldo minus, **"KOMENTAR KEDIP"**, panel komentar |

**Aturan harga (sesuai naskah):** layar konfirmasi tidak pernah menampilkan harga. Teksnya selalu berupa balok kabur, dan hanya tombol YA/TIDAK yang terbaca sesaat. Angka biaya baru muncul di S21. Watermark hanya di S01, S13, dan S24.

## Caption, audio, gerak

- **Caption** 1–2 kata, Lilita One. Warnanya:
  - **merah** untuk kerugian dan bahaya (MINUS, SEMBILAN, SEPULUH, UTANG, RUGI, BIAYA, WOI, TANPA HENTI…);
  - **hijau** untuk Robux dan keuntungan (ROBUX, SATU, SERIBU, GRATIS, GAMPANG, KETEMU, NORMAL, SEMBUH…);
  - **kuning** untuk kata kapital lain;
  - **putih** untuk kata biasa.
- **SFX** (60 titik, volume 0,10–0,24, selalu di bawah narasi): `ting` di kedipan, `tick` saat penghitung berjalan, koin, kasir, bel sekolah, weker, langkah kaki, alert, klik, buzz, reveal, stempel.
- **Suasana hidup:**
  - ruang tamu: tirai, jam, awan di jendela, uap mug;
  - kamar: weker bergetar, matahari terbit, tirai berayun, selimut bergerak;
  - sekolah: bendera berkibar, burung, murid berjalan;
  - kelas: jam berdetak, debu melayang.

## Struktur

```
src/sets/Ep10Sets.tsx      Bedroom (weker, jendela pagi, poster), BlanketFront
src/sets/Ep9Sets.tsx       Street, SchoolFront, ClassroomLife, DeskRow (dari EP009)
src/sets/Ambient.tsx       HomeScene, Crowd, Birds, … (suasana hidup)
src/props/Ep10Props.tsx    PlusOnes, EyelidPOV, Blurred, ConfirmScreen (tanpa harga), WinkBadge
src/rig/Actor.tsx          + blinks / blinkFrames / eyesClosed, blinkTimes()
src/shots/ep10.tsx         ClassScene, BoardText, Wallet (merah saat minus), SofaRex
src/shots/S01…S24.tsx
src/data/timeline.json     pembicara, 24 shot, 60 SFX
../../src/components/ComicFx.tsx   + efek 'tears' (tambahan; efek lama tidak berubah)
```

## Status (di lingkungan pembuatan)

- `npm run validate` ✓ (termasuk dependensi dan typecheck)
- `remotion bundle` ✓
- **Tidak ada render, still, atau preview** yang dijalankan.
