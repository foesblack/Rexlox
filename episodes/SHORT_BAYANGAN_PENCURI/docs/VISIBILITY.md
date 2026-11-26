# Laporan keterlihatan (proyeksi kamera, tanpa render)

Dibuat oleh `npm run check:visibility`. Titik sampel tiap target diproyeksikan lewat kamera shot (fov, posisi, arah, rasio 9:16), lalu diuji raycast terhadap kotak tubuh Rexlox, ember, pedestal, kepala lampu dan dinding. Ukuran = lebar proyeksi terhadap lebar layar. Ini bukan bukti gambar: pencahayaan, kontras dan keterbacaan tetap dicek pada still/render.

- 55 target kritis diproyeksikan dari kamera shot (titik sampel + raycast terhadap tubuh/ember/pedestal/lampu/dinding)
- jalur kamera: 0 frame kamera terlalu dekat/menembus geometri; 16 setup dalam 12 shot

| Frame | Setup | Target | Terlihat | Area aman | Ukuran (lebar layar) | Penghalang | Hasil |
|---|---|---|---|---|---|---|---|
| 4 | SH01 | C01 di pedestal | 100 % | 100 % | 10.3 % | – | lulus |
| 18 | SH01 | pencuri A (seluruh badan) | 100 % | 100 % | – | – | lulus |
| 18 | SH01 | wajah pencuri A | 100 % | 100 % | – | – | lulus |
| 18 | SH01 | tangan pencuri di C01 | 100 % | 100 % | – | – | lulus |
| 24 | SH01 | C01 ikut tangan pencuri | 100 % | 100 % | 9.2 % | – | lulus |
| 34 | SH01 | kantong (C01 masuk) | 83 % | 100 % | – | pedestal1 | lulus |
| 30 | SH01 | wajah Rexlox (terhenti) | 100 % | 100 % | 23.4 % | – | lulus |
| 60 | SH02 | wajah Rexlox (heran) | 100 % | 100 % | 24.7 % | – | lulus |
| 60 | SH02 | tangan kosong Rexlox | 100 % | 100 % | 10.2 % | – | lulus |
| 90 | SH02 | pencuri A meniru (OTS) | 100 % | 100 % | – | – | lulus |
| 116 | SH02 | C01 dipamerkan pencuri | 100 % | 100 % | 9.4 % | – | lulus |
| 196 | SH03 | tangan karet di tumpukan | 100 % | 100 % | – | – | lulus |
| 206 | SH03 | wajah Rexlox (rem, kosong) | 100 % | 100 % | 18.3 % | – | lulus |
| 274 | SH04a | C05 baru diletakkan (tangan ke ember) | 100 % | 100 % | 14.5 % | – | lulus |
| 300 | SH04a | ember menutup C05 | 100 % | 100 % | – | – | lulus |
| 318 | SH04b | jari pencuri di bibir ember | 100 % | 100 % | – | – | lulus |
| 331 | SH04b | tangan pencuri di C05 | 100 % | 100 % | – | – | lulus |
| 330 | SH04b | C05 diambil dari bawah ember | 60 % | 100 % | 35.6 % | bucket | lulus |
| 376 | SH04c | wajah Rexlox (ember kosong) | 100 % | 100 % | 33.1 % | – | lulus |
| 402 | SH05 | C06 di telapak | 100 % | 100 % | 17.3 % | – | lulus |
| 412 | SH05 | telapak dengan C06 | 100 % | 100 % | 14.1 % | – | lulus |
| 440 | SH05 | wajah Rexlox (ide) | 100 % | 100 % | 35.4 % | – | lulus |
| 486 | SH06 | C06 di pedestal saat lampu mati | 100 % | 100 % | 9.1 % | – | lulus |
| 470 | SH06 | pencuri A sebelum OFF | 100 % | 100 % | – | – | lulus |
| 474 | SH06 | tangan di sakelar A (OFF) | 100 % | 100 % | 8.7 % | – | lulus |
| 530 | SH06 | wajah Rexlox (lega) | 100 % | 100 % | 19.0 % | – | lulus |
| 567 | SH07 | tangan di sakelar A (ON) | 100 % | 100 % | 8.7 % | – | lulus |
| 590 | SH07 | tangan pencuri ke C06 | 100 % | 100 % | – | – | lulus |
| 597 | SH07 | C06 disambar | 100 % | 100 % | 10.0 % | – | lulus |
| 630 | SH07 | wajah Rexlox (gagal lagi) | 100 % | 100 % | 24.5 % | – | lulus |
| 670 | SH08 | wajah Rexlox (tatapan ke lampu) | 100 % | 100 % | 24.0 % | – | lulus |
| 762 | SH09a | tangan di sakelar B | 100 % | 100 % | 12.2 % | – | lulus |
| 780 | SH09b | pencuri A (wide) | 80 % | 100 % | – | rex.head, rex.hair | lulus |
| 780 | SH09b | pencuri B (wide) | 100 % | 100 % | – | – | lulus |
| 836 | SH09b | kantong di antara keduanya | 83 % | 100 % | – | rex.hair | lulus |
| 913 | SH10a | kantong + dua pegangan (tarikan 2) | 100 % | 100 % | – | – | lulus |
| 960 | SH10a | kantong + dua pegangan (tarikan 3) | 86 % | 100 % | – | rex.hair | lulus |
| 960 | SH10a | wajah pencuri A | 100 % | 100 % | – | – | lulus |
| 960 | SH10a | wajah pencuri B | 67 % | 100 % | – | rex.hair | lulus |
| 1000 | SH10b | jahitan kantong | 86 % | 100 % | – | rex.hair | lulus |
| 1016 | SH11 | mulut ember di bawah kantong | 100 % | 100 % | – | – | lulus |
| 1022 | SH11 | koin jatuh (C02) | 100 % | 100 % | 15.4 % | – | lulus |
| 1036 | SH11 | koin jatuh (C04) | 100 % | 100 % | 15.3 % | – | lulus |
| 1052 | SH11 | koin jatuh (C06) | 100 % | 100 % | 15.4 % | – | lulus |
| 1080 | SH11 | wajah Rexlox (menang) | 67 % | 100 % | 31.2 % | bucket | lulus |
| 1205 | SH12 | titik jabat tangan | 100 % | 100 % | – | – | lulus |
| 1205 | SH12 | wajah pencuri A (jabat) | 100 % | 100 % | – | – | lulus |
| 1205 | SH12 | wajah pencuri B (jabat) | 100 % | 100 % | – | – | lulus |
| 1290 | SH12 | C06 di tangan Rexlox | 100 % | 100 % | 11.1 % | – | lulus |
| 1290 | SH12 | tangan pencuri A mendekat | 100 % | 100 % | – | – | lulus |
| 1290 | SH12 | tangan pencuri B mendekat | 100 % | 100 % | – | – | lulus |
| 1316 | SH12 | tangan A di dekat C06 | 100 % | 100 % | – | – | lulus |
| 1316 | SH12 | tangan B di dekat C06 | 100 % | 100 % | – | – | lulus |
| 1290 | SH12 | wajah pencuri A (akhir) | 100 % | 100 % | – | – | lulus |
| 1290 | SH12 | wajah pencuri B (akhir) | 100 % | 100 % | – | – | lulus |

## Semua target lulus
