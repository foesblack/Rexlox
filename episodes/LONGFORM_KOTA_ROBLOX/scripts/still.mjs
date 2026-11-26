/**
 * Preview stills (4K PNG) for the OWNER: `npm run still -- 60 300 1000 1760 2450 2950`
 * Without arguments: the review frames of S02, S08, S09, S11, S13 and S15 (docs/CHECKLIST_VISUAL.md).
 * Frames outside the film are skipped with a message. → out/stills/LONGFORM_f00060.png
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tl = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/production_timeline.json'), 'utf8'));
const COMPOSITION = 'REXLOX-LONGFORM-KOTA-ROBLOX';
const total = tl.durationInFrames;
const started = Date.now();

/** Review frames (docs/CHECKLIST_VISUAL.md). */
const at = (id, f) => tl.scenes.find((s) => s.id === id).start + f;
const perScene = [at('S02', 210), at('S02', 600), at('S08', 850), at('S08', 1130), at('S09', 47), at('S09', 520), at('S09', 1100), at('S11', 772), at('S11', 1070), at('S13', 480), at('S13', 720), at('S15', 420), at('S15', 820)];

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
