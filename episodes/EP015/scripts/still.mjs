/**
 * Preview stills: `npm run still -- 60 300 1000 1760`
 * Bundles the project once (build/), then renders each requested frame of
 * REXLOX-EPISODE to out/stills/EP007_f0060.png, … Frames outside the episode
 * (0 … durationInFrames − 1) are skipped with a message. Without arguments it
 * renders a default set spread over the episode.
 * Cleans Remotion's temporary bundles from the system temp folder afterwards.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const timeline = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/timeline.json'), 'utf8'));
const episode = JSON.parse(fs.readFileSync(path.join(EP, 'src/generated/episode.json'), 'utf8'));
const total = episode.audio.durationInFrames;
const started = Date.now();

let frames = process.argv.slice(2).map((a) => a.trim()).filter(Boolean);
if (frames.length === 0) frames = [0.03, 0.2, 0.4, 0.6, 0.8, 0.97].map((t) => String(Math.round(t * (total - 1))));

const valid = [];
for (const a of frames) {
	const n = Number(a);
	if (!Number.isInteger(n) || n < 0) {
		console.warn(`[still] "${a}" bukan nomor frame yang valid — dilewati.`);
	} else if (n >= total) {
		console.warn(`[still] frame ${n} di luar durasi episode (0–${total - 1}, ${(total / 30).toFixed(2)} detik) — dilewati.`);
	} else valid.push(n);
}
if (valid.length === 0) {
	console.error('[still] Tidak ada frame valid untuk dirender.');
	process.exit(1);
}

const npx = (args) => spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });

console.log(`[still] bundling once → build/`);
let r = npx(['remotion', 'bundle', 'src/index.ts', '--out-dir=build']);
if (r.status !== 0) process.exit(r.status ?? 1);

fs.mkdirSync(path.join(EP, 'out', 'stills'), { recursive: true });
let failed = 0;
for (const n of valid) {
	const out = `out/stills/${timeline.episode}_f${String(n).padStart(4, '0')}.png`;
	console.log(`[still] frame ${n} → ${out}`);
	r = npx(['remotion', 'still', 'build', timeline.composition ?? 'REXLOX-EPISODE', out, `--frame=${n}`]);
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
