/**
 * Review stills (4K PNG) for the OWNER — never run by Claude:
 *   npm run still -- 18 60 90 300 330 402 440 780 960 1030 1205 1290
 * Without arguments: the twelve audit frames of the V2 revision. → out/stills/BAYANGAN_f00018.png
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const timing = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/timing.json'), 'utf8'));
const COMPOSITION = 'REXLOX-SHORT-BAYANGAN-PENCURI';
const total = timing.duration_frames;
let frames = process.argv.slice(2).filter(Boolean);
if (frames.length === 0) frames = ['18', '60', '90', '300', '330', '402', '440', '780', '960', '1030', '1205', '1290'];
const valid = frames.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < total);
for (const a of frames) if (!valid.includes(Number(a))) console.warn(`[still] "${a}" bukan frame 0–${total - 1} — dilewati.`);
if (!valid.length) process.exit(1);
const npx = (args) => spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });
fs.rmSync(path.join(EP, 'build'), { recursive: true, force: true });
let r = npx(['remotion', 'bundle', 'src/index.ts', '--out-dir=build']);
if (r.status !== 0) process.exit(r.status ?? 1);
fs.mkdirSync(path.join(EP, 'out', 'stills'), { recursive: true });
let failed = 0;
for (const n of valid) {
	const out = `out/stills/BAYANGAN_f${String(n).padStart(5, '0')}.png`;
	console.log(`[still] frame ${n} → ${out}`);
	r = npx(['remotion', 'still', 'build', COMPOSITION, out, `--frame=${n}`, '--timeout=120000']);
	if (r.status !== 0) failed++;
}
if (failed) process.exit(1);
console.log(`\nSELESAI: ${valid.length} gambar di out/stills/`);
