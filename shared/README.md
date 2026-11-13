# Master bersama REXLOX

Registry ini menunjuk sumber asli; tidak memindahkan atau mengganti master 2D.
Prioritas Rexlox: references/rexlox-master.png, dengan pengecualian resmi bible §0.1.
Keluarga: bible characters/*.md → konsep SVG → lembar v1.1.
Palet implementasi tetap src/style/tokens.ts. Belum ada sinkronisasi otomatis ke 2D.

- `characters.json` (schema 2) menyimpan sha256 bible dan referensi. Hash teks dihitung
  setelah CRLF→LF agar sama di Windows dan Linux. Jika master berubah, pipeline 3D
  menolak jalan sampai hash diperbarui dengan sengaja.
- `proportions.json` adalah salinan angka depan dari layout.ts/tokens.ts dan bible §2,
  dalam bentuk yang bisa dibaca Python/Blender. Tes paritas (rexlox-3d/tests) gagal
  bila angka ini tidak lagi sama dengan sumber 2D. Kedalaman sengaja tidak dicatat.

Alur perubahan: ubah sumber resmi setelah desain disetujui, perbarui registry/proportions,
lalu verifikasi 2D dan 3D terpisah. Jangan mengubah preset 2D untuk menyesuaikan proxy 3D.
