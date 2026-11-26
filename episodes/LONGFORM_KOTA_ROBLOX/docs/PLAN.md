# LONGFORM_KOTA_ROBLOX — rencana produksi (sumber kebenaran untuk implementasi)

Film 3D Roblox R6, 3840×2160, 30 fps, 15 adegan, 121 penempatan dialog (117 MP3 unik + 4 salinan identik cold open di S08).
Mesin: sama dengan LONGFORM_TERKAYA (Remotion + Three.js, `src/three/*`, shot list manual, pemeriksa numerik).

## Aturan cerita yang dikunci (continuity_notes.json)

- Mekanik fiksi, bukan pengumuman Roblox. Respawn = kembali ke titik aman; tidak ada kematian.
- **RESPAWN BERSAMA** satu persediaan untuk seluruh kota: 100 → 99 (satu kegagalan pertama, S05) → turun hanya pada kegagalan yang terlihat (S06) → **2** saat krisis bus (S08) → **1** ketika satu warga jauh gagal tepat saat Rexlox melompat (S08). Angka 1 tidak pernah habis sampai pemulihan (S13).
- Rexlox **tidak pernah respawn** dalam penyelamatan: menggantung di balkon, dibantu naik.
- Bus kosong jatuh **hanya setelah semua penumpang aman**.
- Tiga sakelar **ditahan bersamaan** (tangan tetap di tuas sampai pemulihan).
- Balok cadangan ditanam di S10 (tumpukan kuning di samping petugas), dibayar di S12.
- Pemulihan S13: tombol pusat **setelah pintu terbuka**. Semua warga kembali.
- Tidak ada keluarga, DAY, CTA baru, nama map asli.

## Tempat (places.ts) — sumbu lokal: +Z = sisi kamera, y = tinggi, tanah y 0

| Tempat | OFF.x | Isi | Adegan |
|---|---|---|---|
| ROOM | 0 | kamar apartemen lantai 3: kasur, lampu gantung, jendela + tirai → skyline kota | S02 |
| STREET | 120 | jalan kampung-kota: rumah petak, pagar rendah, tiang lampu, warung koran | S02 |
| MARKET | 240 | pasar + halte bus: lapak, tumpukan karung, petugas, balok | S03, S14 |
| PLAZA | 360 | pusat kota: gedung pengaturan, meja dua tombol + panel PULIHKAN / MODE, **menara angka** | S04, S07, S08 (sisipan) |
| PLAY | 480 | jalan yang pecah jadi platform, titik spawn, jembatan petugas vs jalur bercelah Rexlox, bus parkir | S05, S06 |
| OVERPASS | 600 | jalan layang (dek y 5) + segmen bergeser + bus + gedung apartemen dengan balkon + dek aman + jalan tertutup di bawah | S01, S08, S09, S13 (sisipan) |
| ROUTES | 720 | tiga jalur: A merah (jembatan petugas), B biru (jalan servis pengemudi), C hijau (tangga pola), jalur pusat dengan celah + dudukan bergerak + pintu; konsol pemulihan di balik pintu | S10, S11, S12, S13 |
| GAME | 840 | obby di game Roblox sungguhan + panel aturan | S15 |

Warna penanda sakelar tetap: **A merah #E5484D**, **B biru #3B6FE0**, **C hijau #3FBF4F**.

## Karakter

REXLOX = master repo. Avatar episode (bukan master): PENGEMUDI_BUS, WARGA_KORAN, WARGA_PAGAR, PEDAGANG, PETUGAS_JALAN, PEMAIN_KECIL, WARGA_PEMANGGIL, PENJAGA, PEGAWAI, WARGA_PELONCAT, WARGA_PENUMPANG, TEMAN. Suara saja: NARATOR, SISTEM. 16 varian kerumunan (`CROWD_SPECS`) + figur jauh berbiaya rendah.

## Kurva emosi Rexlox

senang/percaya diri S02–S05 → meremehkan lalu cemas S06–S07 → takut, terbantu S08 → malu lalu mendengar S09 → fokus bekerja sama S10–S12 → menyesal, lega S13–S14 → hati-hati + humor S15.
