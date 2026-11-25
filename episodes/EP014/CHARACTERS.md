# EP014 — Karakter

Semua tokoh utama diambil dari master repository lewat `src/master.ts`, tanpa perubahan desain. Kepala, rambut, goggles/kacamata, dan wajah satu grup di pivot leher.

| Tokoh | Preset | Catatan |
|---|---|---|
| **Rexlox** ("kamu") | `src/characters/presets/rexlox.ts` | Nametag `Rexlox` |
| **Ibu Guru** | `src/characters/presets/ibuGuru.ts`, `characters/IBU_GURU.md` | Sanggul + ikat pink, kacamata merah, batik, rok hitam. Outfit Roblox khusus **belum ada** di repository, jadi pakaian master dipakai. Nametag `IbuGuru` (nama di bible BELUM DITENTUKAN; label ini hanya untuk episode ini). Tongkat penunjuk tidak dipakai (bible: belum ditentukan) |
| NPC | `src/npc/temporary.ts` | NPC sementara, bukan master resmi |

Gerak: walk, `run`, `fall`, `jumpPose` (crouch → airborne → land), `laugh`, `shock`, `angry`, `lavaRage`, `build`, `announce`, `command`, `fingerWag`, `sneak`, `chase`, `panicRun`, `panicHead`, `write`, `celebrate`, `proud`. Pergantian pose memakai cross-fade `seq()`. Tampak depan saja (samping/belakang belum ditentukan).
