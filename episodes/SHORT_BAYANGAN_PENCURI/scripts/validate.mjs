/**
 * Non-render validation of SHORT_BAYANGAN_PENCURI (no browser, no frames, no video):
 *   package data unchanged, audio assets present and byte-identical to the package,
 *   SFX cues inside the film, no narration / SRT / MP3 dependency, the package's reference
 *   mix never played, deterministic source, master rig and older episodes untouched,
 *   and the npm validate script itself does not render.
 *   node scripts/validate.mjs
 */
import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(EP, '..', '..');
const PKG = path.join(EP, 'reference', 'package');
const errors = [];
const ok = (c, m) => {
	if (!c) errors.push(m);
};
const log = (m) => console.log(`[validate] ${m}`);
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);

/* 1. package data used unchanged */
for (const f of ['timing.json', 'continuity_events.json', 'sfx_cues.json']) ok(sha(path.join(EP, 'src', 'data', f)) === sha(path.join(PKG, f)), `src/data/${f} berbeda dari paket`);
const timing = json(path.join(EP, 'src/data/timing.json'));
ok(timing.width === 2160 && timing.height === 3840 && timing.fps === 30, `format ${timing.width}x${timing.height}@${timing.fps}`);
ok(timing.shots.length === 12, 'jumlah shot ≠ 12');
log(`format ${timing.width}×${timing.height} @ ${timing.fps} fps, ${timing.duration_frames} frame (${timing.duration_seconds} s), ${timing.shots.length} shot`);

/* 2. audio: present, byte-identical to the package, decodable WAV headers */
const manifest = json(path.join(PKG, 'file_manifest.json'));
const audio = manifest.filter((m) => m.file.startsWith('audio/') && m.file.endsWith('.wav') && !m.file.includes('reference_'));
for (const m of audio) {
	const p = path.join(EP, 'public', m.file);
	ok(fs.existsSync(p), `aset hilang: public/${m.file}`);
	if (!fs.existsSync(p)) continue;
	ok(sha(p) === m.sha256, `public/${m.file} tidak sama dengan paket (SHA-256)`);
	const b = fs.readFileSync(p);
	ok(b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WAVE', `${m.file} bukan WAV`);
}
log(`${audio.length} WAV (musik + SFX) ada di public/ dan identik dengan paket (SHA-256)`);
ok(!fs.existsSync(path.join(EP, 'public/audio/reference_sfx_music_only.wav')), 'reference_sfx_music_only.wav ada di public/ (tidak boleh diputar bersama stem)');

/* 3. audio V2: cues come from src/story/audio.ts (visible-contact frames); every referenced asset exists; no music bed */
const audioSrc = fs.readFileSync(path.join(EP, 'src/story/audio.ts'), 'utf8');
const names = [...audioSrc.matchAll(/'([a-z_]+)', 0\.\d+/g)].map((m) => m[1]);
for (const n of new Set(names)) ok(fs.existsSync(path.join(EP, 'public/audio/sfx', `${n}.wav`)), `aset SFX ${n}.wav tidak ada`);
const film = fs.readFileSync(path.join(EP, 'src/Film.tsx'), 'utf8');
ok(!/cartoon_pluck_bed|audio\/music/.test(film), 'musik kontinu masih diputar di Film.tsx');
log(`audio v2: ${new Set(names).size} jenis SFX dari paket dipakai, musik kontinu tidak diputar (frame & sebab dicek oleh check-story)`);

/* 4. no narration / SRT / MP3 / TTS; the reference mix is never referenced */
const pub = walk(path.join(EP, 'public'));
ok(!pub.some((p) => /\.(mp3|srt)$/i.test(p)), 'ada MP3/SRT di public/');
const src = walk(path.join(EP, 'src')).filter((p) => /\.(ts|tsx)$/.test(p));
const all = src.map((p) => [p, fs.readFileSync(p, 'utf8')]);
for (const [p, t] of all) {
	const rel = path.relative(EP, p);
	ok(!/reference_sfx_music_only/.test(t), `${rel} memakai audio referensi`);
	ok(!/\.srt|narasi|Caption|elevenlabs/i.test(t.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')), `${rel} bergantung pada narasi/SRT/caption`);
	ok(!/Math\.random|Date\.now|performance\.now|new Date\(/.test(t), `${rel} tidak deterministik (random / jam dinding)`);
	if (!rel.endsWith('master.ts')) ok(!/from '\.\.\/\.\.\/\.\.\/src\//.test(t), `${rel} mengimpor master langsung (harus lewat src/master.ts)`);
}
log('tanpa narasi/SRT/MP3, audio referensi tidak dipakai, sumber deterministik, master hanya lewat src/master.ts');

/* 5. master rig and older episodes untouched (vs the branch base) */
try {
	const base = execSync('git merge-base HEAD main', { cwd: REPO }).toString().trim();
	const changed = execSync(`git diff --name-only ${base} -- . ":(exclude)episodes/SHORT_BAYANGAN_PENCURI"`, { cwd: REPO }).toString().trim();
	const untracked = execSync('git ls-files --others --exclude-standard -- . ":(exclude)episodes/SHORT_BAYANGAN_PENCURI"', { cwd: REPO }).toString().trim();
	ok(changed === '', `berkas di luar episode ini berubah:\n${changed}`);
	ok(untracked === '', `berkas baru di luar episode ini:\n${untracked}`);
	log('master rig (src/, characters/), dokumen repo dan episode lain tidak berubah');
} catch (e) {
	errors.push(`git tidak bisa dibaca: ${e.message}`);
}

/* 6. the validate script never renders */
const pkg = json(path.join(EP, 'package.json'));
ok(!/render-|render\.mjs|still\.mjs|remotion (render|still)/.test(pkg.scripts.validate), 'npm run validate memanggil render/still');

if (errors.length) {
	for (const e of errors) console.error(`[validate] GAGAL: ${e}`);
	process.exit(1);
}
log('LULUS (tanpa render)');
