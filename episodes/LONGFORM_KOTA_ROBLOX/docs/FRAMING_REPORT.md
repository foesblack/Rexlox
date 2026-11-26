# Laporan pemeriksaan numerik — framing, occlusion, kontak, state

Dibuat oleh `node scripts/check-framing.mjs` (tanpa render). Kamera yang diuji = kamera final composition (director → clearance → spring arm → shake) pada **setiap frame**. Ambang: margin wajah 5 % samping / 6 % atas, clearance kamera 0,25 lebar kepala, bahu OTS ≤ 20 % di tepi, mata + mulut pembicara 100 % terlihat pada frame dialog, kontak ≤ 0,08, slip kaki ≤ 0,05.

Kontras UI (≥ 4,5 : 1):

| Pasangan | Teks | Latar | Rasio | Hasil |
|---|---|---|---|---|
| judul | #FFFFFF | #10233A | 15.87 | lulus |
| teks | #FFFFFF | #0B1626 | 18.15 | lulus |
| sub | #C3D0E0 | #0B1626 | 11.6 | lulus |
| nada teal | #5EEAD4 | #0B1626 | 12.27 | lulus |
| nada gold | #FFD25A | #0B1626 | 12.63 | lulus |
| nada egg | #FFC58A | #0B1626 | 11.76 | lulus |
| nada garden | #A6E57A | #0B1626 | 12.2 | lulus |
| nada event | #E3A8FF | #0B1626 | 9.78 | lulus |
| nada red | #FF9C9C | #0B1626 | 9.06 | lulus |
| nada plain | #FFFFFF | #0B1626 | 18.15 | lulus |
| tombol teal | #0B1626 | #5EEAD4 | 12.27 | lulus |
| tombol gold | #0B1626 | #FFD25A | 12.63 | lulus |
| tombol egg | #0B1626 | #FFC58A | 11.76 | lulus |
| tombol garden | #0B1626 | #A6E57A | 12.2 | lulus |
| tombol event | #0B1626 | #E3A8FF | 9.78 | lulus |
| tombol red | #0B1626 | #FF9C9C | 9.06 | lulus |
| tombol plain | #0B1626 | #FFFFFF | 18.15 | lulus |

Uji OTS: tolak kepala/rambut Rexlox menutup Ayah = **lulus**, terima bahu bersih di tepi = **lulus**.

## S01

1079 frame, 15 shot. Pelanggaran: **0**. Kontak: 1/1 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S01-01 | speaker | 0–72 | wide pembuka: wajah kecil, geografi panggung |
| S01-01 | margin | 0–72 | wide pembuka: wajah kecil, geografi panggung |
| S01-03 | speaker | 194–223 | insert layar: Pemain Telur mulai bicara off-screen |
| S01-03 | margin | 194–223 | insert layar: Pemain Telur mulai bicara off-screen |
| S01-06 | speaker | 375–397 | insert layar: teriakan dari kerumunan off-screen |
| S01-06 | margin | 375–397 | insert layar: teriakan dari kerumunan off-screen |
| S01-10 | speaker | 595–622 | insert pilihan: kata "Nah!" off-screen |
| S01-10 | margin | 595–622 | insert pilihan: kata "Nah!" off-screen |
| S01-12 | away | 702–756 | bingkai dari punggung Rexlox: kerumunan adalah subjek, tanpa dialog |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| S01-tombol | 592 | 0.000 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 592 | SEDANG DIBAGIKAN | S01-tombol | 0 | lulus |

**Rencana kamera director:** 11 shot karakter; 10 memakai alternatif (S01-01: tertulis lebar ×1.5; S01-04: lebar ×1.3 +14°; S01-05: lebar ×1.3 +14°; S01-07: geser +11°; S01-08: sapu -30° naik 0.1; S01-09: sapu +30° naik 0.6; S01-11: naik 0.4; S01-12: kamera tertulis; S01-13: lebar ×1.3; S01-14: tertulis lebar ×1.25); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.armR × console (64 frame, mulai 466).

## S02

1724 frame, 24 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S02-01 | speaker | 0–46 | insert produk: sapaan Penjual mulai off-screen |
| S02-01 | margin | 0–46 | insert produk: sapaan Penjual mulai off-screen |
| S02-03 | speaker | 112–172 | reaksi pendengar: suara Penjual off-screen |
| S02-03 | margin | 112–172 | reaksi pendengar: suara Penjual off-screen |
| S02-03 | clearance | 112–172 | kamera di antara rak dan etalase |
| S02-05 | speaker | 204–218 | insert papan: ekor kata "Harganya?" off-screen |
| S02-05 | margin | 204–218 | insert papan: ekor kata "Harganya?" off-screen |
| S02-08 | speaker | 355–392 | insert saldo: ekor kalimat Penjual off-screen |
| S02-08 | margin | 355–392 | insert saldo: ekor kalimat Penjual off-screen |
| S02-15 | away | 870–966 | montase: Rexlox mengelilingi mobil, tanpa dialog |
| S02-23 | speaker | 1565–1594 | arah pandang: ekor kalimat Pemain B off-screen |
| S02-23 | margin | 1565–1594 | arah pandang: ekor kalimat Pemain B off-screen |

**Rencana kamera director:** 20 shot karakter; 15 memakai alternatif (S02-03: geser -22°; S02-04: lebar ×1.6; S02-06: lebar ×2; S02-09: lebar ×1.3; S02-10: lebar ×1.6; S02-12: lebar ×1.3; S02-13: lebar ×1.3 +14°; S02-14: tertulis lebar ×1.25; S02-15: tertulis naik 0.8; S02-16: tertulis lebar ×1.5; S02-17: tertulis geser +26° naik 0.5 lebar ×1.2; S02-19: lebar ×1.6; S02-21: lebar ×1.6; S02-23: kamera tertulis; S02-24: lebar ×1.6); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** PENJUAL.armL × counter (178 frame, mulai 203); REXLOX.armL × car (46 frame, mulai 908); PENJUAL.armL × priceBoard (5 frame, mulai 197); REXLOX.legL × car (5 frame, mulai 912); REXLOX.torso × car (4 frame, mulai 914).

## S03

1493 frame, 19 shot. Pelanggaran: **0**. Kontak: 1/1 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S03-01 | speaker | 39–63 | wide ruang: kalimat pertama Pengelola, geografi |
| S03-01 | margin | 39–63 | wide ruang: kalimat pertama Pengelola, geografi |
| S03-03 | speaker | 151–251 | insert dokumen: penjelasan Pengelola off-screen |
| S03-03 | margin | 151–251 | insert dokumen: penjelasan Pengelola off-screen |
| S03-06 | speaker | 409–440 | kalimat Pengelola terputus off-screen |
| S03-06 | margin | 409–440 | kalimat Pengelola terputus off-screen |
| S03-07 | speaker | 440–466 | insert transfer |
| S03-07 | margin | 440–466 | insert transfer |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| S03-bayar | 430 | 0.000 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 430 | pembayaran dikirim | S03-bayar | 0 | lulus |

**Rencana kamera director:** 15 shot karakter; 10 memakai alternatif (S03-01: kamera tertulis; S03-04: naik 0.8; S03-08: lebar ×1.3; S03-09: kamera tertulis; S03-11: lebar ×1.3; S03-12: tertulis geser +7°; S03-14: lebar ×1.3; S03-15: tertulis geser +7°; S03-16: lebar ×2; S03-19: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.legL × chairSeat (286 frame, mulai 1207); REXLOX.legR × chairSeat (286 frame, mulai 1207); REXLOX.armR × console (20 frame, mulai 417); REXLOX.armL × ADMIN_TELUR.armR (11 frame, mulai 576); REXLOX.armL × ADMIN_TELUR.torso (5 frame, mulai 582); REXLOX.armL × ADMIN_TELUR.head (2 frame, mulai 582); REXLOX.legL × ADMIN_TELUR.armR (1 frame, mulai 584); REXLOX.armL × chairSeat (1 frame, mulai 1207); REXLOX.armR × chairSeat (1 frame, mulai 1207).

## S04

1405 frame, 18 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S04-01 | speaker | 33–53 | wide geografi: kalimat pertama menunjuk gerbang |
| S04-01 | margin | 33–53 | wide geografi: kalimat pertama menunjuk gerbang |
| S04-18 | speaker | 1307–1405 | ekor kata: wide penutup |
| S04-18 | margin | 1307–1405 | ekor kata: wide penutup |

**Rencana kamera director:** 16 shot karakter; 14 memakai alternatif (S04-01: tertulis geser +7°; S04-02: lebar ×1.6; S04-03: lebar ×1.3 +14°; S04-05: geser +11°; S04-06: lebar ×1.6 +14°; S04-08: tertulis geser -14°; S04-09: lebar ×1.6 -14°; S04-10: medium 3/4 pembicara (ganti tertulis) lebar ×1.3 +14°; S04-11: geser +11°; S04-12: lebar ×1.3 +14°; S04-14: lebar ×1.6; S04-16: kamera tertulis; S04-17: naik 0.8; S04-18: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.armR × PEMAIN_KEBUN.armL (6 frame, mulai 238); REXLOX.armR × ADMIN_ACARA.torso (5 frame, mulai 572); REXLOX.armR × ADMIN_ACARA.armL (4 frame, mulai 571); REXLOX.head × ADMIN_ACARA.hair (4 frame, mulai 573); REXLOX.hair × ADMIN_ACARA.hair (4 frame, mulai 573); REXLOX.armR × ADMIN_ACARA.armR (4 frame, mulai 575); REXLOX.torso × ADMIN_ACARA.armL (3 frame, mulai 572); REXLOX.legR × ADMIN_ACARA.armL (3 frame, mulai 572); REXLOX.legR × ADMIN_ACARA.legL (3 frame, mulai 573); REXLOX.head × ADMIN_ACARA.head (3 frame, mulai 574); REXLOX.hair × ADMIN_ACARA.head (3 frame, mulai 574); REXLOX.armR × ADMIN_ACARA.head (3 frame, mulai 574) … (+8).

## S05

909 frame, 15 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S05-14 | speaker | 817–872 | ekor kalimat Pemain A, wide |
| S05-14 | margin | 817–872 | ekor kalimat Pemain A, wide |

**Rencana kamera director:** 12 shot karakter; 9 memakai alternatif (S05-01: kamera tertulis; S05-02: lebar ×1.3; S05-04: lebar ×1.3; S05-05: tertulis geser -14°; S05-07: tertulis geser +23°; S05-09: lebar ×1.3; S05-12: naik 0.8; S05-13: ruang kepala -11°; S05-14: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** PEMAIN_A.armL × PEMAIN_B.armR (3 frame, mulai 503).

## S06

1166 frame, 23 shot. Pelanggaran: **0**. Kontak: 2/2 lulus. State UI: 2/2 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S06-06 | speaker | 310–353 | suara dari panel |
| S06-06 | margin | 310–353 | suara dari panel |
| S06-07 | speaker | 353–397 | suara dari panel: wajah Rexlox yang dibaca |
| S06-07 | margin | 353–397 | suara dari panel: wajah Rexlox yang dibaca |
| S06-08 | away | 397–436 | Admin Kebun menatap konsol yang ditinggalkan, tanpa dialog |
| S06-16 | away | 790–813 | kerumunan dari sisi panggung, tanpa dialog |
| S06-19 | speaker | 954–1000 | suara melalui panel |
| S06-19 | margin | 954–1000 | suara melalui panel |
| S06-20 | speaker | 1000–1066 | suara melalui panel: wajah Rexlox yang dibaca |
| S06-20 | margin | 1000–1066 | suara melalui panel: wajah Rexlox yang dibaca |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| S06-bagi-1 | 752 | 0.000 | lulus |
| S06-bagi-2 | 1050 | 0.000 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 752 | hadiah dibagikan | S06-bagi-1 | 0 | lulus |
| 1050 | dibagikan lagi | S06-bagi-2 | 0 | lulus |

**Rencana kamera director:** 19 shot karakter; 14 memakai alternatif (S06-01: kamera tertulis; S06-03: lebar ×1.3; S06-04: geser +11°; S06-05: naik 0.4; S06-08: kamera tertulis; S06-09: tertulis geser +14° naik 1 lebar ×1.2; S06-10: lebar ×1.6 -14°; S06-13: sapu -39° naik 0.6; S06-14: naik 0.4; S06-16: tertulis geser -7°; S06-17: sisi wajah +20° lebar ×1.3; S06-18: naik 0.8; S06-21: kamera tertulis; S06-22: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.armR × console (110 frame, mulai 461); REXLOX.legR × console (9 frame, mulai 398).

## S07

1471 frame, 18 shot. Pelanggaran: **0**. Kontak: 1/1 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 0.

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| S07-global | 1420 | 0.000 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 1420 | acara global | S07-global | 0 | lulus |

**Rencana kamera director:** 17 shot karakter; 16 memakai alternatif (S07-01: tertulis geser -23°; S07-02: lebar ×1.3; S07-03: lebar ×1.3 -14°; S07-04: lebar ×1.6; S07-05: lebar ×2 +20°; S07-06: tertulis geser -14°; S07-07: kamera tertulis; S07-08: lebar ×1.3; S07-09: lebar ×1.6 -14°; S07-10: geser -11°; S07-11: lebar ×1.6; S07-13: geser +22°; S07-14: lebar ×1.3; S07-15: kamera tertulis; S07-16: geser +11°; S07-17: lebar ×1.3 +14°); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.armR × console (111 frame, mulai 1211); PEMAIN_TELUR.armL × warga (4 frame, mulai 433).

## S08

1454 frame, 21 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S08-11 | away | 785–877 | Rexlox di tepi bingkai menghadap bangku, tanpa dialog |

**Rencana kamera director:** 18 shot karakter; 18 memakai alternatif (S08-01: kamera tertulis; S08-02: tertulis geser -23°; S08-03: kamera tertulis; S08-04: lebar ×1.3; S08-06: lebar ×1.3; S08-07: kamera tertulis; S08-08: lebar ×1.6; S08-09: kamera tertulis; S08-10: lebar ×1.3; S08-11: kamera tertulis; S08-12: lebar ×1.6; S08-14: kamera tertulis; S08-15: kamera tertulis; S08-16: tertulis lebar ×1.25; S08-17: lebar ×2; S08-18: tertulis geser +7°; S08-19: lebar ×2; S08-21: lebar ×1.3); tidak bersih: —.

## S09

1237 frame, 20 shot. Pelanggaran: **0**. Kontak: 1/1 lulus. State UI: 1/1 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S09-05 | listener | 310–326 | Rexlox baru selesai melangkah dan sedang berpaling |
| S09-18 | away | 1062–1076 | sudut pandang Rexlox ke hadiah, tanpa dialog |
| S09-18 | clearance | 1062–1076 | kamera di antara tiang palang |
| S09-20 | speaker | 1177–1237 | wide penutup |
| S09-20 | margin | 1177–1237 | wide penutup |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| S09-beri | 414 | 0.000 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 414 | BERI SEMUA → TERKIRIM | S09-beri | 0 | lulus |

**Rencana kamera director:** 16 shot karakter; 15 memakai alternatif (S09-01: tertulis geser -14°; S09-03: tertulis geser +26° naik 0.5 lebar ×1.2; S09-04: lebar ×1.3; S09-05: geser +22°; S09-06: lebar ×1.6; S09-07: lebar ×1.6; S09-08: kamera tertulis; S09-10: lebar ×1.3; S09-12: lebar ×1.3; S09-13: tertulis lebar ×1.25; S09-15: tertulis geser +14° naik 0.5 lebar ×1.2; S09-16: tertulis lebar ×1.25; S09-18: tertulis naik 0.4; S09-19: lebar ×1.6 +14°; S09-20: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** PEMAIN_TERAKHIR.legR × pad4 (469 frame, mulai 357); PEMAIN_TERAKHIR.legL × pad4 (347 frame, mulai 275); REXLOX.legL × pad2 (173 frame, mulai 1064); REXLOX.legR × pad2 (154 frame, mulai 1064); PEMAIN_TERAKHIR.legL × pad2 (83 frame, mulai 140); REXLOX.legL × pad4 (31 frame, mulai 850); PEMAIN_TERAKHIR.legR × pad2 (21 frame, mulai 140); REXLOX.legL × pad0 (17 frame, mulai 968); PEMAIN_TERAKHIR.legL × pad1 (15 frame, mulai 48); PEMAIN_TERAKHIR.legR × pad1 (15 frame, mulai 48); PEMAIN_TERAKHIR.armL × barPostA (15 frame, mulai 114); REXLOX.armL × doorPostB (14 frame, mulai 803) … (+20).

## S10

1922 frame, 26 shot. Pelanggaran: **0**. Kontak: 4/4 lulus. State UI: 3/3 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S10-08 | speaker | 493–531 | insert tombol: kata "Tunggu" off-screen |
| S10-15 | speaker | 1102–1181 | reaksi pendengar: suara Admin Acara off-screen |
| S10-15 | margin | 1102–1181 | reaksi pendengar |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| S10-alih-1 | 1452 | 0.000 | lulus |
| S10-alih-2 | 1474 | 0.003 | lulus |
| S10-alih-3 | 1496 | 0.007 | lulus |
| S10-mahkota | 586 | 0.007 | lulus |

**State UI:**

| Frame | State | Kontak | Selisih | Hasil |
|---|---|---|---|---|
| 1452 | STEAL AN EGG → TIM ADMIN | S10-alih-1 | 0 | lulus |
| 1474 | GROW A GARDEN → TIM ADMIN | S10-alih-2 | 0 | lulus |
| 1496 | STEAL A BRAINROT → TIM ADMIN | S10-alih-3 | 0 | lulus |

**Rencana kamera director:** 23 shot karakter; 17 memakai alternatif (S10-02: lebar ×1.3; S10-04: lebar ×1.3; S10-06: geser +11°; S10-07: lebar ×1.6; S10-09: naik 0.8; S10-10: lebar ×1.6; S10-11: naik 0.8; S10-12: geser +11°; S10-13: kamera tertulis; S10-16: lebar ×1.6; S10-17: kamera tertulis; S10-19: lebar ×1.3; S10-20: naik 0.8; S10-22: lebar ×1.3; S10-23: geser +11°; S10-25: lebar ×1.6; S10-26: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.armR × mejaKecil (326 frame, mulai 58); REXLOX.armL × console (31 frame, mulai 59).

## S11

1252 frame, 20 shot. Pelanggaran: **0**. Kontak: 1/1 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S11-03 | speaker | 155–215 | insert daftar: Admin Kebun off-screen |
| S11-03 | margin | 155–215 | insert daftar: Admin Kebun off-screen |
| S11-06 | speaker | 406–449 | reaksi pendengar: Admin Acara off-screen |
| S11-06 | margin | 406–449 | reaksi pendengar: Admin Acara off-screen |
| S11-10 | away | 652–714 | Rexlox berjalan menjauh ke kasir, tanpa dialog |
| S11-12 | speaker | 763–790 | ekor kalimat Penjual |
| S11-12 | margin | 763–790 | ekor kalimat Penjual |
| S11-14 | away | 830–899 | Rexlox menghadap kasir, tanpa dialog |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| S11-sepatu | 772 | 0.000 | lulus |

**Rencana kamera director:** 13 shot karakter; 10 memakai alternatif (S11-01: tertulis geser -7°; S11-05: lebar ×1.3; S11-08: tertulis geser -7°; S11-10: kamera tertulis; S11-11: sisi wajah +34°; S11-13: sapu -30° naik 0.6; S11-14: geser +11°; S11-15: OTS bahu REXLOX mundur 1.6 offset 1.5 naik 0 lensa 34° pan 0.27; S11-17: sapu -30° naik 0.1; S11-18: sapu -30° naik 0.6); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.armL × counter (78 frame, mulai 737); REXLOX.armR × counter (20 frame, mulai 695).

## S12

1058 frame, 17 shot. Pelanggaran: **0**. Kontak: 1/1 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S12-02 | away | 62–102 | Rexlox menghadap pintu, tanpa dialog |
| S12-08 | away | 483–548 | Rexlox berlari menjauh, tanpa dialog |
| S12-16 | away | 968–1032 | Rexlox berlari menjauh lalu berhenti, tanpa dialog |

**Kontak:**

| Kontak | Frame | Jarak | Hasil |
|---|---|---|---|
| S12-pintu | 84 | 0.000 | lulus |

**Rencana kamera director:** 14 shot karakter; 14 memakai alternatif (S12-02: naik 0.8; S12-03: naik 0.8; S12-04: tertulis lebar ×1.25; S12-05: tertulis lebar ×1.5; S12-06: lebar ×1.3; S12-07: dua bagian @437: [lebar ×1.3 +14°] → [lebar ×1.6 +14°]; S12-08: kamera tertulis; S12-09: tertulis geser +7°; S12-11: tertulis geser +7°; S12-12: lebar ×1.6 -14°; S12-13: lebar ×1.6; S12-15: sisi wajah lebar ×1.3; S12-16: kamera tertulis; S12-17: lebar ×1.6); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** REXLOX.legR × pad2 (78 frame, mulai 26); REXLOX.armL × pintu3 (45 frame, mulai 91); REXLOX.hair × pintu3 (37 frame, mulai 97); REXLOX.legL × pad2 (11 frame, mulai 26); REXLOX.legL × pad1 (7 frame, mulai 6); REXLOX.legR × pad1 (7 frame, mulai 6); REXLOX.legR × bedA (5 frame, mulai 163); REXLOX.armL × barPostA (2 frame, mulai 13); REXLOX.armR × barPostB (1 frame, mulai 13).

## S13

1049 frame, 18 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S13-07 | away | 396–464 | Pemain berlari ke garis mulai, tanpa dialog |
| S13-10 | away | 576–622 | aksi jatuh, Admin menonton dari belakang, tanpa dialog |
| S13-14 | away | 745–776 | putaran penuh, sebagian membelakangi kamera, tanpa dialog |

**Rencana kamera director:** 17 shot karakter; 13 memakai alternatif (S13-01: kamera tertulis; S13-04: lebar ×2; S13-05: lebar ×1.3; S13-06: lebar ×1.6; S13-07: tertulis geser -14°; S13-08: lebar ×1.6; S13-10: tertulis lebar ×1.25; S13-11: sapu +30° naik 0.1; S13-12: tertulis geser +26° naik 0.5 lebar ×1.2; S13-14: kamera tertulis; S13-15: OTS bahu ADMIN_TELUR mundur 1.6 offset 0.7 naik 0 lensa 34° pan 0.48; S13-17: tertulis geser +7°; S13-18: geser +22°); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** PEMAIN_TERAKHIR.legR × pad4 (393 frame, mulai 596); PEMAIN_TERAKHIR.legL × pad4 (139 frame, mulai 579); PEMAIN_TERAKHIR.armR × palang2B (30 frame, mulai 608); PEMAIN_TERAKHIR.armL × doorPostB (21 frame, mulai 609); PEMAIN_TERAKHIR.legL × pad1 (17 frame, mulai 448); PEMAIN_TERAKHIR.legR × pad1 (17 frame, mulai 448); PEMAIN_TERAKHIR.legR × prize (14 frame, mulai 766); PEMAIN_TERAKHIR.armL × barPostA (13 frame, mulai 515); PEMAIN_TERAKHIR.armR × pad4 (12 frame, mulai 629); PEMAIN_TERAKHIR.legR × pad2 (10 frame, mulai 540); PEMAIN_TERAKHIR.armR × barPostB (9 frame, mulai 444); PEMAIN_TERAKHIR.legL × pad0 (7 frame, mulai 432) … (+22).

## S14

839 frame, 16 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S14-09 | speaker | 390–402 | wide ruang: awal kalimat Admin Acara |
| S14-09 | margin | 390–402 | wide ruang: awal kalimat Admin Acara |
| S14-16 | away | 796–839 | Rexlox berlari ke pad, tanpa dialog |

**Rencana kamera director:** 14 shot karakter; 10 memakai alternatif (S14-01: tertulis geser +7°; S14-02: kamera tertulis; S14-04: kamera tertulis; S14-05: tertulis geser +7°; S14-06: kamera tertulis; S14-07: kamera tertulis; S14-09: kamera tertulis; S14-12: lebar ×1.3; S14-14: lebar ×1.6; S14-16: kamera tertulis); tidak bersih: —.

## S15

873 frame, 13 shot. Pelanggaran: **0**. Kontak: 0/0 lulus. State UI: 0/0 lulus. Slip kaki > 0,05: 0.

**Pengecualian tertulis:**

| Shot | Aturan | Frame | Alasan |
|---|---|---|---|
| S15-09 | speaker | 526–552 | ekor kalimat panggilan |
| S15-09 | margin | 526–552 | ekor kalimat panggilan |

**Rencana kamera director:** 10 shot karakter; 8 memakai alternatif (S15-01: tertulis geser -23°; S15-04: lebar ×1.6; S15-07: lebar ×1.6; S15-08: sapu +39° naik 0.1; S15-10: lebar ×1.6; S15-11: kamera tertulis; S15-12: kamera tertulis; S15-13: kamera tertulis); tidak bersih: —.

**Tumpang-tindih geometri (info, bukan gagal):** PEMAIN_BARU.hair × warga (29 frame, mulai 43); PEMAIN_BARU.head × warga (27 frame, mulai 44); REXLOX.armR × PEMAIN_A.armL (22 frame, mulai 803); REXLOX.armL × PEMAIN_TERAKHIR.armR (10 frame, mulai 805); PEMAIN_TERAKHIR.armL × warga (7 frame, mulai 799); PEMAIN_TERAKHIR.armR × PEMAIN_A.armL (6 frame, mulai 465).

