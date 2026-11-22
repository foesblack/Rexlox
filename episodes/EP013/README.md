# REXLOX EP013 — Bagaimana Jika KAMAR Kamu Berubah Jadi OBBY Roblox?!

Episode Shorts REXLOX dengan **gaya v2**, gerakan halus (§0.13), dan suasana hidup (§0.14) ([`SCENE_STYLE.md`](../../SCENE_STYLE.md)). Dibangun dari sistem EP012: master rig Rexlox dan Ayah, kamera, caption Lilita One, dan SFX sintetis.

Remotion, SVG 2D, semua digambar dengan kode (tanpa AI, tanpa 3D, tanpa stock). Format **1080 × 1920, 30 fps**. Tanpa end screen dan tanpa intro logo: video langsung masuk ke hook lava.

- Composition: **`REXLOX-EPISODE`**
- Durasi: **2097 frame = 69,90 detik = durasi `narasi.mp3`** (69,878 detik).
- Timing mengikuti `narasi.srt` (63 potongan subtitle). Audio tidak diubah dan hash-nya dikunci di `scripts/input.lock.json`.
- Suara: Narator = Ganesh, Rexlox = Rehan, Ayah = Mizani.
- Branch: `episode-013-room-obby`

## Render (di laptop)

Dari root repository:

```
.\render-episode.cmd EP013
```

Atau per langkah di `episodes\EP013`:

```
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1760 2450 2950
npm run render:test
npm run render
```

- `npm run still` melewati frame di luar 0–2096 dengan pesan. Pada contoh di atas, frame 2450 dan 2950 dilewati.
- Hasil: `out/REXLOX_EP013_test.mp4` (uji, setengah resolusi) dan `out/REXLOX_EP013.mp4` (final, H.264 + AAC).

## Geografi rumah (satu set untuk seluruh episode)

KAMAR (kasur → kursi → pintu; jendela rendah ke halaman) → KORIDOR (meja belajar) → RUANG TAMU (sofa bergerak) → DAPUR (lantai aman, meja makan, pintu belakang).

- Lava hanya menutupi lantai di dalam rumah, dengan permukaan di y 1450 di semua ruangan.
- Halaman belakang dan pintu belakang aman. Karena itu Ayah bisa sarapan di dapur.
- Jendela kamar terlihat sejak hook hanya sebagai dekorasi. Fungsinya baru diungkap di punchline.

## Storyboard (20 shot)

| Shot | Kalimat | Isi |
|---|---|---|
| S01 | 1–3 | Hook: Rexlox tidur, lantai retak lalu menjadi **lava** dari tengah, kaget, **fast zoom** ke lava |
| S02 | 4–7 | **HARI 1**: bangun dan meregang di kasur, lalu **wide shot** kamar penuh lava: "LAVA!" |
| S03 | 8–9 | Close-up panik: "WOI! GIMANA CARA KELUAR?!" |
| S04 | 10–13 | **Tracking**: kasur → **kursi** (mendarat goyah, *balance*) → **pintu kamar** (lega) |
| S05 | 14–16 | **HARI 2**: koridor, melompat ke **meja belajar** |
| S06 | 17–18 | "HAHA! GAMPANG BANGET!" sambil kaki meja mulai bergetar |
| S07 | 19–21 | Meja retak, lalu **runtuh** (dramatic zoom, KRAK!, percikan lava). Rexlox meloncat dan **bergantung di tepi**, lalu naik |
| S08 | 22–26 | **HARI 3**: ruang tamu, sofa diam, lalu **bergerak sendiri** (panah arah) |
| S09 | 27–29 | Lompat **sofa ke sofa**. Pendaratan dibidik ke posisi sofa saat itu, lalu ikut terbawa sofa |
| S10 | 30–31 | **CTA**: **CHECKPOINT** hijau muncul di sofa, disentuh, banner "CHECKPOINT! GRATIS", tombol subscribe |
| S11 | 32–33 | **HARI 4**: lapar di sofa terakhir, "KRUUUK", dapur terlihat di seberang |
| S12 | 34–36 | Pan memperlihatkan jarak lompatan, **close-up mata**, ancang-ancang: "AYO! DEMI SARAPAN!!!" |
| S13 | 37 | **Lompatan terakhir** *slow motion*, kamera mengikuti, **mendarat di lantai dapur** (debu, shake) |
| S14 | 38–41 | **OBBY COMPLETE!**, konfeti, Rexlox merayakan dan tertawa |
| S15 | 42–45 | Kamera **pan** memperlihatkan **Ayah** santai sarapan sambil membaca koran |
| S16 | 46–50 | Ayah menurunkan koran: "Lho, Nak? … Kok nggak pernah makan?" |
| S17 | 51–53 | Rexlox lelah dan kesal: "AKU TERJEBAK DI OBBY EMPAT HARI, YAH!" |
| S18 | 54–56 | Ayah datar, lalu **kilas denah rumah**: jalur Obby (merah) vs **jalan pintas** (hijau): jendela → halaman → pintu belakang → dapur |
| S19 | 57–59 | **Reaction zoom** "HAAAAH?!", kemudian kesal, Ayah tetap makan dan membaca |
| S20 | 60–63 | Panel komentar **OBBY**. Tanpa end screen |

- Watermark hanya muncul di S01, S10, dan S20.
- Rexlox benar-benar menyelesaikan Obby dengan melompat sampai ke dapur.
- Jalan pintas hanya muncul sebagai ilustrasi penjelasan Ayah.

## Komponen animasi baru

- **`src/props/Ep13Props.tsx`:**
  - `LavaFloor`: permukaan bergelombang, kerak yang hanyut, gelembung yang membesar lalu pecah, bara naik, dan cahaya hangat. `reveal` dipakai untuk transisi hook.
  - `LavaSplash`, `BedPlatform`, `ChairPlatform`.
  - `StudyDesk`: `wobble` untuk getar dan retak, `collapse` untuk kaki patah lalu meja tenggelam.
  - `MovingSofa`, `MoveArrow`.
  - `CheckpointFlag`.
  - `DiningTable`: sarapan yang berkurang lewat `bite`.
  - `ShortcutMap`: denah dengan jalur yang menggambar dirinya.
  - `ObbyComplete`.
- **`src/sets/Ep13Sets.tsx`:** `LavaBedroom`, `StudyCorridor`, `LivingLava`, `Kitchen`, `KitchenFloor`, `DoorStep`. Konstanta `PLATFORM` menyimpan semua titik pijakan, dan `FLOOR` = 1450.
- **`src/rig/poses.ts`:** `crouch` (ancang-ancang), `airborne`, `land(at)` (impact kecil tanpa mengubah proporsi R6), `balance`, `hang`, `hungry`, `eat`, `readPaper`.
- **`src/shots/ep13.tsx`:**
  - `jumpArc`: parabola antara dua pijakan, murni fungsi frame.
  - `slowMo`: lambat di puncak lompatan.
  - `jumpPose`: rangkaian pose crouch → udara → mendarat.
  - `camOn`, `focus`, `quickZoom`.
- **`src/shots/sofas.tsx`:** `sofaAt(i, frameGlobal)`. Gerak sofa dihitung dari frame global, jadi kaki Rexlox tetap menempel di sofa lintas cut.
- **SFX baru** (sintetis, `npm run sfx`): `lava`, `jump`, `crack`, `slide`, `growl`, `munch`.

Semua animasi deterministik: hanya bergantung pada nomor frame Remotion dan `random()` dengan seed.

## Caption

- Caption 1–2 kata, Lilita One, y 1250.
- Warna:
  - **merah** untuk lava dan bahaya (LAVA, RUNTUH, JATUH, AAAA, HAMPIR, KELUAR, TERJEBAK, HAAAAH, KESEL, …);
  - **hijau** untuk CHECKPOINT dan GRATIS;
  - **kuning** untuk kata kapital lain (kemenangan dan kejutan);
  - **putih** untuk narasi biasa.
- Validator membaca format naskah baru `[NARATOR — GANESH] [arahan] teks`. Bagian "LAMPIRAN ACUAN REPOSITORY" di akhir naskah diabaikan.

## Status (di lingkungan pembuatan)

- `npm run validate` ✓, termasuk 10 beat cerita dan typecheck.
- `remotion bundle` ✓.
- **Tidak ada render, still, atau preview** yang dijalankan.
