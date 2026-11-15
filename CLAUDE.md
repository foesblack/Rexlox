# REXLOX — Aturan Dasar Proyek

Proyek animasi pendek bertema **Roblox What-If**.

## Teknologi
- Dibuat dengan **Remotion**, **React**, dan **TypeScript**.
- Semua visual berupa **SVG 2D**.
- **Dilarang** memakai 3D (three.js, model 3D, dan sejenisnya).
  - **Pengecualian (keputusan pemilik, 13 November 2026):** Blender 3D diperbolehkan khusus di folder [`rexlox-3d/`](rexlox-3d/CLAUDE.md). Proyek Shorts Remotion di `src/` tetap SVG 2D, dan master identitas bersama tidak boleh diubah tanpa persetujuan desain.
- **Dilarang** memakai gambar buatan AI (AI images).

## Format Video
- Resolusi **1080x1920** (vertikal 9:16).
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

**Episode baru: salin [`episodes/_TEMPLATE`](episodes/_TEMPLATE/README.md)** ke `episodes/EPxxx`. Template sudah memakai gaya v2, validasi, dan `npm run render`. Jangan mengubah folder episode lama yang sudah diunggah (`episodes/EP006`, `episodes/EP007`).

## Narasi
- Berbahasa **Indonesia**, sudut pandang **orang kedua ("kamu")**.
- `narasi.mp3` **tidak boleh dimodifikasi** dalam bentuk apa pun (tidak dipotong, di-edit, di-encode ulang, atau diubah kecepatannya).
- **Timing** semua scene, animasi, dan caption **diambil dari `narasi.srt`**.
- **Jeda sinkron (aturan pemilik, 15 November 2026, berlaku mulai EP008, [`SCENE_STYLE.md` §0.13](SCENE_STYLE.md)):** kalau visual sebuah kalimat belum selesai, **perpanjang visualnya**. Caranya: sisipkan hening di jeda antar-kalimat (`"holds"` di `timeline.json`), lalu kalimat berikutnya menyusul. File `narasi.mp3` tetap tidak diubah; audio hanya diputar per segmen dan dipotong di bagian hening. Cue, caption, shot, SFX, dan lip-sync semua ikut bergeser, jadi **semuanya tetap sinkron tanpa kecuali**. Jangan sampai ada visual yang terpotong atau melewati dialognya.

## Gerakan
- **Setiap gerakan karakter harus halus** (mulai EP008) seperti video referensi ([`SCENE_STYLE.md` §0.13](SCENE_STYLE.md)). Tanpa getaran cepat, semua gerak memakai easing, ganti pose dengan cross-fade (`seq()`), pose diam tetap bernapas, dan efek tidak muncul tiba-tiba.

## Caption
- Setiap caption berisi **1–3 kata**.
- Sinkron dengan timing di `narasi.srt`.

## Audio
- Volume **SFX harus lebih pelan dari narasi**, supaya narasi tetap jelas terdengar.

## Kamera
- Kamera **dinamis**: zoom, pan, shake, dan sejenisnya. Hindari shot statis yang lama.
