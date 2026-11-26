# Pemeriksaan visual oleh pemilik (belum ada render atau preview yang diperiksa)

Tidak ada render, still, atau preview yang dijalankan dalam implementasi ini. Semua pemeriksaan sejauh ini berupa angka
(`npm run validate`, `npm run check:tree`, `npm run check:framing`). Yang di bawah ini hanya bisa dinilai dari gambar.

## Frame contoh dari timeline nyata (global, untuk `npm run still -- …`)

`4445 4451 4539 8961 8985 9439 9799 10079 10419 10539 13934 14094 14542 14610 15192 15642 15732 16616 16686 16766`

| Adegan | Frame global (lokal) | Yang dilihat |
|---|---|---|
| S04 panel | 4445 (966) | tangan kanan Rexlox di tombol merah MODE dari sisi depan meja; panel di atas meja menghadap Rexlox (bukan dari belakang, tidak menembus badan) |
| S04 panel | 4451 (972) | insert panel: MODE AKTIF + catatan RESPAWN BERSAMA 100 terbaca; 4539 (1060): ubin plaza naik jadi platform, menara 100 |
| S08 bus | 8961 (842) | lepas landas dari ujung segmen; bus miring di belakang; celah ke balkon jelas |
| S08 bus | 8985 (866) | dua tangan di tepi pelat balkon, kepala tidak menembus pelat; 9439 (1320): kaki di balok penyangga teratas |
| S08 bus | 9799 (1680) | petugas di anak tangga teratas menarik; Rexlox naik ke balkon |
| S08 bus | 10079 (1960) | jembatan kuning berpagar dari dek ke pintu belakang bus; 10419 (2300): pengemudi menyeberang terakhir; 10539 (2420): bus kosong jatuh, tidak ada orang di bawah |
| S11 tiga sakelar | 13934 (124) / 14094 (284) / 14542 (732) | tangan di gagang A / B / C setelah ditarik (toleransi kontak 0,25 — lihat apakah tangan benar menempel); lampu & kabel warna sesuai |
| S11 tiga sakelar | 14610 (800) | pintu terbuka dengan tiga lampu menyala; tiga penahan masih memegang |
| S12 jembatan | 15192 (362) | balok kuning pertama di tepi celah; 15642 (812): balok jangkar di puncak dudukan ungu |
| S12 jembatan | 15732 (902) | kaki Rexlox di dudukan saat sejajar — tidak melompat jauh |
| S13 pemulihan | 16616 (630) | tangan di tombol hijau konsol; panel PULIHKAN terbaca dari sudut kamera |
| S13 pemulihan | 16686 (700) | gelombang pemulihan, penahan melepas tuas dan bersorak; 16766 (780): bus kembali di jalan, jalan layang utuh |

## Umum, seluruh film

- kecerahan tiap preset cahaya (kamar, kota, mode permainan, tegang, senja, pulih, game) — wajah tidak terlalu gelap;
- tinggi lompatan dan lengkung lompatan ke balkon (S01/S08) terasa nyata, bukan melayang;
- posisi menggantung: kepala tidak masuk pelat balkon, tangan di atas tepi;
- anak tangga pola (S11) dan dudukan (S12) — kaki pemain kecil dan Rexlox mengikuti tinggi balok (jalur dihitung dari fungsi pola yang sama, tapi belum dilihat);
- kerumunan: tidak serempak, peniru S06 jatuh satu per satu, figur jauh (FarFalls) cukup terlihat di wide;
- papan angka di menara / gantry terbaca di HP; HUD kanan atas tidak menutup wajah;
- caption dua baris tidak menutup aksi;
- keseimbangan volume musik / SFX terhadap dialog (belum didengarkan manusia);
- bibir: panduan kata, bukan viseme fonem.
