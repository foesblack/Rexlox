# Rexlox 3D sinematik v1 — spesifikasi yang disetujui

## Persetujuan

- **Pemilik repo menyetujui rancangan ini secara eksplisit di chat.** Arahan tertulis
  diteruskan oleh Codex pada 13 November 2026 setelah audit ForrfsRigLite (`5aff7b8`).
- **Cakupan terbatas:** persetujuan ini hanya berlaku untuk model 3D di `rexlox-3d/`.
  Isinya:
  - bentuk volume samping, belakang, dan tiga-perempat dari desain di bawah;
  - studi still tampak samping, belakang, dan 3/4 dari desain tersebut.
- **Tidak termasuk:** perubahan identitas depan, bible 2D, master PNG/SVG, `src/`,
  atau hash di `shared/`. Bible §5 dan §8 tetap tertulis BELUM DITENTUKAN untuk 2D.
  Dokumen ini adalah pengecualian terbatas untuk 3D, sesuai `rexlox-3d/CLAUDE.md`.
- **Revisi:** semua angka depth dan ukuran detail di bawah adalah **nilai v1 yang
  dapat direvisi**. Angka-angka ini bukan bagian dari master identitas.

## Desain yang disetujui (kata-kata pemilik, diringkas)

1. Identitas dan proporsi **depan** mengikuti master dan pengecualian bible
   (Style Pass v2).
2. Badan blocky Roblox R6 dengan sudut sedikit membulat. Kepala mendekati kubus
   membulat.
3. Spike rambut hitam bervolume, berlanjut ke atas dan belakang, dengan siluet depan
   tetap sama.
4. Goggles di dahi. Strap polos melingkar, tanpa gesper.
5. Hoodie biru dengan hood kecil terlipat di punggung. Logo "R" hanya di depan.
   Ada tali putih dan kantong depan. Punggung polos.
6. Celana hitam. Sepatu putih berupa balok membulat dengan sol tipis, tanpa tali baru.
7. Model bervolume, bukan ekstrusi gambar berlapis.
8. Rig sendiri: satu armature, enam bagian utama R6 yang kaku (kepala, torso,
   2 lengan, 2 kaki), tanpa siku atau lutut. Rambut, goggles, dan pakaian mengikuti
   bagian induknya.
9. Kontrol root, badan, kepala, dan FK anggota badan. IK dan LookAt boleh ditambahkan
   bila stabil tanpa dependency cycle.
10. Kedip dan ekspresi senang. Ekspresi lain sesuai bible bila memungkinkan.
11. Tidak memakai binary atau tekstur kandidat yang asalnya belum jelas.

## Nilai v1 (1 unit Blender = 1H = 250 unit SVG; Z ke atas; depan = −Y)

Lebar dan tinggi depan diambil dari `shared/proportions.json`, `layout.ts`, dan
koordinat bagian 2D (melalui `rexlox_v1.py`). Depth di bawah adalah pilihan v1.

| Bagian | Depth v1 | Pembulatan v1 | Catatan |
|---|---|---|---|
| Kepala | 0.92H | 0.12H (≈ radius sudut bawah 2D 32/250) | mendekati kubus |
| Torso / hoodie | 0.52H (½ lebar, rasio R6) | 0.035H | punggung polos |
| Lengan (lengan baju + tangan) | 0.44H (penampang persegi) | 0.05H | tangan sedikit masuk ke lengan baju |
| Kaki / celana | 0.52H (penampang persegi) | 0.016H | — |
| Sepatu | 0.60H (lebih maju 0.06H dari celana) | 0.04H | putih |
| Sol | tinggi 0.03H, warna `shoes.shade` (#CDD5E0) | 0.012H | tanpa tali |
| Rambut | loft dari poligon rambut preset; ujung spike tersapu ke belakang (+0.12H) dan sedikit turun di belakang | — | siluet depan = preset |
| Rambut belakang | menutup belakang kepala sampai 0.27H di atas dagu | 0.03H | — |
| Strap goggles | cincin melingkar setebal 0.03H, tinggi sama dengan strap 2D | — | polos #183070 |
| Lensa | kaca reflektif, cekung 0.015H dari bingkai | — | — |
| Hood | blok 0.66 × 0.13 × 0.27H terlipat di punggung atas, dengan pelapis `collar` | 0.06H | — |

**Catatan identitas depan:**
- Segmen strap 2D yang lebih terang (#2F4FC0) diganti strap polos sesuai persetujuan
  ("strap polos"). Kilau pada strap sekarang berasal dari cahaya.
- Bayangan dan kilau cel 2D (shade/shine) tidak dimodelkan sebagai geometri; perannya
  diganti pencahayaan.
- Wajah, logo "R", tali, dan kantong tetap berupa detail tipis di permukaan depan,
  seperti decal R6.

## Material dan cahaya (pemeriksaan bentuk)

- Principled BSDF:
  - kain matte (roughness 0.85–0.9, sedikit sheen);
  - kulit 0.5;
  - rambut 0.45;
  - bingkai goggles metalik;
  - lensa roughness rendah dengan coat.
- Tidak ada emission datar untuk model.
- Cahaya: key area lembut dari kiri-atas depan (sesuai arah cahaya 2D), fill dingin
  dari kanan, rim dari belakang, world gelap, lantai matte. View transform Standard.
- Preview 25% (270x480), Cycles CPU 2 thread. Hanya still, tidak ada animasi.

## Ekspresi

Nilai alis, mata, kelopak, dan mulut disalin dari
`src/characters/base/face/expressions.ts` (senang, sedih, kaget, marah, tekad) dan
diperiksa oleh tes paritas.

Keterbatasan v1:
- efek tear dan vein belum dibuat;
- kelopak berbentuk elips yang diskalakan dari atas, sehingga kelopak datar marah
  hanya didekati;
- penasaran (khusus Adik) tidak dibuat.

Kontrol (properti di bone `root`):
- `expression`: 0 senang, 1 sedih, 2 kaget, 3 marah, 4 tekad;
- `blink`: 0..1.

## Rig

Satu armature `RexloxRig`:
- `root` → `body` → `torso` → `head`, `arm.L/R`
- `body` → `leg.L/R`
- Target `ik_arm.L/R`, `ik_leg.L/R`, dan `look` di bawah `root`.

IK lengan dan kaki satu segmen berupa Damped Track ke target. LookAt kepala juga
Damped Track. Untuk ketiganya, influence-nya sendiri adalah kontrol yang di-key
(default 0 = FK). Rig tidak memakai driver. Driver hanya ada di wajah, untuk
visibilitas ekspresi dan skala kelopak, dan semuanya simple expression.

## Pemakaian

```powershell
& 'F:\blender\blender.exe' --background --factory-startup --python rexlox-3d/blender/build_rexlox_v1.py -- --output rexlox-3d/build/rexlox-v1-b.blend --render front,threequarter
& 'F:\blender\blender.exe' --background --factory-startup --disable-autoexec rexlox-3d/build/rexlox-v1-b.blend --python rexlox-3d/blender/check_rexlox_v1.py -- --report rexlox-3d/build/rexlox-v1-b-check.json
$env:REXLOX_BLENDER='F:\blender\blender.exe'; python -m unittest discover -s rexlox-3d/tests -v
```

Output hanya ke `rexlox-3d/build/` (diabaikan git). File yang sudah ada ditolak.
`--render` hanya menerima `front` dan `threequarter`.

## Hasil lokal 13 November 2026 (Blender 5.3.0, i5-4590, Cycles CPU 2 thread)

- Build `rexlox-v1-a.blend`: 111 objek, 87 mesh, 10 782 segitiga, 13 bone (6 bagian
  utama deform + root/body + 5 target). Pembuatan geometri 0.17 detik (tanpa waktu
  start Blender).
- Still 270x480, 24 sampel + OIDN:
  - depan **7.23 detik**;
  - 3/4 **5.13 detik**.

  Waktu diukur di sekitar `render.render`, termasuk sinkronisasi scene. Ini bukan
  perkiraan durasi animasi.
- `check_rexlox_v1.py` pada file yang dibuka ulang (autoexec mati): **PASS**.
  - **File:** format 1080x1920 @ 30 fps, frame 1–90; satu armature; enam bagian deform;
    semua part di-parent ke bone; tidak ada action, image, library, atau material
    emission.
  - **Driver:** 152 driver wajah, semuanya simple expression dan valid; rig sendiri
    tanpa driver.
  - **Proporsi:** ekstensi depan bagian sama dengan spesifikasi (galat 0.0); torso,
    lengan, dan kaki sesuai `proportions.json`; tinggi total 2.952H (bible ≈2.9H);
    sol di z = 0.
  - **Transform:** FK lengan rigid; aksesori kepala ikut kepala; `body` menggerakkan
    semua bagian; torso menggerakkan lengan tetapi tidak kaki; aim IK lengan dan
    kaki 0.0°; LookAt memutar kepala.
  - **Wajah:** lima ekspresi saling eksklusif; kedip 0.001 → 1.0 menutup mata.
- Tidak ada "Dependency cycle" di log build maupun cek.
- Unittest: 45 tes lulus dengan `REXLOX_BLENDER` (termasuk build + reopen + cek Blender).

## Keterbatasan yang diketahui

- Still 3/4 diambil dari sisi kiri depan karakter. Hood dan punggung belum terlihat
  di still mana pun, sehingga bentuk belakang belum diperiksa secara visual.
- Rambut adalah satu loft dari poligon preset. Ini volume, tapi masih sederhana
  (belum ada helai atau spike individual di belakang).
- Tear, vein, penasaran, dan mata "smile" belum dibuat. Kelopak marah hanya didekati.
- Mengubah `expression` atau `blink` lewat Python perlu `rig.update_tag()`. Di UI dan
  lewat keyframe, Blender men-tag sendiri.
- Viewport GUI Blender 5.3 di Intel HD 4600 belum diuji (lihat audit rig: Workbench
  crash di background).

## Revisi v1.1 — kepala, rambut, goggles (disetujui pemilik: "mulai A–C")

Usulan A–C dari ringkasan riset 13 November 2026. Identitas dan ukuran depan tidak berubah.

- **A. Kepala:** bevel 4 segmen (sebelumnya 3). Radius 0.12H dan ukuran depan sama.
- **B. Rambut:** loft tunggal v1 diganti 22 bagian kaku yang semuanya mengikuti bone `head`:
  - `HairCap`: poligon preset tanpa lima ujung spike, di-loft ke belakang dengan puncak
    yang menurun (skala tinggi 1.0 → 0.55).
  - `HairSpike.F1–F5`: penampang segitiga lembah–ujung–lembah dari poligon preset.
    Penampang depan = segitiga 2D (cap + lima segitiga = poligon preset, diuji).
    Ujungnya tersapu 0.22H ke belakang dan memendek menjadi 0.5 dari tinggi di depan.
  - `HairSpike.B1–B8`: **dua baris** spike piramida di atas/belakang. Ini pilihan v1.1
    dan bisa dikurangi menjadi satu baris.
  - `HairBack`: panel belakang dengan tepi tengkuk bergerigi (5 ujung, turun sampai
    1.86H), menggantikan balok rata v1.
  - `HairSpike.C1–C7`: dua baris spike di panel belakang yang mengarah ke belakang dan
    bawah. Ujung terjauh berada 0.655H dari pusat, atau 0.195H di belakang kepala.
  - Faceted chunky dengan shading flat, tanpa tekstur.
- **C. Goggles:** strap ring tetap.
  - Tabung pendek dari strap ke bingkai.
  - Bingkai torus (R 0.104 + r 0.020 = radius luar 0.124H = bingkai 2D) dengan depan
    di y = −0.568 (kedalaman 0.068H dari strap).
  - Lensa kubah cembung (sag 0.018H) dengan puncak di −0.546, jadi tetap cekung
    terhadap bingkai.
  - Highlight lensa duduk di permukaan kubah.
- Builder menerima still studi `side` dan `back` (masuk cakupan persetujuan v1),
  selain `front` dan `threequarter`.

### Hasil lokal v1.1 (Blender 5.3.0, i5-4590, Cycles CPU 2 thread, 270x480, 24 sampel + OIDN)

- `rexlox-v1-b.blend`: 135 objek, 109 mesh, 13 310 segitiga; geometri 0.18 detik.
- Still: depan 4.88 detik, 3/4 4.92 detik, samping 4.10 detik, belakang 4.80 detik.
  Waktu diukur di sekitar `render.render`.
- `check_rexlox_v1.py` pada file yang dibuka ulang: **PASS, 37 cek**. Cek baru:
  - ujung spike depan = titik 2D (galat 0.0);
  - tinggi total tetap 2.952H;
  - kedalaman rambut 1.195H;
  - 22 bagian rambut;
  - spike belakang berada di belakang kepala;
  - radius luar bingkai 0.124H;
  - lensa cekung terhadap bingkai dan goggles dalam;
  - bevel kepala lebih halus dari badan.
- Tidak ada "Dependency cycle". Unittest: 47 tes lulus dengan `REXLOX_BLENDER`.

### Keterbatasan v1.1

- Sisi kepala di bawah strap tetap kulit (sideburn berhenti di 2.32H, seperti v1).
  Bila perlu, rambut samping bisa ditambah setelah ditinjau.
- Spike faceted belum punya bevel. Dari dekat, ujungnya tajam.
- Pencahayaan masih studio netral. Look malam/sinematik (usulan D–G) belum dikerjakan.

## Revisi v1.2 — rambut tampak samping (arahan pemilik, 14 November 2026)

Arahan: perbaiki rambut tampak samping saja. Massa rambut mengikuti kepala, dan spike
menjadi kelompok bervolume yang menyatu, tanpa pelat bertumpuk atau ujung panjang
mendatar ke belakang. Siluet depan dipertahankan. Badan, wajah, rig, dan goggles
tidak diubah.

- **Massa:** `HairMass` adalah kotak membulat yang membungkus atas, samping, dan
  belakang kepala (y −0.48..0.50, z 2.38..2.62, bevel 0.10). Di belakang, `HairBack`
  turun sampai 2.00. `Sideburn.R/L` berada di sisi kepala sampai 2.32H.
  `HairFront` adalah loft pendek: depannya garis lembah poligon preset, belakangnya
  melandai ke atas massa.
- **Spike:** 15 piramida dalam lima kolom × tiga baris.
  - Baris depan berupa segitiga lembah–ujung–lembah 2D.
  - Dua baris di belakangnya makin rendah (0.82 dan 0.55 dari tinggi depan).
  - Alas antarbaris tumpang tindih dan tertanam di massa, jadi kelompoknya menyatu.
  - Ujung bergeser paling jauh 0.12H dari pusat alasnya. Tidak ada ujung yang
    menjorok ke belakang.
- **Tengkuk dan belakang:** 5 kunci yang mengarah ke bawah, ditambah 7 kunci yang
  rebah di punggung kepala.
- **Lain-lain:** material rambut roughness 0.72 dan spekular 0.2 (sebelumnya 0.6 dan
  0.3), supaya ujung spike tidak tampak abu-abu.
- **Siluet depan:** setiap vertex dan titik tengah tepi rambut, bila dilihat dari depan,
  berada di dalam poligon 2D ∪ kepala ∪ strap. Ini diuji di Python dan di Blender.
  Ujung spike depan = titik 2D, tanpa clamp x.

### Hasil lokal v1.2 (`rexlox-v1-f`, Blender 5.3.0, Cycles CPU 2 thread, 270x480, 24 sampel + OIDN)

- 145 objek, 13 968 segitiga.
- Still: depan 5.14 detik, samping 4.25 detik, 3/4 5.18 detik, belakang 4.93 detik.
- Cek Blender: **PASS, 39 cek**, termasuk `hair_inside_front_silhouette`,
  `front_spike_tips_match_2d` (0.0), `no_long_horizontal_tips` (0.12), dan
  `hair_follows_head` (belakang +0.095H, depan −0.035H).
- Unittest: 47 tes lulus. Tidak ada dependency cycle.
- **Mask siluet depan ortografis** (rambut + kepala + strap, dibandingkan dengan target
  2D, skrip audit di luar repo):

  | | v1.1 | v1.2 |
  |---|---|---|
  | Piksel di luar target 2D | 5 199 | 0 |
  | Piksel target yang tidak tertutup | 3 275 | 1 707 |

  Garis atas rambut di still depan perspektif sama dengan v1.1 per kolom, dengan
  selisih paling banyak 1 piksel.
- Percobaan `rexlox-v1-e` (alas spike depan diturunkan ke massa) ditolak. Lembahnya
  menjadi lebih dalam, sehingga 17 571 piksel target tidak tertutup.

### Keterbatasan v1.2

- Ada garis lengkung tipis di tempat `HairFront` bertemu bevel massa (terlihat dari depan).
- Spike masih faceted tanpa bevel.
- Sisa 1 707 piksel yang tidak tertutup belum diverifikasi per area. Dugaan saya:
  sebagian karena target memperlakukan strap sebagai persegi padahal sudutnya membulat,
  dan sebagian karena clamp sideburn ±0.512.
