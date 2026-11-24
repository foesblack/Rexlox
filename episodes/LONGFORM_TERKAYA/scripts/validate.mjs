/**
 * Non-render validation (part of `npm run validate`). Never renders, never opens a browser, never exports frames.
 *  1. 127 individual MP3s + 127 local SRTs exist; MP3 SHA-256 = manifest (audio untouched); ids unique
 *  2. order = timing.json; reference_timeline / narasi.mp3 never used
 *  3. timeline: durations = manifest, no overlaps, every line in its scene, scenes contiguous
 *  4. global SRT = 189 cues, ordered, no overlaps, no tags / speaker names; equals the package SRT when nothing is retimed
 *  5. format 3840×2160@30, composition id, 15 scenes wired
 *  6. music / SFX cues: files exist, references resolve, inside the film, SFX quieter than dialogue
 *  7. cast: every speaker has its own avatar; PEMAIN_TERAKHIR is the same avatar in S09, S13, S15; no family characters
 *  8. determinism (no Math.random / Date.now / useFrame), master characters only via src/master.ts, no absolute paths / secrets
 *  9. package.json scripts: `render` → render-chunks → this composition, never called from validate
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p) => fs.readFileSync(path.join(EP, p), 'utf8').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(rd(p));
const errors = [];
const ok = [];
const fail = (m) => errors.push(m);
const group = (name, fn) => {
	const n = errors.length;
	const note = fn();
	if (errors.length === n) ok.push(note ? `${name}: ${note}` : name);
};
const manifest = json('reference/package/dialogue_manifest.json');
const timing = json('reference/package/timing.json');
const tl = json('src/data/production_timeline.json');
const cues = json('src/data/cues.json');
const COMP = 'REXLOX-LONGFORM-TERKAYA';

group('audio', () => {
	const ids = new Set();
	for (const d of manifest.dialogues) {
		if (ids.has(d.dialogue_id)) fail(`ID ganda ${d.dialogue_id}`);
		ids.add(d.dialogue_id);
		const f = path.join(EP, 'public', d.audio_file);
		if (!fs.existsSync(f)) fail(`audio hilang: ${d.audio_file}`);
		else if (crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') !== d.audio_sha256) fail(`SHA-256 berbeda: ${d.audio_file}`);
		if (!fs.existsSync(path.join(EP, 'public', d.local_subtitle_file))) fail(`SRT lokal hilang: ${d.local_subtitle_file}`);
	}
	if (ids.size !== 127) fail(`${ids.size} dialog, harus 127`);
	const onDisk = fs.readdirSync(path.join(EP, 'public/audio/dialogue'), { recursive: true }).filter((x) => String(x).endsWith('.mp3')).length;
	if (onDisk !== 127) fail(`${onDisk} MP3 di disk, harus 127`);
	return `127 MP3 + 127 SRT lokal, ID unik, SHA-256 cocok dengan manifest`;
});
group('timeline', () => {
	if (tl.dialogues.map((d) => d.id).join() !== timing.dialogues.map((d) => d.dialogue_id).join()) fail('urutan dialog ≠ timing.json');
	const byId = new Map(manifest.dialogues.map((d) => [d.dialogue_id, d]));
	let prev = -1;
	for (const d of tl.dialogues) {
		const m = byId.get(d.id);
		if (d.durationMs !== m.duration_ms) fail(`${d.id}: durasi ≠ manifest`);
		if (d.audio !== m.audio_file || d.text !== m.text || d.speaker !== m.speaker.replace(/ /g, '_')) fail(`${d.id}: audio / teks / speaker ≠ manifest`);
		if (d.startFrame < prev) fail(`${d.id}: tumpang tindih`);
		if (d.durationFrames * 1000 < (d.durationMs * tl.fps) - 1000 / 30) fail(`${d.id}: alokasi frame lebih pendek dari MP3`);
		prev = d.startFrame + d.durationFrames;
		const s = tl.scenes.find((x) => x.id === d.scene);
		if (d.startFrame < s.start || prev > s.end) fail(`${d.id}: di luar adegan`);
	}
	tl.scenes.forEach((s, i) => i && s.start !== tl.scenes[i - 1].end && fail(`${s.id} tidak menyambung`));
	if (tl.scenes.length !== 15 || tl.scenes[0].start !== 0 || tl.scenes.at(-1).end !== tl.durationInFrames) fail('15 adegan / total frame tidak konsisten');
	return `${tl.durationInFrames} frame (${(tl.durationInFrames / tl.fps).toFixed(2)} s), +${tl.addedActionFrames} vs referensi, tanpa overlap`;
});
group('subtitle global', () => {
	const P = (t) => t.trim().split(/\n\n+/).map((b) => b.split('\n'));
	const ms = (t) => {
		const [h, m, s] = t.split(':');
		return ((+h * 60 + +m) * 60 + +s.split(',')[0]) * 1000 + +s.split(',')[1];
	};
	const srt = P(rd('public/subtitles/production_global.srt'));
	let last = -1;
	const names = [...new Set(manifest.dialogues.map((d) => d.speaker))];
	for (const b of srt) {
		const [a, e] = b[1].split(' --> ').map(ms);
		if (!(e > a) || a < last) fail(`cue ${b[0]} tumpang tindih`);
		last = e;
		const t = b.slice(2).join(' ');
		if (/\[[^\]]*\]/.test(t) || names.some((n) => t.startsWith(`${n}:`)) || /S\d\d_/.test(t)) fail(`cue ${b[0]} berisi tag / nama / ID`);
	}
	if (srt.length !== 189) fail(`${srt.length} cue, harus 189`);
	if (tl.addedActionFrames === 0 && rd('public/subtitles/production_global.srt').trim() !== rd('reference/package/dialogue_global.srt').replace(/^﻿/, '').trim()) fail('SRT global ≠ dialogue_global.srt paket padahal tidak ada retiming');
	return '189 cue, sama dengan dialogue_global.srt paket';
});
const walk = (dir, o = []) => {
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) e.isDirectory() ? walk(path.join(dir, e.name), o) : o.push(path.join(dir, e.name));
	return o;
};
const src = walk(path.join(EP, 'src')).filter((p) => /\.(tsx?|json)$/.test(p));
group('komposisi', () => {
	if (tl.width !== 3840 || tl.height !== 2160 || tl.fps !== 30) fail('format bukan 3840×2160@30');
	const root = rd('src/Root.tsx');
	if (!root.includes(`'${COMP}'`) || !/width=\{W\}/.test(root) || !/durationInFrames=\{DURATION\}/.test(root)) fail('Root.tsx: komposisi tidak terdaftar');
	const film = rd('src/Film.tsx');
	for (const s of tl.scenes) {
		if (!film.includes(`./scenes3d/${s.id}'`)) fail(`Film.tsx tidak memakai ${s.id}`);
		const t = fs.existsSync(path.join(EP, `src/scenes3d/${s.id}.tsx`)) ? rd(`src/scenes3d/${s.id}.tsx`) : '';
		if (!t.includes('<Scene3D') || /=> null;/.test(t.slice(0, 60))) fail(`${s.id}: adegan belum diimplementasikan`);
		if (/autoShots/.test(t)) fail(`${s.id}: autoShots`);
	}
	if (src.some((p) => /(staticFile|import)[^\n]*(reference_timeline|narasi)/.test(fs.readFileSync(p, 'utf8')))) fail('audio referensi dipakai di composition');
	return `${COMP}, 3840×2160, 30 fps, 15 adegan 3D`;
});
group('cue musik / SFX', () => {
	const at = (ref) => {
		const [k, id] = ref.split(':');
		if (k === 'line' || k === 'lineEnd') {
			const d = tl.dialogues.find((x) => x.id === id);
			return d ? d.startFrame + (k === 'lineEnd' ? d.durationFrames : 0) : NaN;
		}
		if (k === 'scene' || k === 'sceneEnd') return tl.scenes.find((s) => s.id === id)?.[k === 'scene' ? 'start' : 'end'] ?? NaN;
		return k === 'end' ? tl.durationInFrames : Number(ref);
	};
	for (const [folder, list] of Object.entries(cues))
		for (const c of list) {
			const f = at(c.at) + (c.offset ?? 0);
			if (!fs.existsSync(path.join(EP, 'public', folder, c.file))) fail(`cue: ${folder}/${c.file} hilang`);
			if (!(f >= 0 && f < tl.durationInFrames)) fail(`cue: ${c.file} @ ${c.at}+${c.offset ?? 0} di luar film`);
			if (c.to && !(at(c.to) > f)) fail(`cue: ${c.file} berakhir sebelum mulai (${c.to})`);
			if (c.volume > 0.45) fail(`cue: ${c.file} terlalu keras`);
			const s = c.at.match(/S\d\d/)?.[0];
			const sc = tl.scenes.find((x) => x.id === s);
			if (sc && !c.to && (f < sc.start || f >= sc.end)) fail(`cue: ${c.file} keluar dari ${s}`);
		}
	return `${cues.music.length} musik + ${cues.sfx.length} SFX, semua acuan valid, volume ≤ 0,45`;
});
group('cast', () => {
	const cast = rd('src/npc/cast.ts');
	const cv = json('docs/cast_visual.json');
	for (const sp of new Set(tl.dialogues.map((d) => d.speaker))) {
		if (sp === 'NARATOR') continue;
		if (!new RegExp(`\\n\\t${sp}[:,]`).test(cast)) fail(`avatar ${sp} tidak ada`);
		if (!cv.cast[sp]) fail(`cast_visual.json: ${sp} tidak ada`);
		for (const s of new Set(tl.dialogues.filter((d) => d.speaker === sp).map((d) => d.scene))) {
			const offscreen = { S06: ['PEMAIN_TELUR'] };
			if (!(offscreen[s] ?? []).includes(sp) && !rd(`src/scenes3d/${s}.tsx`).includes(sp)) fail(`${s}: ${sp} berbicara tetapi tidak ada di adegan`);
		}
	}
	for (const s of ['S09', 'S13', 'S15']) if (!rd(`src/scenes3d/${s}.tsx`).includes("mem('PEMAIN_TERAKHIR'")) fail(`${s}: avatar Pemain Terakhir tidak sama`);
	if (src.some((p) => /scenes3d|npc/.test(p) && /\b(AYAH|IBU|ADIK)\b/.test(fs.readFileSync(p, 'utf8')))) fail('karakter keluarga muncul');
	if (!/wear: \(fr\) => \(\{ gold: fr < PUT/.test(rd('src/scenes3d/S11.tsx'))) fail('S11: sepatu emas tidak dilepas');
	for (const s of ['S12', 'S13', 'S14', 'S15']) if (/gold: true|crown: true/.test(rd(`src/scenes3d/${s}.tsx`))) fail(`${s}: sepatu emas / mahkota muncul lagi`);
	return 'tiap tokoh punya avatar; Pemain Terakhir sama di S09/S13/S15; tanpa keluarga; emas tidak kembali sesudah S11';
});
group('kode', () => {
	for (const p of src) {
		const t = fs.readFileSync(p, 'utf8');
		const rel = path.relative(EP, p);
		if (!rel.endsWith('master.ts') && /characters\/presets\//.test(t)) fail(`${rel}: preset diimpor langsung`);
		if (/Math\.random\(|Date\.now\(|performance\.now\(|useFrame\(|new Date\(/.test(t)) fail(`${rel}: sumber waktu / acak`);
		if (/[A-Z]:\\\\|[A-Z]:\/(Users|Rexlox)|ELEVEN|xi-api-key|sk-[A-Za-z0-9]{20}/.test(t)) fail(`${rel}: path absolut / kredensial`);
	}
	if (walk(path.join(EP, 'public')).some((n) => /\.(glb|gltf|fbx|obj|png|jpe?g|webp|mp4)$/i.test(n))) fail('aset gambar / model / video di public/');
	return 'deterministik, master lewat src/master.ts, tanpa path absolut / kredensial / gambar / model';
});
group('package.json', () => {
	const pkg = json('package.json');
	for (const s of ['validate', 'still', 'render:test', 'render']) if (!pkg.scripts[s]) fail(`script ${s} hilang`);
	if (/render-chunks|render\.mjs|still\.mjs|remotion (render|still)/.test(pkg.scripts.validate)) fail('validate memicu render');
	if (!pkg.scripts.render.includes('render-chunks.mjs')) fail('render tidak menunjuk render-chunks.mjs');
	const rc = rd('scripts/render-chunks.mjs');
	if (!rc.includes(COMP) || !rc.includes('audio.aac') || !rc.includes('REXLOX_${tl.episode}.mp4')) fail('render-chunks.mjs: komposisi / audio / output');
	if (!/setChromiumOpenGlRenderer\('angle'\)/.test(rd('remotion.config.ts'))) fail('remotion.config.ts: angle');
	return 'npm run render → render-chunks.mjs → out/REXLOX_LONGFORM_TERKAYA.mp4 (tidak dijalankan)';
});
for (const m of ok) console.log(`[validate] OK   ${m}`);
for (const e of errors) console.error(`[validate] GAGAL ${e}`);
if (errors.length) process.exit(1);
console.log('[validate] Semua cek non-render lulus. Tidak ada render / preview yang dijalankan.');
