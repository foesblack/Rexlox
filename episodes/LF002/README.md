# UJI_VISUAL: adegan uji standar visual baru (10 detik, tanpa suara)

Akademi sihir, HUD "LEVEL 1" ke "LEVEL 99", kerumunan siswa berseragam, rival, dan kristal.
- Aset CC0 di `public/cc0/` (HDRI `sky.exr` + normal map dari `@pmndrs/assets`, lisensi CC0 ikut disimpan).
- Kode: `src/uji/` (set akademi, adegan, HUD). Komposisi `UJI`.
- `node_modules` memakai milik EP027 (symlink, tidak di-commit).

Render (Linux tanpa GPU):
```
REXLOX_BROWSER=<chrome-headless-shell> REXLOX_GL=swangle npx remotion render src/index.ts UJI out/UJI_VISUAL.mp4 --concurrency=1
```
