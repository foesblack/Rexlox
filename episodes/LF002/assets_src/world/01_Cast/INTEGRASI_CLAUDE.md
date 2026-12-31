# LF002 • Character Pack 03
Gunakan di working copy LF002 yang memuat checkpoint 2db4b4b. Simpan perubahan lokal. Paket ini menggantikan model 02 dengan nama file yang sama. Jangan memuat dua versi bersamaan. Tidak perlu menginstal Blender atau membangun ulang model di VM. Tidak ada perubahan naskah, audio atau timeline di paket ini. Ikuti izin pemilik untuk rendering, commit dan push.

## Integrasi
1. Salin public/assets/LF002 beserta .glb.json ke episodes/LF002/public/assets/LF002 setelah membandingkan file lama. Salin actor.mjs ke sumber atau port ke TypeScript. Gunakan GLTFLoader dan SkeletonUtils bawaan Three.js 0.170. Selesaikan preload sebelum frame pertama via mekanisme delayRender proyek. Tangani kegagalan secara eksplisit. Buang bundle dan cache aset lama melalui prosedur build proyek. Jangan menimpa atau menghapus sumber.
2. Rexlox_Akademi adalah tokoh utama. Dimas sahabat, Raka rival. Rexlox_Divine hanya untuk transformasi. Model usia bayi dan anak Rexlox belum disertakan. Pertahankan builder lama untuk usia dan karakter lain. Warna, detail aksesori, kostum dan ukuran merupakan desain sementara sampai dicocokkan dengan bible.
3. Y atas, +Z depan, origin tengah telapak. models.json memuat tinggi h sampai ujung rambut atau ornamen dalam meter dan count segitiga. Untuk tinggi tubuh yang konsisten gunakan matchHead pada pivot Head kedua model, sebelum ditempel ke scene. Jangan menimpa skala bind Hips. Kunci transformasi objek induk, bukan telapak, saat melayang.
4. Gunakan pola ini untuk aktor terpisah. targetPivotY adalah ketinggian sendi Head karakter lama dalam pose diam, bukan tinggi mata atau tinggi penuh.
```js
import {actor, matchHead, restPose, divine, expressions} from './actor.mjs'
const rex = await actor(staticFile('assets/LF002/Rexlox_Divine.glb'))
matchHead(rex, targetPivotY)
const reset = restPose(rex)
scene.add(rex.root)
// Di render(t), panggil reset sebelum memberi pose deterministik
reset()
rex.face({...expressions.focus, blink: 0.1, mouth_open: 0.15})
divine(rex, true, 1.1)
```
5. Gerakkan bones.Hips, Torso, Neck, Head dan pasangan L_/R_ untuk UpperArm, LowerArm, Hand, UpperLeg, LowerLeg, Foot. Gunakan rotasi relatif. Uji sleeve, rok dan tas pada pose ekstrem. Parent tangan ke properti hanya melalui socket yang benar. Tidak ada klip animasi otomatis, IK atau simulasi rambut. Fungsi divine mengontrol halo dan sayap bersama-sama. Periksa batas kamera dengan sayap terbuka. Satu skinned mesh dapat memuat beberapa bagian berwarna sama. Jangan memberi pose lewat urutan mesh.
6. Panggil face() sekali per frame dengan parameter gabungan. Pilih blink, brow_up, brow_angry, mouth_open, mouth_smile, mouth_frown, mouth_O dalam rentang 0–1. Hindari menyatukan dua bentuk mulut ekstrem. Bila mengkloning model, gunakan actor() agar tulang tidak berbagi pose.
7. Material memakai AO lokal 1024² UV0 dari 64 arah sampel, pola kain, rambut dan kulit PNG prosedural 512² UV1. Pertahankan color space dari loader. AO dipanggang pada pose istirahat. Bila bayangan pada gerakan besar terlalu gelap kurangi aoMapIntensity pada salinan material. Hindari AO layar berlapis. Pakai hanya aktor dekat kamera. Uji lokal menunjukkan 18–32 draw calls per karakter tanpa shadow pass. Jangan mengisi tribun dengan model ini.
8. Pratinjau Blender memakai cahaya studio. Periksa framing, exposure dan keterbacaan tekstur pada film sesungguhnya. Paket ini belum diuji di repo privat atau VM Claude.

## Reproduksi opsional
Jalankan di salinan terpisah. Node 24 dengan npm ci. Python dengan pip install -r requirements.txt. Jalankan node build.mjs lalu python bake.py sekali, kemudian node check.mjs. Generator menimpa GLB lokal. Perbarui metadata bila mengubah aset. Untuk uji WebGL, sajikan folder paket lewat server lokal dan buka test.html di Chromium. Periksa window.result di konsol. tests.txt dan webgl.json merupakan hasil uji versi kiriman. Untuk render ulang dari folder paket gunakan Blender 4.3.2 dengan perintah blender -b -P render.py -- cast, blender -b -P render.py -- divine atau blender -b -P detail.py.
