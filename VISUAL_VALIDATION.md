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

## Validator otomatis (mulai EP010)
`node scripts/visual-check.mjs` di folder episode memeriksa **setiap frame** dan gagal (exit 1) bila ada satu pelanggaran pun. Laporan: `out/visual-report.json`.

| Kode | Arti |
|---|---|
| CAMERA_CLIP | kamera di dalam benda set, atau < 0,25 dari kepala/badan |
| BODY_OVERLAP | badan/kepala/kaki/lengan dua karakter bertumpuk (kecuali kontak yang dicatat) |
| SET_OVERLAP | bagian tubuh menembus benda set (bentuk asli: kotak berorientasi, silinder, bola) |
| FLOAT / SINK | kaki melayang > 0,07 atau tenggelam > 0,12 (kecuali duduk/lompat yang dicatat) |
| FACE_BLOCKED | wajah tokoh cerita tertutup benda/orang |
| UI_OVER_FACE | caption (y 1500–1615) atau panel komentar (y 60–800) menutupi wajah atau angkanya |
| FRAME_CUT | wajah tokoh cerita (tinggi > 250 px) terpotong tepi frame, atau angkanya terpotong |
| NUMBER_OVER_FACE | angka bohong menutupi wajah tokoh lain |
| POP | orang muncul/hilang di tengah shot |
| CAM_JUMP | kamera meloncat > 0,6 di dalam satu shot |
| FACE_AWAY | tokoh cerita yang besar di frame memperlihatkan bagian belakang kepala (wajah membelakangi kamera) |
| FG_BLOCK | benda/figuran dekat lensa (lebih dekat dari 0,6× jarak ke tokoh) menutupi > 20% frame (tembok, lantai, insert tidak dihitung) |

Aturan kamera di `world.ts` yang membantu lolos: jarak minimal 4,0; tidak ada badan figuran dalam 1,3 dari lensa dan tidak ada benda set dalam 1,0 dari lensa; pilihan sudut close-up/two-shot dipilih **sekali per shot** dari sampel sebelum render (tidak meloncat), tidak pernah dari belakang wajah, dan figuran di koridor lensa disembunyikan untuk seluruh shot.
