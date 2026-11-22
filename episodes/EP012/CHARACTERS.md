# EP012 — Character Bible yang dipakai

Satu rig R6 bersama dari repository (`src/characters/base/`). Kepala, rambut, sanggul, goggles/kacamata, dan wajah ada dalam satu grup kepala. Tokoh hanya diambil lewat `src/master.ts`; validator memastikan tidak ada desain master yang diubah.

| Tokoh | Preset | Bible | Catatan |
|---|---|---|---|
| **Rexlox** | `src/characters/presets/rexlox.ts` | `REXLOX_CHARACTER_BIBLE.md`, `references/rexlox-master.png` | Sama di rumah dan di Roblox; nametag `Rexlox` di Roblox |
| **Ibu** | `src/characters/presets/ibu.ts` | `characters/IBU.md` | Sanggul, celemek peach, kaos krem. Sama di rumah dan di Roblox; nametag **`IbuRexlox`** (dari brief EP012). Topi bebek dipakai lewat `Actor hat="duck"`, desain Ibu tidak berubah |
| **Ayah** | `src/characters/presets/ayah.ts` | `characters/AYAH.md` | Pakaian biasa master, membawa tas kerja (`hold="briefcase"`) |

## Pose per kebutuhan brief

| Kebutuhan | Implementasi |
|---|---|
| Idle, talk, walk | Rig master `idle` / `walk` + lip-sync |
| Walk backward | `walkBack` + `anim="walk"`, karakter bergerak menjauhi kamera (mengecil) |
| Bump | `bump(at, shock)` |
| Laugh, confused, shocked | `laugh`, `shrug`, `shock` |
| Confident, proud | `proud` |
| Frustrated | `protest`, `angry`, `slump` |
| Scold | `scold`, `command` |
| Point | `pointLeft`, `pointRight`, `pointEyes` |
| Offer hug | `offerHug` |
| Lift carpet | `liftCarpet(at)` |
| Hold key | `holdUp` + `hold="goldkey"` |
| Hold bag, bag drop | `tiredBag` + `hold="briefcase"` → `shock` (tas jatuh sebagai prop terpisah) |
| Bargaining gesture | `bargain`, `raiseTwo` |

Tampak samping masih **BELUM DITENTUKAN**, jadi semua adegan memakai tampak depan.
