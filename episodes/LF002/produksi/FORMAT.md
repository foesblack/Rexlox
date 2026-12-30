# Integrasi renderer dengan timing.py

Python 3.9+. Dari folder LF002 jalankan setelah mengekspor adegan.

```sh
python timing.py final/scenes.json
python mix.py final/audio_timeline.json
```

Perintah kedua opsional dan memerlukan NumPy serta FFmpeg. Hasilnya bed.wav stereo 48 kHz tanpa dialog. Gunakan bed atau timeline terpisah, jangan keduanya. Untuk durasi panjang dengan RAM terbatas, pakai timeline langsung dalam renderer. Lakukan mixing dialog, ducking dan mastering di proyek. Python uji.py hanya menguji pergeseran dengan data sintetis, tanpa preview.

## Struktur masukan

Objek JSON memuat fps aktual dan scenes berupa daftar berurutan. Tiap adegan memuat properti berikut.

- scene — ID unik dari baris dan nama aksi, misalnya 003_judul.
- babak — bilangan bulat 1 sampai 20.
- frames — jumlah frame hasil edit, termasuk keputusan final tentang transisi. Hitung area dissolve satu kali saja.
- acuan — jumlah frame sesuai durasi arahan asli dibulatkan ke fps proyek. Gunakan null hanya jika durasi tidak ditentukan. Jangan timpa acuan dengan hasil edit.
- alasan — wajib jika frames berbeda dari acuan. Isi kategori, masalah dan perbaikan. Pilih kategori keterbacaan, akting, koreografi, dialog, komedi, kontinuitas, pengungkapan, sinkronisasi atau ritme. Skrip memeriksa format. Sutradara bertanggung jawab menilai bukti di hasil render.
- markers — objek nama kejadian ke nomor frame lokal sejak nol. mulai dan akhir otomatis tersedia. akhir eksklusif, hanya untuk batas akhir. Ambil frame dari aksi, bukan perkiraan persentase kalimat.
- cues — daftar perintah audio. Berikut contoh isi daftar, gunakan hanya jika ada kejadian yang cocok.

```json
[
  {"on":"mulai","id":"M4","part":"B"},
  {"on":"kontak_kaki","id":"Pukul"},
  {"on":"sambaran_besar","id":"Sambar","until":"petir_berhenti"},
  {"on":"petir_berhenti","id":"mute"},
  {"on":"petir_berhenti","id":"Sisa","until":"akhir"}
]
```

Gunakan id M0–M9, F0–F49, nama persis dari ASET.csv atau mute untuk menghentikan musik. Minimal satu cue musik atau mute per proyek. Musik berlanjut sampai cue musik berikutnya atau until. Pilih part A atau B dari POTONGAN.csv. Sambungan otomatis adalah titik awal, periksa frase dan crossfade. M0 A untuk langsung masuk, B untuk atmosfer sunyi. SFX boleh melewati cut dan selesai secara alami. until membatasi ekor pada marker lokal, tanpa memperpanjang file pendek. Untuk ambience panjang susun ulang bagian yang cocok. Satu cue musik per frame.

Parameter opsional gain_db relatif terhadap level file. Untuk SFX gunakan pan dari −1 sampai 1, fade_in_s, fade_out_s, source_in_s dan sync_s. Dua angka terakhir menunjuk posisi dalam aset, bukan waktu film. Pilih sync_s pada kontak yang terdengar, sesuaikan bila estimasi POTONGAN.csv keliru. Hindari pre-roll sebelum awal film. Catatan perubahan tersedia di changes dalam JSON keluaran. Batas scene memakai frame awal inklusif dan akhir eksklusif. Jika kompilasi gagal, perbaiki marker sumber sebelum memakai hasil sebelumnya.
