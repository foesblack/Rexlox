# REXLOX • Cinematic World Pack V2
Genetik SEMUA Dewa / LF002 • 31 Desember 2026

## Lihat hasil
Buka folder preview untuk empat frame WebGL 1920×1080. Seluruhnya memakai geometri, material dan cahaya dari paket. Foto ini menunjukkan titik tengah aksi contoh, tanpa caption dan audio.

Untuk menjalankan penampil mandiri, ekstrak seluruh ZIP ke folder kosong, jalankan `python3 serve.py` dari folder itu (Windows dapat memakai `py serve.py`), lalu buka http://127.0.0.1:8090/V2/ pada browser WebGL2. Hanya alamat lokal yang dilayani. Tekan Ctrl+C untuk berhenti. Modul Three.js r170 disertakan dalam vendor beserta lisensi MIT. Tidak perlu internet untuk demo. Gunakan slider lalu lepaskan untuk berpindah waktu. Pilih lokasi lewat menu. Tambahkan ?set=Arena&w=1920 untuk tampilan native 1080p. Ukuran bawaan 1280×720.

## Isi
- 17 GLB lingkungan baru di V2/sets. Semua set memakai meter, Y atas, titik nol dunia dan maksimal tiga mesh statis menurut material. Bangunan, furnitur bawaan dan detail set tergabung. Untuk interaksi, pisahkan bagian terkait di sets.mjs sebelum mengekspor ulang.
- 13 GLB pemeran pilihan dari World Pack sebelumnya. Tidak perlu ZIP lama untuk empat demo ini. Produksi lengkap tetap memakai paket lama untuk aset yang tidak disertakan.
- Empat komposisi dengan aktor, pose, kamera dan efek. Hospital, Arena, Eclipse dan LivingRoom. Tiga belas set lain berupa lingkungan dengan kamera awal, tanpa koreografi film.
- actors.mjs memuat pose dan shader tepi. wardrobe.mjs menambah bahu, gelang dan detail kaki pada Raka dan dua bentuk Rexlox. Ini lapisan kostum V4 untuk rig lama. Tidak ada remodelling wajah atau rig baru.
- effects.mjs memuat langit, kilat, aliran, partikel, pecahan balistik dan cahaya. atmosphere.mjs memberi kabut lokal berbasis noise dan pass warna. cameras.mjs menyediakan panduan framing dan tes proyeksi titik. cinema.mjs menggabungkan modul.
- Untuk membangun ulang geometri, gunakan Node dengan dependensi pada package.json melalui npm install lalu npm run build dari root. Hal ini opsional dan hanya untuk pembuat aset. Jangan timpa package.json repo LF002.

## Batas penggunaan
Gunakan sebagai kit produksi modular dan contoh penempatan. Durasi, kontinuitas, kostum dan akting film perlu disambung ke naskah asli. Set masih stilisasi geometri sederhana. Awan dan asap menggunakan shader, kerusakan memakai serpihan, tidak ada simulasi fluida atau pecahan gedung otomatis. Demo ini memakai Three.js. Blender belum dibandingkan. Tidak ada gambar konsep AI sebagai tekstur atau frame. Aset dan kode asli oleh Astra / OpenAI untuk tim REXLOX, lisensi internal untuk adaptasi dan produksi film komersial REXLOX. Metadata sumber ada di samping tiap GLB. Lisensi Three.js ada di vendor/three/LICENSE.

Gunakan python3 validate.py untuk memeriksa jumlah aset, integritas set dan anggaran segitiga setelah ekstraksi. Folder preview/sets memuat sampel dari 17 penempatan kamera pada 416×234. Kamera awal perlu ditata ulang ketika pemain, kendaraan atau properti berubah.
