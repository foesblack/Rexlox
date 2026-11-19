# EP009 — Character Bible yang dipakai

Semua tokoh memakai **satu rig R6 bersama** dari repository (`src/characters/base/`). Kepala, rambut/sanggul, goggles/kacamata, dan wajah ada dalam satu grup kepala. Lengan dan kaki berputar dari pivot anatomisnya, dengan sudut dibatasi rig. Tokoh diambil hanya lewat `src/master.ts`, dan validator memastikan tidak ada desain master yang diubah.

| Tokoh | Preset | Bible | Catatan |
|---|---|---|---|
| **Rexlox** | `src/characters/presets/rexlox.ts` | `REXLOX_CHARACTER_BIBLE.md`, `references/rexlox-master.png` | Satu master untuk seluruh episode, termasuk saat menyetir |
| **Ibu Guru** | `src/characters/presets/ibuGuru.ts` | `characters/IBU_GURU.md` (desain v1.1) | Kulit kuning langsat, sanggul dengan ikat pink, kacamata kotak merah, batik cokelat keemasan, rok hitam. Ekspresi: `penasaran` (curiga), `kaget`, `senang` (senyum tipis percaya diri), `tekad`/`marah` (tegas) |
| Murid pendukung | `episodes/EP009/src/npc/temporary.ts` (Budi, Sinta, Dani, Noob) | `characters/NPC.md` (daftar saja) | **NPC SEMENTARA**, selalu lebih kecil dan di belakang (duduk di meja), tidak dominan |

## Gerakan EP009

| Gerakan | Implementasi |
|---|---|
| Idle, jalan, lari | Rig master `idle` / `walk`; `anim="run"` (siklus jalan ×2) + pose `run` |
| Bicara | Lip-sync kontinu dari `narasi.mp3`, hanya pada kalimat SRT milik tokoh itu |
| Kaget, tertawa, marah, menunjuk | `shock`, `laugh`, `angry`, `pointLeft` / `pointRight` |
| Merayakan | `celebrate`, `cheer` |
| Memegang barang | `hold="sneakers" / "key" / "deed" / "card" / "paper"` + `holdUp`. Barang mengikuti tangan dan tetap tegak |
| Menyetir | `drive` (tangan di setir, ayunan halus) + `DrivingRexlox` (mobil tampak samping menutupi badan bawah) |
| Menunjukkan kartu ID | `showCard` + `hold="card"` |
| Head tilt | `headTurn` |
| Gestur lengan | `gesture`, `announce`, `protest`, `fingerWag`, `command`, `panicHead`, `slump` |

## ⚠ Yang perlu diketahui

1. **Tongkat penunjuk Ibu Guru** masih **BELUM DITENTUKAN** di bible (§7), jadi tidak dipakai. Ibu Guru menunjuk dengan tangan.
2. **Nama di papan nama Ibu Guru** juga belum ditentukan, jadi tidak ditulis. Kartu Kepala Sekolah hanya bertuliskan "KEPALA SEKOLAH" dengan foto sederhana (sanggul dan kacamata merah dari bentuk dasar).
3. **Efek garis kejut merah** Ibu Guru (§7.4) belum ada, jadi yang dipakai efek kejut sistem (`ComicFx shock`).
4. **Tampak samping** semua tokoh belum ditentukan, jadi menyetir dibuat dengan tokoh tampak depan di dalam mobil tampak samping.
5. **Penjaga toko** tidak ada di naskah, jadi pembayaran memakai mesin "KASIR AJAIB" tanpa tokoh baru.
6. **NPC murid** tetap SEMENTARA karena master NPC belum ada di repository.
