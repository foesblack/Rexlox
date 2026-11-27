/**
 * Renders the episode to out/REXLOX_<EPISODE>.mp4 (H.264 + AAC, 1080x1920,
 * 30 fps), then removes the temporary webpack bundles Remotion leaves in the
 * system temp folder (≈160 MB each), so the C: drive does not fill up.
 * Called by `npm run render` after validation.
 *
 * `--test` (npm run render:test): quick test video at half resolution
 * (540x960) with faster encoding → out/REXLOX_<EPISODE>_test.mp4.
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

const args = ['remotion', 'render', 'src/index.ts', timeline.composition ?? 'REXLOX-EPISODE', out, '--codec=h264', '--audio-codec=aac', '--pixel-format=yuv420p'];
if (test) args.push('--scale=0.5', '--crf=28', '--x264-preset=veryfast');
const r = spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });

// Clean up this render's temporary bundles.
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
