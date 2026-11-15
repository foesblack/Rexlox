# Audit awal — 13 November 2026

Basis: main commit 055b4cc66e9566732c32022640c89b1ab7fe9bec.
Audit struktur dan teks sumber, bukan sertifikasi visual/model 3D.

- Root: package.json + lockfile, Remotion config, TypeScript config.
- src/Root.tsx: preview karakter, rig, ekspresi, keluarga dan demo 6 detik.
  Ini fondasi reusable, belum pipeline episode otomatis dari ZIP.
- src/characters/base/: SVG R6 bersama, layout, rig, parts, face.
- presets/: rexlox, ayah, ibu, adik, ibuGuru. Wrapper API Rexlox tetap tersedia.
- src/components/: kamera, latar, nametag, stat card, caption/parser SRT.
- public/: demo SRT dan Fredoka + lisensi. Tree yang diaudit tidak memuat narasi episode.
- references/: master Rexlox PNG; konsep SVG/PNG keluarga dan lembar v1.1.
- Tidak ditemukan .blend, FBX, GLB, texture set, armature atau action Blender.
- Bible §5 dan §8 belum menentukan profil/3/4/belakang, depth, hood, strap,
  detail sepatu dan logo presisi. Jangan menganggap bagian ini sudah disetujui.
- Bible merujuk references/style/style_reference.png, tetapi path itu tidak ada
  pada tree basis. Referensi gaya tambahan perlu dipulihkan sebelum validasi final.
- Palet resmi implementasi 2D di src/style/tokens.ts; shared registry hanya menunjuknya.

Batas isolasi: hanya tambahan shared/ dan rexlox-3d/. Semua blob lama harus
tetap sama terhadap commit basis. Tidak memindahkan aset, tidak mengubah dependensi
atau composition, tidak menghapus file, tidak render film penuh.

## Pengujian
Jalankan validator dan unittest (contoh valid, timing invalid, karakter/kamera invalid,
batas durasi, keberadaan path registry). Jalankan npm ci dan npm run typecheck
untuk baseline 2D bila dependensi tersedia. Karena src/base tidak disentuh, tidak ada
perubahan visual yang diharapkan. Untuk perubahan 2D kelak, ikuti perbandingan piksel
yang diminta CHARACTER_SYSTEM.md.

Blender: jalankan perintah smoke pada README, buka .blend dan periksa kamera,
resolusi dan frame range. Uji penolakan output di luar build/ dan overwrite.
Belum ada animasi/renderer/audio integration yang dapat dinyatakan lolos.

## Revisi review (patch 2)
Temuan review atas commit 5808482 dan perbaikannya:
- Proxy lama tidak cocok dengan bible/layout.ts: kaki 0.50H (seharusnya 0.52H),
  lengan x ±0.76 (celah bahu; seharusnya ±0.732), torso melayang 0.13H di atas kaki,
  tanpa volume rambut+goggles (tinggi 2.34H, seharusnya ≈2.9H), sepatu tidak ada,
  warna perkiraan hanya di viewport. Sekarang semua dari shared/proportions.json.
- `bpy.context.window` bernilai None di mode background; scene default ikut tersimpan.
  Sekarang mulai dari file kosong (`read_factory_settings(use_empty=True)`).
- Validator: menolak key asing, objek non-dict, format selain 1080x1920@30;
  semua error menjadi ValueError. Registry schema 2 dengan sha256 (CRLF→LF untuk teks).
- Catatan: tinggi torso layout.ts = 238/250 = 0.952H, sedangkan tabel bible ≈0.93H.
  Proxy mengikuti implementasi 2D; selisih ini perlu dikonfirmasi pemilik desain.
- Scope 3D diputuskan pemilik (13 November 2026): Blender hanya di rexlox-3d/,
  src/ tetap SVG 2D, master tidak diubah tanpa persetujuan desain
  (rexlox-3d/CLAUDE.md; dijaga tests/test_scope.py).
- Masih terbuka: references/style/style_reference.png yang hilang.
