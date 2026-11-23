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

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| seragam | 22 | 0.000 | lulus |
| homework | 182 | 0.000 | lulus |
| timer | 398 | 0.001 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 22 | /seragam semua: STATUS NONAKTIF → AKTIF | seragam | 0 | lulus |
| 182 | /homework: STATUS NONAKTIF → AKTIF | homework | 0 | lulus |
| 398 | /timer 24 jam: STATUS BERJALAN | timer | 0 | lulus |

**Ukuran label panel (px @1080p, terbesar per shot UI; min 24):** S01-01 32.4, S01-02 75.4, S01-03 93.5, S01-05 30, S01-07 36.

**Shot panel admin** (sudut kamera ke normal panel terbesar, label terkecil px @1080p, porsi tombol/status tertutup terbesar, jarak kamera–panel terkecil): S01-01 34.9° · 32.4 px · 0 % · 4.13; S01-02 0.3° · 71.8 px · 0 % · 1.88.

**Rencana kamera director:** 7 shot karakter; 5 memakai alternatif (S01-04: kamera tertulis; S01-05: medium bersih (ganti OTS) geser -11°; S01-06: naik 0.4; S01-08: geser -11°; S01-09: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** SINTA.armL × DANI.armR (29 frame, mulai 567); SINTA.torso × DANI.armR (25 frame, mulai 595); SINTA.armL × DANI.head (23 frame, mulai 597); SINTA.head × DANI.armR (20 frame, mulai 600); SINTA.armL × DANI.torso (20 frame, mulai 600); SINTA.legL × DANI.legR (19 frame, mulai 601); SINTA.torso × DANI.legR (16 frame, mulai 603); SINTA.legL × DANI.torso (15 frame, mulai 605); SINTA.hair × DANI.hair (14 frame, mulai 606); SINTA.hair × DANI.head (13 frame, mulai 607); SINTA.torso × DANI.torso (13 frame, mulai 607); BUDI.torso × DANI.armR (12 frame, mulai 541) … (+25).

## S02

1457 frame, 16 shot. Pelanggaran: **8**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S02-03 | landmark-occluded | REXLOX.eyeR | 203 | 287 | 2.487 | AYAH.hair | 85 |
| S02-03 | landmark-occluded | REXLOX.eyeL | 204 | 287 | 2.501 | AYAH.hair | 84 |
| S02-03 | landmark-occluded | REXLOX.mouth | 205 | 287 | 2.583 | AYAH.head | 83 |
| S02-03 | face-margin | REXLOX | 266 | 287 | 0.057 |  | 22 |
| S02-10 | landmark-occluded | REXLOX.eyeR | 814 | 888 | 2.190 | AYAH.hair | 52 |
| S02-10 | face-turned | REXLOX | 867 | 931 | 0.123 |  | 71 |
| S02-10 | face-margin | REXLOX | 883 | 940 | 0.041 |  | 45 |
| S02-12 | landmark-occluded | REXLOX.eyeR | 1080 | 1080 | 3.077 | AYAH.hair | 1 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S02-09 | speaker | 722–810 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S02-09 | margin | 722–810 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |

**Rencana kamera director:** 13 shot karakter; 10 memakai alternatif (S02-01: kamera tertulis; S02-02: naik 0.4; S02-03: medium bersih (ganti OTS) sapu +39° naik 0.1; S02-04: geser +22°; S02-06: lebar ×2; S02-07: lebar ×1.3 +14°; S02-10: sapu +30° naik 0.6; S02-11: lebar ×1.3; S02-12: lebar ×1.6 +14°; S02-15: authored); tidak bersih: S02-03, S02-10, S02-12.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.legL × sofaSeat (1457 frame, mulai 0); AYAH.legR × sofaSeat (1457 frame, mulai 0); REXLOX.legR × sofaSeat (1371 frame, mulai 86); REXLOX.legL × sofaSeat (1350 frame, mulai 107); IBU.torso × counter (1206 frame, mulai 0); IBU.legL × counter (1205 frame, mulai 0); IBU.legR × counter (1204 frame, mulai 0); AYAH.torso × sofaSeat (1184 frame, mulai 0); IBU.armL × counter (1171 frame, mulai 0); IBU.hair × kitchenWall (1168 frame, mulai 4); REXLOX.armR × sofaSeat (753 frame, mulai 325); IBU.armR × counter (667 frame, mulai 0) … (+15).

## S03

1235 frame, 15 shot. Pelanggaran: **8**. Kontak: 9/9 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 13.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S03-01 | panel-body-intersect | AYAH.armL | 0 | 0 | 1.000 | uiPanel | 125 |
| S03-01 | panel-body-intersect | AYAH.head | 7 | 7 | 1.000 | uiPanel | 187 |
| S03-02 | panel-body-intersect | AYAH.torso | 68 | 68 | 1.000 | uiPanel | 250 |
| S03-03 | panel-body-intersect | AYAH.hair | 163 | 163 | 1.000 | uiPanel | 184 |
| S03-03 | landmark-occluded | AYAH.eyeL | 249 | 249 | 3.415 | AYAH.hair | 7 |
| S03-03 | landmark-occluded | AYAH.mouth | 249 | 249 | 3.012 | AYAH.hair | 17 |
| S03-07 | face-turned | REXLOX | 556 | 556 | -0.134 |  | 11 |
| S03-15 | face-turned | REXLOX | 1192 | 1221 | 0.153 |  | 30 |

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

- REXLOX.L frame 666–672: 0.209
- REXLOX.R frame 680–685: 0.176
- REXLOX.L frame 698–705: 0.134
- BUDI.L frame 734–736: 0.183
- BUDI.L frame 737–739: 0.623
- SINTA.L frame 764–766: 0.052
- SINTA.R frame 770–773: 0.250
- REXLOX.R frame 795–802: 0.101
- REXLOX.L frame 820–824: 0.350
- REXLOX.R frame 823–826: 0.118
- BUDI.L frame 830–837: 0.051
- SINTA.L frame 886–890: 0.172
- SINTA.R frame 888–898: 0.163

**Rencana kamera director:** 13 shot karakter; 11 memakai alternatif (S03-01: kamera tertulis; S03-03: authored; S03-04: lebar ×1.3; S03-06: medium 3/4 pembicara (ganti tertulis) sapu -30° naik 0.1; S03-07: naik 0.4; S03-08: kamera tertulis; S03-10: kamera tertulis; S03-11: geser +11°; S03-12: sapu +30° naik 0.1; S03-13: lebar ×1.6 +14°; S03-15: sapu +30° naik 0.1); tidak bersih: S03-07, S03-15.

**Tumpang-tindih geometri (info, bukan gagal):** BUDI.legR × obby0 (360 frame, mulai 875); BUDI.torso × obby0 (359 frame, mulai 876); BUDI.legL × obby0 (356 frame, mulai 879); BUDI.armR × obby0 (179 frame, mulai 887); SINTA.armL × obby1 (173 frame, mulai 913); BUDI.armL × obby0 (155 frame, mulai 935); BUDI.armR × DANI.armL (144 frame, mulai 169); SINTA.head × stairs3 (102 frame, mulai 666); SINTA.hair × stairs3 (102 frame, mulai 666); SINTA.armR × stairs4 (101 frame, mulai 667); SINTA.armR × stairs3 (92 frame, mulai 673); SINTA.head × stairs4 (84 frame, mulai 667) … (+210).

## S04

1467 frame, 18 shot. Pelanggaran: **10**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S04-04 | panel-body-intersect | AYAH.head | 211 | 211 | 1.000 | uiPanel | 270 |
| S04-04 | panel-body-intersect | AYAH.torso | 213 | 213 | 1.000 | uiPanel | 470 |
| S04-04 | panel-body-intersect | AYAH.hair | 214 | 214 | 1.000 | uiPanel | 156 |
| S04-04 | panel-body-intersect | AYAH.armL | 214 | 214 | 1.000 | uiPanel | 168 |
| S04-06 | face-turned | REXLOX | 346 | 347 | -0.565 |  | 5 |
| S04-06 | landmark-occluded | REXLOX.eyeR | 346 | 346 | 19 | giantBridge | 8 |
| S04-06 | landmark-occluded | REXLOX.eyeL | 346 | 351 | 19 | giantBridge | 8 |
| S04-06 | landmark-occluded | REXLOX.mouth | 346 | 346 | 19 | giantBridge | 11 |
| S04-18 | face-turned | AYAH | 1391 | 1438 | -0.340 |  | 48 |
| S04-18 | face-margin | AYAH | 1408 | 1430 | 0.031 |  | 31 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S04-03 | speaker | 73–179 | POV Rexlox: kamera = mata Rexlox, wajahnya sengaja tidak terlihat |
| S04-03 | margin | 73–179 | POV Rexlox: kamera = mata Rexlox, wajahnya sengaja tidak terlihat |
| S04-09 | speaker | 650–672 | insert kontak: jari menekan UNDO (sisipan ≤ 1 dtk), suara Rexlox off-screen |
| S04-09 | margin | 650–672 | insert kontak: jari menekan UNDO (sisipan ≤ 1 dtk), suara Rexlox off-screen |
| S04-14 | speaker | 969–1061 | insert set (teras/kursi/koran): suara Ayah off-screen |
| S04-14 | margin | 969–1061 | insert set (teras/kursi/koran): suara Ayah off-screen |
| S04-16 | speaker | 1153–1239 | insert set (jendela kamar): suara Ayah off-screen |
| S04-16 | margin | 1153–1239 | insert set (jendela kamar): suara Ayah off-screen |

**Rencana kamera director:** 13 shot karakter; 11 memakai alternatif (S04-01: kamera tertulis; S04-04: lebar ×1.3; S04-05: dua bagian @305: [lebar ×1.3] → [medium bersih lebar ×2 +20°]; S04-06: tertulis geser +14°; S04-07: medium 3/4 pembicara (ganti tertulis) lebar ×1.6 -14°; S04-08: dua bagian @615: [lebar ×2] → [lebar ×2 +20°]; S04-10: tertulis geser -26° naik 0.5 lebar ×1.2; S04-12: geser -11°; S04-15: geser +22°; S04-17: sapu -30° naik 0.6; S04-18: sapu -39° naik 0.1); tidak bersih: S04-06, S04-18.

**Tumpang-tindih geometri (info, bukan gagal):** SINTA.legR × obby3 (785 frame, mulai 357); BUDI.armL × obby4 (704 frame, mulai 323); SINTA.armR × obby3 (652 frame, mulai 356); SINTA.torso × obby3 (367 frame, mulai 357); REXLOX.armL × SINTA.armL (206 frame, mulai 81); BUDI.armR × obby4 (176 frame, mulai 89); REXLOX.armR × SINTA.armL (77 frame, mulai 0); REXLOX.hair × SINTA.hair (26 frame, mulai 81); REXLOX.head × SINTA.armL (26 frame, mulai 82); REXLOX.armL × SINTA.torso (25 frame, mulai 85); BUDI.legR × obby4 (22 frame, mulai 26); REXLOX.hair × SINTA.head (11 frame, mulai 81) … (+15).

## S05

1448 frame, 17 shot. Pelanggaran: **37**. Kontak: 1/1 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 7.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S05-01 | panel-body-intersect | AYAH.head | 17 | 17 | 1.000 | uiPanel | 522 |
| S05-03 | landmark-occluded | REXLOX.eyeR | 189 | 233 | 5.698 | AYAH.torso | 98 |
| S05-03 | landmark-occluded | REXLOX.eyeL | 189 | 233 | 5.706 | AYAH.torso | 98 |
| S05-03 | landmark-occluded | REXLOX.mouth | 189 | 233 | 5.772 | AYAH.torso | 98 |
| S05-03 | panel-body-intersect | REXLOX.head | 204 | 204 | 1.000 | uiPanel | 100 |
| S05-03 | panel-body-intersect | REXLOX.hair | 204 | 204 | 1.000 | uiPanel | 100 |
| S05-03 | panel-body-intersect | REXLOX.armR | 206 | 206 | 1.000 | uiPanel | 115 |
| S05-04 | face-turned | REXLOX | 287 | 292 | -0.246 |  | 6 |
| S05-04 | landmark-occluded | REXLOX.eyeR | 287 | 292 | 8.745 | AYAH.torso | 6 |
| S05-04 | landmark-occluded | REXLOX.eyeL | 287 | 292 | 8.535 | AYAH.torso | 6 |
| S05-04 | landmark-occluded | REXLOX.mouth | 288 | 292 | 8.819 | AYAH.torso | 5 |
| S05-04 | panel-body-intersect | AYAH.armL | 288 | 288 | 1.000 | uiPanel | 27 |
| S05-04 | panel-body-intersect | AYAH.torso | 292 | 292 | 1.000 | uiPanel | 16 |
| S05-07 | landmark-occluded | REXLOX.mouth | 469 | 469 | 4.069 | broomPole | 4 |
| S05-07 | landmark-occluded | REXLOX.eyeL | 470 | 471 | 4.119 | broomPole | 5 |
| S05-07 | landmark-occluded | REXLOX.eyeR | 498 | 499 | 4.113 | broomPole | 2 |
| S05-08 | landmark-occluded | AYAH.eyeL | 555 | 555 | 3.780 | broomPole | 1 |
| S05-08 | landmark-occluded | AYAH.mouth | 556 | 556 | 3.819 | broomPole | 1 |
| S05-08 | landmark-occluded | AYAH.eyeR | 557 | 557 | 3.811 | broomPole | 1 |
| S05-09 | landmark-occluded | REXLOX.mouth | 622 | 692 | 7.087 | AYAH.armR | 13 |
| S05-09 | face-turned | REXLOX | 623 | 637 | -0.346 |  | 70 |
| S05-09 | landmark-occluded | REXLOX.eyeR | 627 | 692 | 7.854 | AYAH.head | 14 |
| S05-09 | landmark-occluded | REXLOX.eyeL | 680 | 692 | 7.776 | AYAH.head | 13 |
| S05-11 | landmark-occluded | AYAH.eyeR | 841 | 841 | 2.181 | AYAH.head | 9 |
| S05-11 | landmark-occluded | AYAH.eyeL | 841 | 841 | 2.188 | AYAH.head | 10 |
| S05-11 | landmark-occluded | AYAH.mouth | 841 | 841 | 2.185 | AYAH.head | 14 |
| S05-12 | landmark-occluded | REXLOX.eyeR | 973 | 1016 | 4.375 | T1Leg | 44 |
| S05-12 | landmark-occluded | REXLOX.mouth | 973 | 1002 | 4.409 | T1Leg | 44 |
| S05-12 | landmark-occluded | REXLOX.eyeL | 976 | 1001 | 4.442 | T1Leg | 27 |
| S05-13 | landmark-occluded | REXLOX.eyeR | 1017 | 1017 | 12 | AYAH.head | 8 |
| S05-13 | landmark-occluded | REXLOX.mouth | 1017 | 1023 | 12 | AYAH.head | 7 |
| S05-17 | landmark-under-caption | AYAH.mouth | 1329 | 1333 | 0.931 |  | 5 |
| S05-17 | face-margin | AYAH | 1331 | 1331 | 0.057 |  | 1 |
| S05-17 | landmark-under-caption | AYAH.eyeR | 1332 | 1370 | 0.934 |  | 39 |
| S05-17 | landmark-under-caption | AYAH.eyeL | 1332 | 1363 | 0.934 |  | 32 |
| S05-17 | landmark-offscreen | AYAH.mouth | 1377 | 1377 | 0.000 |  | 49 |
| S05-13 | foot-below-ground | AYAH.R | 1039 | 1039 | 0.172 |  | 1 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S05-02 | speaker | 65–187 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-02 | margin | 65–187 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-06 | speaker | 417–469 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-06 | margin | 417–469 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S05-16 | speaker | 1219–1322 | insert akibat (gerbang terkunci): suara Rexlox off-screen |
| S05-16 | margin | 1219–1322 | insert akibat (gerbang terkunci): suara Rexlox off-screen |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| panel-darurat | 301 | 0.022 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 301 | tombol panel tertekan | panel-darurat | 0 | lulus |

**Slip kaki:**

- REXLOX.R frame 788–790: 0.083
- REXLOX.L frame 791–794: 0.491
- REXLOX.R frame 796–805: 0.423
- BUDI.R frame 795–805: 0.432
- AYAH.R frame 957–984: 0.310
- AYAH.L frame 1025–1028: 0.115
- AYAH.R frame 1030–1039: 0.173

**Rencana kamera director:** 14 shot karakter; 14 memakai alternatif (S05-01: lebar ×2 +20°; S05-03: medium bersih (ganti OTS) lebar ×1.6; S05-04: medium 3/4 pembicara (ganti tertulis) lebar ×2 -20°; S05-05: kamera tertulis; S05-07: lebar ×1.6 +14°; S05-08: dua bagian @577: [sapu +39° naik 0.1] → [geser +22°]; S05-09: tertulis geser -14° naik 1 lebar ×1.2; S05-10: kamera tertulis; S05-11: medium 3/4 pembicara (ganti tertulis) geser +22°; S05-12: lebar ×1.3 -14°; S05-13: tertulis geser +23°; S05-14: kamera tertulis; S05-15: tertulis lebar ×1.25; S05-17: medium 3/4 pembicara (ganti tertulis) sapu +39° naik 0.1); tidak bersih: S05-03, S05-04, S05-07, S05-08, S05-09, S05-11, S05-12, S05-13, S05-17.

**Tumpang-tindih geometri (info, bukan gagal):** DANI_W.head × waitingRoom (992 frame, mulai 456); DANI_W.hair × waitingRoom (992 frame, mulai 456); DANI_W.torso × waitingRoom (992 frame, mulai 456); DANI_W.armL × waitingRoom (992 frame, mulai 456); DANI_W.armR × waitingRoom (992 frame, mulai 456); DANI_W.legL × waitingRoom (992 frame, mulai 456); DANI_W.legR × waitingRoom (992 frame, mulai 456); SINTA.armR × obby2 (791 frame, mulai 0); SINTA.torso × obby2 (781 frame, mulai 8); BUDI.armL × obby2 (746 frame, mulai 0); SINTA.legR × obby2 (563 frame, mulai 55); AYAH.torso × REXLOX.armL (404 frame, mulai 772) … (+180).

## S06

1182 frame, 15 shot. Pelanggaran: **5**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S06-01 | panel-body-intersect | AYAH.armL | 0 | 0 | 1.000 | uiPanel | 1182 |
| S06-01 | panel-body-intersect | AYAH.head | 18 | 18 | 1.000 | uiPanel | 384 |
| S06-01 | panel-body-intersect | AYAH.torso | 43 | 43 | 1.000 | uiPanel | 543 |
| S06-04 | panel-body-intersect | AYAH.hair | 271 | 271 | 1.000 | uiPanel | 28 |
| S06-06 | ui-over-caption |  | 360 | 408 | 0.826 |  | 49 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S06-03 | speaker | 135–251 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-03 | margin | 135–251 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-10 | speaker | 727–780 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-10 | margin | 727–780 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-12 | speaker | 842–892 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-12 | margin | 842–892 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |

**Rencana kamera director:** 11 shot karakter; 11 memakai alternatif (S06-01: tertulis geser +26° naik 1 lebar ×1.2; S06-02: medium 3/4 pembicara (ganti tertulis) lebar ×1.3 -14°; S06-04: tertulis geser +7°; S06-06: medium 3/4 pembicara (ganti tertulis) lebar ×2; S06-07: tertulis geser +7°; S06-08: tertulis geser -14° naik 1 lebar ×1.2; S06-09: medium 3/4 pembicara (ganti tertulis) naik 0.4; S06-11: tertulis geser -14° naik 1 lebar ×1.2; S06-13: tertulis geser -7°; S06-14: medium 3/4 pembicara (ganti tertulis) sapu -39° naik 0.6; S06-15: medium 3/4 pembicara (ganti tertulis) sapu +30° naik 0.6); tidak bersih: S06-06.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.legL × obby3 (1182 frame, mulai 0); AYAH.torso × REXLOX.armL (1182 frame, mulai 0); AYAH.armR × REXLOX.torso (1182 frame, mulai 0); AYAH.armR × REXLOX.armL (1182 frame, mulai 0); AYAH.legR × REXLOX.armL (1182 frame, mulai 0); AYAH.torso × obby3 (1007 frame, mulai 0); AYAH.armR × REXLOX.head (999 frame, mulai 0); AYAH.armR × REXLOX.legL (642 frame, mulai 0); AYAH.head × REXLOX.armL (66 frame, mulai 0); AYAH.armL × obby3 (38 frame, mulai 786); AYAH.hair × REXLOX.hair (1 frame, mulai 1123).

## S07

1185 frame, 16 shot. Pelanggaran: **19**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 2.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S07-05 | face-turned | AYAH | 141 | 142 | -0.518 |  | 10 |
| S07-05 | landmark-offscreen | AYAH.eyeR | 141 | 141 | 0.000 |  | 10 |
| S07-05 | landmark-offscreen | AYAH.eyeL | 141 | 141 | 0.000 |  | 10 |
| S07-05 | landmark-offscreen | AYAH.mouth | 141 | 141 | 0.000 |  | 10 |
| S07-05 | clearance |  | 146 | 146 | 0.228 | house | 5 |
| S07-07 | clearance |  | 269 | 270 | 0.043 | AYAH.hair | 3 |
| S07-07 | landmark-occluded | REXLOX.eyeR | 270 | 270 | 0.137 | AYAH.hair | 1 |
| S07-07 | landmark-occluded | REXLOX.eyeL | 270 | 270 | 0.108 | AYAH.hair | 2 |
| S07-07 | landmark-occluded | REXLOX.mouth | 270 | 270 | 0.132 | AYAH.hair | 1 |
| S07-11 | face-margin | AYAH | 598 | 637 | -0.004 |  | 48 |
| S07-13 | face-margin | AYAH | 827 | 896 | -0.035 |  | 62 |
| S07-13 | landmark-under-caption | AYAH.mouth | 833 | 838 | 0.925 |  | 6 |
| S07-13 | landmark-offscreen | AYAH.mouth | 842 | 842 | 0.000 |  | 55 |
| S07-13 | landmark-under-caption | AYAH.eyeR | 843 | 896 | 0.850 |  | 54 |
| S07-13 | landmark-under-caption | AYAH.eyeL | 843 | 896 | 0.877 |  | 54 |
| S07-14 | landmark-occluded | REXLOX.eyeL | 927 | 991 | 9.234 | AYAH.head | 23 |
| S07-14 | landmark-occluded | REXLOX.mouth | 927 | 1002 | 9.046 | AYAH.head | 52 |
| S07-14 | landmark-occluded | REXLOX.eyeR | 931 | 991 | 8.942 | AYAH.head | 68 |
| S07-14 | face-turned | REXLOX | 940 | 972 | -0.942 |  | 63 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S07-06 | speaker | 181–256 | insert koran: suara Ayah off-screen |
| S07-06 | margin | 181–256 | insert koran: suara Ayah off-screen |
| S07-09 | speaker | 447–497 | insert jendela (dolly): suara Ayah off-screen |
| S07-09 | margin | 447–497 | insert jendela (dolly): suara Ayah off-screen |

**Slip kaki:**

- AYAH.R frame 178–180: 0.224
- AYAH.L frame 451–456: 0.224

**Rencana kamera director:** 14 shot karakter; 12 memakai alternatif (S07-02: kamera tertulis; S07-03: authored; S07-04: kamera tertulis; S07-05: medium 3/4 pembicara (ganti tertulis) lebar ×2 -20°; S07-07: naik 0.4; S07-08: sapu -30° naik 0.1; S07-10: sapu +30° naik 0.6; S07-11: dua bagian @648: [OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.30] → [OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.25]; S07-12: naik 0.8; S07-13: ruang kepala +11°; S07-14: lebar ×2 +20°; S07-16: naik 0.8); tidak bersih: S07-05, S07-07, S07-11, S07-13, S07-14.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.armL × REXLOX.armR (493 frame, mulai 486); AYAH.hair × REXLOX.hair (270 frame, mulai 13); AYAH.head × REXLOX.head (259 frame, mulai 438); AYAH.head × REXLOX.hair (236 frame, mulai 438); AYAH.torso × REXLOX.armR (232 frame, mulai 438); AYAH.hair × REXLOX.head (225 frame, mulai 123); AYAH.legL × REXLOX.legR (221 frame, mulai 940); AYAH.torso × REXLOX.torso (177 frame, mulai 12); AYAH.hair × porchRoof (174 frame, mulai 168); AYAH.armL × REXLOX.head (163 frame, mulai 918); AYAH.armL × REXLOX.torso (160 frame, mulai 921); AYAH.torso × REXLOX.head (158 frame, mulai 438) … (+20).

## S08

1215 frame, 12 shot. Pelanggaran: **17**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 1.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S08-02 | panel-body-intersect | AYAH.head | 130 | 130 | 1.000 | uiPanel | 72 |
| S08-02 | panel-body-intersect | AYAH.torso | 130 | 130 | 1.000 | uiPanel | 74 |
| S08-02 | panel-body-intersect | AYAH.armL | 136 | 136 | 1.000 | uiPanel | 279 |
| S08-04 | panel-body-intersect | AYAH.hair | 219 | 219 | 1.000 | uiPanel | 100 |
| S08-05 | landmark-occluded | AYAH.eyeL | 355 | 355 | 4.534 | uiPanel | 11 |
| S08-05 | landmark-occluded | AYAH.eyeR | 413 | 417 | 4.929 | AYAH.head | 6 |
| S08-06 | ui-over-caption |  | 430 | 437 | 1.435 |  | 8 |
| S08-10 | landmark-occluded | REXLOX.mouth | 827 | 958 | 2.583 | AYAH.head | 132 |
| S08-10 | landmark-occluded | REXLOX.eyeL | 828 | 832 | 2.573 | AYAH.head | 131 |
| S08-10 | landmark-occluded | REXLOX.eyeR | 830 | 834 | 2.633 | AYAH.head | 129 |
| S08-10 | face-turned | REXLOX | 841 | 845 | 0.143 |  | 6 |
| S08-11 | landmark-occluded | AYAH.eyeR | 1048 | 1051 | 3.472 | AYAH.head | 4 |
| S08-11 | landmark-occluded | AYAH.mouth | 1049 | 1051 | 3.494 | AYAH.head | 3 |
| S08-11 | landmark-occluded | AYAH.eyeL | 1050 | 1051 | 3.462 | AYAH.head | 2 |
| S08-12 | landmark-occluded | REXLOX.eyeL | 1077 | 1083 | 7.207 | AYAH.head | 12 |
| S08-12 | landmark-occluded | REXLOX.eyeR | 1080 | 1095 | 6.745 | T1Leg | 15 |
| S08-12 | landmark-occluded | REXLOX.mouth | 1080 | 1084 | 6.730 | AYAH.armL | 11 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S08-03 | speaker | 148–218 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S08-03 | margin | 148–218 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S08-06 | speaker | 428–522 | POV Ayah menilai benda: Rexlox bicara di luar fokus |
| S08-06 | margin | 428–522 | POV Ayah menilai benda: Rexlox bicara di luar fokus |

**Slip kaki:**

- AYAH.L frame 1085–1090: 0.051

**Rencana kamera director:** 10 shot karakter; 9 memakai alternatif (S08-01: kamera tertulis; S08-02: lebar ×1.3; S08-04: lebar ×1.3 -14°; S08-05: dua bagian @352: [medium 3/4 pembicara (ganti tertulis) lebar ×1.3] → [tertulis lebar ×1.25]; S08-07: geser +22°; S08-08: sapu -30° naik 0.1; S08-10: medium bersih (ganti OTS) lebar ×2 +20°; S08-11: lebar ×1.6 -14°; S08-12: tertulis geser -14°); tidak bersih: S08-05, S08-10, S08-11, S08-12.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.hair × T1Top (1085 frame, mulai 0); REXLOX.hair × T1Leg (904 frame, mulai 0); REXLOX.head × T1Leg (903 frame, mulai 0); REXLOX.torso × T1Leg (886 frame, mulai 0); REXLOX.legR × T1Leg (725 frame, mulai 0); AYAH.hair × T1Top (571 frame, mulai 642); REXLOX.legL × obby3 (536 frame, mulai 0); REXLOX.torso × obby3 (534 frame, mulai 0); REXLOX.legR × obby3 (533 frame, mulai 0); AYAH.torso × T1Leg (527 frame, mulai 676); REXLOX.armR × obby3 (444 frame, mulai 0); AYAH.armR × T1Leg (420 frame, mulai 676) … (+49).

## S09

1418 frame, 21 shot. Pelanggaran: **21**. Kontak: 4/4 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 8.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S09-02 | landmark-occluded | REXLOX.eyeR | 60 | 60 | 1.397 | plankLeg | 33 |
| S09-02 | landmark-occluded | REXLOX.eyeL | 60 | 114 | 2.268 | broomBody | 34 |
| S09-02 | landmark-occluded | REXLOX.mouth | 60 | 60 | 1.481 | plankLeg | 34 |
| S09-02 | landmark-under-caption | REXLOX.mouth | 60 | 114 | 0.920 |  | 34 |
| S09-02 | face-turned | REXLOX | 61 | 61 | -0.202 |  | 4 |
| S09-02 | landmark-offscreen | REXLOX.eyeR | 61 | 61 | 0.000 |  | 4 |
| S09-02 | landmark-offscreen | REXLOX.eyeL | 61 | 61 | 0.000 |  | 5 |
| S09-02 | landmark-offscreen | REXLOX.mouth | 61 | 61 | 0.000 |  | 5 |
| S09-02 | face-margin | REXLOX | 61 | 61 | -0.109 |  | 4 |
| S09-02 | landmark-under-caption | REXLOX.eyeR | 82 | 87 | 0.889 |  | 33 |
| S09-02 | landmark-under-caption | REXLOX.eyeL | 83 | 114 | 0.863 |  | 32 |
| S09-03 | landmark-occluded | REXLOX.eyeR | 115 | 133 | 0.905 | gatePostS | 31 |
| S09-03 | landmark-occluded | REXLOX.eyeL | 115 | 131 | 0.938 | gatePostS | 31 |
| S09-03 | landmark-occluded | REXLOX.mouth | 115 | 131 | 0.945 | gatePostS | 31 |
| S09-09 | face-turned | AYAH | 549 | 549 | -0.917 |  | 11 |
| S09-09 | landmark-occluded | AYAH.mouth | 549 | 559 | 4.795 | AYAH.armR | 5 |
| S09-09 | landmark-occluded | AYAH.eyeR | 559 | 559 | 4.833 | AYAH.armR | 1 |
| S09-09 | landmark-occluded | AYAH.eyeL | 559 | 559 | 4.929 | AYAH.armR | 1 |
| S09-11 | ots-shoulder-not-edge | AYAH | 702 | 703 | 0.066 |  | 2 |
| S09-18 | face-turned | AYAH | 1164 | 1166 | -0.939 |  | 9 |
| S09-18 | landmark-occluded | AYAH.mouth | 1164 | 1167 | 6.908 | AYAH.torso | 4 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S09-06 | speaker | 310–379 | insert beban/goyangan meja: suara Ayah off-screen |
| S09-06 | margin | 310–379 | insert beban/goyangan meja: suara Ayah off-screen |
| S09-12 | speaker | 766–843 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S09-12 | margin | 766–843 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S09-15 | speaker | 947–1036 | POV ke rumah (lensa panjang): suara Ayah off-screen |
| S09-15 | margin | 947–1036 | POV ke rumah (lensa panjang): suara Ayah off-screen |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| jembatan-tangan-1 | 473 | 0.034 | lulus |
| jembatan-tangan-2 | 507 | 0.004 | lulus |
| jembatan-tangan-3 | 517 | 0.091 | lulus |
| reset-tombol | 1239 | 0.034 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 1239 | tombol RESET tertekan → hitung mundur | reset-tombol | 0 | lulus |

**Slip kaki:**

- AYAH.L frame 65–67: 0.054
- REXLOX.R frame 165–173: 0.112
- REXLOX.L frame 165–186: 0.075
- REXLOX.L frame 393–412: 0.371
- REXLOX.R frame 393–416: 0.165
- REXLOX.R frame 419–433: 0.193
- REXLOX.L frame 422–447: 0.376
- REXLOX.R frame 692–702: 0.214

**Rencana kamera director:** 16 shot karakter; 13 memakai alternatif (S09-01: kamera tertulis; S09-02: medium 3/4 pembicara (ganti tertulis) sapu -39° naik 0.6; S09-03: medium 3/4 pembicara (ganti tertulis) lebar ×2; S09-04: kamera tertulis; S09-05: lebar ×2; S09-08: kamera tertulis; S09-09: tinggi lebar +17°; S09-11: dua bagian @699: [medium bersih (ganti OTS) sapu -39° naik 0.1] → [OTS bahu AYAH mundur 1.6 offset 0.7 naik 0 lensa 34° pan 0.28]; S09-13: naik 0.4; S09-14: sapu -39° naik 0.1; S09-18: dua bagian @1198: [lebar ×1.6 +14°] → [lebar ×2 +20°]; S09-20: kamera tertulis; S09-21: kamera tertulis); tidak bersih: S09-02, S09-03, S09-09, S09-11, S09-18.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.head × postSign (725 frame, mulai 693); AYAH.torso × postTop (724 frame, mulai 694); AYAH.hair × postSign (690 frame, mulai 692); AYAH.legR × postTop (656 frame, mulai 689); REXLOX.legL × obby4 (649 frame, mulai 769); REXLOX.legR × obby4 (648 frame, mulai 770); REXLOX.torso × obby1 (594 frame, mulai 61); REXLOX.legL × obby1 (545 frame, mulai 63); REXLOX.armR × obby1 (480 frame, mulai 89); REXLOX.legR × obby1 (477 frame, mulai 198); AYAH.legR × plankTop (467 frame, mulai 37); AYAH.legL × plankTop (427 frame, mulai 37) … (+62).

## S10

1832 frame, 19 shot. Pelanggaran: **20**. Kontak: 1/1 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 1.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S10-02 | face-margin | REXLOX | 56 | 61 | -0.051 |  | 11 |
| S10-03 | face-turned | REXLOX | 147 | 152 | -0.075 |  | 8 |
| S10-04 | landmark-occluded | AYAH.eyeR | 197 | 267 | 4.533 | AYAH.hair | 13 |
| S10-04 | landmark-occluded | AYAH.eyeL | 197 | 267 | 4.342 | AYAH.hair | 19 |
| S10-04 | landmark-occluded | AYAH.mouth | 197 | 267 | 4.526 | AYAH.head | 16 |
| S10-06 | landmark-occluded | AYAH.eyeR | 436 | 578 | 3.640 | AYAH.head | 143 |
| S10-06 | landmark-occluded | AYAH.eyeL | 436 | 578 | 3.619 | AYAH.head | 142 |
| S10-06 | landmark-occluded | AYAH.mouth | 436 | 578 | 3.641 | AYAH.head | 143 |
| S10-07 | landmark-occluded | REXLOX.eyeL | 587 | 705 | 4.087 | AYAH.head | 84 |
| S10-08 | landmark-occluded | AYAH.eyeR | 729 | 830 | 4.307 | AYAH.head | 114 |
| S10-08 | landmark-occluded | AYAH.eyeL | 729 | 830 | 4.480 | AYAH.head | 54 |
| S10-08 | landmark-occluded | AYAH.mouth | 729 | 841 | 4.213 | AYAH.armL | 114 |
| S10-08 | face-turned | AYAH | 789 | 830 | 0.149 |  | 54 |
| S10-09 | face-turned | REXLOX | 853 | 858 | -0.970 |  | 39 |
| S10-09 | landmark-occluded | REXLOX.eyeR | 956 | 990 | 2.254 | AYAH.head | 37 |
| S10-09 | landmark-occluded | REXLOX.mouth | 967 | 991 | 2.242 | AYAH.head | 27 |
| S10-09 | landmark-occluded | REXLOX.eyeL | 974 | 991 | 2.195 | AYAH.head | 19 |
| S10-14 | face-turned | IBU | 1384 | 1402 | -0.395 |  | 36 |
| S10-14 | landmark-occluded | IBU.mouth | 1411 | 1411 | 7.548 | AYAH.armL | 9 |
| S10-14 | landmark-occluded | IBU.eyeL | 1416 | 1416 | 7.773 | AYAH.armL | 4 |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| tangan-di-bahu | 769 | 0.023 | lulus |

**Slip kaki:**

- IBU.R frame 1338–1346: 0.067

**Rencana kamera director:** 19 shot karakter; 18 memakai alternatif (S10-01: kamera tertulis; S10-02: tinggi lebar -17°; S10-03: medium 3/4 pembicara (ganti tertulis) sapu -39° naik 0.6; S10-04: lebar ×1.6 -14°; S10-06: medium 3/4 pembicara (ganti tertulis) sapu +39° naik 0.1; S10-07: lebar ×2 -20°; S10-08: medium 3/4 pembicara (ganti tertulis) sapu +39° naik 0.1; S10-09: dua bagian @975: [medium 3/4 pembicara (ganti tertulis) sapu +39° naik 0.1] → [medium 3/4 pembicara (ganti tertulis) naik 0.8]; S10-10: sapu +30° naik 0.1; S10-11: kamera tertulis; S10-12: kamera tertulis; S10-13: kamera tertulis; S10-14: kamera tertulis; S10-15: geser -11°; S10-16: sapu -30° naik 0.1; S10-17: lebar ×1.6; S10-18: naik 0.8; S10-19: kamera tertulis); tidak bersih: S10-02, S10-03, S10-04, S10-06, S10-07, S10-08, S10-09.

**Tumpang-tindih geometri (info, bukan gagal):** DANI_C.legR × obby2 (967 frame, mulai 36); DANI_C.legL × obby2 (961 frame, mulai 36); DANI_C.torso × obby2 (955 frame, mulai 36); DANI_C.armL × obby2 (952 frame, mulai 36); AYAH.head × REXLOX.hair (846 frame, mulai 146); AYAH.head × REXLOX.head (843 frame, mulai 149); AYAH.hair × REXLOX.hair (841 frame, mulai 150); DANI_C.armR × obby2 (835 frame, mulai 36); AYAH.hair × REXLOX.head (832 frame, mulai 152); AYAH.legL × obby4 (779 frame, mulai 149); AYAH.legR × obby4 (770 frame, mulai 149); AYAH.legL × REXLOX.legL (754 frame, mulai 150) … (+226).

