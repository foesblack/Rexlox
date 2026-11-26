# Laporan keterlihatan v1 (sebelum revisi) — bukti pemeriksa menangkap kegagalan audit

Dibuat oleh `npm run check:visibility`. Titik sampel tiap target diproyeksikan lewat kamera shot (fov, posisi, arah, rasio 9:16), lalu diuji raycast terhadap kotak tubuh Rexlox, ember, pedestal, kepala lampu dan dinding. Ukuran = lebar proyeksi terhadap lebar layar. Ini bukan bukti gambar: pencahayaan, kontras dan keterbacaan tetap dicek pada still/render.

- 47 target kritis diproyeksikan dari kamera shot (titik sampel + raycast terhadap tubuh/ember/pedestal/lampu/dinding)
- jalur kamera: 13 frame kamera terlalu dekat/menembus geometri; 21 setup dalam 12 shot

| Frame | Setup | Target | Terlihat | Area aman | Ukuran (lebar layar) | Penghalang | Hasil |
|---|---|---|---|---|---|---|---|
| 4 | SH01 | C01 di pedestal | 60 % | 100 % | 10.9 % | rex.armL | lulus |
| 18 | SH01 | pencuri A (seluruh badan) | 60 % | 100 % | – | rex.torso, pedestal1 | GAGAL |
| 18 | SH01 | wajah pencuri A | 0 % | 100 % | – | rex.hair | GAGAL |
| 18 | SH01 | tangan pencuri di C01 | 0 % | 100 % | – | rex.armL | GAGAL |
| 24 | SH01 | C01 ikut tangan pencuri | 0 % | 100 % | 9.5 % | rex.head | GAGAL |
| 34 | SH01 | kantong (C01 masuk) | 0 % | 100 % | – | rex.torso, rex.head | GAGAL |
| 30 | SH01 | wajah Rexlox (terhenti) | 100 % | 100 % | 41.8 % | – | lulus |
| 60 | SH02a | wajah Rexlox (heran) | 100 % | 100 % | 124.4 % | – | lulus |
| 60 | SH02a | tangan kosong Rexlox | 0 % | 100 % | 50.4 % | rex.head | GAGAL |
| 90 | SH02b | pencuri A meniru (OTS) | 20 % | 40 % | – | rex.head, rex.torso, rex.armR, pedestal1 | GAGAL |
| 116 | SH02b | C01 dipamerkan pencuri | 0 % | 100 % | 11.2 % | rex.hair | GAGAL |
| 196 | SH03 | tangan karet di tumpukan | 0 % | 100 % | – | rex.head | GAGAL |
| 206 | SH03 | wajah Rexlox (rem, kosong) | 100 % | 100 % | 29.8 % | – | lulus |
| 268 | SH04a | C05 diletakkan | 0 % | 100 % | 11.8 % | rex.armR | GAGAL |
| 300 | SH04a | ember menutup C05 | 33 % | 100 % | – | rex.legL, rex.legR | GAGAL |
| 318 | SH04b | jari pencuri di bibir ember | 0 % | 100 % | – | rex.torso, rex.armL, rex.legL, rex.legR, bucket | GAGAL |
| 330 | SH04b | C05 diambil dari bawah ember | 0 % | 100 % | 37.9 % | rex.armL, rex.legL, rex.legR, bucket | GAGAL |
| 376 | SH04c | wajah Rexlox (ember kosong) | 100 % | 100 % | 43.2 % | – | lulus |
| 402 | SH05 | C06 di telapak | 20 % | 100 % | 47.3 % | rex.armL | GAGAL |
| 412 | SH05 | telapak dengan C06 | 100 % | 100 % | 56.7 % | – | lulus |
| 440 | SH05 | wajah Rexlox (ide) | 0 % | 0 % | 90.8 % | – | GAGAL |
| 472 | SH06 | C06 di pedestal sebelum OFF | 0 % | 100 % | 7.3 % | rex.armL | GAGAL |
| 470 | SH06 | pencuri A sebelum OFF | 40 % | 80 % | – | rex.head, pedestal1 | GAGAL |
| 530 | SH06 | wajah Rexlox (lega) | 100 % | 100 % | 23.2 % | – | lulus |
| 590 | SH07 | tangan pencuri ke C06 | 100 % | 100 % | – | – | lulus |
| 597 | SH07 | C06 disambar | 40 % | 100 % | 8.0 % | rex.armL | GAGAL |
| 630 | SH07 | wajah Rexlox (gagal lagi) | 100 % | 100 % | 28.7 % | – | lulus |
| 780 | SH09b | pencuri A (wide) | 20 % | 40 % | – | rex.head, rex.torso, rex.armR | GAGAL |
| 780 | SH09b | pencuri B (wide) | 100 % | 100 % | – | – | lulus |
| 836 | SH09b | kantong di antara keduanya | 17 % | 100 % | – | rex.head, rex.hair | GAGAL |
| 913 | SH10a | kantong + dua pegangan (tarikan 2) | 100 % | 100 % | – | – | lulus |
| 960 | SH10a | kantong + dua pegangan (tarikan 3) | 71 % | 100 % | – | rex.hair | lulus |
| 960 | SH10a | wajah pencuri A | 100 % | 33 % | – | – | GAGAL |
| 960 | SH10a | wajah pencuri B | 100 % | 67 % | – | – | GAGAL |
| 1000 | SH10b | jahitan kantong | 14 % | 43 % | – | rex.hair | GAGAL |
| 1016 | SH11a | mulut ember di bawah kantong | 0 % | 100 % | – | rex.head, rex.hair, rex.torso | GAGAL |
| 1030 | SH11a | koin jatuh (C02) | 0 % | 100 % | 15.9 % | rex.head, rex.torso, bucket, rex.armR | GAGAL |
| 1044 | SH11a | koin jatuh (C04) | 0 % | 100 % | 16.3 % | rex.head, rex.torso, bucket, rex.armL | GAGAL |
| 1080 | SH11b | wajah Rexlox (menang) | 67 % | 100 % | 37.1 % | bucket | lulus |
| 1205 | SH12a | titik jabat tangan | 100 % | 100 % | – | – | lulus |
| 1205 | SH12a | wajah pencuri A (jabat) | 0 % | 100 % | – | rex.hair, rex.head | GAGAL |
| 1205 | SH12a | wajah pencuri B (jabat) | 100 % | 100 % | – | – | lulus |
| 1290 | SH12b | C06 di tangan Rexlox | 40 % | 100 % | 30.4 % | rex.armR | GAGAL |
| 1290 | SH12b | tangan pencuri A mendekat | 0 % | 0 % | – | – | GAGAL |
| 1290 | SH12b | tangan pencuri B mendekat | 0 % | 0 % | – | – | GAGAL |
| 1290 | SH12b | wajah pencuri A (akhir) | 0 % | 67 % | – | rex.hair, rex.head | GAGAL |
| 1290 | SH12b | wajah pencuri B (akhir) | 0 % | 0 % | – | – | GAGAL |

## Gagal

- f18 SH01 — pencuri A (seluruh badan): hanya 60 % titik terlihat (tertutup rex.torso, pedestal1)
- f18 SH01 — wajah pencuri A: hanya 0 % titik terlihat (tertutup rex.hair)
- f18 SH01 — tangan pencuri di C01: hanya 0 % titik terlihat (tertutup rex.armL)
- f24 SH01 — C01 ikut tangan pencuri: hanya 0 % titik terlihat (tertutup rex.head)
- f34 SH01 — kantong (C01 masuk): hanya 0 % titik terlihat (tertutup rex.torso, rex.head)
- f60 SH02a — tangan kosong Rexlox: hanya 0 % titik terlihat (tertutup rex.head)
- f90 SH02b — pencuri A meniru (OTS): hanya 20 % titik terlihat (tertutup rex.head, rex.torso, rex.armR, pedestal1); 40 % di area aman
- f116 SH02b — C01 dipamerkan pencuri: hanya 0 % titik terlihat (tertutup rex.hair)
- f196 SH03 — tangan karet di tumpukan: hanya 0 % titik terlihat (tertutup rex.head)
- f268 SH04a — C05 diletakkan: hanya 0 % titik terlihat (tertutup rex.armR)
- f300 SH04a — ember menutup C05: hanya 33 % titik terlihat (tertutup rex.legL, rex.legR)
- f318 SH04b — jari pencuri di bibir ember: hanya 0 % titik terlihat (tertutup rex.torso, rex.armL, rex.legL, rex.legR, bucket)
- f330 SH04b — C05 diambil dari bawah ember: hanya 0 % titik terlihat (tertutup rex.armL, rex.legL, rex.legR, bucket)
- f402 SH05 — C06 di telapak: hanya 20 % titik terlihat (tertutup rex.armL)
- f440 SH05 — wajah Rexlox (ide): hanya 0 % titik terlihat; 0 % di area aman
- f472 SH06 — C06 di pedestal sebelum OFF: hanya 0 % titik terlihat (tertutup rex.armL)
- f470 SH06 — pencuri A sebelum OFF: hanya 40 % titik terlihat (tertutup rex.head, pedestal1); 80 % di area aman
- f597 SH07 — C06 disambar: hanya 40 % titik terlihat (tertutup rex.armL)
- f780 SH09b — pencuri A (wide): hanya 20 % titik terlihat (tertutup rex.head, rex.torso, rex.armR); 40 % di area aman
- f836 SH09b — kantong di antara keduanya: hanya 17 % titik terlihat (tertutup rex.head, rex.hair)
- f960 SH10a — wajah pencuri A: 33 % di area aman
- f960 SH10a — wajah pencuri B: 67 % di area aman
- f1000 SH10b — jahitan kantong: hanya 14 % titik terlihat (tertutup rex.hair); 43 % di area aman
- f1016 SH11a — mulut ember di bawah kantong: hanya 0 % titik terlihat (tertutup rex.head, rex.hair, rex.torso)
- f1030 SH11a — koin jatuh (C02): hanya 0 % titik terlihat (tertutup rex.head, rex.torso, bucket, rex.armR)
- f1044 SH11a — koin jatuh (C04): hanya 0 % titik terlihat (tertutup rex.head, rex.torso, bucket, rex.armL)
- f1205 SH12a — wajah pencuri A (jabat): hanya 0 % titik terlihat (tertutup rex.hair, rex.head)
- f1290 SH12b — C06 di tangan Rexlox: hanya 40 % titik terlihat (tertutup rex.armR)
- f1290 SH12b — tangan pencuri A mendekat: hanya 0 % titik terlihat; 0 % di area aman
- f1290 SH12b — tangan pencuri B mendekat: hanya 0 % titik terlihat; 0 % di area aman
- f1290 SH12b — wajah pencuri A (akhir): hanya 0 % titik terlihat (tertutup rex.hair, rex.head); 67 % di area aman
- f1290 SH12b — wajah pencuri B (akhir): hanya 0 % titik terlihat; 0 % di area aman
- f328 SH04b: kamera 0.34 dari rex.armL
- f330 SH04b: kamera 0.31 dari rex.armL
- f332 SH04b: kamera 0.28 dari rex.armL
- f334 SH04b: kamera 0.26 dari rex.armL
- f336 SH04b: kamera 0.25 dari rex.armL
- f338 SH04b: kamera 0.25 dari rex.armL
- f340 SH04b: kamera 0.25 dari rex.armL
- f342 SH04b: kamera 0.26 dari rex.armL
- f344 SH04b: kamera 0.27 dari rex.armL
- f346 SH04b: kamera 0.28 dari rex.armL
- setup SH09a hanya 16 frame (< 24)
- setup SH11c hanya 8 frame (< 24)
