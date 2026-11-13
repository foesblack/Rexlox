# REXLOX 3D — fondasi terpisah

Pipeline Blender eksperimental, dibuat atas permintaan pemilik repo. Larangan 3D pada
CLAUDE.md dan bible tetap berlaku untuk proyek Remotion 2D; pekerjaan 3D di sini
adalah perluasan terpisah. Tidak ada impor 3D ke src/, perubahan npm, atau penggantian master.

> **Keputusan pemilik (13 November 2026):** Blender 3D diperbolehkan khusus di
> `rexlox-3d/`. Shorts Remotion di `src/` tetap SVG 2D. Master identitas bersama tidak
> boleh diubah tanpa persetujuan desain. Rinciannya ada di [CLAUDE.md](CLAUDE.md).

## Mulai
Python 3.11+ (tanpa paket tambahan):
```
python rexlox-3d/pipeline.py rexlox-3d/examples/smoke.json
python -m unittest discover -s rexlox-3d/tests -v
```
Blender target 4.2+ (belum diklaim teruji sampai smoke test dijalankan):
```
blender --background --factory-startup --python rexlox-3d/blender/build_proxy.py -- --plan rexlox-3d/examples/smoke.json --output rexlox-3d/build/smoke.blend
```
Perintah hanya menyimpan .blend; tidak merender. File yang sudah ada ditolak.
Buka hasil, periksa: satu scene saja (tanpa default cube), kamera depan ortho 9:16,
1080x1920 @ 30 fps, rentang frame 1–90, view transform Standard, koleksi TechnicalProxy
dan properti `design_status`.

Ukuran dan warna proxy dibaca dari shared/proportions.json lewat geometry.py
(1 unit Blender = 1H). Tes paritas memastikan angka itu sama dengan layout.ts,
tokens.ts dan bible §2. Material memakai emission datar agar hex tokens.ts tidak
bergeser. Model balok ini bukan master Rexlox: blok rambut hanya volume rambut+goggles,
tanpa wajah, goggles, logo, rig atau animasi. Kedalaman (`PROXY_DEPTH`) sembarang
dan tidak menetapkan desain resmi. Tidak ada file .blend final di repo.

## Kontrak shot awal
JSON schemaVersion=1; frame berbasis nol dengan interval [startFrame,endFrame).
Shot berurutan menutup durasi tanpa gap/overlap. Blender memakai frame 1..durationFrames.
Format dikunci 1080x1920 @ 30 fps. Key yang tidak dikenal ditolak (misalnya `expression`)
agar plan tidak terlihat mendukung fitur yang belum ada. Batas awal 900 frame; front/idle saja.
Registry diverifikasi setiap kali plan dimuat: bila hash bible/referensi berubah, pipeline
berhenti sampai perubahan master ditinjau dan hash diperbarui.
Adapter SRT nanti wajib memakai pembulatan yang sama dengan src/components/caption/srt.ts
(`Math.round(ms / 1000 * fps)`) lalu offset +1 ke frame Blender. Registry mengenali keluarga tetapi builder
menolak karakter selain Rexlox sampai modelnya tersedia. Narasi/SRT belum diimpor otomatis.
Jangan menganggap naskah + SRT cukup untuk menentukan model, blocking, ekspresi atau kamera.

## Integrasi bertahap
1. Setujui turnaround depan/samping/belakang, kedalaman, rambut, strap, hood dan sepatu.
   Simpan model terverifikasi di assets/characters/; daftarkan path/version di shared/characters.json.
2. Bangun satu rig R6 bersama, lalu idle/wave/walk dan ekspresi yang sudah disetujui.
   Periksa proporsi keluarga terhadap bible; jangan mengekstrusi SVG secara otomatis.
3. Tambahkan adapter SRT ke shot plan (bukan kode scene). Pakai timing narasi asli,
   caption 1–3 kata; narasi.mp3 tidak dipotong/diubah. Audio dan SRT belum dimux pipeline ini.
4. Opsi hybrid: ekspor klip 3D pendek terverifikasi ke folder episode baru, lalu composition
   Remotion baru untuk video + caption/audio. Jangan mengganti composition 2D lama.
5. Opsi paralel: render episode 3D mandiri dan pertahankan Shorts 2D dengan master identitas
   dan bahan narasi yang sama. Integrasi apa pun perlu uji durasi, audio dan warna.
6. Baru setelah smoke scene lolos, uji satu shot 3–5 detik. Film penuh di luar tahap ini.

Aset berat dan render jangan dimasukkan ke git tanpa kebijakan LFS/penyimpanan.

## Rexlox 3D v1 (desain disetujui pemilik)
Model bervolume + rig satu armature: lihat [docs/DESIGN-3D-V1.md](docs/DESIGN-3D-V1.md)
(builder `blender/build_rexlox_v1.py`, cek `blender/check_rexlox_v1.py`, spesifikasi `rexlox_v1.py`).
