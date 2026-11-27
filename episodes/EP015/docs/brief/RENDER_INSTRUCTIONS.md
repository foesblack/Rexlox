# Validasi dan render lokal

Jalankan di PowerShell dari worktree episode setelah implementasi Claude Code selesai. Masukkan `public/narasi.mp3` dan `public/narasi.srt` yang telah diperiksa sebelum langkah produksi. Claude Code hanya melakukan pemeriksaan non-render.

```powershell
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1760 2450 2950
npm run render:test
npm run render
```

- `validate` memeriksa tipe, pendaftaran komposisi episode, dan kesesuaian input produksi. Pastikan instalasi Chromium yang dipakai skrip sesuai konfigurasi Remotion repo.
- `still` menerima daftar indeks frame berbasis nol. Frame 60, 300, 1000, 1760, 2450, dan 2950 adalah titik inspeksi yang diminta. Setelah durasi aktual diketahui, lewati frame di luar rentang dengan pesan jelas. Untuk beat yang belum terwakili, ambil frame sah yang dekat dengan onset cue dari SRT.
- Periksa portal, rig di pose ekstrem, sofa, countdown, dan caption pada still. Pada render test lokal, cek audio, keterbacaan di ponsel, dan pemotongan setelah CTA. Pada render final, konfirmasi 1080×1920, 30 fps, VO utuh, watermark minimal, dan tidak ada end screen.

## Pemeriksaan semua frame

Sebelum render lokal, jalankan validator visual terhadap seluruh frame komposisi, termasuk transform kamera dan transisi, sesuai `REXLOX_VISUAL_RULES.md`. Still di atas membantu inspeksi visual. Pemeriksaan itu tetap mencakup seluruh frame di world space dan screen space. Perbaiki hasil yang gagal dan ulangi pemeriksaan lengkap sebelum menerima output. Periksa frame yang ditandai dan putar hasil render lokal untuk memastikan compositing aktual, safe area dan audio.
