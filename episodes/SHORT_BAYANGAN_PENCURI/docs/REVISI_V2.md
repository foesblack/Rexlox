# Revisi visual V2 — Bayanganku Mencuri Semua Robuxku!

Sumber: paket `REXLOX_BAYANGAN_REVISI_VISUAL_V2.zip` (AUDIT.txt, BUKTI_FRAME.jpg, PROMPT_REVISI_CLAUDE.txt). Disalin ke `reference/revisi_v2/`.

**Status:** kode sudah direvisi dan lolos semua pemeriksaan **tanpa render**. Belum ada frame atau video baru. MP4 lama (`out/REXLOX_SHORT_BAYANGAN_PENCURI.mp4`) masih versi v1 sampai pemilik merender ulang.

## Pemeriksa baru: keterlihatan dari kamera

`npm run check:visibility` (`src/checks/visibility.ts`, `src/checks/probes.ts`), juga dijalankan oleh `npm run validate`:
- **Kamera:** kamera shot yang sebenarnya (THREE.PerspectiveCamera, fov, posisi, arah, rasio 9:16).
- **Titik sampel:** 55 target kritis diuji: koin, tangan pencuri, wajah pencuri, seluruh badan pencuri, kantong beserta kedua pegangannya, mulut ember, bibir ember, wajah Rexlox, tangan di sakelar, titik jabat tangan, dan tangan yang merayap. Setiap titik diproyeksikan, lalu dicek apakah masih di dalam layar dan area aman Shorts (x 160–2000, y 260–3300).
- **Raycast:** garis dari kamera ke setiap titik diuji terhadap kotak tubuh Rexlox (kepala, rambut, torso, lengan, kaki), ember, pedestal, kepala lampu, dan dinding.
- **Wajah:** wajah dihitung terlihat hanya bila menghadap kamera. Sudut belakang kepala gagal.
- **Ukuran di layar:** koin ≥ 5 %, tangan ≥ 10 %, dan wajah reaksi ≥ 22 % lebar layar (di wide ≥ 12 %).
- **Jalur kamera:** dicek setiap 2 frame dan ±3 frame di sekitar setiap cut. Kamera tidak boleh di dalam tubuh atau properti, atau di belakang dinding.
- **Durasi setup:** tidak ada setup di bawah 24 frame.

**Bukti pemeriksa ini benar-benar menangkap kegagalan:** pada kode v1, pemeriksa melaporkan **44 masalah** (`docs/VISIBILITY_V1.md`). Semua temuan audit tertangkap: f18 pencuri tertutup rambut/torso, f330 kontak tertutup lengan dan ember, f402 koin tertutup lengan, f440 wajah tidak terlihat, f780 dan f960 bayangan terpotong atau tertutup, f1030 koin jatuh tertutup kepala dan ember, f1205 jabat tangan tertutup kepala, f1290 tangan pencuri di luar frame, SH11c hanya 8 frame, dan kamera SH04b menembus lengan.

**Hasil v2: 55/55 target lulus, 0 frame kamera menembus geometri** (`docs/VISIBILITY.md`).

**Batasnya:** tubuh dihitung sebagai kotak, dan yang diuji titik sampel, bukan piksel. Pencahayaan, kontras, keterbacaan wajah bayangan, dan rasa komedi tetap harus dilihat dari still atau render.

## Tata ulang panggung (`src/story/stage.ts`, `geometry.ts`)

- **Prinsip:** Rexlox di depan pada satu sisi, pencuri aktif di dinding sisi lain. Kepala Rexlox tidak pernah berada di antara kamera dan pencuri, jalur koin, atau kantong.
- **Ukuran panggung:** dinding lebih dekat (z −2,4). Siluet berskala 1,4 supaya wajah pencuri berada di atas kepala Rexlox pada wide tinggi.
- **Koin:** r 0,26 (sebelumnya 0,17), berdiri tiga-perempat di penyangga atau nampan supaya permukaan emasnya menghadap kamera. Koin di tangan menonjol di luar kepalan, tidak tenggelam di tangan.
- **SH02:** Rexlox mendekati pencuri dua langkah (tidak lagi membalik badan). Wajahnya tetap tiga-perempat ke kamera.
- **SH03:** tumpukan koin ada di kiri. Lengan karet pencuri melengkung tinggi di dinding, di atas kepala Rexlox.
- **SH04:** Rexlox berlutut menyamping (profil). Ember awal ada di sisi kamera, kiri koin. Pencuri mengangkat bibir ember sisi **kanan** (sisi yang terlihat kamera) dan mengambil C05 dengan tangan lain. Rexlox duduk di kiri jebakan dan membuka ember dengan tangan kiri.
- **SH06–SH07:** sakelar A dipindah ke depan-kanan Rexlox (masuk frame). C06 dipegang di sisi tubuh, lepas dari dada.
- **SH09–SH12:** kedua pencuri tetap di sudut dinding (x ±1,85). Rexlox di depan-tengah, dan kamera wide tinggi membuatnya terproyeksi di bawah kantong dan wajah pencuri (segitiga vertikal).
- **Payoff:** Rexlox berdiri di **kiri** titik jatuh dan menghadap +x. Kamera payoff dari depan-kanan atas melihat wajahnya, kantong sobek, jalur enam koin, dan mulut ember. Ia sedikit condong ke belakang saat koin jatuh. Kantong baru dilepas setelah koin terakhir keluar (f1047).
- **Ending:** jabat tangan di ruang kosong di antara kedua pencuri. Dua tangan merayap dari depan-samping ke C06, yang dipegang setinggi dada, dan berhenti 0,13 sebelum menyentuhnya.

## Kamera (`src/story/camera.ts`): 16 setup, tiga jenis

- **Jenis setup:** MEDIUM 3/4 untuk pencurian dan reaksi, INSERT untuk ember dan jahitan, WIDE terkunci untuk cahaya dan dua bayangan.
- **Dihapus:** sudut belakang kepala (OTS SH02), penerbangan kamera SH05 (telapak → lampu → sakelar → akhir), close-up 8 frame SH11c, close-up wajah SH08, dan insert telapak yang memenuhi layar.
- **SH05:** sekarang satu medium yang memperlihatkan telapak dengan C06, lampu A, sakelar, dan Rexlox sekaligus.

## Audio (`src/story/audio.ts`)

- **Musik kontinu dimatikan.** `cartoon_pluck_bed_44s.wav` tidak diputar.
- **SFX dihitung dari kejadian di cerita:**
  - tangan pencuri keluar dari dinding;
  - koin masuk kantong, ember, atau saku (coin ping hanya di frame itu);
  - ember dibanting, diangkat, dan diletakkan;
  - sakelar, serta bayangan muncul atau hilang;
  - langkah kaki hanya di frame telapak menapak (dihitung dari gait);
  - tiga tarikan dan robekan kantong;
  - aksen pendek untuk ide (`idea_chime`) dan jabat tangan (`conspiracy_sting`).
- **Hening yang disengaja:** reaksi setelah setiap pencurian, ember kosong, setelah lampu, dan sebelum payoff.
- **Placeholder:** room tone dan bunyi roda kereta belum ada aset berlisensinya, jadi belum dipasang.
- **Paket asli:** `src/data/sfx_cues.json` tetap salinan paket sebagai referensi, tetapi tidak lagi dipakai Film.

## Yang wajib dicek pemilik (tanpa ini MP4 belum terbukti diperbaiki)

Dari folder episode:

```powershell
npm run still -- 18 60 90 300 330 402 440 780 960 1030 1205 1290
```
```powershell
npm run render:test
```
```powershell
npm run render
```

Jika Chrome headless Remotion macet, tambahkan `$env:REXLOX_CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe';` di depan perintah.
