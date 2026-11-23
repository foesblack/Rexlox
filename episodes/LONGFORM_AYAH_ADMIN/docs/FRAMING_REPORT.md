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

**Ukuran label panel (px @1080p, terbesar per shot UI; min 24):** S01-01 32.4, S01-02 75.4, S01-04 8.8, S01-05 28.1, S01-07 38.1.

**Shot panel admin** (sudut kamera ke normal panel terbesar, label terkecil px @1080p, porsi tombol/status tertutup terbesar, jarak kamera–panel terkecil): S01-01 34.9° · 32.4 px · 0 % · 4.13; S01-02 0.3° · 71.8 px · 0 % · 1.88.

**Rencana kamera director:** 7 shot karakter; 6 memakai alternatif (S01-03: lebar ×1.6; S01-04: kamera tertulis; S01-05: medium bersih (ganti OTS) sapu -30° naik 0.1; S01-06: lebar ×1.6; S01-08: dua bagian @515: [lebar ×1.3] → [lebar ×1.6 -14°]; S01-09: kamera tertulis); tidak bersih: —.

## S02

1457 frame, 16 shot. Pelanggaran: **50**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S02-02 | face-turned | AYAH | 89 | 165 | 0.337 |  | 77 |
| S02-02 | face-away | REXLOX | 97 | 127 | 0.150 |  | 45 |
| S02-03 | head-cut-top | AYAH | 175 | 200 | 0.019 |  | 26 |
| S02-03 | head-cut-top | REXLOX | 175 | 175 | 0.009 |  | 122 |
| S02-03 | landmark-occluded | REXLOX.eyeR | 177 | 203 | 1.706 | AYAH.head | 111 |
| S02-03 | landmark-occluded | REXLOX.mouth | 177 | 206 | 1.756 | AYAH.head | 111 |
| S02-03 | face-margin | REXLOX | 177 | 179 | -0.096 |  | 111 |
| S02-03 | landmark-occluded | REXLOX.eyeL | 190 | 206 | 1.775 | AYAH.head | 98 |
| S02-03 | ots-shoulder-area | AYAH | 200 | 291 | 0.440 |  | 97 |
| S02-04 | landmark-occluded | AYAH.eyeL | 299 | 331 | 1.489 | AYAH.head | 7 |
| S02-04 | landmark-occluded | AYAH.mouth | 299 | 319 | 1.390 | AYAH.head | 19 |
| S02-04 | landmark-under-caption | AYAH.mouth | 299 | 299 | 0.808 |  | 2 |
| S02-04 | face-margin | AYAH | 299 | 374 | -0.318 |  | 76 |
| S02-04 | landmark-offscreen | AYAH.eyeL | 303 | 303 | 0.000 |  | 27 |
| S02-04 | head-cut-top | AYAH | 304 | 324 | 0.019 |  | 22 |
| S02-04 | landmark-occluded | AYAH.eyeR | 305 | 315 | 1.750 | AYAH.head | 14 |
| S02-04 | landmark-offscreen | AYAH.mouth | 305 | 305 | 0.000 |  | 14 |
| S02-04 | listener-not-looking | REXLOX | 319 | 376 | 32 |  | 55 |
| S02-04 | face-turned | AYAH | 337 | 374 | 0.427 |  | 38 |
| S02-04 | head-cut-top | REXLOX | 386 | 386 | -0.505 |  | 3 |
| S02-04 | ots-shoulder-area | REXLOX | 386 | 388 | 0.210 |  | 3 |
| S02-06 | head-cut-top | REXLOX | 483 | 491 | 0.017 |  | 45 |
| S02-06 | head-cut-top | AYAH | 486 | 544 | 0.020 |  | 33 |
| S02-06 | face-margin | AYAH | 487 | 490 | 0.039 |  | 4 |
| S02-06 | face-turned | AYAH | 521 | 559 | 0.172 |  | 39 |
| S02-07 | head-cut-top | REXLOX | 567 | 571 | 0.013 |  | 6 |
| S02-07 | landmark-offscreen | REXLOX.eyeR | 569 | 569 | 0.000 |  | 91 |
| S02-07 | landmark-occluded | REXLOX.eyeL | 569 | 659 | 3.706 | AYAH.head | 91 |
| S02-07 | landmark-offscreen | REXLOX.mouth | 569 | 569 | 0.000 |  | 91 |
| S02-07 | face-margin | REXLOX | 569 | 569 | -0.199 |  | 91 |
| S02-08 | face-away | REXLOX | 675 | 675 | -0.142 |  | 47 |
| S02-08 | face-turned | AYAH | 682 | 682 | 0.412 |  | 3 |
| S02-08 | listener-not-looking | REXLOX | 689 | 693 | 32 |  | 33 |
| S02-09 | listener-not-looking | REXLOX | 722 | 803 | 32 |  | 82 |
| S02-10 | landmark-offscreen | REXLOX.eyeR | 812 | 812 | 0.000 |  | 129 |
| S02-10 | landmark-offscreen | REXLOX.eyeL | 812 | 812 | 0.000 |  | 129 |
| S02-10 | landmark-offscreen | REXLOX.mouth | 812 | 812 | 0.000 |  | 129 |
| S02-10 | face-margin | REXLOX | 812 | 931 | -0.253 |  | 129 |
| S02-11 | face-margin | AYAH | 958 | 1066 | -0.062 |  | 109 |
| S02-11 | listener-not-looking | REXLOX | 970 | 1071 | 32 |  | 102 |
| S02-12 | landmark-offscreen | REXLOX.eyeR | 1080 | 1080 | 0.000 |  | 64 |
| S02-12 | landmark-offscreen | REXLOX.eyeL | 1080 | 1080 | 0.000 |  | 64 |
| S02-12 | landmark-offscreen | REXLOX.mouth | 1080 | 1080 | 0.000 |  | 64 |
| S02-12 | face-margin | REXLOX | 1080 | 1143 | -0.267 |  | 64 |
| S02-12 | head-cut-top | AYAH | 1083 | 1091 | 0.013 |  | 9 |
| S02-14 | face-turned | AYAH | 1184 | 1207 | 0.329 |  | 17 |
| S02-15 | listener-not-looking | REXLOX | 1244 | 1244 | 52 |  | 90 |
| S02-16 | face-away | REXLOX | 1340 | 1351 | -0.298 |  | 13 |
| S02-16 | face-turned | AYAH | 1342 | 1345 | 0.161 |  | 104 |
| S02-16 | listener-not-looking | REXLOX | 1354 | 1357 | 27 |  | 4 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S02-09 | speaker | 722–810 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S02-09 | margin | 722–810 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |

**Rencana kamera director:** 13 shot karakter; 13 memakai alternatif (S02-01: tertulis geser -23°; S02-02: lebar ×1.3 -14°; S02-03: OTS bahu AYAH mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.32; S02-04: OTS bahu REXLOX mundur 1.6 offset 0.7 naik 0 lensa 34° pan 0.54; S02-06: lebar ×1.6 -14°; S02-07: OTS bahu AYAH mundur 3.8 offset 1.5 naik 0.25 lensa 22° pan 0.33; S02-08: naik 0.8; S02-10: OTS bahu AYAH mundur 3 offset 1.5 naik 0 lensa 26° pan 0.40; S02-11: OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.37; S02-12: OTS bahu AYAH mundur 2.2 offset 1.5 naik 0.25 lensa 30° pan 0.45; S02-14: tinggi lebar -17°; S02-15: authored; S02-16: sapu -30° naik 0.6); tidak bersih: S02-02, S02-03, S02-04, S02-06, S02-07, S02-08, S02-10, S02-11, S02-12, S02-14, S02-16.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.legL × sofaSeat (1457 frame, mulai 0); AYAH.legR × sofaSeat (1457 frame, mulai 0); REXLOX.legR × sofaSeat (1371 frame, mulai 86); REXLOX.legL × sofaSeat (1350 frame, mulai 107); IBU.torso × counter (1206 frame, mulai 0); IBU.legL × counter (1205 frame, mulai 0); IBU.legR × counter (1204 frame, mulai 0); AYAH.torso × sofaSeat (1184 frame, mulai 0); IBU.armL × counter (1171 frame, mulai 0); IBU.hair × kitchenWall (1168 frame, mulai 4); REXLOX.armR × sofaSeat (753 frame, mulai 325); IBU.armR × counter (667 frame, mulai 0) … (+15).

## S03

1235 frame, 15 shot. Pelanggaran: **27**. Kontak: 9/9 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 13.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S03-01 | panel-body-intersect | AYAH.armL | 0 | 0 | 1.000 | uiPanel | 125 |
| S03-01 | panel-body-intersect | AYAH.head | 7 | 7 | 1.000 | uiPanel | 187 |
| S03-02 | panel-body-intersect | AYAH.torso | 68 | 68 | 1.000 | uiPanel | 250 |
| S03-03 | face-away | REXLOX | 157 | 157 | -0.744 |  | 113 |
| S03-03 | panel-body-intersect | AYAH.hair | 163 | 163 | 1.000 | uiPanel | 184 |
| S03-03 | landmark-occluded | AYAH.eyeL | 249 | 249 | 3.415 | AYAH.hair | 7 |
| S03-03 | landmark-occluded | AYAH.mouth | 249 | 249 | 3.012 | AYAH.hair | 17 |
| S03-06 | face-turned | REXLOX | 536 | 543 | -0.260 |  | 8 |
| S03-06 | face-away | REXLOX | 537 | 537 | 0.106 |  | 17 |
| S03-07 | face-turned | REXLOX | 556 | 593 | -0.176 |  | 24 |
| S03-07 | head-cut-top | REXLOX | 593 | 593 | 0.018 |  | 4 |
| S03-07 | face-away | REXLOX | 593 | 599 | 0.091 |  | 7 |
| S03-07 | clearance |  | 596 | 596 | 0.139 | AYAH.armL | 2 |
| S03-07 | landmark-occluded | REXLOX.eyeR | 597 | 597 | 0.338 | AYAH.armL | 5 |
| S03-07 | landmark-occluded | REXLOX.eyeL | 597 | 597 | 0.338 | AYAH.armL | 5 |
| S03-07 | landmark-occluded | REXLOX.mouth | 597 | 597 | 0.337 | AYAH.armL | 5 |
| S03-07 | head-cut-top | AYAH | 598 | 598 | 0.017 |  | 1 |
| S03-07 | face-away | AYAH | 598 | 598 | -0.696 |  | 5 |
| S03-08 | face-away | REXLOX | 647 | 647 | -0.416 |  | 42 |
| S03-09 | face-away | REXLOX | 689 | 706 | -0.218 |  | 18 |
| S03-10 | face-away | REXLOX | 707 | 707 | -0.097 |  | 2 |
| S03-10 | face-away | AYAH | 729 | 734 | 0.146 |  | 6 |
| S03-11 | listener-not-looking | REXLOX | 815 | 831 | 51 |  | 36 |
| S03-12 | face-turned | REXLOX | 921 | 1020 | 0.218 |  | 103 |
| S03-15 | landmark-occluded | REXLOX.eyeR | 1151 | 1221 | 3.710 | gateBars | 71 |
| S03-15 | landmark-occluded | REXLOX.eyeL | 1151 | 1221 | 3.531 | gateBars | 71 |
| S03-15 | landmark-occluded | REXLOX.mouth | 1151 | 1221 | 3.623 | gateBars | 71 |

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

**Rencana kamera director:** 13 shot karakter; 13 memakai alternatif (S03-01: tertulis lebar ×1.25; S03-02: lebar ×1.6; S03-03: authored; S03-04: lebar ×2; S03-05: geser +11°; S03-06: medium 3/4 pembicara (ganti tertulis) lebar ×1.3; S03-07: dua bagian @601: [rendah -0.7 -14°] → [sapu -30° naik 0.1]; S03-08: tertulis rendah -0.8 geser -14°; S03-10: tertulis lebar ×1.5; S03-11: lebar ×1.3 +14°; S03-12: sapu +30° naik 0.1; S03-13: lebar ×1.6 +14°; S03-15: lebar ×2); tidak bersih: S03-06, S03-07, S03-08, S03-10, S03-12, S03-15.

**Tumpang-tindih geometri (info, bukan gagal):** BUDI.legR × obby0 (360 frame, mulai 875); BUDI.torso × obby0 (359 frame, mulai 876); BUDI.legL × obby0 (356 frame, mulai 879); BUDI.armR × obby0 (179 frame, mulai 887); SINTA.armL × obby1 (173 frame, mulai 913); BUDI.armL × obby0 (155 frame, mulai 935); BUDI.armR × DANI.armL (144 frame, mulai 169); SINTA.head × stairs3 (102 frame, mulai 666); SINTA.hair × stairs3 (102 frame, mulai 666); SINTA.armR × stairs4 (101 frame, mulai 667); SINTA.armR × stairs3 (92 frame, mulai 673); SINTA.head × stairs4 (84 frame, mulai 667) … (+210).

## S04

1467 frame, 18 shot. Pelanggaran: **36**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S04-01 | face-away | REXLOX | 0 | 37 | -0.244 |  | 49 |
| S04-03 | face-away | REXLOX | 73 | 108 | 0.035 |  | 36 |
| S04-04 | foreground-crowd | AYAH | 190 | 190 | 0.123 |  | 9 |
| S04-04 | ots-shoulder-area | REXLOX | 190 | 264 | 0.225 |  | 75 |
| S04-04 | landmark-occluded | AYAH.eyeR | 197 | 240 | 2.092 | AYAH.hair | 44 |
| S04-04 | ui-over-caption |  | 208 | 256 | 0.918 |  | 49 |
| S04-04 | panel-body-intersect | AYAH.head | 211 | 211 | 1.000 | uiPanel | 270 |
| S04-04 | panel-body-intersect | AYAH.torso | 213 | 213 | 1.000 | uiPanel | 470 |
| S04-04 | panel-body-intersect | AYAH.hair | 214 | 214 | 1.000 | uiPanel | 156 |
| S04-04 | panel-body-intersect | AYAH.armL | 214 | 214 | 1.000 | uiPanel | 168 |
| S04-05 | landmark-occluded | REXLOX.eyeR | 267 | 333 | 1.724 | uiPanel | 36 |
| S04-05 | face-margin | REXLOX | 267 | 320 | -0.046 |  | 67 |
| S04-05 | landmark-occluded | REXLOX.eyeL | 322 | 333 | 1.647 | uiPanel | 12 |
| S04-05 | landmark-occluded | REXLOX.mouth | 322 | 333 | 1.693 | uiPanel | 12 |
| S04-05 | ui-over-caption |  | 322 | 332 | 1.183 |  | 12 |
| S04-06 | face-turned | REXLOX | 346 | 347 | -0.565 |  | 12 |
| S04-06 | landmark-occluded | REXLOX.eyeR | 346 | 346 | 19 | giantBridge | 8 |
| S04-06 | landmark-occluded | REXLOX.eyeL | 346 | 351 | 19 | giantBridge | 8 |
| S04-06 | landmark-occluded | REXLOX.mouth | 346 | 346 | 19 | giantBridge | 11 |
| S04-08 | foreground-crowd | REXLOX | 582 | 589 | 0.340 |  | 68 |
| S04-08 | ui-over-caption |  | 582 | 586 | 0.838 |  | 11 |
| S04-08 | listener-not-looking | AYAH | 594 | 594 | 67 |  | 52 |
| S04-08 | head-cut-top | AYAH | 598 | 598 | 0.020 |  | 52 |
| S04-10 | listener-not-looking | REXLOX | 686 | 706 | 90 |  | 57 |
| S04-11 | face-away | AYAH | 773 | 783 | -0.429 |  | 20 |
| S04-12 | foreground-crowd | REXLOX | 871 | 871 | 0.124 |  | 1 |
| S04-15 | foreground-crowd | REXLOX | 1063 | 1121 | 0.183 |  | 74 |
| S04-15 | listener-not-looking | AYAH | 1075 | 1075 | 81 |  | 72 |
| S04-17 | landmark-occluded | REXLOX.eyeR | 1251 | 1251 | 1.561 | AYAH.hair | 2 |
| S04-17 | head-cut-top | AYAH | 1251 | 1251 | 0.020 |  | 61 |
| S04-17 | listener-not-looking | AYAH | 1253 | 1253 | 80 |  | 83 |
| S04-17 | head-cut-top | REXLOX | 1340 | 1340 | 0.005 |  | 2 |
| S04-18 | face-turned | AYAH | 1391 | 1438 | -0.340 |  | 48 |
| S04-18 | foreground-crowd | AYAH | 1391 | 1415 | 0.188 |  | 48 |
| S04-18 | face-away | AYAH | 1393 | 1393 | 0.117 |  | 74 |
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

**Rencana kamera director:** 13 shot karakter; 13 memakai alternatif (S04-01: tertulis geser +23°; S04-02: lebar ×1.6; S04-04: OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.16; S04-05: OTS bahu AYAH mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.37; S04-06: tertulis geser +14°; S04-07: medium 3/4 pembicara (ganti tertulis) lebar ×1.6 -14°; S04-08: lebar ×2; S04-10: tertulis geser -26° naik 0.5 lebar ×1.2; S04-12: dua bagian @864: [lebar ×1.6 -14°] → [OTS bahu AYAH mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.21]; S04-13: geser -11°; S04-15: lebar ×2; S04-17: lebar ×2 -20°; S04-18: sapu -39° naik 0.1); tidak bersih: S04-01, S04-04, S04-05, S04-06, S04-08, S04-15, S04-17, S04-18.

**Tumpang-tindih geometri (info, bukan gagal):** SINTA.legR × obby3 (785 frame, mulai 357); BUDI.armL × obby4 (704 frame, mulai 323); SINTA.armR × obby3 (652 frame, mulai 356); SINTA.torso × obby3 (367 frame, mulai 357); REXLOX.armL × SINTA.armL (206 frame, mulai 81); BUDI.armR × obby4 (176 frame, mulai 89); REXLOX.armR × SINTA.armL (77 frame, mulai 0); REXLOX.hair × SINTA.hair (26 frame, mulai 81); REXLOX.head × SINTA.armL (26 frame, mulai 82); REXLOX.armL × SINTA.torso (25 frame, mulai 85); BUDI.legR × obby4 (22 frame, mulai 26); REXLOX.hair × SINTA.head (11 frame, mulai 81) … (+15).

## S05

1448 frame, 17 shot. Pelanggaran: **65**. Kontak: 1/1 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 7.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S05-01 | panel-body-intersect | AYAH.head | 17 | 17 | 1.000 | uiPanel | 522 |
| S05-01 | landmark-offscreen | AYAH.eyeR | 45 | 45 | 0.000 |  | 20 |
| S05-01 | landmark-occluded | AYAH.eyeL | 45 | 45 | 1.572 | AYAH.hair | 20 |
| S05-01 | landmark-occluded | AYAH.mouth | 45 | 49 | 1.330 | AYAH.hair | 20 |
| S05-01 | face-margin | AYAH | 45 | 60 | -0.135 |  | 20 |
| S05-01 | ui-over-caption |  | 45 | 64 | 1.317 |  | 20 |
| S05-03 | landmark-occluded | REXLOX.eyeR | 189 | 201 | 5.097 | AYAH.head | 98 |
| S05-03 | landmark-occluded | REXLOX.eyeL | 189 | 192 | 5.134 | AYAH.head | 92 |
| S05-03 | landmark-occluded | REXLOX.mouth | 189 | 200 | 5.148 | AYAH.head | 98 |
| S05-03 | face-margin | REXLOX | 189 | 204 | -0.089 |  | 98 |
| S05-03 | foreground-crowd | REXLOX | 189 | 209 | 0.163 |  | 98 |
| S05-03 | ui-over-caption |  | 189 | 200 | 0.967 |  | 98 |
| S05-03 | landmark-offscreen | REXLOX.eyeL | 200 | 200 | 0.000 |  | 6 |
| S05-03 | ots-shoulder-area | AYAH | 203 | 278 | 0.233 |  | 84 |
| S05-03 | listener-not-looking | AYAH | 203 | 280 | 165 |  | 78 |
| S05-03 | panel-body-intersect | REXLOX.head | 204 | 204 | 1.000 | uiPanel | 100 |
| S05-03 | panel-body-intersect | REXLOX.hair | 204 | 204 | 1.000 | uiPanel | 100 |
| S05-03 | panel-body-intersect | REXLOX.armR | 206 | 206 | 1.000 | uiPanel | 115 |
| S05-03 | landmark-under-caption | REXLOX.eyeR | 207 | 213 | 0.880 |  | 80 |
| S05-04 | face-turned | REXLOX | 287 | 292 | -0.127 |  | 6 |
| S05-04 | landmark-occluded | REXLOX.eyeR | 287 | 292 | 3.347 | AYAH.torso | 6 |
| S05-04 | landmark-occluded | REXLOX.eyeL | 287 | 292 | 3.207 | AYAH.torso | 6 |
| S05-04 | landmark-occluded | REXLOX.mouth | 287 | 292 | 3.596 | AYAH.torso | 6 |
| S05-04 | landmark-under-caption | REXLOX.mouth | 287 | 287 | 0.889 |  | 6 |
| S05-04 | face-away | REXLOX | 287 | 304 | 0.140 |  | 18 |
| S05-04 | ui-over-caption |  | 287 | 317 | 0.901 |  | 60 |
| S05-04 | panel-body-intersect | AYAH.armL | 288 | 288 | 1.000 | uiPanel | 27 |
| S05-04 | panel-body-intersect | AYAH.torso | 292 | 292 | 1.000 | uiPanel | 16 |
| S05-04 | face-turned | AYAH | 317 | 358 | 0.186 |  | 54 |
| S05-06 | listener-not-looking | AYAH | 433 | 434 | 29 |  | 2 |
| S05-07 | landmark-offscreen | REXLOX.eyeR | 469 | 469 | 0.000 |  | 54 |
| S05-07 | landmark-occluded | REXLOX.eyeL | 469 | 479 | 3.584 | AYAH.head | 12 |
| S05-07 | landmark-offscreen | REXLOX.mouth | 469 | 469 | 0.000 |  | 54 |
| S05-07 | face-margin | REXLOX | 469 | 521 | -0.253 |  | 54 |
| S05-07 | head-cut-top | REXLOX | 472 | 472 | 0.008 |  | 9 |
| S05-07 | landmark-offscreen | REXLOX.eyeL | 481 | 481 | 0.000 |  | 42 |
| S05-08 | landmark-offscreen | AYAH.eyeR | 539 | 539 | 0.000 |  | 3 |
| S05-08 | landmark-occluded | AYAH.eyeL | 539 | 539 | 3.888 | AYAH.head | 8 |
| S05-08 | landmark-occluded | AYAH.mouth | 539 | 541 | 3.713 | AYAH.head | 66 |
| S05-08 | face-margin | AYAH | 539 | 540 | -0.150 |  | 66 |
| S05-08 | landmark-occluded | AYAH.eyeR | 542 | 604 | 3.524 | AYAH.head | 63 |
| S05-09 | face-away | AYAH | 616 | 762 | 0.118 |  | 147 |
| S05-09 | landmark-occluded | REXLOX.eyeR | 618 | 692 | 7.141 | AYAH.head | 75 |
| S05-09 | landmark-occluded | REXLOX.eyeL | 618 | 692 | 7.198 | AYAH.head | 75 |
| S05-09 | landmark-occluded | REXLOX.mouth | 618 | 690 | 7.365 | AYAH.torso | 75 |
| S05-09 | face-turned | REXLOX | 634 | 637 | 0.436 |  | 4 |
| S05-10 | face-away | REXLOX | 766 | 788 | 0.086 |  | 23 |
| S05-10 | face-away | AYAH | 772 | 773 | -0.260 |  | 2 |
| S05-11 | landmark-occluded | AYAH.eyeR | 841 | 921 | 4.654 | gatePostS | 41 |
| S05-11 | landmark-occluded | AYAH.eyeL | 841 | 909 | 4.780 | gatePostS | 18 |
| S05-11 | landmark-occluded | AYAH.mouth | 841 | 916 | 4.729 | gatePostS | 37 |
| S05-11 | foreground-crowd | AYAH | 841 | 843 | 0.134 |  | 9 |
| S05-11 | face-turned | AYAH | 844 | 863 | 0.443 |  | 6 |
| S05-11 | face-away | REXLOX | 844 | 844 | 0.057 |  | 1 |
| S05-12 | landmark-occluded | REXLOX.eyeR | 973 | 1016 | 4.375 | T1Leg | 44 |
| S05-12 | landmark-occluded | REXLOX.mouth | 973 | 1002 | 4.409 | T1Leg | 44 |
| S05-12 | landmark-occluded | REXLOX.eyeL | 976 | 1001 | 4.442 | T1Leg | 27 |
| S05-13 | landmark-occluded | REXLOX.eyeR | 1017 | 1017 | 12 | AYAH.head | 8 |
| S05-13 | landmark-occluded | REXLOX.mouth | 1017 | 1023 | 12 | AYAH.head | 7 |
| S05-13 | listener-not-looking | AYAH | 1025 | 1034 | 68 |  | 25 |
| S05-15 | listener-not-looking | AYAH | 1141 | 1141 | 87 |  | 78 |
| S05-16 | listener-not-looking | AYAH | 1219 | 1305 | 86 |  | 87 |
| S05-17 | face-turned | AYAH | 1332 | 1346 | 0.266 |  | 94 |
| S05-17 | landmark-occluded | AYAH.eyeL | 1332 | 1425 | 3.925 | T1Leg | 94 |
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

**Rencana kamera director:** 14 shot karakter; 14 memakai alternatif (S05-01: OTS bahu REXLOX mundur 1.6 offset 1.1 naik 0.25 lensa 34° pan 0.39; S05-03: OTS bahu AYAH mundur 3.8 offset 1.1 naik 0.25 lensa 22° pan 0.35; S05-04: kamera tertulis; S05-05: tertulis geser +7°; S05-07: OTS bahu AYAH mundur 3.8 offset 1.1 naik 0.25 lensa 22° pan 0.35; S05-08: OTS bahu REXLOX mundur 3.8 offset 1.5 naik 0.25 lensa 22° pan 0.30; S05-09: medium 3/4 pembicara (ganti tertulis) lebar ×2; S05-10: tertulis geser -26° naik 0.5 lebar ×1.2; S05-11: medium 3/4 pembicara (ganti tertulis) lebar ×2 +20°; S05-12: lebar ×1.3 -14°; S05-13: tertulis geser +23°; S05-14: kamera tertulis; S05-15: tertulis geser +14° naik 0.5 lebar ×1.2; S05-17: medium 3/4 pembicara (ganti tertulis) lebar ×2); tidak bersih: S05-01, S05-03, S05-04, S05-07, S05-08, S05-09, S05-10, S05-11, S05-12, S05-13, S05-17.

**Tumpang-tindih geometri (info, bukan gagal):** DANI_W.head × waitingRoom (992 frame, mulai 456); DANI_W.hair × waitingRoom (992 frame, mulai 456); DANI_W.torso × waitingRoom (992 frame, mulai 456); DANI_W.armL × waitingRoom (992 frame, mulai 456); DANI_W.armR × waitingRoom (992 frame, mulai 456); DANI_W.legL × waitingRoom (992 frame, mulai 456); DANI_W.legR × waitingRoom (992 frame, mulai 456); SINTA.armR × obby2 (791 frame, mulai 0); SINTA.torso × obby2 (781 frame, mulai 8); BUDI.armL × obby2 (746 frame, mulai 0); SINTA.legR × obby2 (563 frame, mulai 55); AYAH.torso × REXLOX.armL (404 frame, mulai 772) … (+180).

## S06

1182 frame, 15 shot. Pelanggaran: **9**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S06-01 | panel-body-intersect | AYAH.armL | 0 | 0 | 1.000 | uiPanel | 1182 |
| S06-01 | panel-body-intersect | AYAH.head | 18 | 18 | 1.000 | uiPanel | 384 |
| S06-01 | listener-not-looking | AYAH | 27 | 30 | 44 |  | 38 |
| S06-01 | panel-body-intersect | AYAH.torso | 43 | 43 | 1.000 | uiPanel | 543 |
| S06-04 | listener-not-looking | AYAH | 265 | 265 | 47 |  | 47 |
| S06-04 | panel-body-intersect | AYAH.hair | 271 | 271 | 1.000 | uiPanel | 28 |
| S06-06 | ui-over-caption |  | 360 | 408 | 0.864 |  | 49 |
| S06-09 | listener-not-looking | AYAH | 679 | 699 | 42 |  | 38 |
| S06-11 | ui-over-caption |  | 782 | 797 | 1.033 |  | 16 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S06-03 | speaker | 135–251 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-03 | margin | 135–251 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-10 | speaker | 727–780 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-10 | margin | 727–780 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-12 | speaker | 842–892 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S06-12 | margin | 842–892 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |

**Rencana kamera director:** 11 shot karakter; 11 memakai alternatif (S06-01: tertulis geser +26° naik 1 lebar ×1.2; S06-02: medium 3/4 pembicara (ganti tertulis) lebar ×1.3 -14°; S06-04: tertulis lebar ×1.25; S06-06: medium 3/4 pembicara (ganti tertulis) lebar ×2 +20°; S06-07: medium 3/4 pembicara (ganti tertulis) geser +11°; S06-08: tertulis geser -26° naik 0.5 lebar ×1.2; S06-09: medium 3/4 pembicara (ganti tertulis) naik 0.4; S06-11: tertulis rendah -0.4 geser -14°; S06-13: tertulis lebar ×1.25; S06-14: medium 3/4 pembicara (ganti tertulis) sapu -39° naik 0.6; S06-15: medium 3/4 pembicara (ganti tertulis) sapu +30° naik 0.6); tidak bersih: S06-06, S06-11.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.legL × obby3 (1182 frame, mulai 0); AYAH.torso × REXLOX.armL (1182 frame, mulai 0); AYAH.armR × REXLOX.torso (1182 frame, mulai 0); AYAH.armR × REXLOX.armL (1182 frame, mulai 0); AYAH.legR × REXLOX.armL (1182 frame, mulai 0); AYAH.torso × obby3 (1007 frame, mulai 0); AYAH.armR × REXLOX.head (999 frame, mulai 0); AYAH.armR × REXLOX.legL (642 frame, mulai 0); AYAH.head × REXLOX.armL (66 frame, mulai 0); AYAH.armL × obby3 (38 frame, mulai 786); AYAH.hair × REXLOX.hair (1 frame, mulai 1123).

## S07

1185 frame, 16 shot. Pelanggaran: **49**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 2.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S07-01 | face-away | REXLOX | 11 | 12 | 0.149 |  | 2 |
| S07-02 | head-cut-top | AYAH | 15 | 45 | -0.009 |  | 40 |
| S07-02 | head-cut-top | REXLOX | 15 | 52 | -0.079 |  | 40 |
| S07-02 | face-away | AYAH | 15 | 45 | 0.085 |  | 40 |
| S07-02 | face-away | REXLOX | 15 | 46 | -0.328 |  | 40 |
| S07-04 | face-away | REXLOX | 120 | 120 | 0.149 |  | 10 |
| S07-04 | face-away | AYAH | 127 | 127 | 0.149 |  | 12 |
| S07-05 | clearance |  | 139 | 139 | 0.188 | gateBars | 2 |
| S07-05 | face-away | REXLOX | 139 | 140 | 0.027 |  | 2 |
| S07-05 | face-turned | AYAH | 141 | 141 | -0.586 |  | 10 |
| S07-05 | landmark-offscreen | AYAH.eyeR | 141 | 141 | 0.000 |  | 10 |
| S07-05 | landmark-offscreen | AYAH.eyeL | 141 | 141 | 0.000 |  | 10 |
| S07-05 | landmark-offscreen | AYAH.mouth | 141 | 141 | 0.000 |  | 10 |
| S07-06 | face-away | AYAH | 181 | 181 | -0.703 |  | 75 |
| S07-07 | clearance |  | 268 | 269 | 0.111 | AYAH.hair | 13 |
| S07-07 | listener-not-looking | AYAH | 270 | 390 | 96 |  | 125 |
| S07-07 | landmark-occluded | REXLOX.mouth | 271 | 271 | 1.150 | AYAH.armR | 35 |
| S07-07 | landmark-occluded | REXLOX.eyeL | 273 | 372 | 1.351 | AYAH.armR | 32 |
| S07-07 | head-cut-top | REXLOX | 298 | 298 | 0.020 |  | 88 |
| S07-07 | face-away | AYAH | 397 | 397 | -0.678 |  | 8 |
| S07-08 | face-away | REXLOX | 433 | 443 | 0.112 |  | 11 |
| S07-08 | listener-not-looking | REXLOX | 434 | 441 | 59 |  | 13 |
| S07-08 | head-cut-top | AYAH | 439 | 440 | 0.017 |  | 2 |
| S07-09 | listener-not-looking | REXLOX | 447 | 447 | 48 |  | 44 |
| S07-09 | face-away | AYAH | 464 | 465 | -0.491 |  | 2 |
| S07-10 | face-turned | REXLOX | 499 | 514 | 0.257 |  | 82 |
| S07-10 | face-margin | REXLOX | 499 | 551 | -0.084 |  | 82 |
| S07-10 | head-cut-top | AYAH | 534 | 541 | -0.358 |  | 62 |
| S07-10 | head-cut-top | REXLOX | 579 | 579 | 0.020 |  | 17 |
| S07-11 | face-margin | AYAH | 598 | 609 | -0.037 |  | 98 |
| S07-11 | face-turned | AYAH | 599 | 622 | 0.225 |  | 91 |
| S07-11 | listener-not-looking | REXLOX | 610 | 610 | 35 |  | 83 |
| S07-12 | head-cut-top | REXLOX | 699 | 699 | -0.034 |  | 123 |
| S07-12 | head-cut-top | AYAH | 737 | 737 | -0.185 |  | 17 |
| S07-13 | face-margin | AYAH | 824 | 828 | -0.004 |  | 8 |
| S07-13 | face-turned | AYAH | 830 | 896 | -0.268 |  | 67 |
| S07-13 | face-away | AYAH | 832 | 832 | -0.181 |  | 76 |
| S07-13 | listener-not-looking | REXLOX | 836 | 874 | 50 |  | 9 |
| S07-13 | ots-shoulder-area | REXLOX | 882 | 883 | 0.210 |  | 2 |
| S07-14 | face-away | AYAH | 908 | 1006 | 0.023 |  | 112 |
| S07-14 | face-away | REXLOX | 908 | 923 | -0.609 |  | 112 |
| S07-14 | face-turned | REXLOX | 910 | 949 | -0.991 |  | 93 |
| S07-14 | landmark-occluded | REXLOX.eyeL | 931 | 939 | 5.800 | AYAH.head | 5 |
| S07-14 | landmark-occluded | REXLOX.mouth | 931 | 932 | 5.692 | AYAH.torso | 3 |
| S07-14 | landmark-occluded | REXLOX.eyeR | 943 | 947 | 5.545 | AYAH.head | 5 |
| S07-15 | face-away | AYAH | 1031 | 1031 | -0.105 |  | 23 |
| S07-15 | head-cut-top | REXLOX | 1034 | 1034 | 0.020 |  | 20 |
| S07-16 | listener-not-looking | REXLOX | 1079 | 1160 | 57 |  | 82 |
| S07-16 | face-away | REXLOX | 1161 | 1161 | -0.161 |  | 24 |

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

**Rencana kamera director:** 14 shot karakter; 14 memakai alternatif (S07-01: sapu -39° naik 0.1; S07-02: tertulis geser -26° naik 1 lebar ×1.2; S07-03: authored; S07-04: tertulis geser -26° naik 0.5 lebar ×1.2; S07-05: medium 3/4 pembicara (ganti tertulis) sapu -30° naik 0.1; S07-07: ruang kepala +11°; S07-08: sapu -30° naik 0.1; S07-10: OTS bahu AYAH mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.38; S07-11: OTS bahu REXLOX mundur 2.2 offset 1.5 naik 0.25 lensa 30° pan 0.30; S07-12: ruang kepala +11°; S07-13: OTS bahu REXLOX mundur 2.2 offset 1.5 naik 0.25 lensa 30° pan 0.30; S07-14: sapu -39° naik 0.1; S07-15: OTS bahu REXLOX mundur 3.8 offset 1.5 naik 0.25 lensa 22° pan 0.32; S07-16: lebar ×2 +20°); tidak bersih: S07-01, S07-02, S07-04, S07-05, S07-07, S07-08, S07-10, S07-11, S07-12, S07-13, S07-14, S07-15, S07-16.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.armL × REXLOX.armR (493 frame, mulai 486); AYAH.hair × REXLOX.hair (270 frame, mulai 13); AYAH.head × REXLOX.head (259 frame, mulai 438); AYAH.head × REXLOX.hair (236 frame, mulai 438); AYAH.torso × REXLOX.armR (232 frame, mulai 438); AYAH.hair × REXLOX.head (225 frame, mulai 123); AYAH.legL × REXLOX.legR (221 frame, mulai 940); AYAH.torso × REXLOX.torso (177 frame, mulai 12); AYAH.hair × porchRoof (174 frame, mulai 168); AYAH.armL × REXLOX.head (163 frame, mulai 918); AYAH.armL × REXLOX.torso (160 frame, mulai 921); AYAH.torso × REXLOX.head (158 frame, mulai 438) … (+20).

## S08

1215 frame, 12 shot. Pelanggaran: **44**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 1.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S08-02 | panel-body-intersect | AYAH.head | 130 | 130 | 1.000 | uiPanel | 72 |
| S08-02 | panel-body-intersect | AYAH.torso | 130 | 130 | 1.000 | uiPanel | 74 |
| S08-02 | panel-body-intersect | AYAH.armL | 136 | 136 | 1.000 | uiPanel | 279 |
| S08-04 | face-away | AYAH | 218 | 251 | 0.117 |  | 34 |
| S08-04 | panel-body-intersect | AYAH.hair | 219 | 219 | 1.000 | uiPanel | 100 |
| S08-04 | listener-not-looking | AYAH | 220 | 256 | 100 |  | 45 |
| S08-05 | face-turned | AYAH | 298 | 377 | -0.380 |  | 80 |
| S08-05 | ui-over-caption |  | 349 | 352 | 0.838 |  | 5 |
| S08-05 | landmark-occluded | AYAH.mouth | 351 | 352 | 3.360 | uiPanel | 37 |
| S08-05 | landmark-occluded | AYAH.eyeR | 352 | 352 | 3.069 | uiPanel | 30 |
| S08-05 | landmark-occluded | AYAH.eyeL | 352 | 352 | 3.784 | uiPanel | 54 |
| S08-05 | face-away | AYAH | 354 | 358 | 0.147 |  | 74 |
| S08-05 | listener-not-looking | REXLOX | 414 | 416 | 32 |  | 5 |
| S08-06 | face-away | AYAH | 428 | 521 | -0.743 |  | 94 |
| S08-06 | ui-over-caption |  | 430 | 437 | 1.435 |  | 8 |
| S08-06 | face-away | REXLOX | 437 | 437 | -0.076 |  | 85 |
| S08-06 | listener-not-looking | AYAH | 442 | 445 | 35 |  | 14 |
| S08-07 | clearance |  | 522 | 528 | 0.003 | T1Top | 14 |
| S08-07 | landmark-occluded | AYAH.eyeL | 524 | 534 | 2.218 | T1Leg | 12 |
| S08-07 | face-margin | AYAH | 534 | 534 | 0.045 |  | 2 |
| S08-07 | listener-not-looking | REXLOX | 536 | 583 | 108 |  | 57 |
| S08-08 | face-turned | REXLOX | 631 | 635 | 0.365 |  | 7 |
| S08-08 | listener-not-looking | AYAH | 678 | 678 | 55 |  | 52 |
| S08-09 | face-away | REXLOX | 783 | 797 | 0.010 |  | 32 |
| S08-10 | head-cut-top | AYAH | 817 | 817 | 0.012 |  | 205 |
| S08-10 | face-turned | REXLOX | 819 | 845 | -0.500 |  | 105 |
| S08-10 | landmark-occluded | REXLOX.eyeR | 819 | 820 | 2.452 | T1Leg | 123 |
| S08-10 | landmark-occluded | REXLOX.mouth | 819 | 820 | 2.566 | T1Leg | 134 |
| S08-10 | landmark-occluded | REXLOX.eyeL | 829 | 933 | 3.086 | AYAH.head | 130 |
| S08-10 | face-away | REXLOX | 829 | 829 | 0.143 |  | 16 |
| S08-10 | listener-not-looking | AYAH | 831 | 837 | 130 |  | 133 |
| S08-10 | head-cut-top | REXLOX | 908 | 908 | 0.020 |  | 26 |
| S08-11 | face-away | REXLOX | 1037 | 1046 | 0.147 |  | 10 |
| S08-11 | listener-not-looking | REXLOX | 1047 | 1051 | 137 |  | 17 |
| S08-11 | landmark-occluded | AYAH.eyeR | 1048 | 1051 | 3.472 | AYAH.head | 4 |
| S08-11 | landmark-occluded | AYAH.mouth | 1049 | 1051 | 3.494 | AYAH.head | 3 |
| S08-11 | face-turned | AYAH | 1050 | 1051 | 0.201 |  | 2 |
| S08-11 | landmark-occluded | AYAH.eyeL | 1050 | 1051 | 3.462 | AYAH.head | 2 |
| S08-12 | face-away | AYAH | 1070 | 1072 | -0.234 |  | 26 |
| S08-12 | face-turned | REXLOX | 1072 | 1095 | 0.286 |  | 18 |
| S08-12 | landmark-occluded | REXLOX.eyeL | 1077 | 1083 | 6.953 | AYAH.armL | 12 |
| S08-12 | landmark-occluded | REXLOX.eyeR | 1080 | 1095 | 6.843 | T1Leg | 15 |
| S08-12 | landmark-occluded | REXLOX.mouth | 1080 | 1084 | 6.824 | AYAH.armL | 10 |
| S08-12 | listener-not-looking | AYAH | 1084 | 1084 | 120 |  | 12 |

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S08-03 | speaker | 148–218 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S08-03 | margin | 148–218 | insert UI terbaca saat kalimat: pembicara off-screen (voice-over); wajahnya terbaca di shot sebelum dan sesudah |
| S08-06 | speaker | 428–522 | POV Ayah menilai benda: Rexlox bicara di luar fokus |
| S08-06 | margin | 428–522 | POV Ayah menilai benda: Rexlox bicara di luar fokus |

**Slip kaki:**

- AYAH.L frame 1085–1090: 0.051

**Rencana kamera director:** 10 shot karakter; 10 memakai alternatif (S08-01: tertulis geser +23°; S08-02: lebar ×1.6; S08-04: lebar ×1.6 -14°; S08-05: medium 3/4 pembicara (ganti tertulis) sapu +39° naik 0.1; S08-07: dua bagian @561: [OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.23] → [lebar ×1.3 -14°]; S08-08: dua bagian @668: [lebar ×2 -20°] → [lebar ×1.6]; S08-09: rendah -0.35 -14°; S08-10: medium bersih (ganti OTS) lebar ×2 -20°; S08-11: lebar ×1.6 -14°; S08-12: tertulis rendah -0.8 geser -14°); tidak bersih: S08-04, S08-05, S08-07, S08-08, S08-09, S08-10, S08-11, S08-12.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.hair × T1Top (1085 frame, mulai 0); REXLOX.hair × T1Leg (904 frame, mulai 0); REXLOX.head × T1Leg (903 frame, mulai 0); REXLOX.torso × T1Leg (886 frame, mulai 0); REXLOX.legR × T1Leg (725 frame, mulai 0); AYAH.hair × T1Top (571 frame, mulai 642); REXLOX.legL × obby3 (536 frame, mulai 0); REXLOX.torso × obby3 (534 frame, mulai 0); REXLOX.legR × obby3 (533 frame, mulai 0); AYAH.torso × T1Leg (527 frame, mulai 676); REXLOX.armR × obby3 (444 frame, mulai 0); AYAH.armR × T1Leg (420 frame, mulai 676) … (+49).

## S09

1418 frame, 21 shot. Pelanggaran: **43**. Kontak: 4/4 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 8.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S09-01 | face-away | AYAH | 30 | 30 | -0.682 |  | 28 |
| S09-01 | face-away | REXLOX | 31 | 31 | -0.927 |  | 27 |
| S09-02 | face-turned | REXLOX | 60 | 61 | -0.108 |  | 6 |
| S09-02 | landmark-occluded | REXLOX.eyeR | 60 | 60 | 1.354 | plankLeg | 35 |
| S09-02 | landmark-occluded | REXLOX.eyeL | 60 | 114 | 1.505 | broomBody | 35 |
| S09-02 | landmark-occluded | REXLOX.mouth | 60 | 60 | 1.427 | plankLeg | 36 |
| S09-02 | landmark-offscreen | REXLOX.eyeR | 61 | 61 | 0.000 |  | 3 |
| S09-02 | landmark-offscreen | REXLOX.eyeL | 61 | 61 | 0.000 |  | 4 |
| S09-02 | landmark-offscreen | REXLOX.mouth | 61 | 61 | 0.000 |  | 5 |
| S09-02 | face-margin | REXLOX | 61 | 61 | -0.170 |  | 5 |
| S09-02 | face-away | REXLOX | 61 | 63 | -0.001 |  | 3 |
| S09-02 | landmark-under-caption | REXLOX.eyeR | 64 | 64 | 0.920 |  | 33 |
| S09-02 | head-cut-top | AYAH | 64 | 66 | 0.015 |  | 4 |
| S09-02 | head-cut-top | REXLOX | 64 | 64 | 0.008 |  | 7 |
| S09-02 | face-away | AYAH | 65 | 66 | -0.589 |  | 50 |
| S09-02 | landmark-under-caption | REXLOX.mouth | 82 | 87 | 0.885 |  | 33 |
| S09-02 | landmark-under-caption | REXLOX.eyeL | 84 | 87 | 0.812 |  | 28 |
| S09-03 | landmark-occluded | REXLOX.eyeR | 115 | 140 | 0.838 | gateBars | 31 |
| S09-03 | landmark-occluded | REXLOX.eyeL | 115 | 140 | 0.842 | gateBars | 31 |
| S09-03 | landmark-occluded | REXLOX.mouth | 115 | 140 | 0.845 | gateBars | 31 |
| S09-03 | face-away | AYAH | 115 | 115 | -0.888 |  | 45 |
| S09-03 | clearance |  | 141 | 141 | 0.246 | gateBars | 19 |
| S09-05 | face-away | REXLOX | 248 | 254 | -0.703 |  | 62 |
| S09-05 | listener-not-looking | REXLOX | 262 | 292 | 98 |  | 48 |
| S09-05 | face-turned | AYAH | 304 | 309 | 0.415 |  | 6 |
| S09-06 | face-away | AYAH | 310 | 323 | -0.207 |  | 69 |
| S09-06 | listener-not-looking | REXLOX | 310 | 327 | 96 |  | 35 |
| S09-08 | face-away | AYAH | 478 | 478 | 0.146 |  | 69 |
| S09-08 | head-cut-top | AYAH | 500 | 500 | 0.018 |  | 27 |
| S09-09 | face-away | AYAH | 547 | 558 | -0.434 |  | 13 |
| S09-09 | face-turned | AYAH | 549 | 549 | -0.652 |  | 12 |
| S09-09 | landmark-occluded | AYAH.eyeR | 549 | 560 | 4.644 | AYAH.armR | 6 |
| S09-09 | landmark-occluded | AYAH.mouth | 549 | 560 | 4.398 | AYAH.armR | 6 |
| S09-09 | landmark-occluded | AYAH.eyeL | 553 | 555 | 4.885 | plankLeg | 3 |
| S09-09 | listener-not-looking | REXLOX | 561 | 561 | 59 |  | 45 |
| S09-11 | face-away | REXLOX | 632 | 640 | 0.001 |  | 29 |
| S09-11 | face-turned | REXLOX | 634 | 658 | -0.208 |  | 27 |
| S09-13 | listener-not-looking | AYAH | 857 | 857 | 90 |  | 38 |
| S09-14 | face-away | AYAH | 901 | 922 | 0.048 |  | 22 |
| S09-14 | face-turned | AYAH | 903 | 919 | -0.039 |  | 22 |
| S09-18 | face-away | AYAH | 1162 | 1172 | 0.020 |  | 11 |
| S09-18 | face-turned | AYAH | 1164 | 1166 | -0.939 |  | 11 |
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

**Rencana kamera director:** 16 shot karakter; 16 memakai alternatif (S09-01: tertulis lebar ×1.5; S09-02: medium 3/4 pembicara (ganti tertulis) sapu -39° naik 0.1; S09-03: medium 3/4 pembicara (ganti tertulis) lebar ×2 -20°; S09-04: kamera tertulis; S09-05: lebar ×2; S09-07: lebar ×1.3; S09-08: tertulis rendah -0.8 geser +14°; S09-09: tinggi lebar -17°; S09-11: medium bersih (ganti OTS) sapu +39° naik 0.6; S09-13: lebar ×1.6 -14°; S09-14: lebar ×2 -20°; S09-16: lebar ×1.6; S09-17: naik 0.8; S09-18: dua bagian @1198: [lebar ×1.6 +14°] → [lebar ×2 +20°]; S09-20: tertulis lebar ×1.25; S09-21: kamera tertulis); tidak bersih: S09-01, S09-02, S09-03, S09-05, S09-08, S09-09, S09-11, S09-14, S09-18.

**Tumpang-tindih geometri (info, bukan gagal):** AYAH.head × postSign (725 frame, mulai 693); AYAH.torso × postTop (724 frame, mulai 694); AYAH.hair × postSign (690 frame, mulai 692); AYAH.legR × postTop (656 frame, mulai 689); REXLOX.legL × obby4 (649 frame, mulai 769); REXLOX.legR × obby4 (648 frame, mulai 770); REXLOX.torso × obby1 (594 frame, mulai 61); REXLOX.legL × obby1 (545 frame, mulai 63); REXLOX.armR × obby1 (480 frame, mulai 89); REXLOX.legR × obby1 (477 frame, mulai 198); AYAH.legR × plankTop (467 frame, mulai 37); AYAH.legL × plankTop (427 frame, mulai 37) … (+62).

## S10

1832 frame, 19 shot. Pelanggaran: **53**. Kontak: 1/1 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 1.

| Shot | Aturan | Siapa | Frame pertama | Frame terburuk | Nilai terburuk | Penghalang | Jumlah frame |
|---|---|---|---|---|---|---|---|
| S10-02 | landmark-occluded | REXLOX.eyeL | 56 | 67 | 7.690 | AYAH.armL | 12 |
| S10-03 | face-turned | REXLOX | 147 | 154 | -0.468 |  | 8 |
| S10-03 | face-away | REXLOX | 147 | 147 | -0.082 |  | 8 |
| S10-03 | landmark-occluded | REXLOX.mouth | 152 | 152 | 12 | AYAH.armL | 3 |
| S10-03 | landmark-occluded | REXLOX.eyeR | 154 | 154 | 13 | AYAH.armL | 1 |
| S10-03 | listener-not-looking | AYAH | 155 | 163 | 67 |  | 12 |
| S10-04 | landmark-occluded | AYAH.eyeR | 197 | 267 | 3.224 | AYAH.head | 47 |
| S10-04 | landmark-occluded | AYAH.eyeL | 197 | 263 | 3.235 | AYAH.head | 67 |
| S10-04 | landmark-occluded | AYAH.mouth | 197 | 267 | 3.252 | AYAH.head | 71 |
| S10-04 | face-turned | AYAH | 203 | 257 | 0.362 |  | 58 |
| S10-04 | face-away | REXLOX | 206 | 206 | 0.124 |  | 64 |
| S10-04 | listener-not-looking | REXLOX | 209 | 209 | 123 |  | 61 |
| S10-04 | head-cut-top | REXLOX | 241 | 241 | 0.020 |  | 22 |
| S10-05 | listener-not-looking | AYAH | 290 | 304 | 69 |  | 138 |
| S10-06 | face-turned | AYAH | 436 | 458 | 0.254 |  | 143 |
| S10-06 | landmark-occluded | AYAH.eyeR | 436 | 578 | 3.640 | AYAH.head | 143 |
| S10-06 | landmark-occluded | AYAH.eyeL | 436 | 578 | 3.619 | AYAH.head | 142 |
| S10-06 | landmark-occluded | AYAH.mouth | 436 | 578 | 3.641 | AYAH.head | 143 |
| S10-06 | listener-not-looking | REXLOX | 448 | 578 | 82 |  | 131 |
| S10-06 | face-away | REXLOX | 451 | 451 | 0.143 |  | 128 |
| S10-07 | face-away | AYAH | 585 | 603 | -0.269 |  | 142 |
| S10-07 | landmark-occluded | REXLOX.eyeL | 587 | 705 | 4.087 | AYAH.head | 84 |
| S10-07 | listener-not-looking | AYAH | 599 | 599 | 67 |  | 122 |
| S10-08 | face-turned | AYAH | 729 | 830 | 0.298 |  | 112 |
| S10-08 | landmark-occluded | AYAH.eyeR | 729 | 837 | 3.818 | AYAH.head | 114 |
| S10-08 | landmark-occluded | AYAH.eyeL | 729 | 772 | 4.169 | AYAH.head | 56 |
| S10-08 | landmark-occluded | AYAH.mouth | 729 | 810 | 3.972 | AYAH.head | 114 |
| S10-08 | face-away | REXLOX | 741 | 741 | 0.141 |  | 101 |
| S10-08 | listener-not-looking | REXLOX | 741 | 741 | 66 |  | 104 |
| S10-09 | face-away | REXLOX | 851 | 872 | -0.549 |  | 22 |
| S10-09 | face-turned | REXLOX | 853 | 858 | -0.950 |  | 20 |
| S10-09 | listener-not-looking | AYAH | 865 | 985 | 145 |  | 71 |
| S10-09 | foreground-crowd | REXLOX | 930 | 931 | 0.129 |  | 2 |
| S10-09 | head-cut-top | AYAH | 949 | 949 | 0.013 |  | 54 |
| S10-09 | head-cut-top | REXLOX | 950 | 955 | 0.020 |  | 37 |
| S10-09 | landmark-occluded | REXLOX.eyeR | 956 | 1002 | 0.554 | AYAH.hair | 47 |
| S10-09 | landmark-occluded | REXLOX.mouth | 967 | 1002 | 0.530 | AYAH.hair | 36 |
| S10-09 | landmark-occluded | REXLOX.eyeL | 974 | 1002 | 0.483 | AYAH.hair | 29 |
| S10-10 | face-away | AYAH | 1099 | 1100 | -0.602 |  | 2 |
| S10-10 | foreground-crowd | AYAH | 1108 | 1134 | 0.205 |  | 47 |
| S10-12 | face-away | REXLOX | 1249 | 1249 | 0.148 |  | 30 |
| S10-14 | face-turned | IBU | 1337 | 1402 | -0.640 |  | 83 |
| S10-14 | face-margin | IBU | 1337 | 1350 | 0.006 |  | 26 |
| S10-14 | face-away | IBU | 1373 | 1375 | 0.091 |  | 63 |
| S10-14 | landmark-occluded | IBU.mouth | 1402 | 1402 | 7.153 | AYAH.armL | 1 |
| S10-15 | head-cut-top | IBU | 1436 | 1443 | -0.542 |  | 9 |
| S10-16 | landmark-occluded | IBU.eyeR | 1527 | 1598 | 0.768 | wallBack | 72 |
| S10-16 | landmark-occluded | IBU.eyeL | 1527 | 1598 | 0.740 | wallBack | 72 |
| S10-16 | landmark-occluded | IBU.mouth | 1527 | 1598 | 0.758 | wallBack | 72 |
| S10-16 | face-margin | IBU | 1527 | 1598 | 0.004 |  | 72 |
| S10-16 | head-cut-top | REXLOX | 1543 | 1543 | -0.191 |  | 2 |
| S10-18 | landmark-occluded | REXLOX.eyeL | 1741 | 1770 | 2.443 | AYAH.hair | 30 |
| S10-18 | face-margin | REXLOX | 1742 | 1770 | 0.040 |  | 29 |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| tangan-di-bahu | 769 | 0.023 | lulus |

**Slip kaki:**

- IBU.R frame 1338–1346: 0.067

**Rencana kamera director:** 19 shot karakter; 19 memakai alternatif (S10-01: kamera tertulis; S10-02: lebar ×2 -20°; S10-03: dua bagian @151: [tertulis geser -26° naik 1 lebar ×1.2] → [tertulis lebar ×1.25]; S10-04: sapu +39° naik 0.1; S10-05: geser +22°; S10-06: medium 3/4 pembicara (ganti tertulis) sapu +39° naik 0.1; S10-07: lebar ×2 -20°; S10-08: medium 3/4 pembicara (ganti tertulis) sapu +30° naik 0.1; S10-09: medium 3/4 pembicara (ganti tertulis) geser -22°; S10-10: sapu +39° naik 0.6; S10-11: kamera tertulis; S10-12: tertulis geser -26° naik 0.5 lebar ×1.2; S10-13: kamera tertulis; S10-14: tertulis geser +14°; S10-15: OTS bahu IBU mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.30; S10-16: OTS bahu REXLOX mundur 2.2 offset 1.5 naik 0.25 lensa 30° pan 0.29; S10-17: lebar ×1.6 -14°; S10-18: OTS bahu IBU mundur 1.6 offset 1.5 naik 0.25 lensa 34° pan 0.32; S10-19: tertulis lebar ×1.5); tidak bersih: S10-02, S10-03, S10-04, S10-06, S10-07, S10-08, S10-09, S10-10, S10-12, S10-15, S10-16, S10-18.

**Tumpang-tindih geometri (info, bukan gagal):** DANI_C.legR × obby2 (967 frame, mulai 36); DANI_C.legL × obby2 (961 frame, mulai 36); DANI_C.torso × obby2 (955 frame, mulai 36); DANI_C.armL × obby2 (952 frame, mulai 36); AYAH.head × REXLOX.hair (846 frame, mulai 146); AYAH.head × REXLOX.head (843 frame, mulai 149); AYAH.hair × REXLOX.hair (841 frame, mulai 150); DANI_C.armR × obby2 (835 frame, mulai 36); AYAH.hair × REXLOX.head (832 frame, mulai 152); AYAH.legL × obby4 (779 frame, mulai 149); AYAH.legR × obby4 (770 frame, mulai 149); AYAH.legL × REXLOX.legL (754 frame, mulai 150) … (+226).

