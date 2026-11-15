# Studi depan Rexlox v01

Target tahap ini: mengganti balok polos dengan geometri ekstrusi tampak depan,
lalu satu still kecil. Bukan karakter 3D final, bukan turnaround, belum ada rig.
Tidak ada perubahan master, registry hash, kode atau dependensi Remotion.

## Pemakaian

Jalankan dari root repo, dengan lokasi executable Blender yang sesuai:

```powershell
& 'F:\blender\blender.exe' --background --factory-startup --python rexlox-3d/blender/build_front_study.py -- --output rexlox-3d/build/rexlox-front-v01.blend --render
```

Tanpa `--render` hanya menyimpan scene. File .blend, .png atau .json yang sudah
ada ditolak; pilih nama versi baru untuk percobaan berikutnya. Output hanya
diizinkan di rexlox-3d/build/. Tidak ada render animasi.

## Sumber dan batas

- Palet dibaca dari tokens.ts; polygon rambut dari preset rexlox.ts.
- Bentuk depan dan ukuran detail dipindahkan dari head.tsx, body.tsx,
  layout.ts, preset dan ekspresi senang yang ada. Salinan koordinat detail
  belum memiliki tes paritas otomatis; perlu diperiksa ulang jika sumber berubah.
- Logo memakai letterform sementara yang sudah ada di preset, bukan font baru.
- Pose lengan turun dipakai untuk melihat bagian depan, bukan pose melambai master.
- 1H = 250 unit SVG = 1 unit Blender. Semua depth hanya lapisan teknis sementara.
- Bagian berupa mesh ekstrusi dan outline curve terpisah; tampilan depan sengaja
  tetap dekat SVG. Tidak ada desain baru untuk rambut belakang, strap belakang,
  hood, sol samping, atau anatomi. Jangan render sudut lain sebelum disetujui.
- Material emission datar/Standard mempertahankan palet dan ringan untuk CPU.
  Belum mewakili shading volumetrik atau pencahayaan 3D final.
- Scene dasar 1080x1920 @30 fps, frame 1–90. Preview 25% = 270x480,
  satu frame saja, Cycles CPU 2 thread/8 sampel.

## Hasil lokal 13 November 2026

Blender 5.3.0 berhasil menyimpan scene 85 objek dan satu still transparan.
Render yang dilaporkan Blender sekitar 1.60 detik; ini pengukuran scene kecil
tanpa pencahayaan kompleks, bukan perkiraan durasi film atau animasi final.
Gambar diperiksa: wajah senang, goggles, rambut, hoodie/logo/kantong, tangan,
celana dan sepatu terlihat; tidak ada balok rambut polos atau celah badan.

Blender mencetak peringatan thumbnail cache (OpenImageIO gagal menulis thumbnail)
dan deprecation use_nodes. File utama .blend dan PNG tetap tersimpan; exit 0.
Kompatibilitas builder baru dengan Blender 4.2 belum diuji.

Pemeriksaan berikutnya: persetujuan visual depan oleh pemilik desain, kemudian
turnaround/depth, rig dan animasi. style_reference.png tetap belum tersedia.
