# Pemetaan master 2D → rig 3D (revisi AYAH ADMIN)

Repo belum punya rig 3D karakter. `rexlox-3d/` hanya berisi studi depan Blender yang belum disetujui, dan tidak dipakai. Karena itu episode ini memakai **adaptasi 3D terpisah** di `src/three/`. Master 2D di `src/characters/` **tidak diubah**: semua angka, warna dan bentuk **dibaca** dari preset lewat `src/master.ts`.

## Satuan dan sumbu

| Item | Nilai |
|---|---|
| Skala | 1 unit dunia = 1 lebar kepala = 250 unit master (`U = 1/250`) |
| Sumbu | +Y ke atas; karakter menghadap +Z; sisi kiri karakter = +X (kanan gambar) |
| Lantai | y = 0; posisi karakter = titik tengah kaki |

## Bagian tubuh

Ukuran diambil dari `computeLayout(spec.scale, sleeve)` milik master.

| Bagian | Ukuran dari master | Kedalaman 3D (konvensi R6, tidak ada di 2D) | Pivot |
|---|---|---|---|
| Kepala | 250 × 220 (x 205–455, y 130–350) | 0,92 × lebar | leher = dasar kepala (330, 350) |
| Torso | `L.torso.w × L.torso.h` (Ayah 272 × 252) | ½ lebar torso | — |
| Lengan | `L.arm.w × L.arm.length`; lengan baju `L.arm.sleeve`, sisanya warna kulit (tangan balok R6, tanpa jari) | lebar lengan (persegi) | bahu = pusat kotak atas lengan |
| Kaki | `L.leg.w × L.leg.visible`; sepatu `L.shoe.h` | kedalaman torso | pinggul = dasar torso |

Badan atas menekuk di pinggul (`lean`, `tilt`, `twist`) supaya merangkak, mendorong dan merunduk bisa dibuat. Kaki tetap lurus seperti R6.

## Rambut dan aksesori

| Bagian | Sumber master | Bentuk 3D |
|---|---|---|
| Rambut | `hair.shape` (polygon/path) | Diekstrusi menembus kedalaman kepala. Siluet depan identik dengan master, dan dari samping tampak sebagai topi rambut. |
| Rambut belakang (Ibu) | `hairBack` | Lempeng di belakang kepala |
| Sanggul (Ibu) | `bun` | Bola |
| Pita (Sinta) | `ribbon` | Tiga balok kecil |
| Goggles (Rexlox) | `headAccessories` | Strap = pita balok 270 × 28 melingkar kepala; lensa = silinder r 31 dan 22 di posisi master (272/385, 140) |

## Wajah

Wajah dilukis setiap frame ke tekstur di **permukaan depan kepala**, jadi ikut berputar dan tidak melayang.

- **Angka ekspresi:** dari `buildFacePoses(spec.face)` + `resolveFace()` master (alis, mata dan kelopak, mulut), termasuk transisi ekspresi berkedip (`expressionChange`).
- **Fitur per karakter:**
  - Kacamata dan janggut tipis Ayah: `face.glasses`, `face.beard`.
  - Bulu mata dan alis cokelat Ibu: `face.eyelashes`, `face.brow`.
- **Mulut bicara:** mengikuti aktivitas kata dari audio. Ini panduan, bukan viseme fonem, dan mulut tertutup saat diam.
- **Pupil:** ikut arah pandang (`lookX/lookY`).
- **Efek komik:** tidak dipakai otomatis (air mata, urat, tanda tanya), sesuai brief.

## Baju

Hanya sisi depan torso yang punya detail master. Sisi lain memakai warna dasar (`top.tone.base`).

| Baju | Sumber | Cara di 3D |
|---|---|---|
| Hoodie Rexlox (logo R, tali, saku), kemeja kotak Ayah (plaid, kancing, saku, kerah), seragam NPC (dasi, lencana) | `top.inner` + `top.outer` | Dilukis ke tekstur sisi depan torso dengan pemetaan referensi → torso yang sama dengan sistem 2D |
| Celemek Ibu | — | Bib dilukis di torso; bagian bawah berupa panel tipis di depan paha |
| Rok Sinta | — | Balok mengembang di pinggul |

## Yang bukan dari master (keputusan teknis, bukan desain)

- Kedalaman semua balok dan pembulatan sudut (0,025–0,075).
- Material matte `MeshStandardMaterial` (roughness ±0,75).
- Bayangan kontak lunak di bawah kaki.
- Bagian belakang/samping baju polos, karena master tidak mendefinisikan tampak belakang. Kalau pemilik desain punya detail belakang, tambahkan di master dulu.
- NPC berbaju bebas di S10 (`src/npc/casual.ts`) tetap **NPC sementara**.

Pemeriksaan visual identitas dari sudut tiga perempat, samping dan belakang **belum dilakukan**, karena Claude tidak menjalankan render. Lihat README untuk cara memeriksanya.

## Revisi arahan produksi (22 Nov 2026)

- **Kinematika murni** (`src/three/kinematics.ts`): hierarki yang sama dengan `Rig3D` menghasilkan kotak tiap bagian (kepala, rambut, torso, lengan, kaki), titik mata/mulut dari koordinat tekstur wajah, normal wajah, telapak tangan dan telapak kaki. Dipakai kamera, pemeriksa, dan penempatan prop (panel admin S01 melewati titik tangan pada frame kontak).
- **Jongkok R6**: kaki R6 tidak punya lutut. Saat pinggul turun (`hipY` < 0) dan karakter diam, kedua kaki membuka secukupnya sehingga telapak tetap di permukaan; saat berjalan, turun kecil dari klip dibatasi −0,03 (gait yang memegang kaki). Klip jongkok/duduk (`duck`, `duckSlump`) mengatur kaki sendiri.
- **Konvensi `headPitch`**: positif = wajah menunduk, negatif = mendongak (diverifikasi dengan FK).
- **Meja raksasa** (`TABLE` 4,4 × 2,4, sisi bawah 2,82): muat dua karakter jongkok bahu-ke-bahu tanpa kepala menembus papan atau kaki meja. Collider memakai konstanta yang sama.
- **Pos reset** jadi konsol setinggi tangan (tombol atas 1,05) agar tekan tombol adalah kontak tangan nyata.

## Perbaikan shot panel admin S01 (23 Nov 2026)

- **Panel fokus** (`UIData.focus`, `adminUI.ts`): judul `ADMIN · 24 JAM`, satu perintah, tombol aksi besar, bar status (ikon ✓/✕ + teks). Label terkecil 80 px pada lebar 1280; kanvas 2560 px agar tajam di 4K. Semua teks ada di kolom luar (`FOCUS.cx`), tombol memanjang ke tepi sisi lengan, dan lengan menekan **ujung** tombol, bukan labelnya.
- **Bidang panel eksplisit** (`panelFocus`): tegak, normal mendatar dan diatur sendiri, tidak lagi dipasang lewat tiga titik tangan yang membuat panel miring dan menghadap kepala. Titik sentuh = sudut ujung lengan yang paling depan pada frame kontak (FK rig). Bidang melewati titik itu, sehingga lengan menyentuh tombol dan tidak menembus panel.
- **Blocking Ayah**: posisi seperti presenter (yaw 0,3 saat menekan). Panel tegak di sisi kanannya, sedikit di belakang garis bahu, menghadap 40° dari sumbu kirinya ke depan. Bahu berada di sisi depan bidang, jadi lengan masuk ke muka panel.
- **Gerak tekan** (`M.pressPanel`): antisipasi → badan condong menjauh (tilt) saat hover 12 cm di depan tombol → condong ke panel, kontak tepat di frame tekan → tahan 3 frame → lepas ke depan → turun. Lengan R6 pendek dan menekan searah sumbunya, jadi rotasi bahu saja tidak bisa menjauhkannya dari panel; yang membawa tangan adalah bahu.
- **Kamera pembuka** (anchor, bukan director):
  - S01-01 medium 3/4 di antara normal panel dan arah depan Ayah. Jaraknya dicari supaya kepala dan keempat sudut panel masuk margin.
  - S01-02 insert tepat di normal panel (≈ 0°), push 2,0 → 1,9, panel sedikit tinggi agar pita caption bebas.
- **Waktu**: tekan pindah dari @12 ke @22, supaya urutan lihat → dekati → tekan → status muat di dua shot. Dialog dan audio tidak berubah. "Yah!" (R001 @24) pre-lap di atas insert dengan pengecualian tertulis.

## Revisi acting dan lingkungan S01 (23 Nov 2026)

**Wajah berlapis** (`src/three/faceAct.ts`, `Member3D.face` / `layered`):
- Mata, alis, dan mulut diam punya kunci masing-masing. Mata berubah dulu, alis menyusul 2 frame, mulut 4 frame, masing-masing selama 8 frame dengan easing.
- Kedip hanya muncul di kunci yang memintanya (`blink: true`) dan pada kedip idle. Tidak ada lagi pergantian seluruh wajah serentak di balik kedip.
- Semua bentuk diambil dari geometri wajah master (posisi mata, lebar alis, kurva mulut). Desain karakter tidak berubah.
- Mulut bicara tetap hanya dibuka oleh audio (`mouthOpenAt`).
- Kelopak atas ikut turun saat menatap ke bawah.
- Senyum lebar bermulut terbuka milik Ayah (Senang master) tidak dipakai di S01.
- Rexlox memakai `layered: true`: ekspresinya tetap mengikuti tag naskah, tetapi berubah bertahap per kanal.

**Klip gerak baru** (`motion.ts`):
- `firmBeat`: satu ketukan tangan tegas, lalu settle.
- `reactBeat`: jeda reaksi, kepala miring dan dagu naik.
- `pleasedNod`: tangan di pinggang dan dua anggukan pelan.

**Waktu**: `/homework` ditekan @126, sebelum A001 (@140). Ayah sudah menghadap Rexlox saat mengucapkan aturannya. `/timer` tetap @398 sebagai satu-satunya gestur A002.

**Eyeline**:
- Rexlox yaw −1,25 (36° dari Ayah, condong ke kamera).
- Ayah menghadap Rexlox dengan cheat 14° saat bicara.

**Lingkungan** (`SchoolGrounds3D`, hanya S01):
- jalan batu dari lapangan lewat gerbang pagar ke pintu sekolah, dengan sambungan per meter dan kerb di kedua sisi;
- kerb di tepi lapangan;
- tiang bendera, papan PENGUMUMAN "PR DULU, BARU MAIN", bangku, dan rak sepeda;
- pohon besar membingkai sisi sekolah, pohon kecil makin jauh ke belakang;
- panel admin berdiri di tiang ramping dengan alas (tidak melayang).

**Perubahan bersama semua adegan**:
- `School3D`: pintu ganda dengan kusen tebal yang menonjol dari dinding, kanopi, dua anak tangga, serta jendela berbingkai dan berambang.
- Pagar mendapat gerbang di x −7,6…−4,4.

**Cahaya** `arenaKey` (S01):
- satu matahari utama yang lebih rendah dan lebih frontal;
- cahaya langit dikurangi dari 0,65 ke 0,42, fill 0,36, rim 1,4;
- kabut dimulai di 30 agar latar lebih terang dan terpisah;
- bayangan kontak lembut di bawah kaki setiap karakter dan di bawah properti.

Tidak memakai bloom, blur, atau tekstur ramai.

## Gaya S01 untuk semua adegan (23 Nov 2026, disetujui pemilik)

- **Wajah berlapis di semua adegan:**
  - Ekspresi tiap tokoh dibuat otomatis dari tag naskah tiap kalimat (`speakAct`/`listenAct`) dan dari ekspresi yang ditulis manual (`exprAct`).
  - Senyum lebar bermulut terbuka tidak dipakai sebagai wajah dasar.
  - Mulut hanya bergerak saat tokoh bicara.
- **Pandangan dicondongkan ke kamera** (`Member3D.cheat`):
  - Tokoh utama menatap titik sedikit di depan lawan bicara, ke arah kamera (+Z, atau −Z untuk adegan rumah S07).
  - Besarnya paling banyak setengah jarak antara keduanya.
- **Posisi V:** pasangan berdiri membuka ke arah kamera, bukan saling menyamping.
- **Penonton menoleh ke pembicara:** cukup jauh supaya kepala dan mata bisa menjangkau pembicara.
- **Antisipasi sebelum berjalan:** tokoh mulai menghadap arah jalan 16 frame sebelumnya (dulu 30).
- **Jalan dipindah keluar dari dialog:** jalan di tengah kalimat membuat tokoh berbalik dari kamera.
- **Kunci arah setelah melangkah:** tanpa kunci yaw setelah melangkah, tokoh tetap menghadap arah langkahnya.
- **Panel Ayah** (`sidePanel`): ditempatkan di samping, mengikuti S01, dan diketik dengan jangkauan ke samping (`panicTypingSide` / `pressPanel`).
- **Kamera otomatis:**
  - mencoba sudut dari arah wajah;
  - punya varian OTS dengan geseran lebih kecil (bahu 19 %);
  - mengizinkan kepala penghalang di tepi bingkai (≤ 20 %);
  - wide shot memakai batas wajah dasar;
  - shot INSERT, POV dan TRACK tidak terkena aturan kepala;
  - TRACK yang `fixed` dipakai persis seperti tertulis.
- **Pengecualian baru:** `away` (membelakangi kamera saat berjalan pergi tanpa dialog) dan `listener` (pandangan saat antisipasi). Semuanya tertulis per shot beserta alasannya.
