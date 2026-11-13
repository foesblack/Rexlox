# Cara memasang paket Desain Keluarga Rexlox v1.1

## 1. Salin file ke proyek
Ekstrak `rexlox-family-v1.1.zip` langsung ke `F:\Rexlox Repo\Rexlox\`. Hasilnya:

```
F:\Rexlox Repo\Rexlox\
  characters\
    AYAH.md
    IBU.md
    ADIK.md
    IBU_GURU.md
    NPC.md
  references\characters\
    character-sheet-v1.1.png     (lembar karakter v1.1 milikmu)
    ayah-concept.png / .svg
    ibu-concept.png / .svg
    adik-concept.png / .svg
    ibu_guru-concept.png / .svg
    family-lineup-v1.1.png
```

Kalau sebelumnya kamu sudah mengekstrak paket v1, hapus dulu `characters/BU_GURU.md`, `references/characters/bu_guru-concept.*`, dan `references/characters/family-lineup.png` supaya tidak tercampur.

Semua file ini desain milik proyek sendiri, jadi **boleh di-commit** (berbeda dengan `references/style/`).

Catatan untuk Rexlox: lembar v1.1 **tidak** mengubah desain Rexlox. Logo, ekspresi, dan detail Rexlox tetap mengikuti `REXLOX_CHARACTER_BIBLE.md` dan kode yang sudah di-commit.

## 2. Prompt untuk Claude Code di VS Code (kirim satu per satu)

### Prompt A: refactor sistem karakter (wajib pertama)
```
Refactor karakter menjadi sistem yang bisa dipakai ulang, tanpa mengubah tampilan Rexlox sedikit pun:
- Buat src/characters/base/R6Character.tsx: badan R6, rig (idle, wave, walk), cel shading, wajah, ekspresi, dan kedip yang sekarang ada di Rexlox, diparameterkan lewat CharacterSpec (warna kulit, rambut, sanggul, kuncir, pita, pakaian atas, lengan pendek/panjang, celemek, celana atau rok, sepatu, aksesori kepala, fitur wajah opsional: bulu mata, kacamata, brewok, mulut khas Senang).
- Tambahkan varian mata "mata senyum" (lengkung tertutup ^ ^) yang bisa dipakai untuk ekspresi Senang per karakter. Rexlox tetap memakai mata terbuka.
- Tambahkan scale per bagian (torso, lengan, kaki, sepatu) supaya Ayah lebih besar dan Adik lebih kecil tanpa rig baru. Pivot harus ikut dihitung ulang otomatis.
- Rambut dan aksesori adalah komponen terpisah di dalam grup kepala.
- Rexlox menjadi preset src/characters/presets/rexlox.ts. Hasil render <Rexlox /> harus identik piksel dengan commit 5f4aa63; buktikan dengan perbandingan gambar.
- Buat CHARACTER_SYSTEM.md yang menjelaskan cara menambah karakter baru.
Jalankan typecheck. Jangan commit.
```

### Prompt B: karakter pertama (ulangi untuk IBU, ADIK, IBU_GURU)
```
Baca characters/AYAH.md, references/characters/ayah-concept.png, dan CHARACTER_SYSTEM.md. Lembar references/characters/character-sheet-v1.1.png hanya arah desain; urutan prioritas: teks bible, lalu konsep SVG, lalu lembar v1.1.
Buat preset src/characters/presets/ayah.ts memakai R6Character. Outline wajib memakai token dari tokens.ts. Implementasikan hanya yang tertulis; kalau ada yang belum jelas, tanyakan dulu.
Buat pratinjau berdampingan dengan Rexlox pada skala yang sama (tampak depan, idle, wave, walk, dan semua ekspresi), daftarkan di Studio, lalu bandingkan dengan ayah-concept.png. Jalankan typecheck. Jangan commit.
```

Untuk ADIK, tambahkan kalimat ini di Prompt B:
```
ADIK.md mendefinisikan ekspresi baru "Penasaran". Tambahkan ekspresi itu ke sistem ekspresi dan catat juga di REXLOX_CHARACTER_BIBLE.md §6 sebagai ekspresi yang tersedia (untuk sekarang hanya dipakai Adik). Tunjukkan dulu perubahan teks bible-nya sebelum diterapkan.
```

### Prompt C: commit setelah disetujui
```
Jalankan typecheck, tunjukkan git status, lalu commit preset dan bible karakter ini beserta references/characters/ dengan pesan "Add <nama karakter> character" dan push ke origin main.
```
