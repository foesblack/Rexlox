# REXLOX — Strict Visual Validation (keputusan pemilik 6 Desember 2026)

Berlaku untuk semua adegan, mulai episode setelah EP009.

## Wajib ZERO
- Tabrakan benda yang tidak disengaja
- Karakter saling tumpang-tindih yang tidak disengaja
- Bagian tubuh menembus benda atau badan lain
- UI atau caption menutupi karakter atau objek penting (caption boleh di atas badan, tidak boleh menutupi wajah, angka di tangan, tangan yang sedang beraksi, atau objek penting)
- Benda melayang yang tidak disengaja (kaki menapak lantai, benda yang dipegang menempel di titik tangan)
- Kamera menembus benda (clipping)
- Anatomi rusak: kepala, rambut, goggles, badan, tangan, dan kaki tetap terhubung sesuai rig R6
- Urutan lapisan salah

## Cara memeriksa
- Bounding box, collision mask, titik kontak, safe area, dan posisi setelah transformasi kamera.
- **Setiap frame**, termasuk saat kamera bergerak, zoom, animasi, dan transisi. Bukan hanya keyframe.
- Pelanggaran diperbaiki di sumbernya, lalu validasi diulang. **Dilarang** mematikan validator, menyembunyikan objek supaya lolos, atau melonggarkan aturan.

## Kontak yang disengaja
- Hanya bila diperlukan cerita dan masuk akal secara visual, misalnya digendong, duduk, memegang benda, atau tabrakan dramatis.
- Dicatat **di kode adegan** (daftar izin di `world.ts`), tanpa dokumen storyboard terpisah (hemat token, keputusan pemilik).

## Figuran
- Figuran tidak boleh menghalangi tokoh utama dan **tidak boleh hilang tiba-tiba**. Posisi kamera atau figuran diatur per shot.
