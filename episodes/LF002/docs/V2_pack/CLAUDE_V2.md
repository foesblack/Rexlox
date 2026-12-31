# Penyerahan LF002 • V2
Integrasikan secara lokal dengan cabang pengguna. Baca aturan repo dan lindungi pekerjaan lokal. Jangan commit, push, merender film penuh atau memakai layanan berbayar tanpa izin. Gunakan audio, timing, SRT, model dan naskah terkunci. Kerjakan dalam satu proses dan batasi keluaran ke satu contact sheet serta laporan pengecualian singkat.

## Kontrak
1. Ekstrak di staging. Jangan salin vendor, package.json, preview atau server ke runtime. Gunakan three r170 milik LF002. Pertahankan World Pack pertama untuk cameo, props, kendaraan, lingkungan alternatif, modul aksi dan rig. Salin V2/sets beserta metadata ke public/assets/LF002/V2/sets. Dalam src/world/V2 salin modul .mjs kecuali export.mjs. Pastikan import relatif ke ../02_Divine/actor.mjs, ../08_Crowd/crowd.mjs dan ../kit.mjs berhasil. Jangan menimpa adaptasi repo yang ada.
2. Bila memakai komposisi demo utuh, buat sekali per shot dan tunggu GLB siap dalam delayRender. Jalankan continueRender ketika siap, cancelRender saat gagal. Hindari instansiasi di render(t). Contoh API di bawah. Gunakan satu renderer, satu pose dan satu kamera aktif. Gunakan callback staticFile untuk resolver. Seluruh pemeran lama diasumsikan tersimpan dalam satu direktori publik. Sesuaikan pemetaan bila berbeda.

```js
import {create} from './world/V2/cinema.mjs'
import {grade} from './world/V2/atmosphere.mjs'
import {staticFile} from 'remotion'
import * as T from 'three'
const shot = await create('Arena', {
  castURL: n => staticFile('assets/LF002/'+n+'.glb'),
  setURL: n => staticFile('assets/LF002/V2/sets/'+n+'.glb')
})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.04
const pass=grade(renderer,shot.scene,shot.camera)
function draw(frame,start,end){
  shot.seek((frame-start)/Math.max(1,end-start))
  pass.draw()
}
```

3. seek menerima progres lokal 0–1 untuk satu gerakan pendek. Pisahkan cue sesuai naskah. Jangan meregangkan satu pose ke seluruh babak. Sesuaikan throw, waktu diam dan lip sync setelah pose. Untuk dialog gunakan set saja melalui GLTFLoader, lalu gerakkan aktor film. Jangan memakai dua sistem koreksi kamera. grade menggantikan pass akhir pada demo, jangan tumpuk dengan CSS atau post2. Butuh framebuffer half float. Jika tidak didukung, uji renderer.render langsung dan laporkan. Panggil pass.dispose saat berganti ukuran atau selesai. Lepaskan material dan geometri unik saat keluar set. Jangan buang map milik cache aktor yang masih dipakai.

## Adopsi per lokasi
- Hospital adalah ruang khusus pengungkapan tujuh dewa. Bayi berada dekat z=1,9. Tempatkan kamera di ujung ranjang lebih tinggi dari kepala dan uji semua delapan wajah. Jangan duplikasi boks. Pertahankan ruang perawatan lama untuk shot dokter yang membutuhkannya.
- LivingRoom menunjukkan lilin dan aliran api sebagai contoh shader. Shot wind:laundry harus tetap memakai jemuran. Panggil fx.stream(A,B,t,'wind',lebar) dengan A dan B berupa array XYZ dunia. Hubungkan arah aliran ke gerak kain dan gunakan asap hanya bila memang terjadi pembakaran. Jangan menambahkan adegan lilin bila tidak ada di naskah.
- Arena menyertakan satu demonstrasi hindaran. Untuk L209–L218 buat lintasan terpisah bagi dua hindaran, sentuhan kaki, petir raksasa, reaksi penguji dan kemunculan Raksa. Petir berasal dari L_Hand Raka di pose contoh. Bila tangan berganti, ambil posisi dunia dari tulang yang benar. Aktifkan hujan hanya bila kontinuitas mendukung. Hindari slider sebagai pengganti koreografi.
- Eclipse adalah panggung udara tanpa lantai. Gunakan untuk pertemuan energi saat bentuk kedua pihak memang sesuai. Jangan tempatkan warga di ruang ini. Gunakan City atau Ruins untuk korban dan jalan. DivineRealm memberi jembatan dan kota terapung untuk Asteria. Cocokkan arah pandang Lira. FloodCity memiliki air tetap y=5,70 dan atap tengah y=6,025. Buat varian terpisah bila air naik atau meja bergerak.
- CrystalHall memiliki kristal statis menyala. Untuk lelucon steker, pisahkan kristal dan nonaktifkan cahaya sebelum cue. Airport, Harbor, Cabin dan City menunggu kendaraan, aktor dan props dari paket lama. Jam, kacamata atau benda yang dipegang perlu dipasangkan ke rig sesuai shot. Jangan mengubah lokasi asli agar sesuai demo.

## Penerimaan
Gunakan SHA bundle yang sama saat menyandingkan hasil. Uji awal, kontak, akhir dan seek ulang. visibility(camera, points, solidMeshes) menerima kamus titik Vector3 dunia setelah updateMatrixWorld. Gunakan kamera tanpa parent. Kecualikan target sendiri. Ini hanya uji titik, periksa siluet dan tepi frame secara visual. Catat shot yang masih memakai fallback, biaya per frame, RAM dan disk. Pada CPU mulai dengan satu worker. V2/tests.json mencatat uji penampil di resolusi kecil, bukan jaminan biaya render film atau persetujuan produksi. Kirim satu lembar 20 babak dari komposisi film sebenarnya. Jangan gunakan screenshot bawaan sebagai bukti integrasi.
