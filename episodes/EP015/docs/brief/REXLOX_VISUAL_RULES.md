# REXLOX Visual Rules

Standar wajib untuk setiap ZIP produksi REXLOX bagi Claude. Simpan file ini sebagai acuan di repo atau Project Knowledge. Sertakan versi yang berlaku di setiap ZIP Claude dan cantumkan kewajibannya di `PROMPT_CLAUDE.md`. Brief episode mencatat keputusan shot dan pengecualian cerita yang berlaku khusus untuk episode tersebut.

## Repo, karakter dan format

- Gunakan repo yang sudah ada, https://github.com/foesblack/Rexlox.git. Kerjakan tiap episode pada branch tersendiri dari basis main yang terverifikasi. Dilarang merge ke main. Catat branch dan hash basis.
- Ikuti Character Bible, rig Roblox R6, preset resmi dan panduan gaya repo. Pertahankan siluet, identitas visual, aksesori, pivot, anatomi balok dan sambungan kepala, torso, dua lengan dan dua kaki. Pertahankan perbedaan desain, aturan lingkungan dan perilaku antara dunia nyata dan dunia game/layar sesuai referensi repo dan brief cerita.
- Gunakan SVG flat 2D dengan Remotion, 1080 × 1920, 9:16, 30 fps. Gunakan kamera dinamis sesuai aksi, watermark minimal dan tanpa gambar AI, 3D atau end screen. Render hanya di mesin lokal pengguna. Claude menyiapkan implementasi dan pemeriksaan non-render.
- Pakai caption 1–3 kata per tampilan. Jaga narasi dan dialog jelas dengan SFX dan musik di bawah VO. Pertahankan teks yang disetujui verbatim. Gunakan sumber audio asli yang terverifikasi dan buat timing SRT dari rekaman aktual. Tanpa sumber, tandai praproduksi dan gunakan urutan beat tanpa timing produksi.

## Skala, kontak dan framing

- Pakai satu sistem satuan dunia, misalnya sentimeter, dengan ukuran aset tercatat. Jaga ukuran relatif karakter, furnitur, kendaraan, bangunan dan properti masuk akal dalam dunia nyata. Character Bible dan preset resmi menentukan tinggi dan perbandingan aktual tokoh. Bila angka absolut belum ditetapkan, pertahankan rasio resmi dan dokumentasikan acuan konversi. Hindari perubahan skala arbitrer antarscene.
- Kamera memindahkan atau men-zoom komposisi dunia secara utuh dengan perspektif dan kedalaman konsisten. Sesuaikan blocking, pan, jarak atau sudut kamera agar aksi muat. Dilarang meregangkan atau mengecilkan aset individual demi framing. Close-up boleh memotong bagian non-esensial secara sengaja dengan batas yang dicatat.
- Cegah tumbukan tak terencana, penetrasi badan atau properti, overlap/occlusion yang menyembunyikan informasi penting, serta objek yang melayang tanpa dukungan. Gunakan batas tabrakan yang mengikuti bentuk dan pose, termasuk sapuan gerak bila perpindahan antar-frame cepat. Kaki, roda, furnitur dan barang diam harus berpijak atau memiliki dukungan yang jelas. Selaraskan pegangan, telapak, dudukan dan titik bentur selama kontak berlangsung. Pertahankan pivot R6 serta sambungan bahu dan panggul sepanjang animasi.
- Tetapkan urutan background, bidang perantara, karakter, properti, foreground, efek dan UI sesuai kedalaman serta kebutuhan shot. Pisahkan lapisan dunia dari caption dan UI layar. Cek batas layar termasuk outline, bayangan dan efek. Tempatkan caption, countdown dan watermark di area aman terhadap UI platform serta jauh dari wajah, tangan, dan titik aksi. Reframe kamera bila subjek penting terpotong atau tertutup.
- Catat setiap kontak, occlusion atau crop yang sengaja dibuat sebagai pengecualian per shot. Cantumkan ID shot, beat, pasangan objek dan subbagian, area atau titik kontak, lapisan/mask, alasan, syarat mulai/selesai, serta batas frame setelah timing terverifikasi. Terapkan pengecualian hanya pada pasangan, area, dan interval tersebut. Portal harus membatasi isi pada aperture layar dan memisahkan bagian yang telah menyeberang ke lapisan dunia. Bingkai dan bezel tetap solid.

## Validasi wajib

- Jalankan pemeriksaan per frame untuk seluruh komposisi pada tahap yang tersedia, termasuk gerakan pan, zoom, shake, animasi UI, frame transisi, dan batas cut. Uji di world space untuk ukuran, pose, tumbukan, penetrasi, dukungan dan titik kontak. Uji lagi di screen space setelah seluruh transform kamera, komposit dan masking untuk clipping, urutan lapisan, visibilitas subjek, occlusion dan safe area.
- Catat cakupan frame, ID shot, indeks frame, pasangan/objek, aturan yang diuji, hasil, dan ID pengecualian bila berlaku. Periksa bahwa pengecualian hanya aktif dalam area dan interval yang disetujui. Lengkapi dengan pemeriksaan visual pada frame yang ditandai dan pemutaran hasil lokal.
- Perbaiki setiap pelanggaran dan jalankan ulang pemeriksaan seluruh frame. Dilarang mematikan atau melonggarkan validator, mengabaikan frame transisi, atau memperluas pengecualian demi meloloskan hasil. Target akhir **nol pelanggaran visual yang tidak disengaja**. Laporkan pemeriksaan yang tertunda sampai ada implementasi, audio atau render lokal. Kelulusan arsip praproduksi tidak menyatakan video lolos.
