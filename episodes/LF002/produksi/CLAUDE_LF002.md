# LF002 v3 • mulai dari naskah

Produksi semua babak sekali jalan. Naskah v4 menentukan urutan kejadian. Kunci kata, identitas suara, hasil aksi dan sebab-akibat cerita. Susun akting, posisi, kamera dan ritme lebih dahulu. Gunakan nomor baris untuk menautkan dialog dengan gerakan dan peristiwa. Tandai frame aktual setiap peristiwa sesudah blocking dan penyelarasan dialog. Biarkan skrip menghitung waktu film. Jangan pakai tabel contoh versi lama.

## Wewenang mengubah durasi

Durasi tertulis adalah acuan, kecuali ada batas eksplisit yang dikunci pemilik proyek. Claude boleh memperpendek atau memperpanjang tanpa meminta izin lagi. Pertahankan acuan jika adegan sudah berfungsi. Setiap perubahan harus menjawab tiga pertanyaan berikut.

1. Apa masalah yang terlihat atau terdengar pada versi acuan? Misalnya huruf terakhir masih tertutup efek saat cut, kontak pukulan tidak terbaca, atau shot menunggu setelah reaksi selesai.
2. Apakah mengatur timing gerak, memangkas ekor SFX, memindahkan titik masuk BGM atau meneruskan gema melewati cut sudah menyelesaikannya? Jika sudah, pertahankan durasi. Jangan menahan gambar sampai musik selesai.
3. Jika perlu mengubah durasi, pilih perubahan terkecil yang menyelesaikan masalah. Pastikan suara berikutnya tetap jelas, arah gerak terjaga, tidak ada bingkai pengisi, dan informasi baru tidak bocor lebih awal. Catat masalah dan perbaikan singkat. “Terasa pas” saja tidak cukup.

Contoh keputusan intro 5 menjadi 7 detik boleh jika animasi membuat judul belum terbaca dan penyesuaian yang lebih pendek belum memadai. Jika hanya ekor dentuman yang panjang, biarkan mereda di awal shot dokter selama dialog tetap jelas. Angka tersebut tidak mengikat produksi.

## Alur kerja

Baca BABAK.csv sebagai pilihan kreatif, bukan daftar wajib. Untuk tiap kejadian pilih aset yang sesuai dan tautkan ke marker semantik. Contoh urutan intro adalah akhir bisikan Sunyi 003 → judul muncul dan dentuman masuk → judul terbaca → potong ke dokter. Untuk duel gunakan lepas_petir_1, hindar_1, lepas_petir_2, hindar_2, kontak_kaki, sambaran_besar dan petir_berhenti. Hentikan sambaran pada marker terakhir dan mulai Sisa. Gunakan satu marker kontak per kejadian agar narasi dan visual tidak menggandakan efek.

Buat final/scenes.json secara programatis dari naskah dan hasil renderer proyek. Baca FORMAT.md untuk kontrak data. Setelah perubahan, ekspor ulang marker lokal untuk adegan yang diedit dan susun ulang seluruh timeline. Gunakan scene_cuts.csv yang sama untuk menyatukan visual, menggeser waktu dialog lokal, caption, SRT dan kamera. Skrip menghitung audio dan batas babak/adegan, tidak mengubah renderer atau menggeser narasi yang sudah digabung secara otomatis. Jalankan QC hasil akhir. Sertakan scenes.json, scene_cuts.csv dan audio_timeline.json beserta hasil produksi.

# REXLOX • LF002 — Genetik SEMUA Dewa
## Tugas Claude • produksi penuh sekali jalan

Kerjakan episode lengkap dari awal sampai akhir di salinan kerja branch `claude/youthful-heisenberg-3sty3r`. Baca naskah terkunci v4, manifest suara dan bagian kode yang dibutuhkan. Gunakan ulang renderer, rig, lokasi, rekaman, dan timing yang valid. Jangan menghabiskan sesi untuk membangun ulang studio. Langsung implementasikan dan render. Tanpa preview, tes A/B, demonstrasi terpisah atau jeda persetujuan antarbabak. Simpan checkpoint lokal tiap babak, lanjutkan dari hasil valid, render ulang bagian gagal saja. Jaga sumber asli. Jangan belanjakan kredit, menghubungi ElevenLabs, mengganti pengisi suara, commit, push atau publikasi.

## Sumber dan keputusan

- Baca BABAK.csv dan ASET.csv dalam ZIP. Nomor baris merujuk v4. Ekstrak ID dari naskah, cocokkan teks dan pembicara dengan rekaman, lalu bentuk timeline dari panjang aktual setelah edit. Audit 49 dialog melalui DIALOG.csv. Pertahankan tiga entri Mesin 151–153 berurutan, jangan gandakan rekaman gabungan.
- Paket audio ini berisi musik dan efek. Ambil dialog dan narasi dari proyek. Panduan memakai 49 baris BELUM_DIREKAM.md dan sampel C. Naskah penuh di repo mengendalikan keputusan akhir, khususnya babak 05, 06, 09, 10, 15 dan 16. Jangan mengarang dialog, aksi atau durasi untuk mengisi celah. Bila aset hilang, kerjakan bagian independen dan laporkan ID yang terhalang.
- Pilih musik berdasarkan emosi, potong di akhir frase, ulangi bagian yang menyambung dengan crossfade pendek sesuai ketukan. Durasi musik unik lebih pendek dari film. Jangan menumpuk dua melodi di bawah dialog. Turunkan musik 12–20 dB relatif terhadap vokal sebagai titik awal. Sisakan ruang bagi punchline, perubahan perspektif dan dentuman. Pada “Meong” dan “Berisik” gunakan dialog asli sekali saja.
- Pilih SFX dari peristiwa yang terlihat. Ukur onset aktual tiap file lalu sejajarkan puncak dengan frame kontak. Pangkas udara awal seperlunya, pertahankan ekor. Bedakan jarak, arah, tenaga, material dan variasi serangan. Gunakan ulang potongan dengan level, posisi stereo dan pitch yang sedikit berbeda. Cegah pengulangan mekanis. Tambah aset lokal berlisensi jika perlu. Pisahkan narator, dialog, foley, ambience, kerumunan, kekuatan, benturan dan musik di timeline.

## Narator dan ritme

Jadikan UJI C 1,25× acuan. Percepat dari sumber 1× sekali saja dengan pitch dan formant terjaga. Narasi biasa 1,20–1,25×, aksi maksimum 1,25×, perlambat secukupnya pada pengungkapan. Dialog ikuti karakter. Pertahankan humor Bambang dan turunnya energi saat petir berhenti. Kurangi napas keras secara lokal 3–8 dB, pertahankan napas akting. Cocokkan warna suara dan level antarpotongan. Bandingkan sumber bila terdengar kopong atau metalik. Gunakan EQ dinamis sempit pada resonansi terukur saja, de-reverb hanya bila gema terbukti. Narator kering di tengah. Hindari MP3 berulang, edit PCM 48 kHz. Jangan mengubah teks terkunci.

Sinkronkan pada kata kerja. Awali persiapan sebelum kata, tempatkan aksi pada kata kunci. Sesudah “Dia sudah kembali”, beri ruang agar judul terbaca dan dentuman mendukung pengungkapan. Atur jeda sesuai akting, tanpa target durasi film atau interval potongan tetap.

## Sutradara visual

Bangun aksi 3D orisinal bergaya anime dengan tubuh berpose, perpindahan berat, telapak menapak, tatapan, ekspresi, kedipan, tangan, gerak lanjutan dan lip sync hanya saat karakter bicara. Jaga posisi, cahaya, arah layar, dan kerusakan antarshot. Wide untuk geografi, tracking untuk lintasan, close-up untuk keputusan, reaction shot untuk konsekuensi. Gerakkan kerumunan dengan waktu berbeda. Caption pendek sinkron di area aman. Hindari zoom gambar diam, shake terus-menerus dan kilatan yang menutupi kontak.

Raka menyiapkan tiga petir dengan timing berbeda. Tunjukkan dua hindaran berbeda, kontak kaki lalu gangguan keseimbangan. Awan, tangan, penguji dan kerumunan bereaksi sebelum sambaran besar. Tunjukkan jarak ujung petir ke wajah Dimas saat berhenti. Hentikan lapisan guntur dan sisakan listrik kecil. Untuk pertarungan Gerhana, bedakan sumber, arah, massa dan dampak setiap elemen. Cahaya memantul pada kulit dan tanah. Pertahankan skala kota dan posisi orang saat gravitasi berubah. Untuk humor ikan, beri ruang pada tatapan bergantian sebelum punchline. Untuk Lira, tahan ekspresi dan sederhanakan musik.

## Hasil akhir dan pemeriksaan

Render satu MP4 vertikal 1080×1920 30 fps H.264 AAC stereo, SRT lengkap, timing JSON per baris dan cue, narasi.mp3, skrip perakitan dan sumber perubahan lokal. Periksa hasil render langsung selama produksi. Verifikasi file bisa didekode sampai akhir, urutan baris, sinkronisasi, frame hitam atau beku tak disengaja, puncak audio dan subtitle. Sasaran awal −16 sampai −14 LUFS terpadu, true peak ≤ −1 dBTP. Perbaiki segmen bermasalah. Periksa hak penggunaan tiap sumber suara termasuk rekaman paket Free sebelum menyatakan siap monetisasi. Jangan klaim QC yang tidak dilakukan.

Laporan ringkas berisi lokasi hasil, durasi, kendala dan status lisensi. Jika sisa kuota lima jam terlihat mendekati 10%, simpan checkpoint dan laporkan bagian selesai serta langkah tersisa. Jangan menebak kuota.

