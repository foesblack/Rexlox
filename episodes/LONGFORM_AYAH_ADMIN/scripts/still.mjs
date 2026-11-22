/**
 * Preview stills (4K PNG): `npm run still -- 40 700 3500`
 * Bundles once (build/), then renders each requested frame of
 * REXLOX-LONGFORM-AYAH-ADMIN to out/stills/LONGFORM_f00040.png, …
 * Invalid or out-of-range frames (outside 0 … durationInFrames − 1) are
 * skipped with a message instead of crashing. Without arguments it renders
 * one representative frame per scene (see README "Still per adegan").
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tl = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/production_timeline.json'), 'utf8'));
const COMPOSITION = 'REXLOX-LONGFORM-AYAH-ADMIN';
const total = tl.durationInFrames;
const started = Date.now();

/** One frame per scene, a little into its middle (same list as the README). */
const perScene = tl.scenes.map((s) => Math.round(s.start + (s.end - s.start) * 0.4));

let frames = process.argv.slice(2).map((a) => a.trim()).filter(Boolean);
if (frames.length === 0) frames = perScene.map(String);

const valid = [];
for (const a of frames) {
	const n = Number(a);
	if (!Number.isInteger(n) || n < 0) console.warn(`[still] "${a}" bukan nomor frame yang valid — dilewati.`);
	else if (n >= total) console.warn(`[still] frame ${n} di luar durasi (0–${total - 1}, ${(total / tl.fps).toFixed(2)} detik) — dilewati.`);
	else valid.push(n);
}
if (valid.length === 0) {
	console.error('[still] Tidak ada frame valid untuk dirender.');
	process.exit(1);
}

const npx = (args) => spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });

console.log('[still] bundling sekali → build/');
fs.rmSync(path.join(EP, 'build'), { recursive: true, force: true }); // always a fresh bundle of the current code
let r = npx(['remotion', 'bundle', 'src/index.ts', '--out-dir=build']);
if (r.status !== 0) process.exit(r.status ?? 1);

fs.mkdirSync(path.join(EP, 'out', 'stills'), { recursive: true });
let failed = 0;
for (const n of valid) {
	const out = `out/stills/LONGFORM_f${String(n).padStart(5, '0')}.png`;
	console.log(`[still] frame ${n} → ${out}`);
	r = npx(['remotion', 'still', 'build', COMPOSITION, out, `--frame=${n}`, '--timeout=120000']);
	if (r.status !== 0) failed++;
}

for (const name of fs.readdirSync(os.tmpdir())) {
	if (!name.startsWith('remotion-webpack-bundle-')) continue;
	const p = path.join(os.tmpdir(), name);
	try {
		if (fs.statSync(p).mtimeMs >= started - 60_000) fs.rmSync(p, { recursive: true, force: true });
	} catch {
		/* in use */
	}
}
if (failed) {
	console.error(`[still] ${failed} frame gagal.`);
	process.exit(1);
}
console.log(`\nSELESAI: ${valid.length} gambar di out/stills/`);
