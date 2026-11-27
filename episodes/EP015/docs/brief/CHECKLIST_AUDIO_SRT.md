# Checklist audio dan subtitle

- [ ] Terima MP3 final episode TV. Dengarkan pembuka, dialog keempat suara dan penutup untuk mengonfirmasi episode serta urutannya.
- [ ] Salin file byte demi byte sebagai `public/narasi.mp3` di paket produksi dan worktree episode. Bandingkan SHA-256 sumber dan salinan dengan `Get-FileHash -Algorithm SHA256`. Gunakan salinan kerja terpisah jika alat transkripsi memerlukan WAV.
- [ ] Dapatkan perkiraan onset/akhir dari ASR lokal (misalnya Whisper) atau tandai langsung di editor waveform. SRT dibuat tanpa ElevenLabs. Putar ulang setiap cue untuk memeriksa batas terhadap MP3 asli.
- [ ] Buat `public/narasi.srt` UTF-8 dengan indeks berurutan dan format SRT `HH:MM:SS,mmm`. Satu kalimat atau satu unit ujaran terpisah per entri. Jaga dua kalimat pendek tetap terpisah jika terucap sebagai dua kalimat. Beri “Tiga…”, “dua…”, dan “satu!” masing-masing satu cue sesuai jeda aktual. Baris lipat di naskah bukan batas cue otomatis. Keluarkan tag emosi dan label penutur dari teks subtitle.
- [ ] Pastikan setiap rentang positif, berurutan, tidak bertumpuk dan berada di durasi audio. Cocokkan teks dengan naskah final dan periksa setiap perbedaan rekaman sebelum menyatakan sinkron. Periksa alih penutur, remote jatuh, ketiga angka terakhir, punchline, dan akhir CTA.
- [ ] Turunkan caption layar menjadi 1–3 kata per tampilan dengan timing yang diperiksa terhadap audio. Simpan cue kalimat/utterance di `narasi.srt`.
- [ ] Masukkan kedua file aktual ke ZIP produksi akhir, buka kembali arsip, verifikasi hash MP3 dan validasi struktur SRT.
