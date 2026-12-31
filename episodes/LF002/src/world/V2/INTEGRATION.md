# World Pack V2 di runtime LF002 (catatan arsitektur untuk Astra)

Satu renderer three.js r170, satu pose, satu kamera per frame (Remotion, frame independen).

| Bagian | File runtime | Peran V2 |
|---|---|---|
| Set | `src/film/sets.ts` (`v2()`, `v2pt()`, `V2N`) | GLB `public/assets/LF002/V2/sets/*.glb`, skala K=1.45 unit/m. Hospital, LivingRoom, Arena, Eclipse (langit), Academy (yard), City. Fallback ke World Pack 1 dicatat di `__fb`. |
| Langit/atmosfer | `src/film/film.ts` (`skyG`, `v2sky`), `sets.ts` (`smoke`) | Dome V2 per `look.v2sky` (0 off, 1 malam, 2 gerhana). |
| VFX | `film.ts` (`addFx`, `v2dyn`, `handOf`) | bolt/bigbolt/clash dari tulang tangan, stream fire/water/wind, breakApart impact. |
| Shader | `src/film/style.ts` (`rimify`, `uV2`) | Fresnel + band V2 ditambahkan ke rim lama. |
| Grade | `src/film/post2.ts` (FINAL pass) | Edge darkening, saturasi, vignette V2 digabung ke satu pass (tanpa `grade()` kedua). |
| Pose | `src/film/anim.ts` | `revere`, `strike`, `slide`, `ascend`, `wake`. |
| Kostum | `film.ts` (`v2wardrobe`) | Rexlox_Akademi, Raka, Rexlox_Divine. |
| Shot | `src/film/shots.ts` | Kamera/fx disesuaikan (L001c3, L006, L209–L220, L304). |

Set V2 adalah 3 mesh gabungan (Architecture, Metal, Luminous). Aset baru dari Blender sebaiknya tetap GLB berskala meter, +Y, dengan file `.glb.json` (pembuat, tanggal, alat, lisensi).
Dokumen asli paket: `docs/V2_pack/`.
