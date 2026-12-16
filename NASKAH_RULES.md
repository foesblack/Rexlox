# REXLOX — Aturan Menulis Naskah

Dirangkum dari naskah yang sudah tayang (EP012–EP015, di branch episode) dan dari sesi penulisan longform "Bagaimana Jika Semua ORANG DEWASA Hilang Seminggu?!" (11 Desember 2026). Aturan teknis video tetap mengikuti [`CLAUDE.md`](CLAUDE.md), [`SCENE_STYLE.md`](SCENE_STYLE.md), dan [`REXLOX_CHARACTER_BIBLE.md`](REXLOX_CHARACTER_BIBLE.md).

## 1. Alur kerja
1. Tulis **DRAFT** naskah beserta tanggalnya, kirim ke pemilik, lalu **tunggu persetujuan**.
2. Revisi diberi nomor (DRAFT v2, v3, dan seterusnya). Jelaskan apa yang berubah dan alasannya. Kalau masukan pemilik benar, akui. Kalau ada bagian yang kurang tepat, luruskan dengan sopan dan beri alasan.
3. Audio ElevenLabs **baru dibuat setelah pemilik bilang "kunci"**. Sebutkan perkiraan biaya kredit sebelum generate.
4. Setelah `narasi.mp3` dikunci, file itu tidak boleh diubah (lihat `CLAUDE.md`).

## 2. Pemeran suara (ElevenLabs)
| Tokoh | Suara | Huruf ID |
|---|---|---|
| Narator | GANESH | N |
| Rexlox | REHAN | R |
| Ayah | MIZANI | A |
| Ibu / Ibu Guru | ZORIN | I |
| Pak RT | DANY | P |
| Nenek (DRAFT, [`characters/NENEK.md`](characters/NENEK.md)) | NINGSIH | E |

- Anak-anak lain **tidak bersuara**. Reaksi mereka ditampilkan lewat teks komik dan gerak.
- Narator di luar layar, dan selalu memakai sudut pandang orang kedua ("kamu").

## 3. Format baris
Setiap kalimat diberi ID unik: huruf tokoh + nomor urut per tokoh.

```
[BAB 1 — HARI 1: bebas!]
N005 NARATOR [playful]: Hari pertama. Kamu bangun jam sepuluh. Tidak ada yang marah.
R003 Rexlox [nervous]: Ibu? Ayah? Kok sepi banget?
```

- Arahan emosi ditulis dalam bahasa Inggris di dalam kurung siku: `[excited]`, `[calm]`, `[playful]`, `[mysterious]`, `[nervous]`, `[gentle]`, `[shouting]`, `[whispering]`, `[laughing]`, `[proud]`, `[sad]`, `[warm]`, dan sejenisnya.
- Label tokoh, judul bab, dan arahan visual **tidak dibacakan**.
- Satu baris = satu file MP3 saat generate (satu generate per dialog).
- Kata kunci boleh ditulis KAPITAL untuk penekanan (dipakai di Shorts).

## 4. Struktur cerita
### Shorts (±50–90 detik)
- **HOOK:** narator membuka dengan "Bagaimana kalau ___ kamu ___?!". Kartu komentar penonton boleh tampil di layar (tidak dibacakan) sampai tepat sebelum "Hari pertama!".
- **HARI 1–4:** setiap hari dibuka dengan "Hari pertama!", "Hari kedua!", dan seterusnya. Satu masalah dan satu reaksi lucu per hari.
- **CTA tengah (Hari 3):** "Yang subscribe dapat ___!", dihubungkan dengan tema episode.
- **ENDING:** plot twist atau punchline.
- **CTA penutup:** "Komentar ___ kalau kamu juga ___!", dengan satu kata kunci yang ditampilkan di layar.

### Longform (±8–9 menit)
- **Bab 0 (pembuka):** situasi sehari-hari dan penyebab cerita (misalnya permohonan ke bintang jatuh).
- **Bab "HARI 1–7":** senang → masalah pertama → kekacauan → ternyata susah → titik terendah/emosional → memperbaiki → penyelesaian.
- **Selingan "sementara itu"** dari sisi tokoh lain (misalnya orang dewasa) untuk menambah lapisan cerita.
- **CTA:** pertanyaan terbuka untuk komentar, misalnya "Kalau orang dewasa hilang seminggu, hal pertama yang kamu lakukan apa? Tulis di komentar!"

## 5. Logika dan nilai cerita (masukan pemilik)
- **Kebahagiaan dan keseruan milik semua anak, bukan hanya Rexlox.** Tunjukkan anak-anak lain ikut gembira, tidak sekadar latar.
- **Jangan ada adegan anak-anak menyalahkan Rexlox** kalau mereka tidak punya alasan. Setiap reaksi harus masuk akal dari apa yang tokoh itu ketahui.
- **Tutup setiap lubang logika.** Kalau ada rahasia atau penyebab (misalnya siapa yang membuat permohonan), selesaikan dalam cerita. Contoh di longform: Rexlox mengaku, lalu ternyata hampir semua anak meminta hal yang sama, dan Ayah juga. Semua pihak sama-sama salah dan sama-sama belajar.
- **Hindari kalimat ambigu** yang bisa terbaca sebagai tuduhan. Kalau maksudnya pujian atau mencari pemimpin, tulis dengan jelas.
- **Lucu tanpa mengajarkan hal buruk.** Contoh: anak-anak mengambil es krim dari warung tanpa penjual, tapi menulis utang di buku kecil.
- **Ada pesan hangat** tanpa menggurui. Contoh: orang dewasa mengatur bukan karena galak, tapi karena sayang.
- **Akhiri dengan kebersamaan**, misalnya seluruh kota makan malam bersama.

## 6. Gaya bahasa
- Bahasa Indonesia sehari-hari yang mudah dipahami anak. Dialog Rexlox santai ("Kok sepi banget?", "nggak").
- Kalimat narator pendek dan bergantian dengan dialog supaya cepat dan hidup.
- Detail konkret dan lokal: Pak RT, balai warga, Kantor Lurah, warung, sayur bayam, ikan pindang, mi instan.
- Humor dari situasi: telur menempel di langit-langit, mesin cuci dengan sembilan tombol, kucing yang tidak setuju dimandikan.
