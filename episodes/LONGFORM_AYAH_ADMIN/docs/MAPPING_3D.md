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
