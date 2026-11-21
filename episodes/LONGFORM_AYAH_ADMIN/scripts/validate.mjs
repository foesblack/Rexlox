/**
 * Non-render validation for the longform (part of `npm run validate`).
 * Never renders, never opens a browser, never exports frames. Checks:
 *   1. 103 individual dialogue MP3s exist and match the manifest SHA-256
 *      (audio not regenerated / re-encoded / changed).
 *   2. Production order = scene_id then turn (not filename order); the
 *      reference_timeline.mp3 is NOT used anywhere in src/.
 *   3. Production timeline: local timestamps unchanged vs the reference,
 *      lines never overlap, every line lies inside its scene, scenes are
 *      contiguous, durationInFrames covers everything.
 *   4. Global SRT: one cue per line, increasing, no overlaps, no expression
 *      tags shown, matches the timeline.
 *   5. Format: 3840×2160, 30 fps, composition id registered in Root.tsx.
 *   6. Every music/SFX cue file exists and every cue reference resolves.
 *   7. Character lock: masters only via src/master.ts; no 3D libraries;
 *      no absolute paths, no secrets in the source.
 *   8. package.json scripts + dependencies required by the README.
 * Exit code 1 on any failure.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p) => fs.readFileSync(path.join(EP, p), 'utf8');
const json = (p) => JSON.parse(rd(p));
const errors = [];
const ok = [];
const fail = (m) => errors.push(m);
const pass = (m) => ok.push(m);

const manifest = json('reference/package/dialogue_manifest.json');
const reference = json('reference/package/timing.json');
const tl = json('src/data/production_timeline.json');
const cues = json('src/data/cues.json');

/* 1. Audio files + SHA-256 */
let audioOk = 0;
for (const d of manifest.dialogues) {
	const file = path.join(EP, 'public', d.audio_file);
	if (!fs.existsSync(file)) {
		fail(`audio hilang: public/${d.audio_file}`);
		continue;
	}
	const sha = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
	if (sha !== d.audio_sha256) fail(`SHA-256 berbeda (audio diubah?): ${d.audio_file}`);
	else audioOk++;
}
if (manifest.dialogues.length !== 103) fail(`manifest berisi ${manifest.dialogues.length} dialog, harus 103`);
if (audioOk === manifest.dialogues.length) pass(`${audioOk} MP3 dialog ada dan SHA-256 cocok dengan manifest`);
if (manifest.narrator_used !== false) fail('manifest: narrator_used harus false');

/* 2. Order: scene then turn */
const sorted = [...manifest.dialogues].sort((a, b) => (a.scene_id === b.scene_id ? a.turn - b.turn : a.scene_id.localeCompare(b.scene_id)));
const order = tl.dialogues.map((d) => d.id).join(',');
if (order !== sorted.map((d) => d.dialogue_id).join(',')) fail('urutan production timeline bukan scene_id → turn');
else pass('urutan dialog = scene_id lalu turn');
const srcFiles = [];
const walk = (dir) => {
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) walk(p);
		else if (/\.(tsx?|mjs|json)$/.test(e.name)) srcFiles.push(p);
	}
};
walk(path.join(EP, 'src'));
walk(path.join(EP, 'scripts'));
const srcOnly = srcFiles.filter((p) => p.includes(`${path.sep}src${path.sep}`));
if (srcOnly.some((p) => /(staticFile|require|import)[^\n]*reference_timeline/.test(fs.readFileSync(p, 'utf8')))) fail('reference_timeline.mp3 dipakai di src/ (hanya referensi!)');
else pass('reference_timeline.mp3 tidak dipakai di composition');

/* 3. Production timeline */
const FPS = tl.fps;
const before = errors.length;
const byId = new Map(manifest.dialogues.map((d) => [d.dialogue_id, d]));
const refDlg = new Map((reference.dialogues ?? []).map((d) => [d.dialogue_id ?? d.id, d]));
let prevEnd = -1;
for (const d of tl.dialogues) {
	const m = byId.get(d.id);
	if (!m) {
		fail(`timeline: ${d.id} tidak ada di manifest`);
		continue;
	}
	if (d.durationMs !== m.duration_ms) fail(`${d.id}: durasi ${d.durationMs} ms ≠ manifest ${m.duration_ms} ms`);
	if (d.speechStartMs !== m.local_speech_start_ms || d.speechEndMs !== m.local_speech_end_ms) fail(`${d.id}: timestamp lokal berubah`);
	if (`audio/${d.audio.replace(/^audio\//, '')}` !== m.audio_file) fail(`${d.id}: file audio ${d.audio} ≠ ${m.audio_file}`);
	if (d.startFrame < prevEnd) fail(`${d.id}: tumpang tindih dengan dialog sebelumnya (${d.startFrame} < ${prevEnd})`);
	prevEnd = d.startFrame + d.durationFrames;
	const sc = tl.scenes.find((s) => s.id === d.scene);
	if (!sc || d.startFrame < sc.start || prevEnd > sc.end) fail(`${d.id}: di luar adegan ${d.scene}`);
	if (refDlg.size && !refDlg.has(d.id)) fail(`${d.id}: tidak ada di timing.json referensi`);
}
for (let i = 1; i < tl.scenes.length; i++) if (tl.scenes[i].start !== tl.scenes[i - 1].end) fail(`adegan ${tl.scenes[i].id} tidak menyambung`);
if (tl.scenes[0].start !== 0) fail('adegan pertama tidak mulai di frame 0');
if (tl.scenes.at(-1).end !== tl.durationInFrames) fail('durationInFrames ≠ akhir adegan terakhir');
for (const [name, e] of Object.entries(tl.events)) if (e.end > tl.durationInFrames || e.start < 0 || e.end <= e.start) fail(`event ${name} tidak valid`);
if (tl.durationInFrames < prevEnd) fail('durationInFrames lebih pendek dari audio');
if (errors.length === before)
	pass(`production timeline konsisten: ${tl.durationInFrames} frame (${(tl.durationInFrames / FPS).toFixed(2)} s), +${tl.addedActionFrames} frame aksi tanpa dialog`);

/* 4. Global SRT */
const srt = rd('public/subtitles/production_global.srt').replace(/\r\n/g, '\n').trim().split(/\n\n+/);
const toMs = (t) => {
	const [h, m, s] = t.split(':');
	const [ss, ms] = s.split(',');
	return ((+h * 60 + +m) * 60 + +ss) * 1000 + +ms;
};
let prevMs = -1;
let srtBad = 0;
srt.forEach((block) => {
	const lines = block.split('\n');
	const [a, b] = lines[1].split(' --> ').map(toMs);
	if (!(b > a) || a < prevMs) srtBad++;
	if (/\[[a-z -]+\]/i.test(lines.slice(2).join(' '))) srtBad++;
	prevMs = b;
});
if (srt.length !== tl.dialogues.length) fail(`SRT global berisi ${srt.length} cue, harus ${tl.dialogues.length}`);
if (srtBad) fail(`SRT global: ${srtBad} cue tumpang tindih / berisi tag ekspresi`);
if (srt.length === tl.dialogues.length && !srtBad) pass(`SRT global: ${srt.length} cue, berurutan, tanpa overlap, tanpa tag ekspresi`);

/* 5. Format + composition */
if (tl.width !== 3840 || tl.height !== 2160 || tl.fps !== 30) fail(`format ${tl.width}×${tl.height}@${tl.fps}, harus 3840×2160@30`);
else pass('format 3840×2160 (4K UHD 16:9), 30 fps');
const root = rd('src/Root.tsx');
if (!root.includes("'REXLOX-LONGFORM-AYAH-ADMIN'") || !/width=\{W\}/.test(root) || !/height=\{H\}/.test(root)) fail('Root.tsx: composition REXLOX-LONGFORM-AYAH-ADMIN tidak terdaftar dengan W×H');
else pass('composition REXLOX-LONGFORM-AYAH-ADMIN terdaftar');
for (const s of tl.scenes) if (!fs.existsSync(path.join(EP, `src/scenes3d/${s.id}.tsx`))) fail(`komponen adegan 3D hilang: src/scenes3d/${s.id}.tsx`);
const film = rd('src/Film.tsx');
if ((film.match(/from '\.\/scenes3d\/S\d\d'/g) ?? []).length !== 10) fail('Film.tsx tidak memakai 10 adegan 3D (src/scenes3d)');
else pass('Film.tsx memakai 10 adegan 3D (src/scenes3d)');

/* 6. Cues */
const resolvable = (ref) => {
	const [kind, id] = ref.split(':');
	if (kind === 'line' || kind === 'lineEnd') return tl.dialogues.some((d) => d.id === id);
	if (kind === 'event' || kind === 'eventEnd') return id in tl.events;
	if (kind === 'scene' || kind === 'sceneEnd') return tl.scenes.some((s) => s.id === id);
	if (kind === 'end') return true;
	return Number.isFinite(Number(ref));
};
let cueBad = 0;
for (const [folder, list] of [
	['music', cues.music],
	['sfx', cues.sfx],
]) {
	for (const c of list) {
		if (!fs.existsSync(path.join(EP, 'public', folder, c.file))) {
			fail(`cue: file hilang public/${folder}/${c.file}`);
			cueBad++;
		}
		if (!resolvable(c.at) || (c.to && !resolvable(c.to))) {
			fail(`cue: referensi tidak dikenal ${c.at}${c.to ? ` → ${c.to}` : ''}`);
			cueBad++;
		}
		if (folder === 'sfx' && c.volume > 0.5) fail(`cue: SFX ${c.file} terlalu keras (${c.volume})`);
	}
}
if (!cueBad) pass(`${cues.music.length} cue musik + ${cues.sfx.length} cue SFX valid (file ada, referensi cocok)`);

/* 7. Character lock + portability */
const PRESET_IMPORT = /characters\/presets\//;
let lockBad = 0;
for (const p of srcOnly) {
	const s = fs.readFileSync(p, 'utf8');
	const rel = path.relative(EP, p);
	if (!rel.endsWith('master.ts') && PRESET_IMPORT.test(s)) {
		fail(`${rel}: impor preset karakter langsung (harus lewat src/master.ts)`);
		lockBad++;
	}
	// 3D revision (owner request): 3D only through three / @react-three/fiber / @remotion/three, deterministic per frame.
	if (/from ['"](babylonjs|@babylonjs|cannon|@react-three\/cannon|@react-three\/rapier)/.test(s)) {
		fail(`${rel}: engine/physics 3D lain tidak dipakai (hasil harus deterministik)`);
		lockBad++;
	}
	if ((rel.includes(`three${path.sep}`) || rel.includes(`scenes3d${path.sep}`)) && /Math\.random\(|Date\.now\(|performance\.now\(|useFrame\(/.test(s)) {
		fail(`${rel}: sumber waktu/acak non-deterministik (Math.random / Date.now / performance.now / useFrame)`);
		lockBad++;
	}
}
for (const p of srcFiles) {
	const rel = path.relative(EP, p);
	if (rel.endsWith('validate.mjs')) continue; // holds the patterns themselves
	const s = fs.readFileSync(p, 'utf8');
	if (/[A-Z]:\\\\|[A-Z]:\/(Users|Rexlox)|\/home\/\w+\//.test(s)) fail(`${rel}: path absolut`);
	if (/(sk-[A-Za-z0-9]{20,}|xi-api-key|ELEVEN(LABS)?_API_KEY\s*=|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,})/.test(s)) fail(`${rel}: kemungkinan kredensial`);
}
if (!lockBad) pass('karakter master hanya lewat src/master.ts; 3D deterministik (tanpa Math.random/Date.now/useFrame); tanpa path absolut / kredensial');

/* 8. package.json */
const pkg = json('package.json');
for (const s of ['validate', 'still', 'render:test', 'render']) if (!pkg.scripts?.[s]) fail(`package.json: script "${s}" hilang`);
for (const d of ['remotion', '@remotion/cli', 'react', 'react-dom', 'three', '@react-three/fiber', '@remotion/three']) if (!pkg.dependencies?.[d]) fail(`package.json: dependency ${d} hilang`);
if (!/setChromiumOpenGlRenderer\('angle'\)/.test(rd('remotion.config.ts'))) fail('remotion.config.ts: renderer WebGL (angle) belum diset');
const models = fs.existsSync(path.join(EP, 'public')) ? fs.readdirSync(path.join(EP, 'public'), { recursive: true }).filter((n) => /\.(glb|gltf|fbx|blend|obj)$/i.test(String(n))) : [];
if (models.length) fail(`model 3D eksternal ditemukan di public/: ${models.join(', ')} (rig harus adaptasi kode dari master)`);
if (!pkg.devDependencies?.playwright) fail('package.json: playwright (untuk `npx playwright install chromium`) hilang');
if (!errors.some((e) => e.startsWith('package.json'))) pass('package.json: script validate / still / render:test / render + dependencies lengkap');

for (const m of ok) console.log(`[validate] OK   ${m}`);
for (const e of errors) console.error(`[validate] GAGAL ${e}`);
if (errors.length) {
	console.error(`\n[validate] ${errors.length} masalah.`);
	process.exit(1);
}
console.log('\n[validate] Semua cek non-render lulus. (Tidak ada render / preview yang dijalankan.)');
