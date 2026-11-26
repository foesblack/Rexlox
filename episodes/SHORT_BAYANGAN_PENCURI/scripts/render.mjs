/**
 * Render (for the OWNER — never run by Claude):
 *   npm run render                 full film → out/REXLOX_SHORT_BAYANGAN_PENCURI.mp4 (2160×3840, 30 fps, h264 + AAC)
 *   npm run render:test            a half-scale test of the opening (frames 0–254: SH01–SH03)
 *   npm run render:test -- SH07    a half-scale test of one shot (SH01 … SH12)
 * If Remotion's headless shell does not start ("Timed out … connect to the browser"), set REXLOX_CHROME
 * to an installed chrome.exe for this run (PowerShell: $env:REXLOX_CHROME = 'C:\Program Files\Google\Chrome\Application\chrome.exe').
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const timing = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/timing.json'), 'utf8'));
const COMPOSITION = 'REXLOX-SHORT-BAYANGAN-PENCURI';
const test = process.argv.includes('--test');
const CLIPS = { opening: [0, 251], ...Object.fromEntries(timing.shots.map((s) => [s.shot_id, [s.start_frame, s.end_frame_exclusive - 1]])) };
const clip = test ? (process.argv.find((a) => a in CLIPS) ?? 'opening') : null;
const out = `out/REXLOX_SHORT_BAYANGAN_PENCURI${test ? `_test_${clip}` : ''}.mp4`;
const started = Date.now();

console.log(`[render] ${COMPOSITION}: ${timing.width}×${timing.height} @ ${timing.fps} fps, ${timing.duration_frames} frame${test ? ` — TES ${clip}: frame ${CLIPS[clip][0]}–${CLIPS[clip][1]}, skala 0.5` : ''}`);
const args = ['remotion', 'render', 'src/index.ts', COMPOSITION, out, '--codec=h264', '--audio-codec=aac', '--pixel-format=yuv420p', '--timeout=120000'];
// REXLOX_CHROME=<path to chrome.exe>: use an installed Chrome instead of Remotion's headless shell
// (fallback when the bundled headless shell does not start on this machine).
if (process.env.REXLOX_CHROME) args.push(`--browser-executable="${process.env.REXLOX_CHROME}"`, '--chrome-mode=chrome-for-testing');
if (test) args.push(`--frames=${CLIPS[clip][0]}-${CLIPS[clip][1]}`, '--scale=0.5', '--crf=26', '--x264-preset=veryfast');
else args.push('--crf=18');
const r = spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });

for (const name of fs.readdirSync(os.tmpdir())) {
	if (!name.startsWith('remotion-webpack-bundle-')) continue;
	const p = path.join(os.tmpdir(), name);
	try {
		if (fs.statSync(p).mtimeMs >= started - 60_000) fs.rmSync(p, { recursive: true, force: true });
	} catch {
		/* in use */
	}
}
if (r.status === 0) console.log(`\nSELESAI: ${out}`);
process.exit(r.status ?? 1);
