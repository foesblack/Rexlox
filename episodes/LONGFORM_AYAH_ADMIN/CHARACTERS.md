# Character lock: LONGFORM AYAH ADMIN

## Master yang dipakai (tidak diubah)

Ketiga master diimpor lewat `src/master.ts` dari `../../src/characters/presets`. Tidak ada salinan atau gambar ulang, dan `npm run validate` gagal kalau ada file lain yang mengimpor preset langsung.

- **REXLOX:** `presets/rexlox`. Kepala kuning, rambut hitam runcing, goggles biru, hoodie biru dengan logo R, celana hitam, sepatu putih.
- **AYAH:** `presets/ayah`.
- **IBU:** `presets/ibu`.

Versi 2D memakai rig R6 master. Revisi 3D memakai adaptasi `src/three/Rig3D.tsx` yang membaca ukuran, warna, rambut, dekal dan ekspresi dari master yang sama (docs/MAPPING_3D.md).

## Hal yang perlu keputusan pemilik

1. **Kumis Ayah (S07).** Master Ayah terbaru (presets/ayah.ts) **tidak berkumis**, dan brief revisi 3D mengonfirmasinya: berkacamata, kemeja hijau kotak-kotak, tanpa kumis dan singlet. Gag bersin dibuat dengan Ayah menahan hidung.
2. **Seragam (S01–S09).** Brief menyebut "semua pemain pakai seragam". Karena character lock, Rexlox tetap memakai hoodie master. Yang berseragam hanya NPC (Budi, Sinta, Dani, NPC sementara berseragam sekolah). Panel menampilkan `/seragam semua ON`, dan Rexlox memprotesnya. Kalau Rexlox juga harus berseragam, perlu varian kostum resmi di master.
3. **NPC baju bebas (S10).** Setelah reset, seragam hilang. Belum ada master NPC berbaju bebas, jadi `src/npc/casual.ts` memakai kepala/rambut/kulit NPC sementara yang sama dengan atasan dan bawahan polos. Statusnya **sementara** sampai master NPC dibuat.
4. **Arah hadap (revisi 3D).** Di revisi 3D karakter adalah balok volumetrik yang berputar penuh. Sisi belakang dan samping baju memakai warna dasar, karena master tidak mendefinisikan tampak belakang. Lihat docs/MAPPING_3D.md.
5. **Revisi 3D.** Atas permintaan pemilik (21 Nov 2026), episode ini dibuat ulang dalam 3D (Three.js lewat @remotion/three). Rig 3D adalah adaptasi terpisah yang membaca master 2D tanpa mengubahnya.

## Penempatan (geografi server 3D)

Satuan: 1 unit = 1 lebar kepala. Sumbu x: kiri → kanan layar.

| Lokasi | Posisi (x, z) |
|---|---|
| Rumah Ayah | (−22, −3) |
| Sekolah | (−6, −12) |
| Lapangan | x −3 … 6 |
| Gerbang | x 8 |
| Blok obby | x 11 … 17 |
| Meja T1 | (14,6, 3,4) |
| Jurang | x 19 … 22 |
| Pos reset | (25,5, 0) |
| Ruang tunggu melayang | (2, 6,5, −7) |

Geografi ini sama di semua shot.
