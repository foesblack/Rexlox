# REXLOX — Aturan SFX realistis episode TV

Desain suara mengikuti sumber yang terlihat, bahan yang bersentuhan, berat objek, jarak kamera dan akustik ruang. Narasi dan dialog dari `public/narasi.mp3` menjadi acuan. Pertahankan MP3 sumber utuh. Kerjakan mix pada track terpisah dan gunakan `public/narasi.srt` sebagai jangkar beat. Penempatan akhir tiap SFX mengikuti frame aksi pada komposisi.

## Aset dan ruang

- Prioritaskan rekaman Foley asli atau pustaka efek dengan izin penggunaan untuk publikasi. Catat file, sumber, lisensi dan perubahan pada daftar aset episode. Rekam lokal atau buat Foley berlapis untuk suara yang belum tersedia. Gunakan tonal sintesis secara terbatas untuk portal dan UI. Suara T-Rex adalah desain fiksi dari lapisan napas, resonansi rendah, geraman dan gerak rahang.
- Bangun satu ambience ruang tamu yang halus dan konsisten. Kanal memasak, iklan dan dinosaurus terdengar berasal dari TV. Terapkan penyaringan ringan serta posisi yang cocok dengan letak TV. Bunyi benda yang sudah di ruang tamu punya detail yang lebih dekat dan pantulan ruangan singkat. Perubahan perspektif mengikuti jarak dan penghalang nyata, dengan volume dan panorama yang tetap stabil saat kamera hanya melakukan zoom digital.
- Gunakan variasi rekaman untuk kejadian berulang. Jaga bunyi rendah tetap terbaca lewat detail frekuensi menengah supaya mobil, sofa dan rahang masih terasa di speaker ponsel. Cek hasil dalam mono.

## Isyarat per shot

| Shot | Sumber dan lapisan | Sinkronisasi |
|---|---|---|
| TV-01 | Riak pendek dan dengung portal yang tipis, mengikuti lokasi layar. | Onset ketika tangan menyentuh bidang layar. Turunkan dengung setelah riak dan jaga ruang untuk hook. |
| TV-02 | Gesek ringan kulit dan permukaan ayam goreng saat digenggam. Bunyi acara memasak teredam dari TV. | Foley terjadi saat grip bergeser dan saat ayam keluar. Pakai bunyi portal pendek yang menyatu dengan riak. |
| TV-03 | Klik tombol remote dari plastik, perpindahan kanal singkat, lalu gesek kardus iPhone yang kering. | Klik saat tombol tertekan. Gesekan muncul saat jari menggeser kardus atau saat kardus disentuhkan ke permukaan. |
| TV-04 | Gesekan lengan dan plastik remote ketika pindah tangan, langkah Ayah jika kakinya terlihat menapak. | Selaraskan dengan pergantian grip dan telapak menyentuh lantai. Sisakan ruang untuk “Ayah mau Lamborghini!”. |
| TV-05 | Bunyi ban saat roda benar-benar bergerak di permukaan, lalu benturan bumper ke kain, retak rangka sofa, dan puing atau rangka jatuh. | Awali pada frame kontak bumper. Susun tiap lapisan mengikuti deformasi, patahan, dan jatuhnya puing. Pakai mesin hanya jika mobil terlihat menyala. |
| TV-06 | Benturan plastik kecil, pantulan pendek dan bunyi benda berhenti, sesuai jenis lantai. | Satu bunyi per kontak yang terlihat. Kanal berubah setelah tombol remote tertekan. |
| TV-07 | Napas atau geraman pendek dari arah TV, klik rahang, logam tertekuk, lalu gesek ban atau bodi sesuai titik kontak. | Gigitan tepat saat rahang menjepit panel belakang mobil. Gesekan mengikuti tarikan balik. Redam geraman selama “Ayah! Lepasin mobilnya!” dan balasan Ayah. |
| TV-08 | Kain tertarik, gesek sepatu sesuai gerak, tiga bunyi countdown pendek bila diperlukan, dan riak portal yang mereda. | Kaitkan bunyi countdown ke cue aktual “Tiga”, “dua”, “satu”. Bunyi penutupan hanya setelah Ayah lepas dari portal. |
| TV-09–10 | Langkah Ibu sesuai permukaan. Ambience ruang tamu dan sisa bunyi puing bila masih bergerak. | Beri jeda bersih untuk “Dinosaurus, Bu...” dan CTA. |

## Mix dan pemeriksaan lokal

- Sinkronkan transient utama ke frame kontak pertama. Untuk aksi yang dampaknya langsung terlihat, targetkan selisih maksimal satu frame pada 30 fps. Ikuti gerak lanjutan dengan lapisan terpisah sesuai gambar. Pakai fade pendek untuk edit agar bebas klik, dengan serangan alami pada benturan tetap terdengar.
- Buat ruang untuk setiap ujaran. Turunkan SFX atau gunakan ducking halus saat VO aktif, terutama pada countdown, gigitan, punchline dan CTA. Jika benturan bertabrakan dengan ujaran, turunkan gain atau beri ruang frekuensi pada efek sambil mempertahankan frame kontak. SFX hadir sebagai bagian dari adegan dan semua kata tetap mudah dipahami.
- Sisakan headroom pada master, dengan target puncak maksimal sekitar −1 dBTP bila meter tersedia. Periksa clipping, keseimbangan tengah-kiri-kanan, perubahan level yang kasar, dan tail setelah CTA. Dengarkan mix lokal lewat headphone serta speaker ponsel atau mono.
- Saat serah terima, catat file sumber dan lisensi, ID shot, frame pemicu, objek/bahan yang berbunyi, cara mixing, dan hasil uji lokal. Gunakan status belum diuji untuk pemeriksaan yang masih menunggu implementasi/render lokal.
