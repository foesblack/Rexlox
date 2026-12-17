/**
 * Renders the 3D episode to out/REXLOX_<EPISODE>.mp4 (H.264 + AAC, 1080x1920,
 * 30 fps), then removes Remotion's temporary bundles from the temp folder.
 * `--test`: half resolution, fast encoding → out/REXLOX_<EPISODE>_test.mp4.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const timeline = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/timeline.json'), 'utf8'));
const test = process.argv.includes('--test');
const out = `out/REXLOX_${timeline.episode}${test ? '_test' : ''}.mp4`;
const started = Date.now();
const args = ['remotion', 'render', 'src/index.ts', 'REXLOX-EPISODE', out, '--codec=h264', '--audio-codec=aac', '--pixel-format=yuv420p', '--crf=18'];
// REXLOX_CONCURRENCY=1: one browser tab. Use it with REXLOX_GL=swangle: several software-GL
// tabs at once can capture corrupted (tiled/stretched) frames.
if (process.env.REXLOX_CONCURRENCY) args.push(`--concurrency=${process.env.REXLOX_CONCURRENCY}`);
if (test) args.push('--scale=0.5', '--crf=28', '--x264-preset=veryfast');
const r = spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });
for (const name of fs.readdirSync(os.tmpdir())) {
	if (!name.startsWith('remotion-webpack-bundle-')) continue;
	const p = path.join(os.tmpdir(), name);
	try { if (fs.statSync(p).mtimeMs >= started - 60_000) fs.rmSync(p, { recursive: true, force: true }); } catch { /* in use */ }
}
if (r.status === 0) console.log(`\nSELESAI: ${out}`);
process.exit(r.status ?? 1);
