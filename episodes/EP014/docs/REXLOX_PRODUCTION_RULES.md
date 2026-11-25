# Aturan produksi REXLOX EP014

- Repository produksi: https://github.com/foesblack/Rexlox.
- Gunakan master rig karakter REXLOX R6 2D SVG di Remotion. Gunakan aset visual 2D yang sesuai dengan proyek. Dilarang menggunakan gambar buatan AI atau aset 3D.
- Pertahankan naskah, pemeran, dan tag ekspresi. Ganesh sebagai Narator, Rehan sebagai Rexlox, dan Zorin sebagai Ibu Guru.
- Ikuti aturan komentar pembuka di `visual-direction.txt`. Sinkronkan pembuka, dialog, aksi, dan caption dengan audio final yang disertakan.
- Kerjakan perubahan produksi di branch Git terpisah dan ajukan pull request (PR). Jaga kode, aset, dan perilaku episode yang sudah ada.
- Jalankan validasi dan render hanya secara lokal. Gunakan urutan berikut saat aset final sudah tersedia.

```sh
npm install
npx playwright install chromium
npm run validate
npm run still -- 60 300 1000 1760 2450 2950
npm run render:test
npm run render
```

Pakai narasi.mp3 dan narasi.srt yang disertakan. SRT dibuat secara lokal dari audio final. Jangan regenerasi audio atau mengonsumsi kredit ElevenLabs untuk produksi visual.
