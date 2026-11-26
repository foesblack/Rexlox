/**
 * `npm run render` — the full 4K film with audio, resumable.
 *
 * Renders scene by scene into out/chunks/Sxx.mp4 (3840×2160, H.264, silent), the audio once
 * (127 dialogue MP3s + music + SFX), then joins everything WITHOUT re-encoding into
 * out/REXLOX_LONGFORM_KOTA_ROBLOX.mp4. If the machine stops, run the same command again: finished
 * scenes are kept. When the code or data changed since the last run (source hash), all chunks are
 * rendered again, so an old scene can never end up in a new film.
 */
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(EP, '..', '..');
const tl = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/production_timeline.json'), 'utf8'));
const COMP = 'REXLOX-LONGFORM-KOTA-ROBLOX';
const CH = path.join(EP, 'out', 'chunks');
const npx = (args) => spawnSync('npx', args, { cwd: EP, stdio: 'inherit', shell: process.platform === 'win32' });
const die = (r, m) => {
	if (r.status === 0) return;
	console.error(`[render] ${m} gagal — jalankan \`npm run render\` lagi untuk melanjutkan.`);
	process.exit(r.status ?? 1);
};

/* source hash: episode src + public + config + the master it uses */
const files = [];
const walk = (d) => {
	if (!fs.existsSync(d)) return;
	for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.join(d, e.name));
};
['src', 'public'].forEach((d) => walk(path.join(EP, d)));
['characters', 'style', 'components', 'sets'].forEach((d) => walk(path.join(REPO, 'src', d)));
files.push(path.join(EP, 'remotion.config.ts'), path.join(EP, 'package-lock.json'));
const h = crypto.createHash('sha256');
for (const f of files.sort()) h.update(path.relative(REPO, f)).update(fs.readFileSync(f));
const hash = h.digest('hex');
const stamp = path.join(CH, 'source.sha256');
if (fs.existsSync(CH) && (!fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== hash)) {
	console.log('[render] kode / data berubah — potongan lama dibuang.');
	fs.rmSync(CH, { recursive: true, force: true });
}
fs.mkdirSync(CH, { recursive: true });
fs.writeFileSync(stamp, hash);

console.log(`[render] ${COMP}: ${tl.width}×${tl.height} @ ${tl.fps} fps, ${tl.durationInFrames} frame (${(tl.durationInFrames / tl.fps).toFixed(1)} s)`);
fs.rmSync(path.join(EP, 'build'), { recursive: true, force: true });
die(npx(['remotion', 'bundle', 'src/index.ts', '--out-dir=build']), 'bundle');
for (const s of tl.scenes) {
	const out = path.join(CH, `${s.id}.mp4`);
	if (fs.existsSync(out) && fs.statSync(out).size > 0) {
		console.log(`[render] ${s.id} sudah ada — dilewati`);
		continue;
	}
	const tmp = path.join(CH, `${s.id}.part.mp4`);
	console.log(`[render] ${s.id} — ${s.title}: frame ${s.start}–${s.end - 1}`);
	die(npx(['remotion', 'render', 'build', COMP, tmp, `--frames=${s.start}-${s.end - 1}`, '--muted', '--codec=h264', '--crf=18', '--pixel-format=yuv420p', '--timeout=1200000']), s.id);
	fs.renameSync(tmp, out);
}
const audio = path.join(CH, 'audio.aac');
if (!fs.existsSync(audio)) {
	console.log('[render] audio (127 dialog + musik + SFX)');
	const tmp = path.join(CH, 'audio.part.aac');
	die(npx(['remotion', 'render', 'build', COMP, tmp, '--codec=aac', '--timeout=1200000']), 'audio');
	fs.renameSync(tmp, audio);
}
const list = path.join(CH, 'list.txt');
fs.writeFileSync(list, `${tl.scenes.map((s) => `file '${s.id}.mp4'`).join('\n')}\n`);
const final = path.join(EP, 'out', `REXLOX_${tl.episode}.mp4`);
console.log('[render] menggabungkan tanpa encode ulang');
die(npx(['remotion', 'ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', audio, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', final]), 'penggabungan');
console.log(`\nSELESAI: ${path.relative(EP, final)}`);
