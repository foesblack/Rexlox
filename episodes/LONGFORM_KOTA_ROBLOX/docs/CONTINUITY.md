# Kontinuitas — LONGFORM_KOTA_ROBLOX

Aturan cerita yang dikunci (paket `continuity_notes.json`) dan di mana kode menjaganya.

| Aturan | Implementasi | Dicek oleh |
|---|---|---|
| Respawn bersama, satu persediaan kota | `src/data/respawn.json` (100 langkah) → `respawnAt()` di `src/scenes3d/kota.tsx`; menara (PLAZA, PLAY), papan di dek jalan layang, dan HUD membaca sumber yang sama | `validate.mjs` (turun monoton, 100 → 99, berisi 2, berakhir 1, tidak pernah 0, setiap langkah punya sebab) |
| 100 → 99 pada kegagalan pertama yang terlihat | S04 f966 tombol MODE (kontak) → menara 100 f972; S05 Warga Peloncat meleset f998–1024, muncul di TITIK AMAN f1040 = 99 | respawn.json + kontak S04 |
| Turun hanya karena kegagalan terlihat | S06: 12 peniru (aksi `fall` di Crowd3D: lari → meleset → hilang → cahaya di titik aman → menunggu) + 11 kegagalan jauh (`FarFalls`); S07: 68 kegagalan di platform jauh di belakang pusat kota; S08 f8–116: 6 kegagalan jauh sebelum pengumuman | tiap langkah = satu figur yang jatuh pada frame `t − 30` dan kembali pada `t` |
| Krisis bus mulai di 2; satu warga jauh gagal saat Rexlox melompat → 1 | S08: pengumuman penjaga (sisipan pusat kota 124–330) menghentikan angka di 2; lompatan f842, tangan menangkap tepi f866 = kegagalan jauh f866 (sisipan S08-14) → 1 | respawn.json langkah terakhir |
| Cold open = cermin S08 | S01 memakai jam S08 (`S01_TO_S08 = 644`) untuk segmen, kemiringan, bus; 2 → 1 di f205 (`coldOpen`) | 4 MP3 S08 identik dengan S01 (validate) |
| Rexlox tidak pernah respawn | S08: menggantung di (10,7; kaki y 3,83) dari f866; penyangga 4 balok tumbuh f1190–1318, kaki menyentuh f1320; tangga balok f1462–1606; petugas menarik naik f1652–1686 | kontak `tangan-tepi-balkon`, `kaki-di-penyangga` (check-framing) |
| Bus jatuh hanya setelah semua penumpang aman | 5 penumpang (f1990–2170), Warga Penumpang (f2224), pengemudi terakhir (f2282) menyeberang jembatan berpagar; bus kosong mulai jatuh f2380, mendarat f2452 di jalan tertutup tanpa orang | `BUS_FALL` > keluar terakhir + 98 frame |
| Angka tetap 1 sampai pemulihan | S09–S12 = 1; S13 tombol PULIHKAN f630 (setelah pintu terbuka di S11 f768–800), HUD/menara hilang f640 | `respawn.json.restore` |
| Tiga sakelar ditahan bersamaan | S11 tarik A f110, B f270, C f718; tangan tetap di gagang (holdLever) sampai S13 f670; lampu & kabel menyala per sakelar | kontak `tangan-sakelar-*`, `A/C-masih-ditahan` (S11 f1000), `C-ditahan-sampai-pemulihan` (S13 f630) |
| Balok cadangan ditanam S10, dipakai S12 | S10 f1342–1404: 4 balok kuning dari tumpukan petugas disisihkan ke samping jalur tengah (3,9; −2,4); S12 mengambil 2 (f290, f612), memasang balok 1 (f362) dan jangkar di puncak dudukan (f812) | `ROUTES.spare`, `spare` 4 → 3 → 2 |
| Pemulihan lewat tombol pusat setelah pintu terbuka | Pintu S11 f768; Rexlox menyeberang S12 f900–930, masuk f1080; S13 konsol di balik pintu | urutan adegan |
| Tidak ada keluarga, DAY, CTA baru, nama map asli | — | `validate.mjs` (keluarga), tidak ada kartu judul hari / CTA di overlay |

Warna penanda sakelar tetap: A merah `#E5484D`, B biru `#3B6FE0`, C hijau `#3FBF4F` (lampu, kabel, label, kartu sudut, baris panel S07/S09).
Kuning `#FFC83D` = balok cadangan / balok bantuan (tangga S08 → dibongkar → jembatan evakuasi; cadangan S10 → S12).
