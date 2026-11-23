# Laporan pemeriksaan numerik — framing, occlusion, kontak, state

Dibuat oleh `node scripts/check-framing.mjs` (tanpa render). Kamera yang diuji = kamera final composition (director → clearance → spring arm → shake) pada **setiap frame**. Ambang: margin wajah 5 % samping / 6 % atas, clearance kamera 0,25 lebar kepala, bahu OTS ≤ 20 % di tepi, mata + mulut pembicara 100 % terlihat pada frame dialog, kontak ≤ 0,08, slip kaki ≤ 0,05.

Kontras UI (≥ 4,5 : 1):

| Pasangan | Teks | Latar | Rasio | Hasil |
|---|---|---|---|---|
| judul | #FFFFFF | #10233A | 15.87 | lulus |
| perintah | #FFFFFF | #0B1626 | 18.15 | lulus |
| status | #5EEAD4 | #0B1626 | 12.27 | lulus |
| catatan | #B8C7DA | #0B1626 | 10.56 | lulus |
| tahap | #5EEAD4 | #0B1626 | 12.27 | lulus |
| kartu ok | #FFFFFF | #0E3B37 | 12.36 | lulus |
| kartu bahaya | #FFFFFF | #4A1520 | 14.8 | lulus |
| kartu info | #FFFFFF | #14304F | 13.41 | lulus |
| status bahaya | #FF8A8A | #0B1626 | 8 | lulus |
| status peringatan | #FFD27A | #0B1626 | 12.75 | lulus |
| tombol aksi | #0B1626 | #5EEAD4 | 12.27 | lulus |
| status nonaktif | #B8C7DA | #14304F | 7.81 | lulus |

Uji OTS: tolak kepala/rambut Rexlox menutup Ayah = **lulus**, terima bahu bersih di tepi = **lulus**.

## S01

620 frame, 9 shot. Pelanggaran: **0**. Kontak: 3/3 lulus. State UI: 3/3 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S01-02 | speaker | 24–50 | pre-lap: “Yah!” Rexlox mulai di atas insert sebab-akibat; wajahnya tampil di shot berikut (cut @50) |
| S01-04 | ui-label | 94–138 | wide geografi: hanya menunjukkan bahwa Ayah menekan panel; STATUS /homework dibaca di S01-05 (≥ 24 px) |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| seragam | 22 | 0.000 | lulus |
| homework | 126 | 0.003 | lulus |
| timer | 398 | 0.001 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 22 | /seragam semua: STATUS NONAKTIF → AKTIF | seragam | 0 | lulus |
| 126 | /homework: STATUS NONAKTIF → AKTIF | homework | 0 | lulus |
| 398 | /timer 24 jam: STATUS BERJALAN | timer | 0 | lulus |

**Ukuran label panel (px @1080p, terbesar per shot UI; min 24):** S01-01 32.4, S01-02 75.4, S01-04 8.8, S01-05 30, S01-07 38.1.

**Shot panel admin** (sudut kamera ke normal panel terbesar, label terkecil px @1080p, porsi tombol/status tertutup terbesar, jarak kamera–panel terkecil): S01-01 34.9° · 32.4 px · 0 % · 4.13; S01-02 0.3° · 71.8 px · 0 % · 1.88.

**Rencana kamera director:** 7 shot karakter; 6 memakai alternatif (S01-03: lebar ×1.6; S01-04: kamera tertulis; S01-05: medium bersih (ganti OTS) geser -11°; S01-06: lebar ×1.6; S01-08: lebar ×1.3 -14°; S01-09: kamera tertulis); tidak bersih: —.

## S02

1457 frame, 16 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S02-09 | speaker | 722–810 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S02-09 | margin | 722–810 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |

**Rencana kamera director:** 13 shot karakter; 11 memakai alternatif (S02-01: kamera tertulis; S02-02: lebar ×1.6; S02-03: ruang kepala; S02-04: naik 0.4; S02-06: lebar ×2; S02-07: lebar ×1.6; S02-08: lebar ×1.3 +14°; S02-11: sapu -39° naik 0.1; S02-14: lebar ×1.6; S02-15: authored; S02-16: lebar ×1.3 +14°); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.legL × sofaSeat (1457 frame, mulai 0); AYAH.legR × sofaSeat (1457 frame, mulai 0); REXLOX.legR × sofaSeat (1304 frame, mulai 61); IBU.torso × counter (1206 frame, mulai 0); IBU.legL × counter (1205 frame, mulai 0); IBU.legR × counter (1204 frame, mulai 0); AYAH.torso × sofaSeat (1191 frame, mulai 0); IBU.armL × counter (1185 frame, mulai 0); IBU.hair × kitchenWall (1182 frame, mulai 4); IBU.armR × counter (666 frame, mulai 0); AYAH.armL × sofaSeat (490 frame, mulai 89); AYAH.head × sofaBack (454 frame, mulai 72) … (+14).

## S03

1235 frame, 15 shot. Pelanggaran: **0**. Kontak: 9/9 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 9.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S03-07 | speaker | 625–647 | aksi: di akhir kalimat “ayo!” Rexlox sudah berbalik ke tumpukan buku untuk mulai menyusun — wajahnya terbaca sepanjang kalimat sebelumnya |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| uji-anak-tangga | 700 | 0.008 | lulus |
| mendarat-1 | 715 | 0.008 | lulus |
| mendarat-2 | 724 | 0.008 | lulus |
| mendarat-3 | 733 | 0.008 | lulus |
| mendarat-4 | 742 | 0.008 | lulus |
| mendarat-5 | 751 | 0.008 | lulus |
| mendarat-6 | 760 | 0.001 | lulus |
| mendarat-7 | 769 | 0.008 | lulus |
| mendarat-8 | 778 | 0.008 | lulus |

**Slip kaki:**

- REXLOX.R frame 680–685: 0.056
- REXLOX.L frame 698–705: 0.092
- BUDI.L frame 734–736: 0.061
- BUDI.L frame 737–739: 0.654
- SINTA.R frame 770–773: 0.256
- REXLOX.R frame 822–824: 0.188
- REXLOX.L frame 822–826: 0.175
- SINTA.L frame 886–890: 0.172
- SINTA.R frame 888–898: 0.163

**Rencana kamera director:** 13 shot karakter; 13 memakai alternatif (S03-01: kamera tertulis; S03-02: lebar ×1.3; S03-03: OTS bahu REXLOX mundur 1.6 offset 0.7 naik 0 lensa 34° pan 0.42; S03-04: lebar ×2; S03-05: geser -11°; S03-06: tertulis rendah -0.4 geser -14°; S03-07: dua bagian @601: [lebar ×1.3 -14°] → [lebar ×2]; S03-08: tertulis lebar ×1.5; S03-10: tertulis lebar ×1.5; S03-11: lebar ×1.3 +14°; S03-12: sapu +30° naik 0.1; S03-13: lebar ×1.3 -14°; S03-15: lebar ×2 +20°); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** BUDI.legR × obby0 (360 frame, mulai 875); BUDI.torso × obby0 (359 frame, mulai 876); BUDI.legL × obby0 (354 frame, mulai 879); REXLOX.armL × SINTA.armR (192 frame, mulai 904); REXLOX.legR × stairs1 (180 frame, mulai 6); BUDI.armR × obby0 (177 frame, mulai 887); REXLOX.legR × stairs2 (168 frame, mulai 6); BUDI.armL × obby0 (163 frame, mulai 932); BUDI.armR × DANI.armL (144 frame, mulai 169); SINTA.head × stairs3 (101 frame, mulai 666); SINTA.hair × stairs3 (101 frame, mulai 666); SINTA.armR × stairs4 (100 frame, mulai 667) … (+209).

## S04

1467 frame, 18 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S04-03 | speaker | 73–179 | POV Rexlox: kamera = mata Rexlox, wajahnya sengaja tidak terlihat |
| S04-03 | margin | 73–179 | POV Rexlox: kamera = mata Rexlox, wajahnya sengaja tidak terlihat |
| S04-04 | ui | 211–231 | aksi: Ayah mengetik di panel samping yang dekat kamera; tepi bawah panel masuk pita caption sesaat |
| S04-04 | speaker | 179–195 | transisi: Ayah baru tiba di sebelah Rexlox saat kalimatnya dimulai; rambut Rexlox lewat di depan wajahnya sesaat |
| S04-06 | speaker | 346–360 | wide reveal: jembatan raksasa muncul saat Rexlox mulai berteriak; 14 frame pertama wajahnya tertutup jembatan/Sinta, lalu terbaca |
| S04-09 | speaker | 650–672 | insert kontak: jari menekan UNDO (sisipan ≤ 1 dtk), suara Rexlox off-screen |
| S04-09 | margin | 650–672 | insert kontak: jari menekan UNDO (sisipan ≤ 1 dtk), suara Rexlox off-screen |
| S04-14 | speaker | 969–1061 | insert set (teras/kursi/koran): suara Ayah off-screen |
| S04-14 | margin | 969–1061 | insert set (teras/kursi/koran): suara Ayah off-screen |
| S04-16 | speaker | 1153–1239 | insert set (jendela kamar): suara Ayah off-screen |
| S04-16 | margin | 1153–1239 | insert set (jendela kamar): suara Ayah off-screen |

**Rencana kamera director:** 12 shot karakter; 11 memakai alternatif (S04-02: lebar ×1.6; S04-04: dua bagian @222: [sisi wajah -34°] → [OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.25]; S04-05: lebar ×2; S04-06: kamera tertulis; S04-07: medium 3/4 pembicara (ganti tertulis) lebar ×1.6 +14°; S04-08: lebar ×1.6; S04-10: kamera tertulis; S04-12: lebar ×2 +20°; S04-13: sapu -30° naik 0.1; S04-15: lebar ×1.6; S04-17: lebar ×1.6); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** SINTA.legL × giantBridge (396 frame, mulai 308); SINTA.legR × giantBridge (396 frame, mulai 308); SINTA.torso × giantBridge (383 frame, mulai 316); SINTA.armL × giantBridge (383 frame, mulai 316); SINTA.head × giantBridge (375 frame, mulai 321); SINTA.hair × giantBridge (371 frame, mulai 323); SINTA.armR × giantBridge (365 frame, mulai 334); BUDI.armL × SINTA.torso (107 frame, mulai 0); AYAH.armL × REXLOX.armR (97 frame, mulai 353); BUDI.armL × SINTA.armR (64 frame, mulai 195); BUDI.legL × SINTA.armR (56 frame, mulai 200); BUDI.armL × SINTA.head (55 frame, mulai 0) … (+32).

## S05

1448 frame, 17 shot. Pelanggaran: **0**. Kontak: 1/1 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 2.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S05-02 | speaker | 65–187 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-02 | margin | 65–187 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-06 | speaker | 417–469 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-06 | margin | 417–469 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-09 | speaker | 687–693 | transisi: kepala Ayah lewat di depan wajah Rexlox saat ia berbalik ke sapu (6 frame) |
| S05-11 | speaker | 839–861 | aksi: kejar-kejaran, Rexlox dan Sinta berlari melintas di depan Ayah sesaat (wide) |
| S05-12 | margin | 998–1017 | ujung rambut runcing Rexlox 1,9 % dari tepi atas (batas 2 %) di 17 frame terakhir saat kamera mendekat — selisih 0,1 % tinggi bingkai |
| S05-16 | speaker | 1219–1322 | insert akibat (gerbang terkunci): suara Rexlox off-screen |
| S05-16 | margin | 1219–1322 | insert akibat (gerbang terkunci): suara Rexlox off-screen |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| panel-darurat | 301 | 0.000 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 301 | tombol panel tertekan | panel-darurat | 0 | lulus |

**Slip kaki:**

- REXLOX.R frame 796–805: 0.405
- AYAH.R frame 1030–1039: 0.124

**Rencana kamera director:** 14 shot karakter; 14 memakai alternatif (S05-01: ruang kepala; S05-03: rendah -0.7 -14°; S05-04: dua bagian @338: [medium 3/4 pembicara (ganti tertulis) lebar ×1.6] → [kamera tertulis]; S05-05: kamera tertulis; S05-07: lebar ×1.6 +14°; S05-08: naik 0.8; S05-09: lebar ×1.3 +14°; S05-10: kamera tertulis; S05-11: tertulis geser -7°; S05-12: lebar ×2 +20°; S05-13: kamera tertulis; S05-14: kamera tertulis; S05-15: tertulis lebar ×1.25; S05-17: medium 3/4 pembicara (ganti tertulis) lebar ×1.6); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** DANI_W.head × waitingRoom (992 frame, mulai 456); DANI_W.hair × waitingRoom (992 frame, mulai 456); DANI_W.torso × waitingRoom (992 frame, mulai 456); DANI_W.armL × waitingRoom (992 frame, mulai 456); DANI_W.armR × waitingRoom (992 frame, mulai 456); DANI_W.legL × waitingRoom (992 frame, mulai 456); DANI_W.legR × waitingRoom (992 frame, mulai 456); SINTA.armR × obby2 (775 frame, mulai 0); SINTA.torso × obby2 (775 frame, mulai 8); BUDI.armL × obby2 (760 frame, mulai 0); SINTA.legR × obby2 (545 frame, mulai 54); AYAH.torso × broomBody (515 frame, mulai 458) … (+178).

## S06

1182 frame, 15 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S06-03 | speaker | 135–251 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-03 | margin | 135–251 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-10 | speaker | 727–780 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-10 | margin | 727–780 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-12 | speaker | 842–892 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-12 | margin | 842–892 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |

**Rencana kamera director:** 11 shot karakter; 11 memakai alternatif (S06-01: tertulis geser +26° naik 1 lebar ×1.2; S06-02: tertulis lebar ×1.25; S06-04: tertulis lebar ×1.25; S06-06: tertulis rendah -0.4 geser +14°; S06-07: medium 3/4 pembicara (ganti tertulis) geser +11°; S06-08: kamera tertulis; S06-09: medium 3/4 pembicara (ganti tertulis) sapu +30° naik 0.1; S06-11: tertulis rendah -0.4 geser -14°; S06-13: tertulis geser +7°; S06-14: tertulis geser +23°; S06-15: medium 3/4 pembicara (ganti tertulis) sapu +30° naik 0.6); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.legL × obby3 (1182 frame, mulai 0); AYAH.torso × REXLOX.armL (1182 frame, mulai 0); AYAH.armR × REXLOX.torso (1182 frame, mulai 0); AYAH.armR × REXLOX.armL (1182 frame, mulai 0); AYAH.legR × REXLOX.armL (1182 frame, mulai 0); AYAH.armR × REXLOX.head (1072 frame, mulai 0); AYAH.torso × obby3 (1027 frame, mulai 0); AYAH.armR × REXLOX.legL (639 frame, mulai 0); AYAH.armL × obby3 (38 frame, mulai 786); AYAH.head × REXLOX.armL (37 frame, mulai 0); AYAH.hair × REXLOX.hair (1 frame, mulai 1123).

## S07

1185 frame, 16 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 2.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S07-05 | speaker | 141–153 | aksi: Ayah dan Rexlox tiba di rumah dan masih membelakangi kamera saat kalimat Ayah dimulai (wide kedatangan, 12 frame) |
| S07-06 | speaker | 181–256 | insert koran: suara Ayah off-screen |
| S07-06 | margin | 181–256 | insert koran: suara Ayah off-screen |
| S07-08 | speaker | 407–410 | transisi: Ayah berdiri dari kursi teras tepat saat kalimatnya dimulai (3 frame) |
| S07-09 | speaker | 447–497 | insert jendela (dolly): suara Ayah off-screen |
| S07-09 | margin | 447–497 | insert jendela (dolly): suara Ayah off-screen |
| S07-14 | speaker | 920–926 | transisi: kepala Rexlox berbalik ke Ayah (6 frame) |

**Slip kaki:**

- AYAH.R frame 178–180: 0.224
- AYAH.L frame 451–456: 0.224

**Rencana kamera director:** 14 shot karakter; 14 memakai alternatif (S07-01: lebar ×2; S07-02: tertulis geser -26° naik 1 lebar ×1.2; S07-03: authored; S07-04: kamera tertulis; S07-05: medium 3/4 pembicara (ganti tertulis) lebar ×1.3 -14°; S07-07: ruang kepala +11°; S07-08: sisi wajah -20° lebar ×1.3; S07-10: rendah -0.7 +14°; S07-11: geser +22°; S07-12: rendah -0.7 +14°; S07-13: dua bagian @865: [sapu +30° naik 0.1] → [geser +22°]; S07-14: ruang kepala +11°; S07-15: OTS bahu REXLOX mundur 2.2 offset 0.7 naik 0.25 lensa 30° pan 0.46; S07-16: lebar ×2 +20°); tidak bersih: S07-02.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.armL × REXLOX.armR (288 frame, mulai 706); AYAH.armL × REXLOX.head (190 frame, mulai 885); AYAH.hair × REXLOX.hair (176 frame, mulai 13); AYAH.hair × porchRoof (174 frame, mulai 168); AYAH.armL × REXLOX.torso (174 frame, mulai 887); AYAH.torso × REXLOX.armR (145 frame, mulai 438); AYAH.armR × REXLOX.legR (98 frame, mulai 0); AYAH.head × REXLOX.torso (96 frame, mulai 0); AYAH.torso × REXLOX.legL (95 frame, mulai 0); AYAH.armR × REXLOX.legL (58 frame, mulai 41); AYAH.armR × REXLOX.torso (55 frame, mulai 10); AYAH.head × REXLOX.hair (54 frame, mulai 439) … (+17).

## S08

1215 frame, 12 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S08-03 | speaker | 148–218 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S08-03 | margin | 148–218 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S08-04 | ui | 261–265 | transisi: panel lewat di pita caption saat kamera bergerak (4 frame) |
| S08-05 | speaker | 353–357 | aksi: Ayah melompat (tryJump), wajah sesaat menengadah (4 frame) |
| S08-05 | speaker | 415–420 | transisi: kepala Rexlox lewat saat Ayah mendarat (2 frame) |
| S08-06 | speaker | 428–522 | POV Ayah menilai benda: Rexlox bicara di luar fokus |
| S08-06 | margin | 428–522 | POV Ayah menilai benda: Rexlox bicara di luar fokus |
| S08-08 | speaker | 601–623 | aksi: Rexlox mulai bicara sambil berjalan ke meja tinggi; kaki meja melintas di depan wajahnya 20 frame pertama |
| S08-10 | away | 817–820 | transisi: Rexlox masih berbalik di awal shot (2 frame) |
| S08-12 | speaker | 1084–1106 | aksi: Rexlox bicara sambil mendorong meja tinggi (wajah menghadap meja, berdiri tepat di tepinya); kaki meja melintas sebentar |

**Rencana kamera director:** 10 shot karakter; 10 memakai alternatif (S08-01: kamera tertulis; S08-02: lebar ×1.6 +14°; S08-04: lebar ×1.6 -14°; S08-05: dua bagian @352: [medium 3/4 pembicara (ganti tertulis)] → [medium 3/4 pembicara (ganti tertulis) lebar ×2 +20°]; S08-07: sapu +30° naik 0.1; S08-08: lebar ×1.3; S08-09: lebar ×1.6; S08-10: sapu -30° naik 0.1; S08-11: tinggi lebar -17°; S08-12: medium 3/4 pembicara (ganti tertulis) lebar ×2); tidak bersih: S08-05.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.hair × T1Top (816 frame, mulai 0); REXLOX.head × T1Leg (737 frame, mulai 0); REXLOX.hair × T1Leg (734 frame, mulai 0); REXLOX.torso × T1Leg (726 frame, mulai 0); REXLOX.torso × obby3 (619 frame, mulai 0); REXLOX.legR × obby3 (619 frame, mulai 0); REXLOX.legL × obby3 (618 frame, mulai 0); REXLOX.legR × T1Leg (614 frame, mulai 0); REXLOX.armR × obby3 (582 frame, mulai 0); AYAH.hair × T1Top (565 frame, mulai 641); AYAH.head × T1Leg (537 frame, mulai 660); AYAH.hair × T1Leg (465 frame, mulai 659) … (+40).

## S09

1418 frame, 21 shot. Pelanggaran: **0**. Kontak: 4/4 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S09-02 | away | 58–115 | aksi: Ayah menyiapkan dan mendorong meja di latar depan, membelakangi kamera |
| S09-02 | speaker | 66–74 | transisi: kepala Ayah lewat di depan Rexlox saat mendorong meja |
| S09-02 | speaker | 98–116 | aksi: Rexlox menoleh memancing sapu di belakangnya |
| S09-05 | speaker | 302–310 | aksi: Ayah merangkak di papan, wajah sesaat menunduk ke papan (6 frame) |
| S09-06 | speaker | 310–379 | insert beban/goyangan meja: suara Ayah off-screen |
| S09-06 | margin | 310–379 | insert beban/goyangan meja: suara Ayah off-screen |
| S09-08 | away | 523–527 | transisi: Ayah berbalik di papan, tanpa dialog (1 frame) |
| S09-09 | speaker | 549–563 | aksi: Ayah baru turun dari papan dan berbalik ke Rexlox sambil bersorak; wajahnya terbaca setelah putaran (14 frame) |
| S09-09 | away | 546–563 | sama: berbalik setelah aksi (bukan kepala belakang yang menghalangi) |
| S09-11 | clearance | 754–759 | kamera melewati kaki papan 1 frame saat bergerak |
| S09-12 | speaker | 766–843 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S09-12 | margin | 766–843 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S09-15 | speaker | 947–1036 | POV ke rumah (lensa panjang): suara Ayah off-screen |
| S09-15 | margin | 947–1036 | POV ke rumah (lensa panjang): suara Ayah off-screen |
| S09-18 | ui | 1192–1200 | transisi: panel tiang reset lewat di pita caption saat kamera bergerak (4 frame) |
| S09-18 | speaker | 1164–1174 | aksi: Ayah berbalik ke tiang reset untuk menekannya di awal kalimat (10 frame) |
| S09-18 | away | 1161–1174 | sama: berbalik setelah aksi (bukan kepala belakang yang menghalangi) |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| jembatan-tangan-1 | 473 | 0.034 | lulus |
| jembatan-tangan-2 | 507 | 0.004 | lulus |
| jembatan-tangan-3 | 511 | 0.047 | lulus |
| reset-tombol | 1239 | 0.034 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 1239 | tombol RESET tertekan → hitung mundur | reset-tombol | 0 | lulus |

**Rencana kamera director:** 16 shot karakter; 16 memakai alternatif (S09-01: tertulis geser +7°; S09-02: lebar ×1.6 +14°; S09-03: medium 3/4 pembicara (ganti tertulis) lebar ×2; S09-04: kamera tertulis; S09-05: lebar ×2; S09-07: lebar ×1.3; S09-08: tertulis lebar ×1.5; S09-09: lebar ×1.6 -14°; S09-11: medium bersih (ganti OTS) lebar ×1.3 +14°; S09-13: sisi wajah lebar ×1.3; S09-14: lebar ×1.6 -14°; S09-16: lebar ×1.6; S09-17: naik 0.8; S09-18: dua bagian @1198: [sisi wajah +34° lebar ×1.3] → [lebar ×2 +20°]; S09-20: kamera tertulis; S09-21: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.head × postSign (725 frame, mulai 693); AYAH.torso × postTop (724 frame, mulai 694); REXLOX.torso × obby1 (715 frame, mulai 36); REXLOX.legL × obby1 (712 frame, mulai 38); REXLOX.legR × obby1 (711 frame, mulai 38); AYAH.hair × postSign (696 frame, mulai 692); REXLOX.legR × obby4 (611 frame, mulai 807); REXLOX.armL × obby1 (501 frame, mulai 39); AYAH.legR × plankTop (454 frame, mulai 46); AYAH.legL × plankTop (419 frame, mulai 37); AYAH.legR × postTop (412 frame, mulai 689); AYAH.legL × postTop (319 frame, mulai 853) … (+73).

## S10

1832 frame, 19 shot. Pelanggaran: **0**. Kontak: 1/1 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S10-03 | margin | 145–151 | transisi: rambut Ayah menyentuh tepi atas 3 frame saat kamera bergerak |
| S10-07 | away | 713–728 | aksi: Ayah melangkah ke Rexlox untuk memegang bahunya, membelakangi kamera sesaat |
| S10-08 | speaker | 747–794 | tangan di bahu (berdiri 0,9 dari Rexlox): satu mata Ayah tersentuh tepi kepala Rexlox di 3 frame yang tersebar; wajah terbaca di frame lainnya |
| S10-08 | speaker | 727–747 | aksi: Ayah melangkah mendekat lalu meletakkan tangan di bahu Rexlox di awal kalimat |
| S10-08 | speaker | 837–855 | aksi: Ayah melepas bahu Rexlox dan mundur selangkah di akhir kalimat |
| S10-08 | away | 837–855 | aksi: sama (mundur selangkah) |
| S10-09 | listener | 1007–1013 | antisipasi: Ayah mulai berbalik ke arah jalan ke tempat membangun tepat di akhir kalimat Rexlox |
| S10-09 | speaker | 851–857 | transisi: Ayah selesai mundur selangkah, kepalanya lewat di depan Rexlox (3 frame) |
| S10-09 | away | 1011–1099 | aksi tanpa dialog: setelah kalimat Rexlox mereka berjalan ke tempat membangun, membelakangi kamera |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| tangan-di-bahu | 769 | 0.017 | lulus |

**Rencana kamera director:** 19 shot karakter; 18 memakai alternatif (S10-01: kamera tertulis; S10-02: lebar ×2 -20°; S10-03: dua bagian @151: [medium 3/4 pembicara (ganti tertulis) lebar ×1.3] → [medium 3/4 pembicara (ganti tertulis) sapu -30° naik 0.1]; S10-04: lebar ×1.3; S10-06: tertulis rendah -0.8; S10-07: lebar ×2 -20°; S10-08: medium 3/4 pembicara (ganti tertulis) lebar ×1.6; S10-09: lebar ×2; S10-10: lebar ×2 +20°; S10-11: kamera tertulis; S10-12: tertulis geser -23°; S10-13: kamera tertulis; S10-14: kamera tertulis; S10-15: lebar ×2; S10-16: lebar ×1.6; S10-17: lebar ×1.6 -14°; S10-18: lebar ×2; S10-19: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** DANI_C.legR × obby2 (970 frame, mulai 36); DANI_C.legL × obby2 (962 frame, mulai 36); DANI_C.torso × obby2 (959 frame, mulai 36); DANI_C.armL × obby2 (951 frame, mulai 36); AYAH.legL × obby4 (754 frame, mulai 149); SINTA_C.armL × obby2 (684 frame, mulai 32); AYAH.legR × obby4 (624 frame, mulai 149); SINTA_C.legL × DANI_C.armR (552 frame, mulai 40); DANI_C.armR × obby2 (535 frame, mulai 36); SINTA_C.hair × DANI_C.hair (511 frame, mulai 54); SINTA_C.armL × DANI_C.head (508 frame, mulai 40); AYAH.legL × sofaSeat (495 frame, mulai 1337) … (+98).

