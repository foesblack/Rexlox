/**
 * Single-pass render (`npm run render:single`) and short test excerpts:
 *   npm run render:test -- opening | ending | S01 … S15   (half scale, out/…_test_<clip>.mp4)
 * The normal full render is `npm run render` (scripts/render-chunks.mjs, resumable).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tl = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/production_timeline.json'), 'utf8'));
const COMPOSITION = 'REXLOX-LONGFORM-KOTA-ROBLOX';
const test = process.argv.includes('--test');
const scene = (id) => tl.scenes.find((x) => x.id === id);
const CLIPS = { opening: [scene('S01').start, scene('S01').end - 1], ending: [scene('S15').start, scene('S15').end - 1], ...Object.fromEntries(tl.scenes.map((x) => [x.id, [x.start, x.end - 1]])) };
const clipName = test ? (process.argv.find((a) => a in CLIPS) ?? 'opening') : null;
const out = `out/REXLOX_${tl.episode}${test ? `_test_${clipName}` : ''}.mp4`;
const started = Date.now();

console.log(`[render] ${COMPOSITION}: ${tl.width}×${tl.height} @ ${tl.fps} fps, ${tl.durationInFrames} frame (${(tl.durationInFrames / tl.fps).toFixed(2)} detik)${test ? ` — TES ${clipName}: frame ${CLIPS[clipName][0]}–${CLIPS[clipName][1]}, skala 0.5` : ''}`);
const args = ['remotion', 'render', 'src/index.ts', COMPOSITION, out, '--codec=h264', '--audio-codec=aac', '--pixel-format=yuv420p', '--timeout=120000'];
if (test) args.push(`--frames=${CLIPS[clipName][0]}-${CLIPS[clipName][1]}`, '--scale=0.5', '--crf=26', '--x264-preset=veryfast');
else args.push('--crf=18');
const r = spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });

const tmp = os.tmpdir();
for (const name of fs.readdirSync(tmp)) {
	if (!name.startsWith('remotion-webpack-bundle-')) continue;
	const p = path.join(tmp, name);
	try {
		if (fs.statSync(p).mtimeMs >= started - 60_000) fs.rmSync(p, { recursive: true, force: true });
	} catch {
		/* in use or already gone */
	}
}

if (r.status === 0) console.log(`\nSELESAI: ${out}`);
process.exit(r.status ?? 1);
