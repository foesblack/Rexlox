# EP008 — Character Bible yang dipakai

Semua tokoh memakai **satu rig R6 bersama** dari repository (`src/characters/base/`). Kepala, rambut, goggles/kacamata, dan wajah ada dalam satu grup kepala, sehingga selalu bergerak bersama. Lengan dan kaki berputar dari pivot anatomis, dan sudutnya dibatasi rig supaya badan tidak terlepas. Episode ini tidak menggambar ulang karakter: semuanya diambil lewat `src/master.ts`, dan validator memastikannya.

| Tokoh | Preset | Bible | Dipakai di |
|---|---|---|---|
| **Rexlox** | `src/characters/presets/rexlox.ts` | `REXLOX_CHARACTER_BIBLE.md`, `references/rexlox-master.png` | Roblox + dunia nyata |
| **Ayah** | `src/characters/presets/ayah.ts` | `characters/AYAH.md` §1–§7 | Roblox + dunia nyata (pakaian biasa master, tanpa kostum baru) |
| **Ibu** | `src/characters/presets/ibu.ts` | `characters/IBU.md` | Dunia nyata (ending) |

## Gerakan EP008

| Gerakan | Implementasi |
|---|---|
| Idle, jalan | Animasi `idle` / `walk` rig master |
| Lari | `anim="run"` (siklus jalan master ×2) + pose `run` (lengan mengayun, badan condong, kaki lebih tinggi) |
| Lari panik | `anim="run"` + `panicRun` (kedua tangan di atas, kepala bergoyang) |
| Mengendap | `anim="walk"`, `animSpeed={0.55}` + `sneak` (membungkuk, tangan di depan, melirik) |
| Bicara | Lip-sync kontinu dari `narasi.mp3`, hanya saat kalimat SRT milik tokoh itu |
| Kaget, tertawa, marah, menunjuk | `shock`, `laugh`, `angry` / `scold`, `pointRight` / `pointUp` |
| Menekan tombol | `press` / `pressOnce` (angkat tangan dengan ease, dorong turun, badan merunduk saat kontak) + `pressHits` / `buttonPress` (tombol, SFX, shake di frame yang sama) |
| Melompat, merayakan | `celebrate`, `bounce`, `cheer` |
| Berbisik | `whisper` |
| Digeser | `nudged` |

Posisi tombol dihitung dari ukuran rig master. Tangan pada sudut 30° berada ±205 unit di atas kaki, jadi tombol berskala 0,85 diletakkan 300 unit di samping karakter supaya topinya pas di bawah tangan (`src/shots/ep8.tsx`).

## ⚠ Yang perlu diketahui / aset yang kurang

1. **Kumis Ayah:** brief EP008 menyebut "kumis", tapi `characters/AYAH.md` §1 menulis **"Tanpa kumis"**. Yang dipakai adalah bible resmi (tanpa kumis, dengan kacamata kotak dan brewok tipis). Kalau Ayah memang harus berkumis, bible-nya perlu diubah dulu.
2. **Goggles Ayah:** master Ayah tidak memakai goggles, aksesorinya kacamata kotak hitam. Tidak ditambahkan apa pun.
3. **Lari dan mengendap:** rig master belum punya animasi lari dan mengendap khusus. Keduanya dibuat dari siklus jalan master ditambah override pose, bukan desain baru. Tampak samping masih **BELUM DITENTUKAN**, jadi semua lari memakai tampak depan dan bergerak menyamping di layar.
4. **Tombol merah, notifikasi, keranjang, lorong rumah** adalah properti dan set baru khusus EP008, digambar dengan kode.
5. **Audio vs naskah:** 61/61 kalimat SRT cocok dengan `naskah.txt` dan pembicaranya. Isi audio tidak bisa diperiksa kata per kata di lingkungan ini karena tidak ada pengenalan suara. Timing mengikuti SRT. Audio 90,436 detik, dan kalimat SRT terakhir selesai di 90,258 detik.
