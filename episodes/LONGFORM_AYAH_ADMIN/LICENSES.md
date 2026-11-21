# Sumber & lisensi aset: LONGFORM AYAH ADMIN

| Aset | Sumber | Lisensi / status |
|---|---|---|
| `public/audio/dialogue/*.mp3` (103) | Paket pemilik `REXLOX_LONGFORM_AYAH_ADMIN_CLAUDE_4K_V2.zip` (suara Rehan / Mizani / Zorin). | Milik pemilik channel. Disalin apa adanya: tidak di-encode ulang dan tidak diubah pitch/speed (SHA-256 dicek `npm run validate`). |
| `public/subtitles/dialogue/*.srt`, `reference/package/*` | Paket pemilik yang sama. | Milik pemilik channel. Dipakai sebagai referensi. |
| `public/subtitles/production_global.srt`, `src/data/production_timeline.json` | Dibuat oleh `scripts/build-timeline.mjs` dari data paket + `pacing.json`. | Karya proyek. |
| `public/music/*.wav` (comedy, chaos, emotional, tension, warm) | Disintesis oleh `scripts/make-music.mjs` (oscillator + noise ber-seed), tanpa sampel. | Karya sendiri (prosedural). Tidak ada lisensi pihak ketiga. |
| `public/sfx/*.wav` | Disintesis oleh `scripts/make-sfx.mjs` (bel, panel/notify, buku, langkah, meja/creak/slam, sapu, tombol/click, reset, dll.). | Karya sendiri (prosedural). Tidak ada lisensi pihak ketiga. |
| Font Fredoka (`public/fonts/Fredoka-Variable.ttf`) | Disalin dari master repo oleh `scripts/sync-master.mjs` (git-ignored di sini). | SIL Open Font License 1.1 (`public/fonts/OFL.txt`). |
| Font Lilita One (caption) | npm `@fontsource/lilita-one`, disalin oleh `sync-master.mjs`. | SIL Open Font License 1.1 (`public/fonts/LilitaOne-OFL.txt`). |
| Karakter Rexlox / Ayah / Ibu | Master repo (`src/characters/presets`) lewat `src/master.ts`. | Desain milik proyek REXLOX. |
| NPC Budi / Sinta / Dani (+ versi baju bebas S10) | `src/npc/temporary.ts`, `src/npc/casual.ts`. | NPC sementara milik proyek, bukan master resmi (lihat CHARACTERS.md). |
| Set, props, panel, efek | Digambar dengan kode SVG di `src/`. | Karya sendiri. Tidak memakai gambar AI, aset 3D, logo atau artwork pihak lain. |

Panel ADMIN, "Roblox", obby dan server dalam cerita adalah **fiksi**. Panel tersebut hadiah dalam game buatan cerita, bukan alat admin platform sungguhan. Reset di cerita tidak menghapus akun, Robux, atau aset di luar server fiksi.

## Revisi 3D (21 Nov 2026)

| Paket | Versi | Lisensi |
|---|---|---|
| three | 0.186.0 | MIT |
| @react-three/fiber | 9.8.1 | MIT |
| @remotion/three | 4.0.543 | Remotion License (sama dengan paket Remotion lain di proyek ini) |

Semua geometri 3D (karakter, set, props) dibuat dengan kode di `src/three/`. Tidak ada model 3D eksternal (.glb/.gltf/.fbx/.blend), tekstur unduhan, atau gambar AI.

`REXLOX_KONSEP_3D_KOMEDI.png` dari paket revisi hanya acuan suasana. Gambar itu **tidak** disalin ke repo dan **tidak** dipakai sebagai frame.
