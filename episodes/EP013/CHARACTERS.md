# EP013 — Character Bible yang dipakai

Rig R6 bersama dari repository (`src/characters/base/`). Kepala, rambut, goggles/kacamata, dan wajah bergerak sebagai satu grup kepala di pivot leher. Tokoh hanya diambil lewat `src/master.ts`. Validator memastikan tidak ada desain master yang diubah.

| Tokoh | Preset | Bible | Catatan |
|---|---|---|---|
| **Rexlox** ("kamu") | `src/characters/presets/rexlox.ts` | `REXLOX_CHARACTER_BIBLE.md`, `references/rexlox-master.png` | Unit 0,8 di dalam rumah. Nama "Rexlox" tidak diucapkan di dialog |
| **Ayah** | `src/characters/presets/ayah.ts` | `characters/AYAH.md` | Pakaian rumah master: kemeja kotak hijau, kacamata, brewok tipis, **tanpa kumis**, sesuai bible. Duduk di meja makan (badan diturunkan), membaca koran dan makan |

## Pose per kebutuhan brief

| Kebutuhan | Implementasi |
|---|---|
| Jump, landing | `jumpArc` + `jumpPose` (`crouch` → `airborne` → `land(at)`) |
| Balance | `balance` (di kursi, sofa, dan tepi) |
| Panic, shock | `panicHead`, `shock` |
| Hampir jatuh | `hang` (bergantung di tepi pijakan) |
| Hungry | `hungry` + `eyesClosed` 0,25 + "KRUUUK" |
| Victory | `celebrate` + `laugh` |
| Frustrated | `protest` → `angry` + uap |
| Ayah membaca koran | `readPaper` + prop `Newspaper` |
| Ayah makan | `eat(period)`, sarapan berkurang lewat `DiningTable bite` |

Squash dan stretch hanya memakai offset pose (badan turun dan lengan terbuka saat mendarat). Rig tidak di-scale, jadi proporsi R6 tetap utuh.

Tampak samping masih **BELUM DITENTUKAN**, jadi semua adegan memakai tampak depan.
