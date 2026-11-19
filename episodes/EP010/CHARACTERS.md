# EP010 — Character Bible yang dipakai

Satu rig R6 bersama dari repository (`src/characters/base/`). Kepala, rambut, goggles, kacamata, dan wajah ada dalam satu grup. Tokoh hanya diambil lewat `src/master.ts`, dan validator memastikan tidak ada desain master yang diubah.

| Tokoh | Preset | Bible | Catatan |
|---|---|---|---|
| **Rexlox** | `src/characters/presets/rexlox.ts` | `REXLOX_CHARACTER_BIBLE.md`, `references/rexlox-master.png` | Tokoh utama. Kedipan memakai sistem kedip wajah master (`blinkPulse` / `withBlink`), hanya waktunya yang diatur cerita |
| **Ibu Guru** | `src/characters/presets/ibuGuru.ts` | `characters/IBU_GURU.md` v1.1 | Muncul di HARI 3. Ekspresi `marah` (kesal) + efek uap |
| Murid | `src/npc/temporary.ts` | `characters/NPC.md` | **NPC SEMENTARA**, kecil dan di latar |

Ayah dan Ibu tidak berbicara di naskah EP010, jadi tidak ditampilkan.

## Gerakan dan wajah EP010

| Kebutuhan | Implementasi |
|---|---|
| Kedip sesuai cerita | `<Actor blinks={[…]} blinkFrames={n} />` + `blinkTimes()` (makin cepat, halus) |
| Mata terpejam / bangun tidur | `eyesClosed` 0..1 (mata terbuka perlahan) |
| Panik menahan mata | `panicHead` |
| Menekan tombol YA | `pressOnce` |
| Menangis | Ekspresi `sedih` + efek baru **`tears`** di `ComicFx` master (tambahan; efek lain tidak berubah) |
| Bersorak, kaget, protes, marah | `celebrate`, `cheer`, `shock`, `protest`, `angry`, `command` |

## ⚠ Catatan
1. **Efek `tears`** baru ditambahkan di master `src/components/ComicFx.tsx`. Efek ini murni tambahan, jadi episode lama tidak terpengaruh.
2. Tampak samping semua tokoh masih **BELUM DITENTUKAN**, jadi semua adegan memakai tampak depan.
3. NPC murid tetap SEMENTARA.
