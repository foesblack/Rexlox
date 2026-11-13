# REXLOX 3D — fondasi terpisah

Pipeline Blender eksperimental, dibuat atas permintaan pemilik repo. Larangan 3D pada
CLAUDE.md dan bible tetap berlaku untuk proyek Remotion 2D; pekerjaan 3D di sini
adalah perluasan terpisah. Tidak ada impor 3D ke src/, perubahan npm, atau penggantian master.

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
Buka hasil, periksa kamera depan 9:16, rentang frame 1–90, koleksi proxy dan label status.
Model balok ini bukan master Rexlox: tidak memiliki wajah, rambut, goggles, logo,
tangan terpisah, rig atau animasi. Kedalaman sementara tidak menetapkan desain resmi.
Tidak ada file .blend final yang dibuat di implementasi awal ini.

## Kontrak shot awal
JSON schemaVersion=1; frame berbasis nol dengan interval [startFrame,endFrame).
Shot berurutan menutup durasi tanpa gap/overlap. Blender memakai frame 1..durationFrames.
Batas awal 900 frame; front/idle saja. Registry mengenali keluarga tetapi builder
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
