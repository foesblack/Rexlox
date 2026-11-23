# Shot list — LONGFORM AYAH ADMIN (revisi 3D)

Dibuat otomatis oleh `node scripts/shotlist.mjs` dari data kamera yang sama yang dipakai composition (`src/three/shots/Sxx.ts`) dan production timeline. Frame relatif adegan; waktu global dalam kurung. Kamera: posisi → target, lensa = FOV vertikal (°). **Tidak ada shot otomatis**: setiap shot disutradarai manual.

## S01 — AYAH MENGAMBIL ALIH

Rentang global 0:00.0–0:20.7 (620 frame). 9 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S01-01 | 0–17 (0:00.0) | 0.6 s | MEDIUM 3/4 | (1.9, 2.0, 4.6) → (-0.3, 1.8, 1.2) (30°) | (a1) Ayah, tangannya dan panel dalam satu bingkai | Ayah melirik panel di samping kanannya, tangan kanan terangkat lalu mendekati ujung tombol AKTIFKAN |  |  |  | bel sekolah |
| S01-02 | 17–50 (0:00.6) | 1.1 s | INSERT | (-0.2, 1.5, 3.2) → (-1.2, 1.5, 1.6) (34°) | (a2) Kausalitas: tekan → status berubah, terbaca di ponsel | Ujung lengan Ayah menekan ujung kanan tombol AKTIFKAN @22, tombol masuk, STATUS: NONAKTIF → AKTIF; lengan mundur, panel bersih |  |  |  | klik tombol @22 + “Yah!” (pre-lap) |
| S01-03 | 50–94 (0:01.7) | 1.5 s | MEDIUM 3/4 | (2.0, 2.0, 4.6) → (3.0, 1.9, 1.4) (30°) | (b) Rexlox melirik lencana NPC sebelum protes | Mata Rexlox ke lencana Budi, kepala menyusul, lalu berbalik ke Ayah: “Yah! Kenapa…” |  | panel boleh terlihat kecil di tepi (bukan shot baca UI; STATUS: AKTIF sudah terbaca di insert) |  | S01_R001 |
| S01-04 | 94–138 (0:03.1) | 1.5 s | WIDE | (1.6, 4.4, 11.2) → (1.6, 1.9, -1.6) (40°) | (c) Geografi: semua pemain kini berseragam | Budi menarik lengan baju, Sinta memeriksa lencana, Dani (belakang kiri) baru sadar lalu kaget; Ayah berbalik ke panelnya dan menekan AKTIFKAN untuk /homework @126 |  |  |  | akhir S01_R001 + klik @126 |
| S01-05 | 138–251 (0:04.6) | 3.8 s | OTS | (4.2, 2.3, 3.4) → (0.4, 2.2, 0.8) (30°) | (d) Ayah menyampaikan aturan PR, muka terbaca | Ayah sudah menghadap Rexlox: yakin dan tegas (alis turun, mulut datar di antara kata), SATU ketukan tangan ke bawah di “kerjakan PR”, lalu tangan turun | bahu Rexlox di tepi kanan bingkai (≤ 20 %) |  |  | S01_A001 |
| S01-06 | 251–349 (0:08.4) | 3.3 s | MEDIUM 3/4 | (2.2, 2.0, 4.4) → (3.0, 1.9, 1.4) (30°) | (e) Protes Rexlox | Antisipasi (turun sedikit) → kedua tangan naik di SAMPING kepala, berhenti di luar muka → turun |  |  |  | S01_R002 |
| S01-07 | 349–469 (0:11.6) | 4.0 s | TWO-SHOT | (0.4, 2.2, 7.4) → (1.4, 1.7, 1.0) (32°) | (f) Ayah santai, Rexlox menimbang | Jeda reaksi Ayah (kepala miring, kedip, satu alis naik) lalu menjawab setengah menghadap panelnya, sok yakin; satu-satunya gestur = menekan MULAI (/timer 24 jam) @398, lalu settle; Rexlox menggeser berat badan dan menatap Ayah |  |  |  | S01_A002 + ketuk @398 |
| S01-08 | 469–561 (0:15.6) | 3.1 s | MEDIUM 3/4 | (2.4, 2.0, 5.2) → (3.4, 1.9, 2.0) (30°) | (g) Rexlox melangkah dan menunjuk lapangan | Dua langkah ke depan (kaki menapak terkunci), lengan kanan menunjuk ke samping-belakang: pemain menuju sekolah |  |  |  | S01_R003 |
| S01-09 | 561–620 (0:18.7) | 2.0 s | WIDE | (6.6, 3.6, 9.6)→(6.2, 3.9, 9.0) → (0.0, 2.0, -3.5) (40°) | (h) Akibat terlihat di lapangan dan sekolah | Budi, Sinta dan Dani membawa buku PR lewat gerbang pagar ke jalan batu menuju pintu sekolah; papan PENGUMUMAN “PR DULU, BARU MAIN” di tepi jalan; Ayah menonton akibatnya dengan tangan di pinggang, mengangguk puas |  |  |  | akhir S01_R003 |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S01-01 | Ayah → panel (mata dulu, kepala menyusul ≤ 26°) | lengan kanan Ayah mendekati tombol (kontak @22, di shot berikut) |  | panel fokus: ADMIN · 24 JAM, /seragam semua, AKTIFKAN, STATUS: NONAKTIF | cut saat tangan tiba di depan tombol, sebelum dampak — ke insert | jangkar ayahPanel |  |
| S01-02 | Ayah → panel | lengan kanan Ayah ↔ tombol aksi @22 |  | STATUS: NONAKTIF → AKTIF @22 (ikon ✕ → ✓, bar biru → hijau) | cut setelah status terbaca ≥ 0,5 dtk tanpa tangan — ke reaksi Rexlox | jangkar panelFace | pre-lap: “Yah!” Rexlox mulai di atas insert sebab-akibat; wajahnya tampil di shot berikut (cut @50) |
| S01-03 | Rexlox: lencana Budi (50–64) → Ayah |  | Budi merapikan lengan di belakang (kedalaman tengah) |  | cut saat pandangan Rexlox kembali ke Ayah — ke geografi | lebar ×1.6 |  |
| S01-04 | Rexlox → Ayah; Ayah: Rexlox → panel (88–130) → Rexlox; Sinta → lencananya; Dani → bajunya (telat) | lengan kanan Ayah ↔ tombol aksi @126 | tiga reaksi berbeda di tiga kedalaman | /homework: STATUS NONAKTIF → AKTIF @126 (kecil, geografi; terbaca lagi di S01-05) | cut ke pengumuman Ayah saat ia mulai bicara | kamera tertulis |  |
| S01-05 | Ayah → Rexlox (badan ikut menghadap) |  |  | /homework: STATUS AKTIF (panel di samping Ayah) | cut setelah kalimat selesai, ke reaksi Rexlox | medium bersih (ganti OTS) sapu -30° naik 0.1; OTS bahu REXLOX → wajah AYAH |  |
| S01-06 | Rexlox → Ayah; Ayah (di luar bingkai) diam, mata mengikuti Rexlox |  |  |  | cut saat tangan sudah turun (settle) | lebar ×1.6 |  |
| S01-07 | Ayah: Rexlox → panel (368–402) → Rexlox; Rexlox → Ayah | lengan kanan Ayah ↔ tombol aksi @398 | Sinta di latar memamerkan lencana ke Budi | /timer 24 jam: STATUS BERJALAN @398 | cut saat Rexlox mulai melangkah | rencana utama |  |
| S01-08 | Rexlox: Ayah → kelompok NPC → Ayah |  |  |  | cut ke akibat di lapangan mengikuti arah tunjuk | dua bagian @515: [lebar ×1.3] → [lebar ×1.6 -14°] |  |
| S01-09 | Rexlox → sekolah; NPC → pintu sekolah; Ayah → Budi → Sinta (akibat perintahnya) |  | urutan jalan berbeda: Budi paling depan, Sinta menyusul, Dani terakhir |  | cut ke kartu BEBERAPA MENIT SEBELUMNYA (S02) | kamera tertulis |  |

## S02 — SALAH PILIH HADIAH

Rentang global 0:20.7–1:09.2 (1457 frame). 16 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S02-01 | 0–67 (0:20.7) | 2.2 s | WIDE | (1.2, 3.4, 9.5)→(1.0, 3.0, 8.4) → (1.2, 1.6, -2.5) (40°) | Rumah, beberapa menit sebelumnya (di bawah kartu judul) | Ayah duduk di sofa; Rexlox masuk dari kanan membawa tablet; Ibu memasak di dapur |  |  | kartu BEBERAPA MENIT SEBELUMNYA |  |
| S02-02 | 67–175 (0:22.9) | 3.6 s | MEDIUM 3/4 | (-2.8, 2.0, 0.3) → (-0.9, 1.8, -2.3) (30°) | Ayah meremehkan game lompat | Ayah melirik tablet yang dibawa Rexlox, tangan ke dagu | Rexlox berhenti di samping sofa |  |  | S02_A001 |
| S02-03 | 175–297 (0:26.5) | 4.1 s | OTS | (-2.4, 2.5, -2.1) → (0.6, 1.9, -1.7) (28°) | Rexlox mengajari | Rexlox menyodorkan tablet ke Ayah; Ayah membungkuk melihat layar |  | tablet |  | S02_R001 |
| S02-04 | 297–389 (0:30.6) | 3.1 s | MEDIUM 3/4 | (-2.8, 2.0, 0.3)→(-2.6, 2.0, 0.0) → (-0.9, 1.8, -2.3)→(-0.9, 1.8, -2.3) (30°) | Ayah percaya diri, mengambil tablet | Tablet berpindah ke tangan Ayah |  |  |  | S02_A002 |
| S02-05 | 389–483 (0:33.6) | 3.1 s | INSERT | (-1.6, 2.5, -1.8) → (-0.8, 1.4, -1.4) (26°) | Avatar Ayah jatuh di lantai merah | Layar tablet: avatar berjalan, menginjak lantai merah, jatuh |  | tablet |  | boing |
| S02-06 | 483–567 (0:36.8) | 2.8 s | CLOSE | (-1.6, 2.1, -0.3) → (-0.9, 2.0, -2.3) (30°) | Kaget gagal | Ayah tersentak mundur ke sandaran |  |  |  | S02_A003 |
| S02-07 | 567–675 (0:39.6) | 3.6 s | MEDIUM 3/4 | (-2.4, 2.0, -0.8) → (0.6, 1.9, -1.7) (30°) | Rexlox geli | Rexlox tertawa, menunjuk tablet | Ayah melotot ke layar |  |  | S02_R002 |
| S02-08 | 675–722 (0:43.2) | 1.6 s | TWO-SHOT | (-0.1, 2.5, 4.2) → (-0.2, 1.6, -2.0) (32°) | Hadiah pemain pertama muncul | Ayah membungkuk ke tablet; Rexlox ikut melongok dari samping |  |  |  | S02_A004 |
| S02-09 | 722–810 (0:44.7) | 2.9 s | INSERT | (-1.6, 2.5, -1.8) → (-0.8, 1.4, -1.4) (26°) | Pilihan hadiah terbaca jelas | TOPI BEBEK vs ADMIN 24 JAM |  | tablet |  |  |
| S02-10 | 810–956 (0:47.7) | 4.9 s | CLOSE | (-1.1, 2.1, -0.4) → (0.6, 2.0, -1.7) (30°) | Rexlox menyarankan topi bebek | Rexlox menjelaskan dengan satu gestur |  |  |  | S02_R003 |
| S02-11 | 956–1078 (0:52.5) | 4.1 s | MEDIUM 3/4 | (0.8, 2.0, 0.1) → (-0.9, 1.8, -2.3) (30°) | Niat Ayah: mau menertibkan | Mata Ayah ke tombol ADMIN, jari mendekat |  |  |  | S02_A005 |
| S02-12 | 1078–1151 (0:56.6) | 2.4 s | CLOSE | (-1.4, 2.1, -0.4)→(-1.1, 2.1, -0.6) → (0.6, 2.0, -1.7)→(0.6, 2.0, -1.7) (30°) | Peringatan panik | Rexlox meraih ke arah tablet |  |  |  | S02_R004 |
| S02-13 | 1151–1177 (0:59.0) | 0.9 s | INSERT | (-1.4, 2.3, -1.6) → (-0.8, 1.4, -1.4) (22°) | Tombol ADMIN tertekan | Jari Ayah menekan ADMIN 24 JAM |  | tablet |  | klik |
| S02-14 | 1177–1230 (0:59.9) | 1.8 s | MEDIUM 3/4 | (-2.8, 2.0, 0.3) → (-0.9, 1.8, -2.3) (30°) | Akibat: Ayah puas | “Sudah.” — dagu terangkat | Rexlox memegang kepala |  |  | S02_A006 |
| S02-15 | 1230–1340 (1:01.7) | 3.7 s | OTS | (2.2, 2.5, 1.6) → (6.7, 2.0, -3.9) (30°) | Ibu memberi peringatan dari dapur | Ibu muncul di pintu dapur, lap di tangan | kepala Ayah dan Rexlox menoleh ke dapur |  |  | S02_I001 |
| S02-16 | 1340–1457 (1:05.3) | 3.9 s | TWO-SHOT | (-0.2, 2.3, 4.6)→(-0.2, 2.2, 3.6) → (-0.2, 1.6, -2.0) (32°) | Ayah meyakinkan; Rexlox tidak yakin | Ayah menepuk dada; Rexlox menutup wajah |  |  | cut kembali ke server | S02_A007 |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S02-01 |  |  |  |  |  | tertulis geser -23° |  |
| S02-02 |  |  |  |  |  | lebar ×1.3 -14° (belum bersih) |  |
| S02-03 |  |  |  |  |  | OTS bahu AYAH mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.32 (belum bersih) |  |
| S02-04 |  |  |  |  |  | OTS bahu REXLOX mundur 1.6 offset 0.7 naik 0 lensa 34° pan 0.54 (belum bersih) |  |
| S02-05 |  |  |  |  |  | jangkar tablet |  |
| S02-06 |  |  |  |  |  | lebar ×1.6 -14° (belum bersih) |  |
| S02-07 |  |  |  |  |  | OTS bahu AYAH mundur 3.8 offset 1.5 naik 0.25 lensa 22° pan 0.33 (belum bersih) |  |
| S02-08 |  |  |  |  |  | naik 0.8 (belum bersih) |  |
| S02-09 |  |  |  |  |  | jangkar tablet | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S02-10 |  |  |  |  |  | OTS bahu AYAH mundur 3 offset 1.5 naik 0 lensa 26° pan 0.40 (belum bersih) |  |
| S02-11 |  |  |  |  |  | OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.37 (belum bersih) |  |
| S02-12 |  |  |  |  |  | OTS bahu AYAH mundur 2.2 offset 1.5 naik 0.25 lensa 30° pan 0.45 (belum bersih) |  |
| S02-13 |  |  |  |  |  | jangkar tablet |  |
| S02-14 |  |  |  |  |  | tinggi lebar -17° (belum bersih) |  |
| S02-15 |  |  |  |  |  | authored |  |
| S02-16 |  |  |  |  |  | sapu -30° naik 0.6 (belum bersih) |  |

## S03 — PR SEBELUM MAIN

Rentang global 1:09.2–1:50.4 (1235 frame). 15 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S03-01 | 0–61 (1:09.2) | 2.0 s | WIDE | (4.2, 4.8, 13.1)→(4.2, 4.2, 13.5) → (4.2, 2.4, 0.0) (40°) | /homework: gerbang terkunci, buku PR berjatuhan | Jeruji turun di gerbang, papan TERKUNCI; buku jatuh di lapangan |  |  |  | notif + buku jatuh + gerbang |
| S03-02 | 61–157 (1:11.3) | 3.2 s | MEDIUM 3/4 | (2.9, 2.0, 4.2) → (5.0, 1.8, 1.6) (30°) | Rexlox membaca syarat 50 soal | Rexlox memegang jeruji, menoleh ke Ayah tak percaya |  |  |  | S03_R001 |
| S03-03 | 157–270 (1:14.5) | 3.8 s | OTS | (6.2, 2.5, 2.7) → (0.5, 2.2, 0.4) (28°) | Ayah membela aturan | Ayah menjelaskan dengan santai | bahu Rexlox |  |  | S03_A001 |
| S03-04 | 270–356 (1:18.2) | 2.9 s | CLOSE | (3.4, 2.1, 3.2) → (5.0, 2.0, 1.6) (30°) | Protes | Rexlox menunjuk teman-teman di belakang |  |  |  | S03_R002 |
| S03-05 | 356–426 (1:21.1) | 2.3 s | MEDIUM 3/4 | (3.8, 2.3, -0.3) → (0.5, 2.0, 0.4) (30°) | Aturan final | Ayah menunjuk gerbang |  |  |  | S03_A002 |
| S03-06 | 426–554 (1:23.4) | 4.3 s | LOW | (3.4, 0.9, 4.2)→(3.6, 1.0, 3.8) → (6.6, 3.6, 0.0) (38°) | Ide: lewat atas | Rexlox mendongak dari tumpukan buku ke puncak gerbang |  | buku PR, gerbang |  | S03_R003 |
| S03-07 | 554–647 (1:27.7) | 3.1 s | MEDIUM 3/4 | (3.3, 2.0, 4.9) → (4.6, 1.7, 0.9) (34°) | Rexlox memanggil teman | Lambaian memanggil Budi dan Sinta |  |  |  | S03_R004 |
| S03-08 | 647–689 (1:30.8) | 1.4 s | WIDE | (2.6, 2.8, 8.2)→(3.0, 3.2, 7.6) → (5.6, 1.4, 0.0) (36°) | Sebab-akibat: buku diambil dan ditumpuk | Rexlox, Budi, Sinta mengangkat buku dari lantai dan menumpuk tangga |  |  |  | buku ditumpuk |
| S03-09 | 689–707 (1:32.2) | 0.6 s | INSERT | (2.3, 0.9, 2.6) → (3.7, 0.7, 0.1) (30°) | Menguji pijakan | Kaki Rexlox menekan anak tangga pertama, goyang, lalu aman |  | tangga buku |  |  |
| S03-10 | 707–801 (1:32.8) | 3.1 s | TRACK | (4.2, 3.6, 10.0)→(7.4, 5.4, 9.6) → (5.6, 2.6, 0.0)→(8.6, 4.4, 0.0) (40°) | Naik tangga buku, melewati gerbang | Rexlox melompat tiap anak tangga, menyeberang balok gerbang, turun di sisi obby; teman menyusul |  |  |  | langkah + lompat |
| S03-11 | 801–919 (1:35.9) | 3.9 s | MEDIUM 3/4 | (3.8, 2.3, -0.3) → (0.5, 2.0, 0.4) (30°) | Reaksi Ayah | Ayah memegang kepala melihat PR jadi jembatan |  |  |  | S03_A003 |
| S03-12 | 919–1036 (1:39.9) | 3.9 s | MEDIUM 3/4 | (6.4, 2.1, 3.2) → (9.8, 1.9, 0.8) (30°) | Rexlox menjawab dari balik jeruji | Rexlox bersandar santai di sisi obby, menunjuk tangga |  |  |  | S03_R005 |
| S03-13 | 1036–1127 (1:43.8) | 3.0 s | MEDIUM 3/4 | (3.8, 2.3, -0.3)→(3.4, 2.3, -0.2) → (0.5, 2.0, 0.4)→(0.5, 2.0, 0.4) (30°) | Keputusan baru | Ayah menatap panel dan mengetik |  |  |  | S03_A004 |
| S03-14 | 1127–1149 (1:46.8) | 0.7 s | INSERT | (2.0, 2.4, 2.6) → (1.4, 2.1, 0.5) (30°) | /jump OFF | Panel: baris /jump berubah OFF |  | panel holo |  | buzzer |
| S03-15 | 1149–1235 (1:47.5) | 2.9 s | CLOSE | (7.9, 2.0, 2.6)→(8.2, 2.0, 2.3) → (9.8, 1.9, 0.8) (28°) | Peringatan: ini permainan obby! | Rexlox memegang jeruji, mendesak |  |  |  | S03_R006 |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S03-01 |  |  |  |  |  | tertulis lebar ×1.25 |  |
| S03-02 |  |  |  |  |  | lebar ×1.6 |  |
| S03-03 |  |  |  |  |  | authored |  |
| S03-04 |  |  |  |  |  | lebar ×2 |  |
| S03-05 |  |  |  |  |  | geser +11° |  |
| S03-06 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) lebar ×1.3 (belum bersih) |  |
| S03-07 |  |  |  |  |  | dua bagian @601: [rendah -0.7 -14°] → [sapu -30° naik 0.1] (belum bersih) |  |
| S03-08 |  |  |  |  |  | tertulis rendah -0.8 geser -14° (belum bersih) |  |
| S03-09 |  |  |  |  |  | tertulis |  |
| S03-10 |  |  |  |  |  | tertulis lebar ×1.5 (belum bersih) |  |
| S03-11 |  |  |  |  |  | lebar ×1.3 +14° |  |
| S03-12 |  |  |  |  |  | sapu +30° naik 0.1 (belum bersih) |  |
| S03-13 |  |  |  |  |  | lebar ×1.6 +14° |  |
| S03-14 |  |  |  |  |  | jangkar panel |  |
| S03-15 |  |  |  |  |  | lebar ×2 (belum bersih) |  |

## S04 — TIDAK BOLEH LOMPAT

Rentang global 1:50.4–2:39.3 (1467 frame). 18 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S04-01 | 0–49 (1:50.4) | 1.6 s | LOW | (16.9, 0.5, 2.7) → (18.3, 0.3, 0.5) (34°) | Kaki mencoba menolak lantai | Rexlox, Budi, Sinta mengayun dan menekuk — kaki tetap menempel |  |  |  | buzzer pelan |
| S04-02 | 49–73 (1:52.0) | 0.8 s | MEDIUM 3/4 | (20.8, 1.9, -1.3) → (18.2, 1.6, 0.6) (30°) | Bingung: kenapa tidak bisa lompat | Rexlox menatap kakinya |  |  |  |  |
| S04-03 | 73–179 (1:52.8) | 3.5 s | POV | (16.4, 2.5, 1.9)→(16.9, 2.4, 1.6) → (25.5, 1.3, 0.0) (34°) | Reveal jurang dari arah pandang Rexlox | Jurang di depan, pos reset di seberang |  |  |  | S04_R001 |
| S04-04 | 179–265 (1:56.4) | 2.9 s | MEDIUM 3/4 | (19.1, 2.4, -1.3) → (16.0, 2.1, 0.0) (30°) | Ayah datang dengan solusi admin | Ayah berjalan menembus jeruji (admin) dan mengetik panel |  |  |  | S04_A001 |
| S04-05 | 265–344 (1:59.2) | 2.6 s | CLOSE | (16.5, 2.1, 2.1) → (18.2, 2.0, 0.6) (30°) | Peringatan ukuran | Rexlox mengangkat tangan menahan |  |  |  | S04_R002 |
| S04-06 | 344–486 (2:01.9) | 4.7 s | WIDE | (22.0, 5.2, 22.5)→(22.0, 6.0, 27.0) → (22.0, 3.4, 2.0) (42°) guncang | Jembatan raksasa muncul, menghalangi arena | Balok raksasa menyembur dari tanah; semua terdorong mundur |  |  |  | S04_R003 + gemuruh |
| S04-07 | 486–580 (2:06.6) | 3.1 s | LOW | (14.6, 0.8, 5.4) → (21.0, 4.6, 0.0) (42°) | Skala dinding vs Ayah | Ayah mendongak, malu |  |  |  | S04_A002 |
| S04-08 | 580–650 (2:09.7) | 2.3 s | MEDIUM 3/4 | (16.0, 2.0, 2.8) → (18.2, 1.8, 0.6) (30°) | Instruksi undo | Rexlox menunjuk panel Ayah |  |  |  | S04_R004 |
| S04-09 | 650–672 (2:12.1) | 0.7 s | INSERT | (17.3, 2.3, 2.1) → (16.8, 2.1, 0.4) (28°) | Tombol UNDO ditekan | Panel: UNDO PERUBAHAN TERAKHIR |  | panel holo |  | klik |
| S04-10 | 672–773 (2:12.8) | 3.4 s | WIDE | (19.5, 3.6, 16.5) → (19.5, 2.2, 1.0) (40°) | Jembatan surut; lega | Balok tenggelam, jurang terlihat lagi |  |  |  | S04_A003 |
| S04-11 | 773–811 (2:16.2) | 1.3 s | POV | (19.6, 2.7, 2.2) → (-22.0, 2.5, -2.5) (20°) | Perkenalkan rumah di tepi arena | Semua menoleh ke kiri; rumah sederhana jauh di ujung arena |  |  |  |  |
| S04-12 | 811–917 (2:17.4) | 3.5 s | MEDIUM 3/4 | (15.3, 2.0, -0.8) → (18.2, 1.8, 0.6) (30°) | Rexlox penasaran | Rexlox menunjuk ke arah rumah |  |  |  | S04_R005 |
| S04-13 | 917–969 (2:21.0) | 1.7 s | MEDIUM 3/4 | (19.1, 2.4, -1.3) → (16.0, 2.1, 0.0) (30°) | Ayah bangga | Ayah menggambarkan teras dengan tangan |  |  |  | S04_A004 |
| S04-14 | 969–1061 (2:22.7) | 3.1 s | INSERT | (-23.9, 1.9, 4.6)→(-24.1, 1.7, 3.6) → (-24.6, 0.9, 0.6) (32°) | Teras + kursi + koran | Kursi dengan koran di teras |  | koran |  |  |
| S04-15 | 1061–1153 (2:25.8) | 3.1 s | CLOSE | (16.4, 2.1, 1.8) → (18.2, 2.0, 0.6) (30°) | Geli | Rexlox tertawa kecil |  |  |  | S04_R006 |
| S04-16 | 1153–1239 (2:28.8) | 2.9 s | INSERT | (-18.3, 2.5, 3.6)→(-18.6, 2.7, 2.2) → (-18.9, 2.9, -0.5) (28°) | Jendela biru kamar Rexlox | Jendela biru menyala lembut |  | jendela biru |  | S04_A005 |
| S04-17 | 1239–1342 (2:31.7) | 3.4 s hold | CLOSE | (16.5, 2.1, 1.6)→(16.6, 2.1, 1.5) → (18.2, 2.0, 0.6)→(18.2, 2.0, 0.6) (30°) | Terharu | Rexlox menatap Ayah, pelan |  |  |  | S04_R007 |
| S04-18 | 1342–1467 (2:35.1) | 4.2 s | TWO-SHOT | (17.2, 2.5, 7.2)→(17.0, 2.5, 6.4) → (17.1, 1.6, 0.3) (32°) | Ayah kembali ke rencana “rapi” | Ayah menunjuk buku berserakan; Rexlox mengikuti pandangannya |  |  |  | S04_A006 |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S04-01 |  |  |  |  |  | tertulis geser +23° (belum bersih) |  |
| S04-02 |  |  |  |  |  | lebar ×1.6 |  |
| S04-03 |  |  |  |  |  | tertulis | POV Rexlox: kamera = mata Rexlox, wajahnya sengaja tidak terlihat |
| S04-04 |  |  |  |  |  | OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.16 (belum bersih) |  |
| S04-05 |  |  |  |  |  | OTS bahu AYAH mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.37 (belum bersih) |  |
| S04-06 |  |  |  |  |  | tertulis geser +14° (belum bersih) |  |
| S04-07 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) lebar ×1.6 -14° |  |
| S04-08 |  |  |  |  |  | lebar ×2 (belum bersih) |  |
| S04-09 |  |  |  |  |  | jangkar panel | insert kontak: jari menekan UNDO (sisipan ≤ 1 dtk), suara Rexlox off-screen |
| S04-10 |  |  |  |  |  | tertulis geser -26° naik 0.5 lebar ×1.2 |  |
| S04-11 |  |  |  |  |  | tertulis |  |
| S04-12 |  |  |  |  |  | dua bagian @864: [lebar ×1.6 -14°] → [OTS bahu AYAH mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.21] |  |
| S04-13 |  |  |  |  |  | geser -11° |  |
| S04-14 |  |  |  |  |  | tertulis | insert set (teras/kursi/koran): suara Ayah off-screen |
| S04-15 |  |  |  |  |  | lebar ×2 (belum bersih) |  |
| S04-16 |  |  |  |  |  | tertulis | insert set (jendela kamar): suara Ayah off-screen |
| S04-17 |  |  |  |  |  | lebar ×2 -20° (belum bersih) |  |
| S04-18 |  |  |  |  |  | sapu -39° naik 0.1 (belum bersih) |  |

## S05 — PEMBERSIH TERLALU RAJIN

Rentang global 2:39.3–3:27.6 (1448 frame). 17 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S05-01 | 0–65 (2:39.3) | 2.2 s | MEDIUM 3/4 | (19.8, 2.3, -0.6) → (16.6, 2.1, 0.2) (30°) | Ayah membuka fitur pembersih | Ayah menggeser panel, puas | Rexlox curiga di samping |  |  |  |
| S05-02 | 65–187 (2:41.5) | 4.1 s | INSERT | (17.9, 2.3, 2.4) → (17.4, 2.1, 0.6) (30°) | Tulisan kecil terbaca | Panel: /clean otomatis — catatan kecil: HAPUS SEMUA OBJEK BERGERAK |  | panel holo |  | S05_A001 |
| S05-03 | 187–287 (2:45.5) | 3.3 s | OTS | (15.5, 2.5, -0.9) → (18.0, 1.9, 0.6) (28°) | Rexlox mau membaca dulu | Rexlox mencondongkan badan ke panel |  |  |  | S05_R001 |
| S05-04 | 287–389 (2:48.9) | 3.4 s | MEDIUM 3/4 | (17.0, 2.4, 3.9) → (16.6, 2.0, 0.2) (32°) | Ayah menekan sebelum Rexlox selesai | Jari Ayah menekan AKTIFKAN; “Sudah ayah tekan.” |  |  |  | klik + S05_A002 |
| S05-05 | 389–417 (2:52.3) | 0.9 s | WIDE | (14.5, 3.9, 12.6) → (14.5, 1.5, -0.5) (40°) guncang | Sapu robot muncul | Poof; robot menyapu buku-buku yang bergerak |  |  |  | alert + sapu |
| S05-06 | 417–469 (2:53.2) | 1.7 s | INSERT | (17.9, 2.3, 2.3) → (17.4, 2.1, 0.6) (28°) | Bacaan penting: kita juga bergerak | Panel merah: HAPUS SEMUA OBJEK BERGERAK |  | panel holo |  | S05_R002 |
| S05-07 | 469–537 (2:54.9) | 2.3 s | CLOSE | (19.4, 2.0, 2.6) → (18.0, 1.9, 0.6) (30°) | Rexlox sadar bahaya | Rexlox menoleh ke sapu |  |  |  |  |
| S05-08 | 537–616 (2:57.2) | 2.6 s | MEDIUM 3/4 | (19.8, 2.3, -0.6) → (16.6, 2.1, 0.2) (30°) | Ayah bingung | Ayah mengangkat bahu; di belakang sapu melahap buku |  |  |  | S05_A003 |
| S05-09 | 616–766 (2:59.8) | 5.0 s | LOW | (14.2, 1.3, 6.6)→(14.6, 1.2, 6.0) → (17.4, 1.2, -0.6) (32°) | Sapu berbalik ke pemain | Lampu sapu merah, badan berputar ke arah kamera/pemain |  |  |  | S05_R003 |
| S05-10 | 766–839 (3:04.8) | 2.4 s | TRACK | ikut REXLOX: (0.6, 4.2, 8.4) → (-1.4, 1.1, 0.0) (36°) | Kejaran dimulai | Rexlox lari ke kiri, sapu di belakang; Ayah tertinggal |  |  |  | langkah + sapu mendekat |
| S05-11 | 839–971 (3:07.3) | 4.4 s | TRACK | ikut AYAH: (2.6, 4.4, 8.0) → (0.0, 1.3, 0.0) (34°) | Ayah lari lurus terus | Ayah berteriak, sapu tepat di belakangnya |  |  |  | S05_A004 |
| S05-12 | 971–1017 (3:11.7) | 1.5 s | MEDIUM 3/4 | (12.8, 1.8, 5.6) → (13.7, 1.6, 2.4) (30°) | Rexlox memberi arah | Rexlox di sisi meja melambai, menunjuk ke bawah meja |  |  |  | S05_R004 |
| S05-13 | 1017–1069 (3:13.2) | 1.7 s | WIDE | (12.6, 3.4, 13.8) → (12.6, 1.3, 2.2) (40°) | Ayah terlambat berbelok lalu menyelam ke bawah meja | Ayah berbalik, lari ke meja, merunduk; Rexlox sudah di bawah |  |  |  |  |
| S05-14 | 1069–1127 (3:14.9) | 1.9 s | WIDE | (11.5, 3.0, 11.0)→(10.5, 4.5, 11.0) → (12.0, 1.2, 0.0)→(4.5, 6.5, -6.0) (40°) | NPC tersapu dipindah ke ruang tunggu (bukan hilang) | Budi dan Sinta tersapu, muncul di ruang tunggu melayang |  |  |  | poof ×2 |
| S05-15 | 1127–1219 (3:16.9) | 3.1 s | LOW | (14.6, 1.1, 7.0) → (14.6, 1.1, 3.4) (30°) | Di bawah meja: ruang sempit, kontak bahu | Rexlox menjelaskan sambil berbisik; bahu bersentuhan |  |  |  | S05_R005 |
| S05-16 | 1219–1322 (3:19.9) | 3.4 s | INSERT | (4.6, 7.8, -1.2) → (2.0, 7.4, -7.0) (32°) | Akibat: pemain menunggu, gerbang ikut terkunci | Dani, Budi, Sinta di ruang tunggu, menempel kaca |  |  |  |  |
| S05-17 | 1322–1448 (3:23.4) | 4.2 s hold | CLOSE | (16.1, 1.1, 5.4) → (15.3, 1.4, 3.4) (30°) | Ayah menyesal | Ayah menunduk di bawah meja |  |  |  | S05_A005 |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S05-01 |  |  |  |  |  | OTS bahu REXLOX mundur 1.6 offset 1.1 naik 0.25 lensa 34° pan 0.39 (belum bersih) |  |
| S05-02 |  |  |  |  |  | jangkar panel | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-03 |  |  |  |  |  | OTS bahu AYAH mundur 3.8 offset 1.1 naik 0.25 lensa 22° pan 0.35 (belum bersih) |  |
| S05-04 |  |  |  |  |  | kamera tertulis (belum bersih) |  |
| S05-05 |  |  |  |  |  | tertulis geser +7° |  |
| S05-06 |  |  |  |  |  | jangkar panel | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-07 |  |  |  |  |  | OTS bahu AYAH mundur 3.8 offset 1.1 naik 0.25 lensa 22° pan 0.35 (belum bersih) |  |
| S05-08 |  |  |  |  |  | OTS bahu REXLOX mundur 3.8 offset 1.5 naik 0.25 lensa 22° pan 0.30 (belum bersih) |  |
| S05-09 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) lebar ×2 (belum bersih) |  |
| S05-10 |  |  |  |  |  | tertulis geser -26° naik 0.5 lebar ×1.2 (belum bersih) |  |
| S05-11 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) lebar ×2 +20° (belum bersih) |  |
| S05-12 |  |  |  |  |  | lebar ×1.3 -14° (belum bersih) |  |
| S05-13 |  |  |  |  |  | tertulis geser +23° (belum bersih) |  |
| S05-14 |  |  |  |  |  | kamera tertulis |  |
| S05-15 |  |  |  |  |  | tertulis geser +14° naik 0.5 lebar ×1.2 |  |
| S05-16 |  |  |  |  |  | tertulis | insert akibat (gerbang terkunci): suara Rexlox off-screen |
| S05-17 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) lebar ×2 (belum bersih) |  |

## S06 — LIMA PERINTAH SEKALIGUS

Rentang global 3:27.6–4:07.0 (1182 frame). 15 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S06-01 | 0–71 (3:27.6) | 2.4 s | TWO-SHOT | (14.6, 1.1, 8.4) → (14.7, 1.3, 4.2) (30°) | Masih di bawah meja | Rexlox mendesak Ayah mematikan pembersih |  |  |  | S06_R001 |
| S06-02 | 71–135 (3:29.9) | 2.1 s | MEDIUM 3/4 | (16.6, 1.4, 6.7)→(16.1, 1.4, 6.3) → (15.3, 1.4, 4.3) (30°) | Ayah mencoba banyak perintah, makin panik | Jari mengetuk panel makin cepat |  |  |  | S06_A001 + ketukan |
| S06-03 | 135–251 (3:32.1) | 3.9 s | INSERT | (16.2, 1.5, 6.8) → (15.3, 1.3, 4.3) (30°) | Antrean perintah bertambah | Baris merah ANTRE muncul satu per satu |  | panel holo |  |  |
| S06-04 | 251–330 (3:35.9) | 2.6 s | CLOSE | (12.8, 1.4, 6.6) → (13.8, 1.4, 4.2) (30°) | Rexlox: satu-satu! | Rexlox menahan lengan Ayah |  |  |  | S06_R002 |
| S06-05 | 330–358 (3:38.6) | 0.9 s | INSERT | (16.2, 1.5, 6.8) → (15.3, 1.3, 4.3) (30°) guncang | Panel terkunci, mode darurat | Panel berubah merah: PERINTAH BERTABRAKAN |  |  |  | alarm |
| S06-06 | 358–430 (3:39.5) | 2.4 s | OTS | (13.6, 1.6, 3.3) → (15.4, 1.2, 5.0) (32°) | Sadar masalah | Ayah menatap panel merah | bahu Rexlox foreground |  |  | S06_A002 |
| S06-07 | 430–598 (3:41.9) | 5.6 s | MEDIUM 3/4 | (12.8, 1.4, 6.6)→(13.3, 1.4, 6.2) → (13.8, 1.4, 4.2) (30°) | Rexlox membaca aturan kunci | Rexlox mencondongkan badan ke panel |  |  |  | S06_R003 |
| S06-08 | 598–665 (3:47.5) | 2.2 s | MEDIUM 3/4 | (16.6, 1.4, 6.7) → (15.3, 1.4, 4.3) (30°) | Harapan naif | Ayah menoleh ke Rexlox |  |  |  | S06_A003 |
| S06-09 | 665–727 (3:49.7) | 2.1 s | CLOSE | (12.8, 1.4, 6.6) → (13.8, 1.4, 4.2) (30°) | Tak percaya | Rexlox menoleh perlahan ke panel |  |  |  | S06_R004 |
| S06-10 | 727–780 (3:51.8) | 1.8 s | INSERT | (15.7, 1.4, 5.1) → (15.3, 1.2, 4.3) (26°) | Angka 23 JAM terbaca | SISA ANTREAN: 23 JAM |  | panel holo |  |  |
| S06-11 | 780–842 (3:53.6) | 2.1 s hold | CLOSE | (16.6, 1.4, 6.7)→(16.0, 1.4, 6.0) → (15.3, 1.4, 4.3) (30°) | Hening singkat — “Oh.” | Ayah terdiam, bahu turun |  |  |  | S06_A004 (musik turun) |
| S06-12 | 842–892 (3:55.6) | 1.7 s | INSERT | (16.2, 1.5, 6.8) → (15.3, 1.3, 4.3) (30°) | Dua pilihan | TUNGGU ANTREAN / RESET SESI; catatan: akun & Robux aman |  | panel holo |  |  |
| S06-13 | 892–1009 (3:57.3) | 3.9 s | TWO-SHOT | (14.6, 1.1, 8.4)→(14.6, 1.1, 7.6) → (14.7, 1.3, 4.2) (30°) | Rexlox menjelaskan reset | Rexlox menunjuk tombol RESET SESI |  |  |  | S06_R005 |
| S06-14 | 1009–1079 (4:01.2) | 2.3 s | MEDIUM 3/4 | (16.6, 1.4, 6.7) → (15.3, 1.4, 4.3) (30°) | Ayah lega | Ayah hendak menekan |  |  |  | S06_A005 |
| S06-15 | 1079–1182 (4:03.5) | 3.4 s | CLOSE | (12.8, 1.4, 6.6)→(13.3, 1.4, 5.9) → (13.8, 1.4, 4.2) (30°) | Taruhan emosional | Rexlox ragu; Ayah menoleh ke arah rumah |  |  | cut ke perjalanan ke rumah | S06_R006 |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S06-01 |  |  |  |  |  | tertulis geser +26° naik 1 lebar ×1.2 |  |
| S06-02 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) lebar ×1.3 -14° |  |
| S06-03 |  |  |  |  |  | jangkar panel | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-04 |  |  |  |  |  | tertulis lebar ×1.25 |  |
| S06-05 |  |  |  |  |  | jangkar panel |  |
| S06-06 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) lebar ×2 +20° (belum bersih) |  |
| S06-07 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) geser +11° |  |
| S06-08 |  |  |  |  |  | tertulis geser -26° naik 0.5 lebar ×1.2 |  |
| S06-09 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) naik 0.4 |  |
| S06-10 |  |  |  |  |  | jangkar panel | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-11 |  |  |  |  |  | tertulis rendah -0.4 geser -14° (belum bersih) |  |
| S06-12 |  |  |  |  |  | jangkar panel | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-13 |  |  |  |  |  | tertulis lebar ×1.25 |  |
| S06-14 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) sapu -39° naik 0.6 |  |
| S06-15 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) sapu +30° naik 0.6 |  |

## S07 — RUMAH DI TEPI ARENA

Rentang global 4:07.0–4:46.5 (1185 frame). 16 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S07-01 | 0–15 (4:07.0) | 0.5 s | TWO-SHOT | (14.6, 1.0, 7.4) → (14.4, 1.0, 3.4) (30°) | Keluar dari perlindungan | Ayah dan Rexlox mulai merangkak keluar dari bawah meja |  |  |  |  |
| S07-02 | 15–55 (4:07.5) | 1.3 s | TRACK | ikut AYAH: (0.6, 0.9, 3.4) → (-0.9, 0.6, 0.0) (34°) | Merangkak di balik balok obby | Tangan dan lutut bergantian menumpu; torso mendatar |  |  |  | gesekan + sapu jauh |
| S07-03 | 55–103 (4:08.8) | 1.6 s | CLOSE | ikut AYAH: (-1.8, 0.9, 1.3) → (0.0, 0.9, 0.0) (30°) | Ancaman bersin | Ayah menahan napas, kepala menengadah, lalu bersin tertahan ke tangan (tanpa kumis: master Ayah tidak berkumis) |  |  |  | hatsyi tertahan |
| S07-04 | 103–139 (4:10.4) | 1.2 s | WIDE | (11.6, 2.8, 12.5) → (11.6, 1.0, 3.2) (40°) | Diam membeku; sapu menoleh lalu pergi | Keduanya membeku; sapu berputar ke arah suara lalu kembali |  |  | time cut |  |
| S07-05 | 139–181 (4:11.6) | 1.4 s | WIDE | (-21.5, 3.0, 13.8) → (-21.5, 2.2, 1.5) (38°) | Tiba di rumah sederhana | Rumah, teras, kursi + koran, jendela biru |  |  |  | S07_A001 (musik emosional masuk pelan) |
| S07-06 | 181–256 (4:13.0) | 2.5 s | INSERT | (-23.9, 1.8, 2.8)→(-24.1, 1.6, 2.3) → (-24.6, 1.1, 0.6) (30°) | Koran di kursi teras | Tangan Ayah menyentuh koran |  | koran, kursi |  |  |
| S07-07 | 256–405 (4:15.5) | 5.0 s | MEDIUM 3/4 | (-22.9, 1.9, 0.3) → (-21.6, 1.8, 3.2) (30°) | Rexlox lembut menjelaskan | Rexlox menatap Ayah |  |  |  | S07_R001 |
| S07-08 | 405–447 (4:20.5) | 1.4 s | MEDIUM 3/4 | (-21.7, 2.3, -0.7) → (-20.6, 2.1, 2.5) (30°) | Ayah berjalan ke jendela kamar | Ayah berhenti di bawah jendela biru |  |  |  | S07_A002 |
| S07-09 | 447–497 (4:21.9) | 1.7 s | INSERT | (-18.6, 2.5, 3.2)→(-18.8, 2.7, 2.0) → (-18.9, 2.9, -0.5) (28°) | Jendela biru (dolly lambat) | Jendela biru kamar Rexlox |  | jendela biru |  |  |
| S07-10 | 497–596 (4:23.5) | 3.3 s | CLOSE | (-21.2, 2.0, 0.9) → (-20.9, 1.9, 2.6) (30°) | Rexlox melihat juga | Rexlox tersenyum ke jendela |  |  |  | S07_R002 |
| S07-11 | 596–699 (4:26.8) | 3.4 s | MEDIUM 3/4 | (-19.7, 2.3, 0.4) → (-19.9, 2.2, 2.4) (30°) | Godaan menunggu besok | Ayah menimbang, menatap rumah |  |  |  | S07_A003 |
| S07-12 | 699–822 (4:30.3) | 4.1 s | MEDIUM 3/4 | (-21.7, 2.0, 0.6) → (-20.9, 1.9, 2.6) (32°) | Rexlox mengingatkan teman-temannya | Rexlox menunjuk ke arah arena |  |  |  | S07_R003 |
| S07-13 | 822–908 (4:34.4) | 2.9 s hold | CLOSE | (-19.7, 2.3, 0.4)→(-19.8, 2.3, 0.8) → (-19.9, 2.2, 2.4) (30°) | Ayah menyadari | Ayah menunduk |  |  |  | S07_A004 |
| S07-14 | 908–1020 (4:37.2) | 3.7 s hold | TWO-SHOT | (-20.4, 2.5, 7.0)→(-20.4, 2.4, 6.2) → (-20.2, 2.1, 0.0) (32°) | Kontak bahu | Rexlox menaruh tangan di bahu Ayah; rumah di depan mereka |  |  |  | S07_R004 |
| S07-15 | 1020–1054 (4:41.0) | 1.1 s hold | CLOSE | (-19.7, 2.3, 0.4)→(-19.8, 2.3, 0.9) → (-19.9, 2.2, 2.4) (30°) | Jeda keputusan (tanpa dialog) | Ayah menatap rumah terakhir kali, napas panjang |  |  |  | musik turun |
| S07-16 | 1054–1185 (4:42.1) | 4.4 s | MEDIUM 3/4 | (-18.4, 2.3, 4.6) → (-20.3, 2.0, 2.5) (32°) | Keputusan: reset | Ayah berbalik ke Rexlox, mengangguk mantap |  |  |  | S07_A005 |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S07-01 |  |  |  |  |  | sapu -39° naik 0.1 (belum bersih) |  |
| S07-02 |  |  |  |  |  | tertulis geser -26° naik 1 lebar ×1.2 (belum bersih) |  |
| S07-03 |  |  |  |  |  | authored |  |
| S07-04 |  |  |  |  |  | tertulis geser -26° naik 0.5 lebar ×1.2 (belum bersih) |  |
| S07-05 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) sapu -30° naik 0.1 (belum bersih) |  |
| S07-06 |  |  |  |  |  | tertulis | insert koran: suara Ayah off-screen |
| S07-07 |  |  |  |  |  | ruang kepala +11° (belum bersih) |  |
| S07-08 |  |  |  |  |  | sapu -30° naik 0.1 (belum bersih) |  |
| S07-09 |  |  |  |  |  | tertulis | insert jendela (dolly): suara Ayah off-screen |
| S07-10 |  |  |  |  |  | OTS bahu AYAH mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.38 (belum bersih) |  |
| S07-11 |  |  |  |  |  | OTS bahu REXLOX mundur 2.2 offset 1.5 naik 0.25 lensa 30° pan 0.30 (belum bersih) |  |
| S07-12 |  |  |  |  |  | ruang kepala +11° (belum bersih) |  |
| S07-13 |  |  |  |  |  | OTS bahu REXLOX mundur 2.2 offset 1.5 naik 0.25 lensa 30° pan 0.30 (belum bersih) |  |
| S07-14 |  |  |  |  |  | sapu -39° naik 0.1 (belum bersih) |  |
| S07-15 |  |  |  |  |  | OTS bahu REXLOX mundur 3.8 offset 1.5 naik 0.25 lensa 22° pan 0.32 (belum bersih) |  |
| S07-16 |  |  |  |  |  | lebar ×2 +20° (belum bersih) |  |

## S08 — TOMBOL YANG TIDAK TERJANGKAU

Rentang global 4:46.5–5:27.0 (1215 frame). 12 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S08-01 | 0–49 (4:46.5) | 1.6 s | WIDE | (13.8, 5.6, 14.5)→(14.4, 5.0, 13.4) → (20.5, 1.0, 0.5) (40°) | Geografi: jurang, pos reset menyala di seberang, meja di belakang | Ayah dan Rexlox berdiri di tepi; tombol merah berdenyut di seberang |  |  |  | dengung pos |
| S08-02 | 49–148 (4:48.1) | 3.3 s | MEDIUM 3/4 | (16.7, 2.4, 4.5) → (17.6, 2.1, 1.2) (30°) | Pertanyaan Ayah | Ayah menunjuk pos di seberang |  |  |  | S08_A001 |
| S08-03 | 148–218 (4:51.4) | 2.3 s | INSERT | (17.4, 2.3, 3.2) → (17.0, 2.1, 1.4) (30°) | Syarat reset terbaca | Panel: RESET SESI — perlu konfirmasi pemilik di pos |  | panel holo |  | S08_R001 |
| S08-04 | 218–275 (4:53.7) | 1.9 s | MEDIUM 3/4 | (17.8, 2.0, 5.0) → (16.6, 1.8, 2.0) (30°) | Berarti Ayah yang harus menekan | Rexlox menoleh ke Ayah |  |  |  |  |
| S08-05 | 275–428 (4:55.6) | 5.1 s | WIDE | (18.0, 1.7, 6.4) → (19.0, 1.2, 1.0) (36°) | Ayah mencoba lompat — gagal karena aturannya sendiri | Ayah ambil ancang-ancang di tepi, kaki tidak terangkat, lalu malu |  |  |  | S08_A002 |
| S08-06 | 428–522 (5:00.7) | 3.1 s | POV | (17.6, 2.4, 1.0) → (14.2, 1.3, 3.0) (34°) | Menilai benda yang ada | Pandangan Rexlox: meja dan tumpukan buku |  | meja, buku |  | S08_R002 |
| S08-07 | 522–599 (5:03.9) | 2.6 s | MEDIUM 3/4 | (16.7, 2.4, 4.5) → (17.6, 2.1, 1.2) (30°) | Ayah salah tangkap | Ayah menyilangkan tangan, ragu |  |  |  | S08_A003 |
| S08-08 | 599–736 (5:06.4) | 4.6 s | MEDIUM 3/4 | (10.9, 2.1, 6.0) → (12.6, 1.4, 3.2) (32°) | Menguji beban meja | Rexlox mendorong meja: meja bergeser sedikit, kaki menopang |  | meja |  | S08_R003 + gesekan meja |
| S08-09 | 736–817 (5:11.0) | 2.7 s | TWO-SHOT | (14.6, 2.5, 9.0) → (14.8, 1.6, 2.6) (32°) | Callback jalan tol | Ayah tertawa kecil, Rexlox nyengir |  |  |  | S08_A004 |
| S08-10 | 817–1022 (5:13.7) | 6.8 s | OTS | (11.2, 2.4, 4.6) → (17.5, 1.0, 1.5) (36°) | Rencana dengan geografi jelas | Rexlox menunjuk buku (alihkan sapu), lalu meja → tepi jurang |  |  |  | S08_R004 |
| S08-11 | 1022–1070 (5:20.5) | 1.6 s | CLOSE | (14.5, 2.4, 4.3) → (13.4, 2.3, 2.3) (30°) | Ayah khawatir | Ayah menatap Rexlox |  |  |  | S08_A005 |
| S08-12 | 1070–1215 (5:22.1) | 4.8 s | LOW | (19.4, 1.1, 7.6)→(19.6, 1.1, 7.0) → (15.2, 1.2, 3.4) (36°) | Mendorong bersama | Keduanya mendorong meja; meja meluncur ke arah jurang |  |  |  | S08_R005 + gesekan meja |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S08-01 |  |  |  |  |  | tertulis geser +23° |  |
| S08-02 |  |  |  |  |  | lebar ×1.6 |  |
| S08-03 |  |  |  |  |  | jangkar panel | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S08-04 |  |  |  |  |  | lebar ×1.6 -14° (belum bersih) |  |
| S08-05 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) sapu +39° naik 0.1 (belum bersih) |  |
| S08-06 |  |  |  |  |  | tertulis | POV Ayah menilai benda: Rexlox bicara di luar fokus |
| S08-07 |  |  |  |  |  | dua bagian @561: [OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.23] → [lebar ×1.3 -14°] (belum bersih) |  |
| S08-08 |  |  |  |  |  | dua bagian @668: [lebar ×2 -20°] → [lebar ×1.6] (belum bersih) |  |
| S08-09 |  |  |  |  |  | rendah -0.35 -14° (belum bersih) |  |
| S08-10 |  |  |  |  |  | medium bersih (ganti OTS) lebar ×2 -20° (belum bersih) |  |
| S08-11 |  |  |  |  |  | lebar ×1.6 -14° (belum bersih) |  |
| S08-12 |  |  |  |  |  | tertulis rendah -0.8 geser -14° (belum bersih) |  |

## S09 — AYAH MENEKAN RESET

Rentang global 5:27.0–6:14.2 (1418 frame). 21 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S09-01 | 0–58 (5:27.0) | 1.9 s | WIDE | (14.4, 5.0, 13.6) → (19.4, 1.0, 1.8) (40°) | Geografi sebelum aksi: meja, jurang, pos | Ayah membalik meja (kaki ke atas) di tepi jurang |  |  |  | gesekan + dentum meja |
| S09-02 | 58–115 (5:28.9) | 1.9 s | TRACK | ikut REXLOX: (-0.6, 2.2, 4.2) → (-1.2, 1.0, 0.0) (34°) | Rexlox memancing sapu | Rexlox menggeser buku dengan tangan, memanggil sapu |  | buku |  | S09_R001 |
| S09-03 | 115–160 (5:30.8) | 1.5 s | WIDE | (11.6, 3.4, 10.4) → (12.4, 0.8, 0.0) (40°) | Sapu mengikuti buku (mekanik S05) | Buku meluncur ke kiri, sapu mengekor; Ayah mendorong meja di latar kanan |  |  |  |  |
| S09-04 | 160–248 (5:32.3) | 2.9 s | LOW | (20.6, 0.6, 7.4) → (20.4, 0.3, 3.4) (34°) | Tumpuan meja melintasi jurang | Ujung meja turun sedikit di atas jurang lalu menapak tepi seberang |  | meja |  | dentum |
| S09-05 | 248–310 (5:35.2) | 2.1 s | MEDIUM 3/4 | (17.0, 1.5, 6.6) → (18.8, 0.9, 3.4) (32°) | Ayah naik ke meja, merangkak | Tangan dan lutut di permukaan meja; meja goyang |  |  |  | S09_A001 + derit |
| S09-06 | 310–379 (5:37.3) | 2.3 s | INSERT | (19.8, 1.0, 5.3) → (19.4, 0.5, 3.4) (28°) | Beban dan goyangan | Tangan Ayah mencengkeram kaki meja yang menjadi pegangan |  | meja |  |  |
| S09-07 | 379–465 (5:39.6) | 2.9 s | MEDIUM 3/4 | (16.7, 2.0, -0.1) → (13.6, 1.8, 1.0) (30°) | Instruksi dari jauh | Rexlox berteriak sambil terus menggeser buku |  |  |  | S09_R002 |
| S09-08 | 465–547 (5:42.5) | 2.7 s | WIDE | (20.5, 1.9, 10.4) → (20.5, 0.2, 3.4) (34°) | Menyeberang: jurang di bawah | Ayah merangkak dari kiri ke kanan; jurang gelap di bawah meja |  |  |  |  |
| S09-09 | 547–614 (5:45.2) | 2.2 s | MEDIUM 3/4 | (23.0, 2.3, 6.4) → (22.9, 2.1, 3.0) (30°) | Sampai di seberang | Ayah berdiri, mengangkat tangan |  |  |  | S09_A002 |
| S09-10 | 614–632 (5:47.4) | 0.6 s | INSERT | (9.9, 1.0, 1.9) → (10.7, 0.3, -0.9) (30°) | Buku tersangkut | Buku terjepit di balok obby, berhenti bergerak |  | buku |  | tak! |
| S09-11 | 632–766 (5:48.0) | 4.5 s | OTS | (9.6, 2.6, 3.0) → (21.5, 1.5, 2.0) (34°) | Sapu berbalik ke Ayah | Sapu memutar badan, lampu merah, bergerak ke meja-jembatan |  |  |  | S09_R003 + sapu |
| S09-12 | 766–843 (5:52.5) | 2.6 s | OTS | (23.5, 2.6, 2.1) → (25.4, 2.1, 0.9) (32°) | Konfirmasi reset terbaca | Panel: Batalkan seluruh perubahan admin? YA / TIDAK |  | panel holo, tombol reset |  | S09_A003 |
| S09-13 | 843–901 (5:55.1) | 1.9 s | MEDIUM 3/4 | (20.4, 2.0, -2.5) → (18.0, 1.8, -0.8) (30°) | Desakan | Rexlox di tepi jurang berteriak IYA |  |  |  | S09_R004 |
| S09-14 | 901–947 (5:57.0) | 1.5 s | CLOSE | (23.4, 2.3, 1.6) → (24.8, 2.3, 0.4) (30°) | Rumah terlihat dari pos | Ayah menoleh ke kiri |  |  |  | S09_A004 |
| S09-15 | 947–1036 (5:58.5) | 3.0 s | POV | (24.5, 2.4, 0.5) → (-22.0, 2.5, -2.5) (20°) | Pandangan ke rumah (lensa panjang) | Rumah kecil di ujung arena, jendela biru |  |  |  |  |
| S09-16 | 1036–1110 (6:01.5) | 2.5 s | MEDIUM 3/4 | (20.6, 2.0, -2.7) → (18.0, 1.8, -0.8) (30°) | Janji membangun lagi | Rexlox mengangguk, tangan terbuka |  |  |  | S09_R005 |
| S09-17 | 1110–1162 (6:04.0) | 1.7 s hold | CLOSE | (26.0, 2.3, 2.2)→(25.7, 2.3, 1.8) → (24.8, 2.3, 0.4) (28°) | Keputusan: close-up singkat | Ayah menatap rumah sekali lagi, lalu kembali ke tombol |  |  |  |  |
| S09-18 | 1162–1233 (6:05.7) | 2.4 s | MEDIUM 3/4 | (23.0, 2.2, 3.6) → (25.0, 1.8, 0.2) (32°) | Tangan menuju tombol | “Oke. Kita mulai dari awal.” tangan terangkat ke tombol |  |  |  | S09_A005 |
| S09-19 | 1233–1247 (6:08.1) | 0.5 s | INSERT | (25.1, 2.5, 2.0) → (25.5, 1.1, 0.1) (28°) | Tombol ditekan | Tangan Ayah menekan tombol merah; countdown 3-2-1 dari konfirmasi |  |  |  | klik + tik |
| S09-20 | 1247–1299 (6:08.5) | 1.7 s | WIDE | (21.4, 4.0, 12.4) → (22.6, 1.2, 1.6) (38°) | Balapan: sapu di atas meja vs countdown | Sapu menyeberang meja; Ayah memejam; sapu membeku sebelum menyentuh |  |  |  |  |
| S09-21 | 1299–1418 (6:10.3) | 4.0 s | WIDE | (19.5, 5.0, 15.0)→(18.5, 7.0, 21.0) → (12.0, 2.4, -3.0) (42°) guncang | Gelombang reset | Gelombang putih; seragam, sapu, meja, panel, rumah virtual hilang |  |  |  | reset |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S09-01 |  |  |  |  |  | tertulis lebar ×1.5 (belum bersih) |  |
| S09-02 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) sapu -39° naik 0.1 (belum bersih) |  |
| S09-03 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) lebar ×2 -20° (belum bersih) |  |
| S09-04 |  |  |  |  |  | kamera tertulis |  |
| S09-05 |  |  |  |  |  | lebar ×2 (belum bersih) |  |
| S09-06 |  |  |  |  |  | tertulis | insert beban/goyangan meja: suara Ayah off-screen |
| S09-07 |  |  |  |  |  | lebar ×1.3 |  |
| S09-08 |  |  |  |  |  | tertulis rendah -0.8 geser +14° (belum bersih) |  |
| S09-09 |  |  |  |  |  | tinggi lebar -17° (belum bersih) |  |
| S09-10 |  |  |  |  |  | tertulis |  |
| S09-11 |  |  |  |  |  | medium bersih (ganti OTS) sapu +39° naik 0.6 (belum bersih) |  |
| S09-12 |  |  |  |  |  | jangkar panel | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S09-13 |  |  |  |  |  | lebar ×1.6 -14° |  |
| S09-14 |  |  |  |  |  | lebar ×2 -20° (belum bersih) |  |
| S09-15 |  |  |  |  |  | tertulis | POV ke rumah (lensa panjang): suara Ayah off-screen |
| S09-16 |  |  |  |  |  | lebar ×1.6 |  |
| S09-17 |  |  |  |  |  | naik 0.8 |  |
| S09-18 |  |  |  |  |  | dua bagian @1198: [lebar ×1.6 +14°] → [lebar ×2 +20°] (belum bersih) |  |
| S09-19 |  |  |  |  |  | tertulis |  |
| S09-20 |  |  |  |  |  | tertulis lebar ×1.25 |  |
| S09-21 |  |  |  |  |  | kamera tertulis |  |

## S10 — MAIN BERSAMA

Rentang global 6:14.2–7:15.3 (1832 frame). 19 shot.

| Shot | Frame | Durasi | Framing | Kamera → target (lensa) | Tujuan | Aksi utama | Pendengar | Prop | Transisi | Audio |
|---|---|---|---|---|---|---|---|---|---|---|
| S10-01 | 0–43 (6:14.2) | 1.4 s | WIDE | (11.5, 5.2, 16.5)→(12.5, 4.6, 15.0) → (12.0, 1.6, -1.0) (42°) | Perubahan set jelas setelah reset | Spanduk sekolah, jeruji, ruang tunggu, sapu, rumah virtual hilang; pemain muncul kembali |  |  |  | pop ×3, musik hangat |
| S10-02 | 43–107 (6:15.7) | 2.1 s | MEDIUM 3/4 | (18.0, 2.0, 2.8) → (16.3, 1.9, -0.4) (34°) | Lompat kembali bisa | Rexlox melompat sungguhan, bersorak |  |  |  | S10_R001 |
| S10-03 | 107–195 (6:17.8) | 2.9 s | WIDE | (20.5, 2.8, 11.0) → (20.6, 1.8, 0.0) (36°) | Ayah melompat menyeberang jurang (tanpa admin) | Ayah ancang-ancang lalu lompat dari pos ke sisi Rexlox |  |  |  |  |
| S10-04 | 195–276 (6:20.7) | 2.7 s | MEDIUM 3/4 | (15.3, 2.3, 1.8) → (16.9, 2.1, -1.2) (30°) | Tombol admin hilang | Ayah meraba udara tempat panel dulu |  |  |  | S10_A001 |
| S10-05 | 276–434 (6:23.4) | 5.3 s | TWO-SHOT | (17.1, 2.5, 7.2) → (17.1, 1.7, -0.4) (32°) | Penjelasan: hadiah berakhir karena pilihan Ayah | Rexlox menjelaskan; Ayah mengangguk |  |  |  | S10_R002 |
| S10-06 | 434–585 (6:28.7) | 5.0 s hold | CLOSE | (16.0, 2.4, 2.4) → (16.9, 2.3, -1.2) (30°) | Refleksi Ayah | Ayah menunduk sebentar |  |  |  | S10_A002 |
| S10-07 | 585–727 (6:33.7) | 4.7 s hold | CLOSE | (18.4, 2.0, -0.7) → (16.3, 2.0, -0.4) (30°) | Pertanyaan lembut Rexlox | Rexlox menatap Ayah |  |  |  | S10_R003 |
| S10-08 | 727–851 (6:38.5) | 4.1 s | MEDIUM 3/4 | (16.2, 2.5, 3.0) → (17.6, 2.0, -0.4) (32°) | Ayah minta diajari | Tangan Ayah di bahu Rexlox |  |  |  | S10_A003 |
| S10-09 | 851–1099 (6:42.6) | 8.3 s hold | TRACK | ikut REXLOX: (2.4, 2.5, 6.0) → (-1.6, 1.4, 0.0) (36°) | Berjalan bersama ke tempat membangun | Rexlox memimpin, Ayah mengikuti; NPC bergabung |  |  |  | S10_R004 |
| S10-10 | 1099–1217 (6:50.9) | 3.9 s | MEDIUM 3/4 | (4.8, 2.3, -1.2) → (1.6, 1.9, -2.4) (30°) | Ayah memilih teras | Ayah memasang balok teras dengan palu |  |  |  | S10_A004 |
| S10-11 | 1217–1249 (6:54.8) | 1.1 s | WIDE | (4.2, 4.2, 9.5) → (4.0, 2.0, -4.5) (40°) | Montase membangun bersama | Balok rumah naik satu per satu; Budi, Sinta, Dani membantu |  |  |  | palu ×3 |
| S10-12 | 1249–1279 (6:55.9) | 1.0 s | CLOSE | (10.2, 3.4, 2.6)→(9.8, 3.3, 2.0) → (6.0, 2.7, -4.5) (26°) | Jendela biru dipasang Rexlox sendiri | Blok jendela biru masuk ke tempatnya |  | blok jendela biru |  |  |
| S10-13 | 1279–1335 (6:56.9) | 1.9 s | WIDE | (3.6, 3.8, 11.5) → (4.0, 2.2, -4.5) (40°) | Rumah jadi | Semua bersorak di depan rumah baru |  |  |  |  |
| S10-14 | 1335–1436 (6:58.7) | 3.4 s | WIDE | (1.2, 3.1, 8.8) → (1.0, 1.6, -2.2) (38°) | Kembali ke rumah nyata (callback koran) | Ayah membaca koran di sofa; Ibu datang membawa PR |  |  | cut dari game ke rumah | S10_I001 |
| S10-15 | 1436–1525 (7:02.1) | 3.0 s | MEDIUM 3/4 | (2.1, 2.0, 0.4) → (0.9, 1.8, -2.3) (30°) | Harapan Rexlox | Rexlox menoleh ke Ibu penuh harap |  |  |  | S10_R005 |
| S10-16 | 1525–1624 (7:05.1) | 3.3 s | MEDIUM 3/4 | (1.9, 2.0, -3.5) → (2.6, 1.9, -0.4) (30°) | Admin asli | Ibu menyodorkan PR |  |  |  | S10_I002 |
| S10-17 | 1624–1737 (7:08.4) | 3.8 s | CLOSE | (-1.9, 2.0, -0.2) → (-0.9, 1.9, -2.3) (30°) | Ayah geli | Ayah menurunkan koran, tertawa |  |  |  | S10_A005 |
| S10-18 | 1737–1787 (7:12.1) | 1.7 s | CLOSE | (1.8, 2.0, -0.3) → (0.9, 1.9, -2.3) (30°) | Punchline | Rexlox lemas |  |  |  | S10_R006 |
| S10-19 | 1787–1832 (7:13.8) | 1.5 s | WIDE | (1.0, 3.0, 9.4)→(1.0, 3.2, 10.6) → (1.0, 1.6, -2.0) (38°) | Penutup | Ibu menyerahkan PR, Ayah tertawa, Rexlox merosot di sofa |  |  | selesai (tanpa CTA) |  |

**Catatan per shot** (kamera final dari `check-framing`):

| Shot | Pandangan | Kontak prop | NPC | State UI | Alasan cut | Kamera final | Pengecualian |
|---|---|---|---|---|---|---|---|
| S10-01 |  |  |  |  |  | kamera tertulis |  |
| S10-02 |  |  |  |  |  | lebar ×2 -20° (belum bersih) |  |
| S10-03 |  |  |  |  |  | dua bagian @151: [tertulis geser -26° naik 1 lebar ×1.2] → [tertulis lebar ×1.25] (belum bersih) |  |
| S10-04 |  |  |  |  |  | sapu +39° naik 0.1 (belum bersih) |  |
| S10-05 |  |  |  |  |  | geser +22° |  |
| S10-06 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) sapu +39° naik 0.1 (belum bersih) |  |
| S10-07 |  |  |  |  |  | lebar ×2 -20° (belum bersih) |  |
| S10-08 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) sapu +30° naik 0.1 (belum bersih) |  |
| S10-09 |  |  |  |  |  | medium 3/4 pembicara (ganti tertulis) geser -22° (belum bersih) |  |
| S10-10 |  |  |  |  |  | sapu +39° naik 0.6 (belum bersih) |  |
| S10-11 |  |  |  |  |  | kamera tertulis |  |
| S10-12 |  |  |  |  |  | tertulis geser -26° naik 0.5 lebar ×1.2 (belum bersih) |  |
| S10-13 |  |  |  |  |  | kamera tertulis |  |
| S10-14 |  |  |  |  |  | tertulis geser +14° |  |
| S10-15 |  |  |  |  |  | OTS bahu IBU mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.30 (belum bersih) |  |
| S10-16 |  |  |  |  |  | OTS bahu REXLOX mundur 2.2 offset 1.5 naik 0.25 lensa 30° pan 0.29 (belum bersih) |  |
| S10-17 |  |  |  |  |  | lebar ×1.6 -14° |  |
| S10-18 |  |  |  |  |  | OTS bahu IBU mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.32 (belum bersih) |  |
| S10-19 |  |  |  |  |  | tertulis lebar ×1.5 |  |

Total: 158 shot manual di 10 adegan.
