# REXLOX — Scene Style Guide

Aturan gaya **scene** (caption, UI, latar, kamera) untuk semua video REXLOX. Desain karakter Rexlox tetap diatur oleh [`REXLOX_CHARACTER_BIBLE.md`](REXLOX_CHARACTER_BIBLE.md). Gaya render (outline gelap tebal, satu bayangan cel, satu pita kilap) mengikuti bible §3.

Semua nilai di dokumen ini berasal dari kode. Kalau ada yang berubah, ubah kodenya **dan** dokumen ini:
- warna dan font: [`src/style/tokens.ts`](src/style/tokens.ts) (`FONT`, `UI`, `SCENE`);
- komponen: [`src/components/`](src/components/).

Format frame: **1080x1920**, **30 fps** (CLAUDE.md). Semua angka posisi di bawah dalam piksel frame.

---

## 0. Gaya REXLOX v2 — GAYA RESMI SEKARANG

**Keputusan pemilik, 15 November 2026.** Semua episode baru memakai gaya v2. Kalau §0 bertentangan dengan §1–§9, **§0 yang berlaku**. Bagian §1–§9 tetap berlaku untuk hal yang tidak diatur di sini, dan untuk Shorts lama.

Arah gaya diambil dari video acuan pihak ketiga "What If Your DAD Played Roblox?" (Shorts, 57 detik). Yang dipelajari hanya **cara bercerita dan tata visualnya**. Karakter, nama, logo, dan aset video itu **tidak boleh ditiru**. Cuplikan frame acuan disimpan lokal di `references/style/` (tidak di-commit, lihat `.gitignore`).

Yang **tidak berubah**: desain karakter dan gaya render tetap mengikuti `REXLOX_CHARACTER_BIBLE.md` §3 (outline gelap tebal, warna rata, satu bayangan cel, satu pita kilap). Bayangan lembut, glow, dan gradasi 3D di video acuan **tidak** diikuti.

### 0.1 Framing: dekat
- Karakter mengisi **60–80% lebar frame**. Banyak **close-up** (kepala + badan atas) dan **extreme close-up** (wajah).
- Hindari shot lebar dengan dinding atau papan kosong yang luas. Shot lebar hanya untuk establishing (lihat §0.3) atau kerumunan.
- Wajah harus **di atas caption**: bagian bawah kepala ≤ y 1050. Dengan `unitScale` u dan kaki di y, bawah kepala = y − 398·u. Contoh: close-up u 1.6 → kaki ≈ y 1680; extreme close-up u 2.4 → kaki ≈ y 2000 (kaki di luar frame).

### 0.2 Potongan cepat
- Ganti shot (cut) kira-kira **setiap 1–1,5 detik**. Satu kalimat SRT boleh berisi 2–3 cut.
- Pola dasar: **establishing lebar → close-up pembicara → reaksi**.
- Setiap cut tetap punya gerak kamera (§7).

### 0.3 Dua dunia
1. **Dunia nyata (rumah)**: set detail berlapis, yaitu latar (dinding dengan bingkai foto, jendela bergorden, rak), tengah (sofa, karakter), dan **depan** (meja dengan mug, koran, piring camilan yang terpotong tepi frame). Lapisan depan digambar **setelah** karakter.
2. **Dunia Roblox (di dalam game)**: HUD game di lapisan layar, nametag di atas karakter, spawn pad, dan kerumunan NPC kecil. Shot establishing dunia game memakai sudut tinggi (kota, plaza, deretan rumah).

### 0.4 Caption v2
- Posisi: tengah horizontal, **baseline y = 1250** (di atas dada karakter, di bawah wajah). Komponen `Caption` tetap default 1700 supaya Shorts lama tidak berubah; episode v2 mengirim `y={1250}`.
- Isi: **1–2 kata** per caption (aturan CLAUDE.md 1–3 kata tetap batas atas).
- Gaya: putih, outline gelap tebal (sama §2). **Kata kunci** diberi warna, utamanya **hijau `#5EEA6A`** dan **kuning `#FFD43B`** (penanda `{hijau:…}`, `{kuning:…}`); merah untuk kata negatif.
- Tanda baca tetap tampil (`…`, `?!`).

### 0.5 Judul hari ("HARI 1", "HARI 2", …) — format resmi
**Acuan yang disetujui pemilik:** `references/style/day-title-format.png` (lokal, tidak di-commit). Format ini dipakai **setiap kali** episode punya hari pertama, kedua, dan seterusnya.
- **Teks:** `HARI n` (`dayTitleText(n)`).
- **Huruf:** gaya **spidol/tulisan tangan**, gemuk, **kuning `#FFD43B`**, **outline gelap tebal** (`#0F121C`, ±17% tinggi huruf). Setiap huruf sedikit berbeda: miring ±8°, naik-turun ±5%, ukuran 94–108% (acak dengan seed tetap). Tepinya sedikit bergelombang (efek SVG ber-seed, hasil selalu sama). Satu bayangan cel keras `#F2B705` di bagian bawah huruf (bible §3) dan bayangan jatuh tipis.
- **Garis bawah:** coretan tangan **kuning tipis dengan outline gelap**, mulai sedikit di kiri huruf pertama, melengkung di bawah kata, melewati huruf terakhir, lalu **berakhir dengan ikal kecil ke atas**.
- **Gerak:** huruf muncul **satu per satu** dengan pop, garis bawah tergambar kiri → kanan, tahan ±1 detik, lalu pop keluar.
- **Posisi:** di atas shot **establishing lebar**, tengah horizontal, sekitar y 760, seluruh judul miring −3°. Tinggi huruf 250 px.
- Komponen: `src/components/DayTitle.tsx` (`<DayTitle text={dayTitleText(1)} />`).

### 0.6 HUD dunia Roblox
Bentuk generik, **tanpa logo platform**. Panel gelap transparan `rgba(15, 18, 28, 0.78)`, teks putih Fredoka.
- Kiri atas: dua tombol bulat-kotak (menu, chat).
- Kanan atas: pil **"Pemain"** dengan ikon pemain dan jumlah. Saat ada yang bergabung, angka naik dengan pop.
- Opsional: **kotak chat** (nama berwarna + pesan, muncul satu per satu, baris ketik di bawah) dan **daftar pemain**.
- Nama pemain dan isi chat **buatan sendiri**, jangan dari video lain.

### 0.7 Teks bunyi dan efek komik
- **Teks bunyi** (onomatope) di dekat aksi, mengikuti SFX: "BRAK!", "TING!", "KLIK!", "DUK!", "BZZT!", "POOF!". Kuning (atau warna aksen), miring, outline gelap tebal, ledakan bintang putih di belakangnya, hidup ±0,7 detik.
- **Efek komik** di sekitar kepala/aksi: tetes keringat, kepulan uap kesal, kilau (sparkle), lingkaran gerak, garis kecepatan. Efek ini digambar di **lapisan scene**, bukan bagian wajah karakter. FX wajah baru (di `face/expressions.ts`) tetap butuh persetujuan desain (`CHARACTER_SYSTEM.md` §6).

### 0.8 Panel game sebagai alat cerita
- Banner gaya game untuk pencapaian atau hukuman, misalnya "PUSH-UP 0/100", "KABUR GAGAL 1", "NILAI AYAH: 45". Panel membulat dengan outline gelap, cakram ikon di kiri, label kecil + nilai besar, kilau kecil saat muncul.
- Hijau untuk hasil baik, merah untuk hasil buruk, biru (`UI.panel`) untuk netral.

### 0.9 Penutup: panel komentar
- Ajakan komentar ditutup dengan **panel komentar** gaya aplikasi: judul "Komentar" + jumlah, 3–4 komentar (avatar blok, nama, teks, ikon hati + jumlah like), satu komentar disematkan. Panel meluncur dari atas di atas karakter yang tertawa.
- Nama dan isi komentar buatan sendiri. Tetap **tanpa end screen**: video selesai saat narasi selesai.

### 0.10 Vignette
- Tepi frame sedikit digelapkan (radial, maksimal ±18% gelap di sudut) di lapisan scene, di bawah caption dan HUD.

### 0.11 Batasan
- **Tampak belakang / samping** (shot dari balik bahu, push-up dari samping) masih **BELUM DITENTUKAN** di bible. Jangan dipakai sebelum desainnya ada.
- NPC kerumunan mengikuti `characters/NPC.md` §3 (seed tetap, detail rendah).

### 0.12 Komponen dan template

Episode baru dibuat dari **[`episodes/_TEMPLATE`](episodes/_TEMPLATE/README.md)**, yang sudah memakai semua aturan §0. Composition `StyleV2Preview` di template menampilkan semua bagian v2 dalam 8 detik (`npm run preview`).

| Bagian | Komponen |
|---|---|
| Judul hari (§0.5) | `src/components/DayTitle.tsx` |
| HUD dunia Roblox (§0.6) | `src/components/RobloxHud.tsx` |
| Teks bunyi (§0.7) | `src/components/ComicText.tsx` |
| Efek komik (§0.7) | `src/components/ComicFx.tsx` (di template: `<Actor fx={[…]} />`) |
| Panel game (§0.8) | `src/components/GameBanner.tsx` |
| Panel komentar (§0.9) | `src/components/CommentsPanel.tsx` |
| Vignette (§0.10) | `src/components/Vignette.tsx` |
| Set rumah berlapis (§0.3) | `src/sets/HomeLivingRoom.tsx` (`HomeLivingRoom` + `HomeForeground`) |
| Set dunia Roblox (§0.3) | `src/sets/RobloxPlaza.tsx` |
| Set kelas berlapis | `src/sets/Classroom.tsx` (`Classroom` + `ClassroomForeground`) |
| Caption v2 (§0.4) | `Caption` dengan `y={1250}`; potongan 1–2 kata dibuat `scripts/validate.mjs` di template |
| Potongan cepat (§0.2) | `<Cut>` di `episodes/_TEMPLATE/src/engine.tsx` |
| Gerakan halus (§0.13) | `src/rig/Actor.tsx` (filter waktu + `enter`, `fxAt`) dan `src/rig/poses.ts` (`seq()`, pose halus) di template |
| Durasi = audio (§0.13 B) | `scripts/validate.mjs` menolak `"holds"`; `DayTitle` di level shot |
| Suasana hidup (§0.14) | `src/sets/Ambient.tsx` di template: `Crowd`, `Bunting`, `DriftClouds`, `Birds`, `SwayTree`, `LivingRoomLife`, `MugSteam`, `Laptop`, `Newspaper`, `SofaSeatFront`, `BlockWipe`, `diveKeys` |

### 0.13 Gerakan halus dan durasi = audio (aturan pemilik, 15–16 November 2026)

**Berlaku untuk episode baru mulai EP008** (dari `episodes/_TEMPLATE`). EP006 dan EP007 sudah diunggah dan tidak diubah.

**A. Setiap gerakan karakter harus halus**, seperti video referensi:
- **Tidak ada getaran cepat.** Osilasi paling cepat ±8 frame per siklus. Kaget, marah, dan tertawa dibuat dengan gemetar atau ayunan lambat, ditambah ekspresi dan efek komik. Jangan pakai getaran 4–6 frame.
- **Semua gerak memakai easing** (sinus atau kubik), tidak pernah lompat linear. Memalu memakai ayunan naik yang di-ease dan pukulan turun yang dipercepat. Lompat dan memantul mendarat dengan lembut.
- **Ganti pose di dalam satu cut memakai `seq()`** (cross-fade ±6–10 frame), bukan kondisi `f < n ? A : B`. Ekspresi diganti lewat daftar kunci `[[frame, ekspresi]]` (blend 8 frame). Efek komik yang muncul di tengah cut memakai `fxAt`, bukan dipasang tiba-tiba.
- **Tidak ada yang membeku.** Pose diam (bangga, menunjuk, menawarkan) tetap bernapas: lengan dan kepala berayun pelan.
- **Actor menghaluskan semuanya otomatis.** Setiap pose disaring Gaussian ±3 frame, jadi peralihan blend dan tidak ada getaran. Di awal cut karakter masuk ke posenya dengan sedikit overshoot (`enter`, default 7 frame; `enter={0}` kalau harus langsung dalam pose). Mulut lip-sync bergerak kontinu (tidak patah 4 ukuran), dan kepala saat bicara bergoyang pelan.
- Efek berulang (keringat, uap, cincin) memudar di ujung loop dan tumbuh masuk ±6 frame. Tidak ada yang teleport.

**B. Durasi = audio, visual harus muat di dalam timestamp** (keputusan pemilik **16 November 2026**: jeda sinkron/hold **DIBATALKAN**, karena hasilnya terlalu lama untuk Shorts).
- Video mengikuti `narasi.mp3` dan `narasi.srt` persis. **Tidak ada `"holds"`**; validator menolaknya.
- Animasi penting (counter, banner, stempel, notifikasi) harus selesai sebelum kalimat berikutnya. Buat lebih cepat atau mulai lebih awal, jangan diperpanjang.
- **Judul hari (`DayTitle`) dipasang di level shot, di luar `<CutShot>`**, supaya animasinya bisa melewati batas cut dan selalu selesai walaupun kalimat "Hari ke-n!" pendek (`hold={8}`).

### 0.14 Suasana hidup: rumah ↔ Roblox, banyak NPC, selalu ada yang bergerak (aturan pemilik, 16 November 2026)

Mengikuti video referensi:
- **Mulai dari rumah**, lalu masuk ke Roblox. Keluarga di sofa ruang tamu (`SofaFamily` di EP008): Ayah membaca koran, Rexlox main laptop, meja depan, jendela, bingkai foto. Lalu **kamera menyelam ke layar laptop** (`diveKeys`) dan dunia Roblox terbuka dengan **`BlockWipe`** (blok-blok biru menyusut dari tengah). Pola ini dipakai di hook dan di setiap "Hari ke-n".
- **Dunia Roblox selalu ramai**: `Field` / `Crowd` menaruh **NPC pemain** di latar yang berjalan bolak-balik, melambai, memantul, atau bersorak (`mood`: walk / party / stare), sebagian dengan nametag. Ada juga **bendera hias** (`Bunting`) dan **deretan rumah warna-warni** di cakrawala.
- **Setiap scene punya gerak latar**, termasuk close-up:
  - awan berjalan (`DriftClouds`) dan burung (`Birds`);
  - pohon dan bunga bergoyang (`SwayTree`);
  - di rumah: tirai berayun, jam berdetak, awan dan burung lewat di jendela, uap dari mug (`LivingRoomLife`, `MugSteam`), koran berkibar, layar laptop berdenyut;
  - di lorong: jarum jam berputar, awan lewat di balik pintu.
- Semua gerak latar lambat dan di-ease (§0.13 A). Kerumunan selalu lebih kecil dan di belakang tokoh utama.
- Komponen: `episodes/_TEMPLATE/src/sets/Ambient.tsx` (template) dan `episodes/EP008/src/sets/Ep8Sets.tsx` (contoh `Field`).

---

## 1. Font

| | Nilai |
|---|---|
| Font | **Fredoka** (variable, bobot 300–700), lisensi SIL OFL 1.1 |
| File | [`public/fonts/Fredoka-Variable.ttf`](public/fonts/Fredoka-Variable.ttf) + [`public/fonts/OFL.txt`](public/fonts/OFL.txt) |
| Pemuatan | [`src/style/fonts.ts`](src/style/fonts.ts) dengan `@remotion/fonts`, diimpor dari `src/Root.tsx`. `loadFont()` memakai `delayRender()`, jadi tidak ada frame yang dirender sebelum font siap. Render **tidak butuh internet**. |
| Bold (700) | Caption, angka StatCard |
| SemiBold (600) | Label StatCard, Nametag |

Ukuran font:

| Elemen | Ukuran | Outline |
|---|---|---|
| Caption | maks. **150 px**, mengecil otomatis supaya kata muat di lebar aman 940 px | 22 px |
| StatCard: label | 36 px, huruf kapital | 9 px |
| StatCard: angka | 70 px | 14 px |
| Nametag | 46 px | — (di atas pil gelap) |

## 2. Caption

- **Isi:** 1–3 kata per caption, timing dari `.srt` (CLAUDE.md). Komponen menampilkan **kata per kata**; waktu satu cue dibagi ke kata-katanya sesuai panjang kata. Cue berisi lebih dari 3 kata memunculkan peringatan di konsol.
- **Posisi:** tengah horizontal, **baseline y = 1700** (di bawah kaki karakter).
- **Gaya:** isi putih `#FFFFFF`, outline `#0F121C` 22 px (round join, digambar di belakang isi), bayangan bawah 10 px dengan opasitas 35%.
- **Pop saat kata muncul:** skala 0.55 → 1 dengan spring (damping 11, mass 0.55, stiffness 180) dan naik 30 px.
- **Warna kata (penanda di teks `.srt`):**

| Penanda | Warna |
|---|---|
| `{kata}` (aksen) | `#FFD43B` |
| `{kuning:kata}` | `#FFD43B` |
| `{hijau:kata}` | `#5EEA6A` |
| `{merah:kata}` | `#FF4B5C` |
| `{biru:kata}` | `#4CC9FF` |
| `{oranye:kata}` | `#FF9F2E` |

Satu penanda boleh mencakup beberapa kata, misalnya `{kuning:999 pemain}`.

## 3. Latar

| Elemen | Warna |
|---|---|
| Langit (gradasi atas → bawah) | `#79C6FF` → `#D6F0FF` |
| Lantai | `#F0DDB5` |
| Bayangan lantai (pita lembut di tepi belakang, genangan di bawah karakter) | `#D8BE8E` |
| Garis tepi lantai | `#C9AB78`, 8 px |

- Tepi belakang lantai default: **y = 1300**.
- Genangan bayangan di bawah karakter: elips lembut 860 × 180 px, berpusat di titik kaki.
- Latar digambar lebih besar dari frame (400 px tiap sisi), jadi zoom, pan, dan shake tidak memperlihatkan tepinya.

## 4. Panel UI (StatCard)

| Elemen | Nilai |
|---|---|
| Panel | dasar `#2F4FC0`, bayangan cel bawah `#213A96` (30 px), pita kilap `#5A7BEA` |
| Outline | `#0F121C`, 8 px, sudut membulat (radius 32 px) |
| Ukuran / posisi default | 620 × 150 px, pusat di (540, 260) |
| Angka | `#FFD43B`, Bold 70 px; dihitung naik dengan easing out-cubic mulai 6 frame setelah panel muncul |
| Pemisah ribuan | titik (`1.250`) |
| Muncul | pop spring (damping 12, mass 0.6), skala 0.4 → 1 |

## 5. Ikon

- Gaya: balok/bentuk sederhana, warna rata, outline `#0F121C` 6 px, sudut membulat. Tanpa gradasi, tanpa sparkle.
- Ikon duduk di **lingkaran putih** `#FFFFFF` (radius 52 px, outline 8 px) dengan setengah bawah berbayangan `#CDD5E0`.
- Ikon tersedia:

| Ikon | Warna |
|---|---|
| `coin` | koin `#FFE066`, celah `#E0A91E` |
| `heart` | `#FF4B5C` |
| `bolt` | `#FFFFFF` |
| `player` | badan biru hoodie `#2865E8`, kepala kuning kulit `#F8D038` |

## 6. Nametag

- Pil gelap transparan `rgba(15, 18, 28, 0.72)`, teks putih `#FFFFFF`, Fredoka SemiBold 46 px.
- Posisi: 28 px di atas puncak rambut karakter. `rexloxHeadTop(placement, pose)` menghitung titiknya dan ikut gerak kepala dari rig.

## 7. Kamera

CLAUDE.md: kamera dinamis, hindari shot statis yang lama. **Setiap shot harus punya gerak kamera.**

| | Default |
|---|---|
| Zoom | **push-in pelan 1.0 → 1.1** sepanjang shot |
| Pan | pelan, sekitar 30 px |
| Easing | in-out cubic |
| Titik pusat zoom | sekitar badan karakter, (540, 1000) |
| Shake (momen kaget/benturan) | 10 frame, amplitudo maks. 14 px, meluruh ke 0; acak tapi sama setiap render |

- Kamera hanya menggerakkan **lapisan dunia**: latar, karakter, nametag.
- Caption dan StatCard ada di **lapisan layar**, jadi tidak ikut ter-zoom.

## 8. Penempatan karakter (default)

| | Nilai |
|---|---|
| Tinggi komponen `<Rexlox>` | 940 px |
| Posisi kotak SVG | left 174.9, top 573 |
| Hasil | torso di tengah (x = 540), kaki di y ≈ 1480, tangan yang melambai tetap di dalam frame saat zoom 1.1 |

Caption (baseline 1700) selalu di bawah kaki, jadi tidak menabrak karakter.

## 9. Timing

Semua momen scene (mulai animasi, ganti ekspresi, kamera shake, StatCard muncul) diambil dari waktu cue di `.srt` lewat `cueStartFrame()` dan `cueEndFrame()`, bukan dari angka frame yang ditulis langsung. Waktu cue = waktu di `narasi.srt` (tanpa jeda tambahan, §0.13 B).
