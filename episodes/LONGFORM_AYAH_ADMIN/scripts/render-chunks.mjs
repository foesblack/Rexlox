/**
 * Resumable full render: `npm run render:chunks`
 *
 * Renders the film per scene into out/chunks/Sxx.mp4 (video only, H.264),
 * skipping chunks that already exist, renders the audio once
 * (out/chunks/audio.aac — the 103 dialogue MP3s + music + SFX), then joins
 * everything WITHOUT re-encoding into out/REXLOX_LONGFORM_AYAH_ADMIN.mp4.
 * If the machine sleeps or the process stops, run it again: finished scenes
 * are kept. Delete out/chunks/ to start fresh after changing the code.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tl = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/production_timeline.json'), 'utf8'));
const COMP = 'REXLOX-LONGFORM-AYAH-ADMIN';
const CH = path.join(EP, 'out', 'chunks');
fs.mkdirSync(CH, { recursive: true });
const npx = (args) => spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });

console.log('[chunks] bundling once → build/');
fs.rmSync(path.join(EP, 'build'), { recursive: true, force: true }); // always a fresh bundle of the current code
let r = npx(['remotion', 'bundle', 'src/index.ts', '--out-dir=build']);
if (r.status !== 0) process.exit(r.status ?? 1);

for (const s of tl.scenes) {
	const out = path.join(CH, `${s.id}.mp4`);
	if (fs.existsSync(out) && fs.statSync(out).size > 0) {
		console.log(`[chunks] ${s.id} sudah ada — dilewati`);
		continue;
	}
	const tmp = path.join(CH, `${s.id}.part.mp4`);
	console.log(`[chunks] ${s.id}: frame ${s.start}–${s.end - 1}`);
	r = npx(['remotion', 'render', 'build', COMP, tmp, `--frames=${s.start}-${s.end - 1}`, '--muted', '--codec=h264', '--crf=18', '--pixel-format=yuv420p', '--timeout=180000']);
	if (r.status !== 0) {
		console.error(`[chunks] ${s.id} gagal — jalankan lagi untuk melanjutkan.`);
		process.exit(r.status ?? 1);
	}
	fs.renameSync(tmp, out);
}

const audio = path.join(CH, 'audio.aac');
if (!fs.existsSync(audio)) {
	console.log('[chunks] audio');
	r = npx(['remotion', 'render', 'build', COMP, audio, '--codec=aac']);
	if (r.status !== 0) process.exit(r.status ?? 1);
}

const list = path.join(CH, 'list.txt');
fs.writeFileSync(list, tl.scenes.map((s) => `file '${s.id}.mp4'`).join('\n') + '\n');
const final = path.join(EP, 'out', `REXLOX_${tl.episode}.mp4`);
console.log('[chunks] menggabungkan tanpa encode ulang');
r = npx(['remotion', 'ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', audio, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', final]);
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`\nSELESAI: ${path.relative(EP, final)}`);
