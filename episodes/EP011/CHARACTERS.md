# EP011 — Character Bible yang dipakai

Satu rig R6 bersama dari repository (`src/characters/base/`). Kepala, rambut, goggles/kacamata, dan wajah ada dalam satu grup. Tokoh hanya diambil lewat `src/master.ts`, dan validator memastikan tidak ada desain master yang diubah.

| Tokoh | Preset | Bible | Catatan |
|---|---|---|---|
| **Rexlox** | `src/characters/presets/rexlox.ts` | `REXLOX_CHARACTER_BIBLE.md`, `references/rexlox-master.png` | Menangis memakai ekspresi master `sedih` + sistem air mata baru, yang keluar dari posisi mata rig |
| **Ayah** | `src/characters/presets/ayah.ts` | `characters/AYAH.md` §1–§7 | Pakaian biasa master (kemeja kotak hijau, celana cokelat, kacamata kotak, brewok tipis, **tanpa kumis**). Membawa kertas ujian (`hold="score"`) |

## Rig dan pose yang dipakai

| Kebutuhan | Implementasi |
|---|---|
| Idle, jalan, bicara | Rig master `idle` / `walk` + lip-sync kontinu |
| Excited, sedih, kaget, tertawa | `celebrate`, `slump`, `shock`, `laugh` + ekspresi master |
| Menangis | `cryHands` (dua tangan di mata), `wail` (meraung) + `tears` |
| Frustrasi, panik | `angry`, `panicHead`, `strain` (berusaha menangis) + `quiver` (mulut gemetar) + `eyesClosed` |
| Menunjuk, melambai | `pointRight`, `wave`, `offer` |
| Ayah memegang kertas | `showCard` + `hold="score"` (kertas "MATEMATIKA: 0" tetap tegak di tangan) |
| Ayah panik | `flail` (kedua tangan melambai) |

## ⚠ Catatan
1. Brief menyebut Ayah dari "master rig". Yang dipakai adalah preset master `AYAH`, tanpa kumis sesuai `characters/AYAH.md`.
2. Tampak samping masih **BELUM DITENTUKAN**, jadi semua adegan memakai tampak depan.
3. Film sedih di TV digambar sendiri dengan kode (anak anjing, hujan, perahu kertas). Bukan cuplikan film mana pun.
