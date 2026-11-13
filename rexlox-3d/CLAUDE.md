# REXLOX 3D — aturan folder ini

Keputusan pemilik repo (13 November 2026):

1. **Blender 3D diperbolehkan khusus di `rexlox-3d/`.** Pengecualian ini hanya berlaku
   untuk folder ini.
2. **Proyek Shorts Remotion di `src/` tetap SVG 2D.** Larangan 3D di CLAUDE.md root
   (three.js, model 3D, dan sejenisnya) tetap berlaku penuh untuk `src/`, `public/`,
   dan `package.json`. Jangan mengimpor kode, model, atau dependensi 3D ke sana.
   Tes `rexlox-3d/tests/test_scope.py` memeriksa ini.
3. **Master identitas bersama tidak boleh diubah tanpa persetujuan desain.** Ini
   mencakup `references/rexlox-master.png`, `REXLOX_CHARACTER_BIBLE.md`,
   `characters/*.md`, konsep SVG dan lembar v1.1, `src/style/tokens.ts`, dan
   `src/characters/base/layout.ts`.
   - Pekerjaan 3D menyesuaikan diri dengan master, bukan sebaliknya. Jangan mengubah
     master atau preset 2D agar cocok dengan model 3D.
   - Hash sha256 di `shared/characters.json` hanya boleh diperbarui setelah perubahan
     master disetujui desain. Sebutkan persetujuannya di pesan commit atau PR.
   - Detail yang ditandai BELUM DITENTUKAN di bible (§5, §8: depth, rambut samping/
     belakang, strap goggles, hood, sepatu, logo "R") tidak boleh dikarang. Sampai ada
     turnaround yang disetujui, hanya tampak depan yang boleh dirender, dan semua
     model tetap berstatus proxy.

Aturan lain dari CLAUDE.md root tetap berlaku di sini: format 1080x1920 @ 30 fps,
tanpa gambar AI, `narasi.mp3` tidak dimodifikasi, timing dari `narasi.srt`,
caption 1–3 kata.
