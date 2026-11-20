# Character lock: LONGFORM AYAH ADMIN

## Master yang dipakai (tidak diubah)

Ketiga master diimpor lewat `src/master.ts` dari `../../src/characters/presets`. Tidak ada salinan atau gambar ulang, dan `npm run validate` gagal kalau ada file lain yang mengimpor preset langsung.

- **REXLOX:** `presets/rexlox`. Kepala kuning, rambut hitam runcing, goggles biru, hoodie biru dengan logo R, celana hitam, sepatu putih.
- **AYAH:** `presets/ayah`.
- **IBU:** `presets/ibu`.

Semua karakter memakai rig R6 master yang sama dengan episode sebelumnya. Karakter selalu tampak depan, dan ukuran kepala ke kaki sesuai `src/units.ts`.

## Hal yang perlu keputusan pemilik

1. **Kumis Ayah (S07).** Naskah menyebut gag "Ayah menahan kumis saat bersin", tetapi master Ayah **tidak punya kumis**. Kumis tidak dikarang. Gag dibuat dengan Ayah menutup hidung (pose tangan ke wajah, mata terpejam) dan teks "HA... HATSYI!". Kalau Ayah perlu kumis, tambahkan dulu di master.
2. **Seragam (S01–S09).** Brief menyebut "semua pemain pakai seragam". Karena character lock, Rexlox tetap memakai hoodie master. Yang berseragam hanya NPC (Budi, Sinta, Dani, NPC sementara berseragam sekolah). Panel menampilkan `/seragam semua ON`, dan Rexlox memprotesnya. Kalau Rexlox juga harus berseragam, perlu varian kostum resmi di master.
3. **NPC baju bebas (S10).** Setelah reset, seragam hilang. Belum ada master NPC berbaju bebas, jadi `src/npc/casual.ts` memakai kepala/rambut/kulit NPC sementara yang sama dengan atasan dan bawahan polos. Statusnya **sementara** sampai master NPC dibuat.
4. **Arah hadap.** Rig R6 master hanya punya tampak depan, sehingga karakter tidak berbalik badan. Arah perhatian ditunjukkan dengan menoleh (head turn) dan geser badan kecil.
5. **Paket brief lama.** Arahan Three.js/3D/Blender dan durasi tetap 6:29 di paket **diabaikan** sesuai instruksi pemilik. Proyek ini SVG 2D, dan durasinya mengikuti production timeline.

## Penempatan (geografi server)

Urutan dari kiri ke kanan:

| Lokasi | Posisi x |
|---|---|
| Rumah Ayah | −3200 … −1700 |
| Sekolah + menara bel | −400 … 1700 |
| Ruang tunggu (melayang) | 900 … 1800 |
| Gerbang obby | 2300 |
| Blok obby | 2700 … 4300 |
| Jurang | 4500 … 5100 |
| Pos reset | 5650 |

Rumah ditaruh di tepi kiri arena supaya merangkak ke rumah (S07) dan "rumahnya kelihatan dari sini" dari pos (S09) masuk akal secara geografis.
