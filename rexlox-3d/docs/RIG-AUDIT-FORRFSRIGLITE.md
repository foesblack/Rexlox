# Audit kandidat rig: ForrfsRigLite — 13 November 2026

Status: **laporan untuk ditinjau pemilik/Codex.** Belum ada implementasi rig,
belum ada binary kandidat di repo, belum ada render sudut selain depan.

## 1. Sumber yang diaudit

- Repo: `github.com/notforrf/ForrfsRigLite`, HEAD `528fd1d` (7 Mei 2026),
  14 commit, satu penulis (`notforrf`). Disalin ke folder audit terpisah
  di luar repo Rexlox; tidak ada file kandidat yang masuk ke repo.
- Isi tree (tanpa kode Python, tanpa add-on):

| File | Ukuran | sha256 |
|---|---|---|
| `Forrf's Rig Lite R6.blend` (zstd, disimpan Blender 5.1.29) | 283 137 B | `e9fca902…7b7e4f253` |
| `Textures/R6 - Texture.png` (4096x2048) | 6.3 MB | `3dcad935…e364a085f` |
| `Textures/FloorTexture.001.png` (3500x3500) | 1.6 MB | `2d5528b2…5882a126` |
| `LICENSE` (MIT, "Copyright (c) 2026 notforrf") | 1 065 B | — |

Riwayat juga memuat `Forrf's Rig Lite[V0.51].rar` (8.5 MB) yang kemudian dihapus.
Arsip itu tidak dibuka.

## 2. Cara pemeriksaan (aman)

- Blender 5.3.0 (`F:\blender\blender.exe`), selalu dengan
  `--background --factory-startup --disable-autoexec`, pada **salinan** .blend.
  Tidak ada add-on yang dipasang. File kandidat tidak pernah disimpan ulang
  (hash salinan tetap sama setelah semua uji).
- Skrip pemeriksa ditulis sendiri dan hanya membaca: inventaris data-block,
  armature, constraint, driver dan text block. Text block hanya dibaca sebagai teks.
- Hasil: `autoexec_fail = False` dan tidak ada library tertaut.
  Satu text block, `Agreement` (9 baris, `use_module = False`): berisi teks lisensi
  MIT dan tautan Discord, bukan kode.
- **Driver: 97 buah, semuanya SCRIPTED tapi "simple expression".** Ekspresinya
  seperti `var`, `1-var`, `IK/1.4`, `min(var/0.55,var_001)`, dan
  `min((abs(cos(X))+abs(sin(Y)))/2.7,0.4)`. Semuanya dievaluasi tanpa Python,
  jadi tetap berfungsi dengan autoexec mati. Satu driver tidak valid:
  `edit_bones["Head"].use_inherit_rotation` (`var + True`).

## 3. Temuan teknis

**Struktur**
- 95 objek: 4 armature (`Rig` 73 bone, `IK` 12, `SoftIK` 8, `__CamRig` 12),
  90 mesh (sekitar 60 di antaranya widget/visualisasi), 1 kamera, 9 action.
- **Mesh badan kaku, tidak di-skin.** Head, Torso, Arm dan Leg masing-masing satu
  mesh tanpa vertex group, mengikuti bone lewat constraint objek `CHILD_OF`
  (dengan inverse matrix). Ada tiga varian per bagian (`.`, `.001` tekstur/polos,
  `.002` kerucut arah) yang ditukar lewat driver `hide_viewport`.
- Ukuran memakai unit R6 standar: torso 2x2x1, lengan/kaki 1x2x1, kepala sekitar
  1.2 (517 vertex, membulat). Bagian lain berupa kotak bevel 42 vertex.
- **Semua 105 bone diberi `use_deform = True`**, termasuk kontrol dan slider.
  Tidak ada pemisahan DEF/CTRL/MCH.
- IK tangan dan kaki memakai **armature terpisah** (`IK`, `SoftIK`) yang saling
  membaca lewat constraint lintas objek (`COPY_LOCATION`, `CHILD_OF`, `TRACK_TO`).
- **Blender melaporkan 15 dependency cycle** saat file dibuka (antara lain
  `Head.001 ↔ HeadIK` lewat driver `Copy Rotation.influence`). Hasil evaluasi
  bisa bergantung pada urutan evaluasi, dan ini cenderung berbeda antarversi.
- **Action "Welcome!" (fake user, 78 channel) aktif di `Rig`.** Saat file dibuka,
  key action ini menimpa pose manual. Dengan action terpasang, FK dan IK tampak
  "tidak bekerja". Setelah action dilepas di memori:
  - FK: rotasi `R.Arm.001` sebesar 1.2 rad memindahkan mesh lengan kanan
    (pusat (1.5,0,3.0) → (1.637,0,3.778)). **Lolos.**
  - IK: slider `R.ArmIK` = 1.4 lalu `R.IKTarget.001` digeser (0,1,1): mesh
    berpindah ke (1.5,−0.723,3.786). **Lolos.**
  - LookAt kepala: belum terbukti dalam uji singkat ini (perlu uji terpisah).
- Scene asal 1920x1080, 60 fps, AgX, rig kamera letterbox lanskap. Ini tidak cocok
  dengan kontrak 1080x1920 @ 30 fps, dan memang tidak akan dipakai.

**Kompatibilitas Blender 5.3**: file 5.1.29 terbuka di 5.3.0 tanpa error fatal.
Muncul 15 peringatan cycle dan 1 driver tidak valid. Action berlapis (Blender 5)
terbaca.

**Beban PC (i5-4590 / RAM 8 GB / Intel HD 4600)**
- Evaluasi depsgraph rig kandidat: rata-rata **4.6 ms/frame**, maksimum 15 ms
  (120 frame, pose berubah tiap frame). Ringan.
- Still Cycles CPU 480x480, 4 sampel, 2 thread: sekitar 1.1–1.9 detik.
- **Render Workbench crash** (`EXCEPTION_ACCESS_VIOLATION`). Log Blender:
  `The OpenGL implementation doesn't support ARB_shader_draw_parameters` dan
  `ARB_get_texture_sub_image`, lalu shader `workbench_prepass_*` gagal dikompilasi.
  Artinya Workbench dan EEVEE (jalur GPU yang sama) tidak bisa dipakai di HD 4600
  dengan Blender 5.3. Ini **berlaku untuk semua rig**, bukan hanya kandidat ini.
  Cycles CPU berfungsi. **Belum diuji:** apakah GUI/viewport Blender 5.3 bisa
  dibuka di PC ini. Padahal rigging dan animasi interaktif membutuhkan viewport.

## 4. Lisensi dan asal aset

- **Rig/armature/driver:** MIT dari `notforrf`. Boleh dipakai, diubah, dan dipakai
  komersial dengan menyertakan notice MIT.
- **Mesh kepala/badan dan tekstur: asal tidak didokumentasikan.** Nama material
  `Templater61Mtl` dan kepala membulat 517 vertex sangat mirip aset avatar R6 standar
  Roblox. Pihak ketiga tidak berhak me-relisensi geometri milik Roblox menjadi MIT.
  Ini **risiko yang belum terselesaikan**, bukan bukti pelanggaran.
- `R6 - Texture.png` hanyalah peta orientasi UV (FRONT/BACK/R/L/UP/DOWN dan wajah
  abu-abu). Tepinya buram seperti hasil upscale, dan asal-usulnya tidak diketahui.
  Tekstur ini tidak berguna untuk identitas Rexlox. Bible juga melarang gambar AI,
  jadi tekstur yang asalnya tidak pasti sebaiknya tidak dipakai.
- `RulesOfThird.png` ter-pack dari path lokal penulis (`D:\Documents\...`);
  tidak relevan.
- Readme menyebut "Left Right's camera rig", yaitu kredit pihak ketiga tanpa
  lisensi tertulis. Bagian kamera tidak akan dipakai.

## 5. Rekomendasi

**Jangan memakai .blend, mesh, atau tekstur kandidat di produksi.** Pakai sebagai
**referensi desain kontrol saja**. Alasannya:
1. Asal mesh dan tekstur tidak jelas (kemungkinan aset Roblox), sedangkan
   identitas Rexlox wajib dari master sendiri.
2. Struktur rapuh untuk pipeline otomatis: 15 dependency cycle, 3 armature
   lintas-constraint, semua bone deform, inverse `CHILD_OF` yang harus di-reset
   setiap kali proporsi diubah, dan action bawaan yang menimpa pose.
3. Proporsi R6 standar sangat berbeda dari Rexlox (lengan kandidat sekitar 0.83H
   lebar kepala, Rexlox 0.44H). Mengubah ukurannya sama beratnya dengan membangun
   ulang.
4. Rig untuk badan R6 kaku itu kecil. Membangunnya dengan skrip di
   `rexlox-3d/` lebih bisa diuji dan direproduksi daripada mengimpor binary.

**Yang boleh dipakai ulang (konsep, bukan file):** pola slider IK/FK dengan
driver simple expression (aman tanpa autoexec), ide koreksi ground-clip untuk
kaki, LookAt kepala dengan slider influence, pengelompokan bone collection
(Main/Controls/IK/FK/Hidden), dan visual center-of-mass untuk posing. Kalau ada
ekspresi yang disalin hampir verbatim, sertakan notice MIT `notforrf` di `docs/`.

## 6. Usulan pendekatan (belum dikerjakan)

Tahap 0 (pemilik):
- Uji apakah Blender 5.3 GUI terbuka dan viewport stabil di HD 4600. Kalau tidak,
  tentukan dulu jalur kerja: animasi via skrip/pose JSON plus still Cycles CPU, atau
  pakai PC lain untuk pekerjaan interaktif.
- Pilih opsi desain di §7.

Tahap 1: `rexlox-3d/blender/build_rexlox_rig.py`, dibuat sepenuhnya oleh skrip
dengan fitur bawaan Blender (tanpa add-on), satu armature:
- Bone `DEF-` (Torso, Head, Arm.L/R, Leg.L/R) dengan pivot dari
  `shared/proportions.json` dan `layout.ts` (pivot lengan, sudut engsel ketiak −57°
  untuk melambai, pivot kaki di bawah torso).
- Kontrol `CTRL-` (Root, Torso, Head, lengan dan kaki FK; target IK kaki dan lengan,
  LookAt) dan helper `MCH-` tersembunyi. Untuk anggota badan satu segmen, IK cukup
  berupa aim (Damped Track) dengan slider influence.
- Mesh bagian badan di-parent ke bone (bone parent), tanpa `CHILD_OF` dan tanpa
  skinning, sesuai sifat R6 yang kaku.
- Hanya driver simple expression, tanpa action bawaan.

Tahap 2: tes otomatis (Blender background, autoexec mati):
- Log tanpa "Dependency cycle".
- Siluet depan bounding box sama dengan proporsi bible dan front study.
- Pose master (lengan kiri −57°, lengan kanan sekitar 6°) dapat dicapai.
- FK, IK, dan LookAt menggerakkan mesh sesuai harapan.
- Evaluasi di bawah 10 ms/frame.
- Hanya still depan.

Tahap 3: setelah turnaround disetujui, bangun volume (depth) bagian badan lalu
idle/wave. Sudut lain baru dirender setelah persetujuan tertulis.

## 7. Pilihan desain untuk persetujuan pemilik (BELUM DITENTUKAN di bible)

Belum ada yang dipilih. Angka dalam H (lebar kepala). Pilihan "A" paling dekat
dengan konvensi R6. Tidak ada opsi yang boleh dirender sebelum dipilih.

| Bagian | Opsi A | Opsi B | Opsi C |
|---|---|---|---|
| Depth kepala | 1.0H (kubus, seperti R6) | 0.8H | — |
| Depth torso | 0.52H (½ lebar, rasio R6) | 0.65H | — |
| Penampang lengan/kaki | persegi (depth = lebar: 0.44H / 0.52H) | depth 0.8× lebar | — |
| Rambut samping/belakang | spike berlanjut melingkari kepala, belakang rata sampai atas tengkuk | spike hanya atas/depan, belakang berupa topi rambut halus | — |
| Strap goggles | melingkar penuh, warna strap seragam #183070, tanpa gesper | melingkar, gesper kecil abu-abu di belakang | — |
| Hood | tidak ada | hood terlipat datar di punggung atas | — |
| Logo "R" | hanya depan | — | — |
| Sepatu samping/sol | balok putih polos, tanpa sol terpisah | sol abu tipis (≈0.03H) di bawah | sol + tali sederhana |
| Punggung hoodie | polos biru | polos + kantong tidak ada (kantong hanya depan) | — |

Catatan: depth torso, hood, dan strap memengaruhi siluet samping. Bible §5 meminta
referensi atau konfirmasi sebelum membuat tampak samping, 3/4, atau belakang.
