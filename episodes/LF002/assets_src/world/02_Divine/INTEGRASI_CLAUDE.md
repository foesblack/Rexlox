# LF002 • Divine Character Pack 01
Paket pendamping Cast 03 untuk Genetik SEMUA Dewa. Sepuluh GLB mandiri untuk sembilan peran. Rexlox tokoh utama, Dimas sahabat. Gunakan aset ini untuk integrasi lokal di episodes/LF002. Pertahankan perubahan kerja, audio, timing dan subtitle. Tidak ada izin baru untuk merender film penuh, commit, push atau publikasi.

## Instalasi
1. Salin isi public/assets/LF002 ke direktori setara di episode, termasuk .glb.json. Jangan hapus model Cast 03. Cek konflik nama. Pakai actor.mjs dengan nama divineActor.mjs di proyek agar tidak menimpa adapter lama. Tidak perlu menginstal dependensi generator di VM produksi. Three.js 0.170 sudah mencukupi. Muat sebelum frame pertama memakai mekanisme delayRender proyek, lalu reuse per karakter.
2. Di src/lf/cast.ts dan src/film/cast.ts, petakan buildGod serta kedua hewan sesuai manifest.json. Batu Agung memakai Batu_Agung.glb. Nama dan versi GLB peka huruf besar. Pertahankan fallback jika model gagal dimuat, tetapi log setiap kegagalan. Hindari membangun dua pemeran untuk satu tokoh. Jangan menghapus rekaman yang sudah terkunci.
3. Posisi dasar Y=0, +Z depan. h di models.json adalah tinggi penuh dalam meter termasuk atribut supernatural. Cocokkan tinggi mata dengan bible. Jangan ubah skala bind Hips. Gunakan faktor skala induk, terutama untuk Gerhana saat ancaman kota. Posisikan pusat massa Bambang di air dengan offset root. Gambar perbandingan hewan memakai pembesaran terpisah untuk keterbacaan.
4. Gerhana dan Gerhana_Kucing adalah dua interpretasi wujud dari satu peran. Gunakan wujud ancaman saat berhadapan dan potong ke kucing pada pengungkapan babak 18. Jangan interpolasi indeks vertex antarfile. Ikuti naskah repo jika berbeda. Gerhana 348 “Meong” dan Bambang 375, 378, 380, 386 memakai dialog asli satu kali. Untuk 385 beri ruang suara Mesin. Tidak ada audio tambahan di paket.
5. Untuk pose terikat marker mulai klip pada waktu lokal shot. Jalankan sample lebih dulu lalu modifikasi rotasi lokal untuk kontak telapak, membidik, atau berlutut. Reset tulang pada setiap frame melalui sample. Lakukan lip sync dengan bobot gabungan. Jangan menggerakkan mulut pemeran saat narator saja yang terdengar.

~~~js
import {actor, player, divine, expressions} from './divineActor.mjs'
const god = await actor(staticFile('assets/LF002/Raksa.glb'))
scene.add(god.root)
const sample = player(god)
// setiap frame, localSeconds dihitung dari marker aksi aktual
sample('cast', localSeconds, {...expressions.focus, mouth_open: mouthWeight})
divine(god, true, 1.0)
~~~

player menerima null untuk rest pose. Klip humanoid idle berulang, salute dan cast satu siklus. Untuk peak pelepasan cast, sinkronkan titik tengah klip dengan marker. Kedua Gerhana memiliki tail_sway dan tilt. Bambang memiliki swim dan tilt. Gerakkan root untuk perpindahan. Gunakan satu klip dasar per pemeran dan susun koreografi sendiri di atasnya. Siklus singkat ini belum mencakup animasi berjalan, kontak, serangan lengkap atau IK. divine mengatur material berakhiran halo dan wing, tidak seluruh ornamen. Tambah cahaya lokal dan VFX di runtime sesuai kebutuhan. Jangan mengasumsikan semua atribut melayang di layar jika efek dimatikan.

Rig dewa memakai 16 tulang Cast 03. Kucing memiliki 23 tulang termasuk Tail0–4 serta L_Ear dan R_Ear. Bambang memiliki 11 tulang termasuk L_Fin dan R_Fin. Tujuh ekspresi dasar memakai blink, brow_up, brow_angry, mouth_open, mouth_smile, mouth_frown, mouth_O. Hindari dua bentuk mulut ekstrem sekaligus. AO lokal UV0 1024×1024 dipanggang dari pose istirahat dengan 64 arah. UV1 untuk tekstur prosedural 512×512. Jangan timpa color space loader. Pilih aktor aktif sesuai shot, lepas aktor di luar komposisi. Periksa overlap atribut tujuh dewa saat berlutut, khususnya sayap Desir. Periksa kamera horizontal 16:9 dan arah pandangan.

## Reproduksi opsional
Gunakan folder terpisah. npm ci lalu node build.mjs. Python 3.12 dengan pip install -r requirements.txt lalu python bake.py satu kali pada GLB dasar. node check.mjs memeriksa GLB, tulang, ekspresi dan putar ulang waktu. Uji WebGL lewat server lokal test.html dan periksa window.result. Jalankan python manifest.py setelah membangun ulang. Untuk gambar Blender 4.3.2 jalankan blender -b -P render.py -- langit, ganti langit dengan bumi atau gerhana. Hasil di film bergantung pada pencahayaan renderer. Model dan tinggi merupakan arahan visual sementara yang perlu dicocokkan dengan bible. Tidak ada model eksternal maupun gambar AI.
