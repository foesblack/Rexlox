# Checklist S01–S10 (revisi 3D)

Arti kolom:

- **Kode:** apa yang sudah ada di kode adegan (`src/scenes3d/Sxx.tsx`, `src/three/shots/Sxx.ts`).
- **Visual:** status pemeriksaan gambar. Semua masih **BELUM DIPERIKSA**: Claude tidak menjalankan render, still, atau preview. Typecheck dan validasi tidak membuktikan gerak halus, bebas clipping, atau identitas sempurna.

Semua adegan memakai shot list **manual** (`docs/SHOTLIST.md`, 157 shot) dan **tidak memakai autoShots**. Tidak ada fallback otomatis untuk pemilihan kamera.

Satu-satunya perilaku otomatis yang tersisa: gestur bicara (satu gestur per kalimat sesuai tag) dan toleh pendengar ke pembicara. Keduanya hanya berlaku saat tidak ada aksi yang disutradarai di rentang itu.

| Adegan | Staging 3D | Tujuan aksi | Pergantian pandangan | Gerak pendengar | Kontak kaki/prop | Motivasi kamera | Geografi | Audio | Visual |
|---|---|---|---|---|---|---|---|---|---|
| S01 | Lapangan; Ayah dan Rexlox tiga perempat, 3 NPC di kedalaman berbeda | Ayah menekan /seragam → bel → reaksi | Rexlox: panel → Budi → Ayah | Budi melihat seragam, Sinta bangga, Dani lesu | Tangan Ayah menekan panel holo | Insert dampak → wajah Rexlox (detik 0,6) → wide geografi | Ayah kiri, gerbang kanan | Bel + notif saat tekan | BELUM DIPERIKSA |
| S02 | Ruang keluarga; sofa, pintu dapur | Rexlox mengajari → Ayah membungkuk → mengambil tablet → jatuh → memilih ADMIN | Ayah: tablet ↔ Rexlox ↔ Ibu | Rexlox tertawa, meraih tablet; Ibu memasak lalu ke pintu | Tablet ikut tangan pemegang (FK); jari menekan | OTS mengajari, insert layar, close keputusan | Sofa tengah, dapur kanan | Klik pada tekan | BELUM DIPERIKSA |
| S03 | Gerbang bervolume, jeruji, tangga buku 8 kolom | Baca syarat → ide → angkat dan tumpuk buku → uji pijakan → lompat naik → seberangi balok → turun | Rexlox ke puncak gerbang lalu ke buku | Budi/Sinta ikut menumpuk dan naik; Dani mengerjakan PR | Buku jatuh lalu tertumpuk per kolom; kaki menapak tiap anak tangga | Low angle "ide", insert uji pijakan, tracking naik | Gerbang x 8 | Buku jatuh, langkah | BELUM DIPERIKSA |
| S04 | Tepi jurang, blok obby | Mencoba lompat → bingung → reveal jurang → jembatan jadi tembok → undo → rumah diperkenalkan | Kaki → jurang → Ayah → rumah | NPC mencoba lompat, terdorong mundur | Kaki menolak lantai tanpa lepas | POV reveal, wide dengan guncang hanya saat impact, insert teras/koran/jendela biru | Jurang x 19–22, rumah jauh kiri | Gemuruh, klik undo | BELUM DIPERIKSA |
| S05 | Halaman obby + meja T1 | Aktifkan sebelum dibaca → sapu menyapu buku → berbalik → kejar → berlindung di bawah meja | Ayah: panel → sapu → Rexlox | Budi/Sinta panik lalu tersapu ke ruang tunggu | Buku ikut sapu; masuk ke bawah meja (merunduk) | Tracking kejaran, low reveal sapu, kamera di bawah meja | Meja (14,6; 3,4), ruang tunggu melayang | Sapu loop, poof | BELUM DIPERIKSA |
| S06 | Di bawah meja, panel holo rendah | Ketukan makin cepat → antrean → kunci → sadar → dua opsi | Panel ↔ satu sama lain → arah rumah | Rexlox menahan lengan Ayah | Tangan di bahu; ketukan pada panel | Insert antrean dan angka 23 JAM, hold "Oh." | Sapu patroli di luar meja | Alarm, musik turun | BELUM DIPERIKSA |
| S07 | Merangkak (torso mendatar) lalu rumah | Merangkak → bersin tertahan → membeku → tiba → menyentuh koran → ke jendela biru → keputusan | Rumah ↔ Rexlox | Tangan Rexlox di bahu Ayah | Tangan/lutut bergantian; tangan ke koran | Track rendah, close bersin, shot/reverse, hold jeda | Rumah (-22, -3) | Langkah merangkak, musik emosional | BELUM DIPERIKSA |
| S08 | Tepi jurang + meja + buku | Lihat pos → Ayah gagal lompat → menilai benda → uji dorong → rencana → dorong bersama | Pos → buku → meja → tepi | Ayah tertawa dan khawatir (tangan di bahu) | Tangan menempel meja; meja bergeser sesuai dorongan | Wide geografi dulu, POV menilai | Pos (25,5; 0) | Gesekan meja | BELUM DIPERIKSA |
| S09 | Meja dibalik jadi titian di atas jurang | Balik meja → luncurkan → ujung turun → menapak → umpan buku → merangkak → buku tersangkut → sapu berbalik → konfirmasi → lihat rumah → tekan → reset | Ayah: meja → sapu → panel → rumah → tombol | Rexlox memancing, berteriak dari tepi | Kaki meja jadi pegangan; goyangan meja; tangan menekan tombol | Low tumpuan, wide jurang, insert buku tersangkut, POV rumah lensa panjang, insert tombol | Arah layar tetap: lapangan kiri, pos kanan | Derit, klik, tik ×3, reset | BELUM DIPERIKSA |
| S10 | Arena pulih, lalu rumah sore | Pemain kembali → lompat bisa → Ayah melompati jurang → refleksi → membangun bersama → Ibu dan PR | Saling tatap; rumah baru | NPC membantu membangun | Palu pada balok; koran dan PR di tangan | Wide perubahan set, close refleksi, wide montase | Lokasi bangun (4; -4,5) | Pop, palu, musik hangat | BELUM DIPERIKSA |

## Risiko yang perlu dilihat saat render tes

- **Penyelaman ke bawah meja (S05):** pada frame peralihan, kepala bisa menembus tepi meja.
- **Benda di tangan:** posisi tablet, koran dan PR dihitung dari kinematika lengan (aproksimasi). Bisa sedikit melayang dari tangan.
- **Balik meja di S09:** disederhanakan (rotasi + angkat). Periksa apakah terbaca.
- **Rotasi dan ekspresi:**
  - Arah hadap di pergantian kunci `yaw`.
  - Wajah pada sudut sangat menyamping (tekstur di permukaan depan saja).
- **Teknis render:**
  - Pencahayaan, bayangan dan performa WebGL 4K belum diukur.
  - Kecepatan render tergantung GPU.

## Pemeriksaan numerik arahan produksi (tanpa render)

Jalankan `node scripts/check-framing.mjs` (semua adegan, ±10 menit) atau `node scripts/check-framing.mjs S01 S05`. Hasil: `docs/FRAMING_REPORT.md` + `out/framing-report.json`. Yang diuji pada **setiap frame**, dengan kamera final (director → clearance → spring arm → shake), termasuk OTS dan kamera tertulis:

- mata + mulut pembicara terlihat dan menghadap lensa; margin wajah 5 % samping / 6 % atas; tidak di bawah caption;
- clearance kamera ≥ 0,25 lebar kepala; bahu OTS ≤ 20 % di tepi bingkai (uji: rambut Rexlox menutup Ayah = ditolak, bahu bersih di tepi = diterima);
- panel UI tidak masuk slot caption; insert UI layar penuh selalu di atas pita caption; label ≥ 24 px @1080p; kontras teks ≥ 4,5 : 1;
- kontak tangan/kaki ↔ prop pada frame dampak (S01 toggle ×3, S03 uji anak tangga + 8 pendaratan, S05 panel darurat, S09 jembatan meja ×3 + tombol reset, S10 tangan di bahu) dan state UI ±1 frame dari kontak;
- slip kaki saat menapak, kaki di bawah permukaan, tumpang-tindih geometri (info).

Urutan perbaikan otomatis kamera: kamera tertulis → geser sisi sumbu yang sama → naik → lebar → rendah (di bawah meja) → OTS dengan karakter di depan sebagai bahu → medium tiga perempat pembicara. Shot yang tetap gagal tercatat di laporan dengan shot, frame, penghalang, dan nilai terburuk.

### Shot panel admin (S01-01, S01-02)

`checks.panels` per frame shot:
- sudut kamera ke normal panel: medium ≤ 40°, insert ≤ 12°;
- keempat sudut panel di dalam bingkai;
- label terkecil: medium ≥ 24 px @1080p, insert ≥ 48 px @1080p (terbaca di ponsel);
- label tombol dan bar status tidak tertutup bagian tubuh atau prop (grid sampel, raycast). Di insert ini berlaku mulai 15 frame setelah tekan;
- jarak kamera–panel ≥ 0,25;
- medium: mata dan mulut Ayah terlihat dan margin wajah terpenuhi, dengan aturan yang sama seperti untuk pembicara.

`checks.panelTouch`: tidak ada bagian tubuh yang memotong panel, kecuali lengan penekan di jendela ±8/+6 frame sekitar kontak.

Kontak `armR` diukur sebagai jarak dari tombol ke balok lengan.

Hasil per shot tercatat di `FRAMING_REPORT.md` (baris "Shot panel admin").

**Cek mata pada cuplikan** (belum dilakukan, butuh render):
- panel tegak dan menghadap kamera;
- tidak ada lengan yang tembus;
- teks tajam;
- tombol masuk tepat saat status berganti.

### Acting dan framing (opt-in per adegan, aktif di S01)

- `headroom`: ujung rambut tokoh yang dibingkai tidak boleh terpotong tepi atas (≥ 2 %) selama matanya ada di layar. Aturan ini juga dipakai director saat memilih kamera.
- `crowd`: NPC yang berada di antara kamera dan pembicara tidak boleh mengisi lebih dari 12 % bingkai.
- `checks.acting.listeners`:
  - `mouth-without-speech`: mulut terbuka hanya di dalam kalimat tokoh itu sendiri (±2 frame);
  - `listener-not-looking`: pendengar yang target pandangannya pembicara benar-benar menghadap pembicara, dengan sisa sudut setelah mata ≤ 25°. Ada jeda 12 frame setelah pandangan berpindah.
- Interpenetrasi S01 harus 0, termasuk NPC dengan NPC dan tubuh dengan properti baru.

**Cek mata pada cuplikan** (belum dilakukan, butuh render):
- perubahan wajah terlihat bertahap (mata → alis → mulut), tidak seperti ganti stiker;
- mulut diam saat tidak bicara;
- bayangan kontak terlihat di bawah kaki dan properti;
- pintu sekolah punya kedalaman;
- jalan batu menuju pintu terbaca di wide shot.

### Semua adegan (aturan S01 menjadi default)

`Scene3D` kini memakai default berikut untuk setiap adegan: `headroom` untuk tokoh utama yang hadir, `crowd` 12 %, bayangan kontak, dan pemeriksaan acting (pendengar = tokoh utama).

Aturan baru:
- `face-turned` lebih ketat untuk pembicara, kecuali di WIDE: kosinus ≥ 0,45, kira-kira ≤ 63°.
- `face-away`: kepala tokoh utama setinggi ≥ 25 % bingkai yang membelakangi kamera. Kepala di tepi bingkai dengan luas ≤ 20 % dihitung sebagai *dirty single* dan diizinkan.

Pemeriksaan pendengar:
- diukur dari posisi badan ke posisi badan, sama seperti performer, termasuk *cheat*-nya;
- tidak dihitung saat tokoh baru akan melangkah atau baru selesai melangkah.

Turunan pinggul yang cepat (menyelam, menunduk) tidak dihitung sebagai berdiri di cek kaki.

**Hasil 23 Nov 2026:**
- 0 pelanggaran framing di S01–S10.
- Semua kontak dan state UI lulus.

**Sisa:**
- Slip kaki: S03 9 (tangga buku, sudah ada sebelumnya), S05 2 (belokan lari dan menyelam), S07 2 (akhir jalan ke teras dan ke jendela).
- Penyebabnya, setiap kunci jalur memperlambat tokoh sampai berhenti. Perbaikannya perlu interpolasi jalur yang kontinu.
