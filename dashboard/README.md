# Dashboard Tim Agent REXLOX

Dashboard 7 agent (Riset, Naskah, Audio, Produksi, QC, Upload, Analitik), dengan halaman Ringkasan dan Peta markas. Alur kerjanya mengikuti [`TIM_AGENT.md`](../TIM_AGENT.md).

- `index.html`: aplikasi utama dengan menu samping, satu halaman per agent, dan kotak perintah.
- `map.html`: peta markas pixel isometrik, dimuat di halaman Peta.

Versi online ada sebagai artifact di claude.ai. Kotak perintah mengirim pesan ke Claude lewat komentar artifact; kalau dibuka langsung sebagai file, perintahnya disalin ke clipboard.
Buka lokal: buka `index.html` di browser. Data episode masih ditulis langsung di dalam file dan perlu diperbarui manual.
