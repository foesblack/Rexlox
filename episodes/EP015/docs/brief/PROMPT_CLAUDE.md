# Brief Claude Code — REXLOX TV 30 Detik

Implementasikan episode “Bagaimana Jika Kamu Bisa Mengambil APA PUN dari Dalam TV?! 📺😱” di repo `https://github.com/foesblack/Rexlox.git`. Checkout Windows pengguna berada di `F:\Rexlox Repo\Rexlox`. Baca `naskah.txt`, `VO_BERTAG.txt`, `storyboard.md`, dan checklist dalam paket. Pertahankan seluruh ucapan, penutur, urutan, dan arahan emosi. Ganesh narator, Rehan Rexlox, Mizani Ayah, Zorin Ibu.

## Repo dan karakter

- Catat hasil `git status --short --branch`, periksa remote dan ref `main`. Ambil pembaruan dengan `git fetch origin main` jika akses tersedia. Buat branch `episode/tv-30-detik` dari `origin/main` yang terverifikasi. Gunakan worktree baru di folder saudara agar checkout dan perubahan lokal tetap utuh. Contoh dari repo: `git worktree add -b episode/tv-30-detik '..\Rexlox-TV-30-Detik' origin/main`. Jika branch sudah ada, periksa worktree dan lanjutkan yang benar. Jika fetch gagal, laporkan ref dan hash lokal yang tersedia sebelum melanjutkan dengan ref `main` yang sah. Hindari reset, clean, stash otomatis, force checkout, dan push.
- Baca `CLAUDE.md`, `REXLOX_CHARACTER_BIBLE.md`, `CHARACTER_SYSTEM.md`, `SCENE_STYLE.md`, `characters/AYAH.md`, dan `characters/IBU.md`. Lihat master Rexlox dan sheet/konsep asli. Gunakan `Character_Bible/` sebagai salinan referensi. Ikuti hierarki desain di Bible. Gunakan `src/characters/base/R6Character.tsx` dan preset Rexlox/Ayah/Ibu melalui API yang tersedia. Pertahankan rig, siluet, warna, aksesori, proporsi, dan aset episode lain. Tempatkan pose khusus di modul episode bila diperlukan.
- Buat komposisi terpisah, misalnya `RexloxTv30Detik`, dan daftarkan di Root sesuai pola repo. Gunakan Remotion, TypeScript, SVG 2D flat, Roblox R6, 1080×1920 pada 30 fps, tanpa gambar AI atau 3D. Gunakan aset SVG buatan sendiri untuk TV, remote, ayam, kotak iPhone, mobil, ruang tamu dan T-Rex. Bentuk kamera dinamis dengan pan, push-in dan shake singkat pada benturan. Animasi deterministik per frame. Ikuti token dan font Fredoka lokal. Jaga caption dan countdown di ruang aman, terpisah dari kamera. Pakai watermark REXLOX kecil, samar dan jauh dari caption serta UI Shorts. Akhiri pada adegan CTA tanpa end screen.

## Urutan visual dan audio

- Ikuti storyboard. Lakukan blocking, pose, properti, kamera, dan layout dengan urutan beat. Jika VO/SRT belum ada, beri status praproduksi, pisahkan logika visual dari timing produksi dan hentikan finalisasi di batas itu. Hindari MP3/SRT placeholder dan tanggal waktu produksi perkiraan. Gunakan demo/test visual yang sudah ada jika perlu memeriksa komponen tanpa VO.
- Setelah mendapat `public/narasi.mp3` dan `public/narasi.srt` episode ini, pakai audio asli utuh dan petakan aksi ke cue aktual. Satu kalimat/utterance per cue. Durasi komposisi berdasarkan audio aktual (konversi ke frame dengan pembulatan ke atas), termasuk kalimat CTA. Tambahkan onset kata aktual bila diperlukan untuk tampilan caption. Bentuk potongan tampil 1–3 kata di lapisan caption terpisah. Jika hanya batas cue tersedia, turunkan pembagian tampilan dalam rentang cue dan cek terhadap audio, dengan revisi manual bila meleset. Pertahankan SRT asli sebagai timing utterance. Mulut hanya bergerak pada tokoh yang berbicara. Narator di luar layar.
- Countdown dimulai saat portal aktif. Gunakan jangkar cerita 30, 25, 15, 3, 2, 1 dan tutup portal setelah “satu!”, saat Ayah sudah aman. Sinkronkan angka utama dengan ucapan aktual. Turunkan nilai di antara jangkar tanpa angka naik atau reset saat pindah kanal. Angka layar mengikuti waktu di cerita dan boleh melompati detik saat edit berpindah beat. Hilangkan countdown setelah portal tertutup.
- Tempatkan SFX klik, gesek, benturan, gigitan dan portal pada aksi terkait. Pertahankan semua SFX dan musik opsional di bawah VO, terutama selama dialog. Dengarkan overlap, cek clipping, dan pastikan punchline tetap jelas. Pertahankan MP3 sumber tanpa encode ulang, potong, atau ubah kecepatan.

## Serah terima

- Periksa `package.json` pada branch episode. Checkout yang diperiksa hanya punya `dev` dan `typecheck`. Lengkapi perintah npm yang belum ada sesuai `RENDER_INSTRUCTIONS.md`, memakai alur Remotion repo. Pastikan `validate` memeriksa TypeScript, komposisi dan input media/timing sesuai tahap kerja. Buat pemeriksaan produksi memberi pesan jelas ketika audio/SRT belum tersedia.
- Jalankan pemeriksaan non-render yang tersedia dan laporkan hasilnya. Claude Code tidak menjalankan still, render test, atau render final. Serahkan ketiga langkah tersebut ke pengguna untuk dijalankan lokal.
- Laporkan branch, hash basis, lokasi worktree, ID komposisi, daftar file berubah, hasil validasi, dan input yang masih diperlukan.

# Aturan visual wajib

Baca `REXLOX_VISUAL_RULES.md` dan `TV_30_DETIK_VISUAL_SHOTS.md` sebelum blocking. Keduanya berlaku bersama dengan brief di atas. Target episode adalah **nol pelanggaran visual yang tidak disengaja**.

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

## Penerapan episode TV

TV boleh sekitar 150 inci atau lebih besar sesuai aperture yang dibutuhkan. Buat ruang tamu luas, dengan furnitur proporsional dan jalur bebas untuk Lamborghini ukuran penuh. Pertahankan T-Rex berskala realistis dengan kepala dan sebagian leher terlihat. Pakai wide shot saat tarikan dan benturan serta close-up kontak/reaksi yang terencana. Jaga skala aset, gunakan reframe kamera bila perlu.

Terapkan pengecualian per shot pada tangan melewati portal, genggaman Ayah pada mobil, benturan mobil yang merusak sofa, dan gigitan T-Rex pada bagian belakang mobil. Gunakan masking aperture dan urutan lapisan sesuai kedalaman, dengan bezel solid. Ikuti batas dan kontinuitas di tabel shot. Catat interval frame setelah diperoleh dari VO aktual. Validasi juga setiap fase persilangan portal, kerusakan sofa dan tarikan balik sebelum menyatakan siap dirender lokal.

## SFX realistis wajib untuk episode TV

Baca `REXLOX_SFX_RULES.md` sebelum memilih aset atau menyusun mix. Gunakan Foley yang sesuai bahan dan ukuran sumber, satu ambience ruang tamu, serta akustik berbeda untuk sumber di dalam TV dan di ruang. Susun bunyi benturan mobil, kerusakan sofa dan gigitan T-Rex dari beberapa lapisan yang mengikuti kontak dan reaksi objek. Kunci transient utama ke frame aksi, dokumentasikan sumber/lisensi dan jaga dialog serta narasi di depan mix. Pertahankan MP3 baru dari paket dan gunakan SRT aktual sebagai jangkar beat. Pemeriksaan playback dan render dilakukan lokal.
