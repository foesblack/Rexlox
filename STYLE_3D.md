# REXLOX — Gaya 3D (Style Guide)

**Keputusan pemilik, 5 Desember 2026.** Gaya baru di samping gaya v2 (SVG 2D). Gaya ini dibuat dengan **three.js** di dalam Remotion, dan disetujui pemilik lewat tes 10 detik "Jangan Menoleh".

Arah gaya diambil dari Shorts pihak ketiga "In This World, Never Look Behind You". Yang dipelajari hanya **cara bercerita dan tata visualnya**. Karakter, monster, nama, dan aset video itu **tidak boleh ditiru**. Cuplikan frame acuan disimpan lokal di `references/style/` (tidak di-commit).

Semua nilai di dokumen ini berasal dari kode [`episodes/_TEMPLATE_3D/src/three/`](episodes/_TEMPLATE_3D/src/three/). Kalau ada yang berubah, ubah kodenya **dan** dokumen ini.

**Episode baru bergaya 3D: salin [`episodes/_TEMPLATE_3D`](episodes/_TEMPLATE_3D/README.md)** ke `episodes/EPxxx`.

---

## 1. Ciri utama
- **Dunia 3D ala Roblox:** part plastik bersudut membulat, cahaya lembut, bayangan lembut, dan kabut kedalaman.
- **Lensa sinematik:** depth of field (latar atau depan blur), vignette, film grain tipis, tone mapping ACES.
- **Cerita emosional atau seram** dengan suasana yang berganti: malam biru gelap, lampu hangat, kedipan lampu, padam total.
- **Potongan cepat:** satu cut kira-kira setiap **1,2 detik** (§3).
- **Caption satu kata** putih bergaris tepi hitam, di bawah seperti subtitle film (§6).

## 2. Rexlox 3D
Desain mengikuti [`REXLOX_CHARACTER_BIBLE.md`](REXLOX_CHARACTER_BIBLE.md) (warna, proporsi, tampak depan). Model 3D-nya ada di [`rexlox3d.ts`](episodes/_TEMPLATE_3D/src/three/rexlox3d.ts), dan tampak samping/belakangnya ditetapkan di bible **§9**.
- **Satuan:** H = lebar kepala = 1 unit. Tinggi total ±2,95 H.
- **Wajah:** decal di depan kepala (mata, alis, mulut, keringat), digambar ulang per ekspresi lewat `setFace(...)`.
- **Ekspresi bawaan:** `smile` (default), `flat` (curiga), dan `o` (kaget). Pupil mengecil saat takut (`pupil` 0,95 → 0,4), mata bisa melirik (`lookX`), dan ada kedip serta tetes keringat.
- **Gerak R6:** `walk(t, amount, freeze)`. Ayunan lengan dan kaki ±0,5 rad, langkah 1,45 siklus/detik, badan naik-turun halus. `freeze` membuat lengan kaku saat takut. **Tanpa getaran cepat** (CLAUDE.md "Gerakan").
- Tidak memakai outline. Gaya render 2D (outline tebal, cel shading) hanya untuk gaya v2.

## 3. Kamera dan potongan
- **Tempo cut wajib (mulai episode setelah EP011, keputusan pemilik 8 Desember 2026):** rata-rata panjang shot **≤ 1,25 detik**, tidak ada shot **> 1,8 detik**, dan paling banyak 10% shot di atas 1,5 detik. Hasil audit EP011: rata-rata 1,62 detik, 22 shot di atas 2 detik, dan yang terpanjang 3,7 detik, jadi terasa terlalu lambat. Kalimat panjang dipecah jadi 2–3 sudut (wide → close-up → detail atau reaksi), jangan ditahan satu kamera. Cek dengan `node scripts/cut-check.mjs` sebelum render.
- **Cut setiap ±1,2 detik.** Pola dasarnya: establishing tinggi → tracking samping → detail (kaki, benda) → close-up wajah → POV atau balik bahu → extreme close-up → shot pengungkapan.
- **Lensa:** `fov` vertikal 30–58°. Close-up wajah memakai fov 40 dengan jarak kamera ±2–2,6 unit.
- **Depth of field:** `aperture` 0,001 (semua tajam) sampai 0,012 (sangat blur), dengan `focus` = jarak ke subjek.
- Setiap cut tetap punya gerak: dorong pelan (push-in), mundur, atau goyang tangan yang **pelan dan halus** (amplitudo 0,006–0,015 unit). Hindari goyang cepat.
- **Ingat format 9:16:** sudut horizontal kamera sempit. Mundurkan kamera lebih jauh daripada yang terasa wajar di layar lebar.

## 4. Cahaya dan set
- **Set pertama:** [`nightStreet.ts`](episodes/_TEMPLATE_3D/src/three/nightStreet.ts), jalan perumahan di malam hari. Berisi rumah bata dan siding, jendela menyala, pagar tanaman, pohon blok, lampu jalan setiap 12 unit, langit bergradasi, bintang, dan bulan.
- **Malam = gelap kebiruan, tapi wajah tetap terbaca.** Hemisphere `0x3d55a0` 1,05, bulan 1,0, exposure 1,05.
- **Key light lembut** mengikuti kamera (intensitas 6–13) supaya wajah tidak hilang di gelap. Jangan dibuat terang (keputusan pemilik: "jangan terlalu terang").
- **Rim light biru** untuk memisahkan siluet gelap dari langit.
- Lampu bisa berkedip (`flicker`) dan padam total untuk momen seram.
- Set baru (rumah dalam, kamar, sekolah, dunia game) dibuat di `src/three/` dengan pola yang sama, dan dicatat di sini.

## 5. Tokoh lain
- Semua tokoh dan monster **buatan sendiri**, blocky ala Roblox.
- **Bayangan** ([`bayangan.ts`](episodes/_TEMPLATE_3D/src/three/bayangan.ts), tokoh demo): tinggi ±6,4 unit, kurus, hitam doff, sedikit membungkuk, dua mata putih kecil yang bercahaya, tanpa mulut.

## 6. Caption
- **1 kata** per caption. Dua kata hanya kalau keduanya sangat pendek. Maksimal 3 sesuai CLAUDE.md.
- **Posisi (keputusan pemilik 6 Desember 2026): di bawah seperti subtitle film**, tepat di atas lapisan tombol YouTube Shorts: **atas teks di y 1500**, tengah horizontal.
- **Gaya:** Fredoka 700, 90 px, putih dengan **garis tepi hitam tebal** (12 px) dan bayangan lembut. Tanpa warna kata kunci.
- Dibuat otomatis oleh `scripts/validate.mjs`: dari timing kata asli (`src/data/utterances.json`, alignment ElevenLabs) bila ada, kalau tidak dari `narasi.srt` dibagi menurut panjang huruf.

## 7. Audio dan render
- `narasi.mp3` diputar **apa adanya**. Ambience dan SFX ada di `public/bed.wav` (volume 0,8), **selalu lebih pelan dari narasi** dan sudah di-duck di bawah suara.
- **Durasi video = durasi `narasi.mp3`.**
- **Render:** `.\render-episode.cmd EPxxx` dari root repo, atau `npm run render` di folder episode.
- **WebGL:** `angle` (GPU Windows, default). Di mesin tanpa GPU: `REXLOX_GL=swangle`. Gambarnya sama, hanya lebih lambat (±4,5 menit untuk 10 detik di server tanpa GPU).
- Semua scene harus **deterministik**: frame yang sama selalu menghasilkan gambar yang sama. Pakai `makeRng(seed)`, jangan `Math.random()`.


## 8. Revisi 6 Desember 2026 (keputusan pemilik)
- **Warna tidak boleh flat:** saturasi +22% dan kontras +6% di grade (`post.ts`), bloom lembut untuk benda bercahaya, matahari lebih terang (2,8) dengan bayangan lebih tegas (radius 1,5), dan hemisphere 1,2 supaya wajah tetap terang. Acuan: kompetitor dengan langit biru cerah, rumput hijau segar, dan bayangan matahari tegas.
- **Gerak tidak boleh kaku:** pakai `backOut()` (overshoot kecil) untuk ganti pose, `jolt()` untuk reaksi kaget, `breathe()` saat diam, dan `walkCycle()` (lengan tertinggal sedikit, badan berputar halus, fase melayang saat lari).
- **Kilas balik:** seperti kompetitor, yaitu potong biasa ke masa lalu. Waktu ditunjukkan lewat karakter versi kecil dan properti (kue ulang tahun, mainan, dll.), tanpa bingkai awan.
- **NPC ramai** di setiap set luar: duduk, mengobrol, naik kendaraan, anak bermain. Bentuk kepala campuran silinder dan balok.
- **Kepala Roblox silinder** untuk Rexlox dan keluarga (bible §9.1).
- **Validasi visual ketat:** [`VISUAL_VALIDATION.md`](VISUAL_VALIDATION.md).
