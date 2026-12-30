# REXLOX — Aturan Dasar Proyek

Proyek animasi pendek bertema **Roblox What-If**.

## Teknologi
- Dibuat dengan **Remotion**, **React**, dan **TypeScript**.
- Gaya v2: semua visual berupa **SVG 2D**, tanpa 3D.
- **Pengecualian: Gaya 3D** (keputusan pemilik, 5 Desember 2026). Episode bergaya 3D boleh memakai **three.js** di dalam Remotion, khusus di folder episode yang dibuat dari [`episodes/_TEMPLATE_3D`](episodes/_TEMPLATE_3D/README.md). Aturannya ada di [`STYLE_3D.md`](STYLE_3D.md). Model 3D unduhan dari luar (.glb/.fbx) tetap tidak dipakai; aset dibangun di kode atau berupa GLB internal REXLOX (lihat pengecualian aset 3D internal di bawah).
- **Pengecualian: aset CC0** (keputusan pemilik, 29 Desember 2026): aset gratis berlisensi CC0 (bebas, bukan buatan AI) boleh dipakai, misalnya HDRI langit dan normal map dari `@pmndrs/assets` (Poly Haven), Kenney, Poly Haven. Simpan di `public/cc0/` beserta file lisensinya.
- **Pengecualian: aset 3D internal REXLOX** (keputusan pemilik, 30 Desember 2026): model **GLB original buatan tim REXLOX** boleh dipakai, termasuk yang dibuat Astra di Blender atau lewat pemrograman geometri 3D original. Ini pengecualian resmi atas aturan "semua dibangun di kode". Setiap aset wajib disertai catatan sumber (pembuat, tanggal, alat) dan lisensi internal. Simpan di `public/assets/` (atau folder aset episode) bersama file catatannya. Dimuat dengan `GLTFLoader` dari three.js yang terpasang.
- Tetap **dilarang**: model bajakan, model unduhan atau aset tanpa lisensi yang jelas, dan aset yang identitasnya meniru game/karakter milik pihak lain.
- **Dilarang** memakai gambar buatan AI (AI images), di gaya mana pun, termasuk untuk tekstur produksi.

## Format Video
- Resolusi **1080x1920** (vertikal 9:16).
- **Pengecualian: long form** (keputusan pemilik, 24 Desember 2026): video panjang memakai **1920x1080** (horizontal 16:9). Shorts tetap 1080x1920.
- **30 fps**.
- **Tanpa end screen**: video selesai begitu konten selesai.

## Karakter Utama: Rexlox
**Sumber kebenaran utama: gambar master [`references/rexlox-master.png`](references/rexlox-master.png).** Gambar ini tidak boleh ditafsirkan ulang secara bebas.

**Acuan tertulis: [`REXLOX_CHARACTER_BIBLE.md`](REXLOX_CHARACTER_BIBLE.md).** Wajib dibaca sebelum menggambar atau menganimasikan Rexlox. Proporsi, palet warna, tampak depan/samping, dan ekspresi mengikuti dokumen tersebut. Kalau dokumen dan gambar master berbeda, ikuti gambar master, **kecuali bagian yang tercatat sebagai pengecualian yang disetujui di bible (§0.1)**. Detail yang ditandai **BELUM DITENTUKAN** tidak boleh dikarang; minta konfirmasi dulu.

Ringkasan: avatar Roblox **R6** yang blocky:
- Kepala **kuning**
- Rambut **hitam runcing**
- **Goggles biru**
- **Hoodie biru** dengan **logo "R" putih**
- **Celana hitam**
- **Sepatu putih**

Desain karakter harus sama di setiap scene.

## Gaya Scene
**Acuan: [`SCENE_STYLE.md`](SCENE_STYLE.md).** Wajib dibaca sebelum membuat scene. Font (Fredoka), ukuran dan posisi caption, warna latar dan panel UI, gaya ikon, nametag, serta gerak kamera default mengikuti dokumen tersebut.

**Gaya resmi sekarang: REXLOX v2 ([`SCENE_STYLE.md` §0](SCENE_STYLE.md), keputusan pemilik 15 November 2026).** Framing dekat, potongan cepat (±1–1,5 detik), caption 1–2 kata di tengah (y 1250), set rumah berlapis vs dunia Roblox dengan HUD, judul "HARI n" kuning gaya kuas, teks bunyi dan efek komik, panel game, dan penutup panel komentar. Desain karakter dan gaya render tetap mengikuti bible.

**Gaya 3D ([`STYLE_3D.md`](STYLE_3D.md), keputusan pemilik 5 Desember 2026):** dunia 3D ala Roblox dengan cahaya dan bayangan lembut, depth of field, suasana emosional/seram, potongan ±1,2 detik, dan caption satu kata putih bergaris hitam di bawah seperti subtitle film (y 1500, revisi 6 Desember 2026). Rexlox 3D mengikuti bible §9. Episode baru bergaya 3D: salin [`episodes/_TEMPLATE_3D`](episodes/_TEMPLATE_3D/README.md).

**Episode baru (gaya v2): salin [`episodes/_TEMPLATE`](episodes/_TEMPLATE/README.md)** ke `episodes/EPxxx`. Template sudah memakai gaya v2, validasi, dan `npm run render`. Jangan mengubah folder episode lama yang sudah diunggah (`episodes/EP006`, `episodes/EP007`). Render satu episode dalam sekali jalan dari root repo: `.\render-episode.cmd EP0xx` (install + validate + render).

## Narasi
- Berbahasa **Indonesia**, sudut pandang **orang kedua ("kamu")**.
- `narasi.mp3` **tidak boleh dimodifikasi** dalam bentuk apa pun (tidak dipotong, di-edit, di-encode ulang, atau diubah kecepatannya).
- **Timing** semua scene, animasi, dan caption **diambil dari `narasi.srt`**.
- **Durasi video = durasi audio** (keputusan pemilik 16 November 2026, [`SCENE_STYLE.md` §0.13 B](SCENE_STYLE.md)). Jeda sinkron/hold **dibatalkan** karena membuat Shorts terlalu lama. Visual harus muat di dalam timestamp SRT. Judul hari dipasang di level shot supaya tetap selesai.

## Gerakan dan suasana
- **Setiap gerakan karakter harus halus** (mulai EP008) seperti video referensi ([`SCENE_STYLE.md` §0.13](SCENE_STYLE.md)). Tanpa getaran cepat, semua gerak memakai easing, ganti pose dengan cross-fade (`seq()`), pose diam tetap bernapas, dan efek tidak muncul tiba-tiba.
- **Suasana hidup** ([`SCENE_STYLE.md` §0.14](SCENE_STYLE.md)): mulai dari suasana rumah, lalu masuk ke Roblox (kamera menyelam ke laptop + `BlockWipe`). Dunia Roblox ramai NPC, dan **setiap scene selalu punya yang bergerak** (karakter, kerumunan, awan, pohon, tirai, jam, uap).

## Caption
- Setiap caption berisi **1–3 kata**.
- Sinkron dengan timing di `narasi.srt`.

## Audio
- Volume **SFX harus lebih pelan dari narasi**, supaya narasi tetap jelas terdengar.

## Validasi visual
- Wajib lolos [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md): **ZERO unintended visual violations** (tabrakan, tembus badan, benda melayang, kamera menembus benda, UI menutupi wajah atau objek penting), diperiksa di **setiap frame**.

## Kamera
- Kamera **dinamis**: zoom, pan, shake, dan sejenisnya. Hindari shot statis yang lama.
