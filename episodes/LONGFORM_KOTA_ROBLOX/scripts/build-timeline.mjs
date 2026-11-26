/**
 * Builds the ONE production timeline used by preview and render from the owner package:
 *   reference/package/timing.json + dialogue_manifest.json (never edited)
 * + public/subtitles/dialogue/**.srt (local, audio-relative; untouched)
 * + src/data/pacing.json (labels for the authored action gaps; optional `inserts` retime)
 * → src/data/production_timeline.json, public/subtitles/production_global.srt
 *
 * An insert shifts every later line, scene, event, cue and subtitle together; MP3s and their
 * local timestamps never change. `--check` fails when the committed outputs are stale.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const rd = (p) => fs.readFileSync(path.join(EP, p), 'utf8').replace(/\r\n/g, '\n');
const read = (p) => JSON.parse(rd(p));
const timing = read('reference/package/timing.json');
const manifest = read('reference/package/dialogue_manifest.json');
const pacing = read('src/data/pacing.json');
const FPS = timing.fps;
const errors = [];
const fail = (m) => errors.push(m);
const toMs = (t) => {
	const [h, m, s] = t.split(':');
	const [ss, ms] = s.split(',');
	return ((+h * 60 + +m) * 60 + +ss) * 1000 + +ms;
};
const parseSrt = (txt) =>
	txt
		.replace(/^\uFEFF/, '')
		.trim()
		.split(/\n\n+/)
		.map((b) => {
			const l = b.split('\n');
			const [s, e] = l[1].split(' --> ').map(toMs);
			return { s, e, text: l.slice(2).join(' ').trim() };
		});
/** Avatar key of a speaker ("ADMIN TELUR" → ADMIN_TELUR). */
const key = (s) => s.replace(/ /g, '_');
/** Acting tag: the manifest tag; '[natural]' lines take their tag from the script direction. */
const ACT = { tertarik: 'curious', menawarkan: 'warm', 'tanpa melihat': 'dry', iseng: 'playful', 'menunggu pujian': 'proud', 'mendapat ide': 'thinking', 'mencoba menjelaskan': 'explaining', puas: 'satisfied', 'ingin mengesankan': 'proud', 'kepada dirinya sendiri': 'pleased', berharap: 'hopeful', 'mudah menjanjikan': 'cheeky', 'membusungkan dada': 'proud', 'menunjuk panel perpindahan': 'cheeky', memilih: 'considering', 'setelah jeda': 'curious', 'membuka koleksi': 'checking', cepat: 'urgent', 'dari panel': 'calling', mendesak: 'urgent', 'melalui panel': 'calling', 'langsung menawarkan': 'hopeful', 'menunjukkan inventaris': 'matter-of-fact', menolak: 'impatient', 'keras, membuktikan diri': 'shouting', 'lebih megah': 'proud', datar: 'quiet', 'kebiasaan lama muncul': 'casual', 'mengoreksi diri': 'hesitant', 'mantap, tanpa membantah': 'resolved', melanjutkan: 'resolved', menjelaskan: 'explaining', 'menunjuk jadwal': 'explaining', 'berat, tetapi pasti': 'resolved', 'menjelaskan singkat': 'gentle', mencatat: 'focused', 'mengumpulkan semangat': 'determined', 'memberi ruang': 'warm', 'senang, tetap bekerja': 'pleased', 'kepada Rexlox': 'warm', tersenyum: 'warm', mengenali: 'curious', 'memanggil dari kejauhan': 'calling', santai: 'casual' };
const TAG = { confused: 'surprised', excited: 'pleased', guiding: 'explaining', helpful: 'warm', pleased: 'pleased', rushed: 'urgent', interested: 'curious', hopeful: 'hopeful', upbeat: 'warm', relieved: 'pleased', persuasive: 'cheeky', hesitant: 'hesitant', confident: 'proud', questioning: 'curious', playful: 'cheeky', encouraging: 'warm', disbelieving: 'surprised', regretful: 'soft', shouting: 'shouting', focused: 'focused', disappointed: 'soft', determined: 'determined', practical: 'explaining', observant: 'curious', thoughtful: 'reflective', wry: 'cheeky', proud: 'proud', worried: 'concerned', scared: 'concerned', announcing: 'explaining', serious: 'stern', reassuring: 'warm', urgent: 'urgent', friendly: 'warm', annoyed: 'frustrated', sincere: 'reflective', calm: 'matter-of-fact', insistent: 'urgent', firm: 'stern', sad: 'soft', sarcastic: 'cheeky', amazed: 'surprised', professional: 'explaining', dismissive: 'dry', rushed: 'urgent', defensive: 'protesting', offended: 'frustrated', softly: 'quiet', cautious: 'concerned', natural: 'casual' };
const actTag = (m) => {
	const t = m.expression_tag.replace(/[[\]]/g, '');
	return t === 'natural' ? (ACT[m.expression_id] ?? 'casual') : (TAG[t] ?? t);
};
const mById = new Map(manifest.dialogues.map((d) => [d.dialogue_id, d]));

const insBefore = {};
for (const i of pacing.inserts ?? []) {
	if (!mById.has(i.before)) fail(`pacing: insert ${i.id} menunjuk dialog tak dikenal ${i.before}`);
	if (!Number.isInteger(i.frames) || i.frames <= 0) fail(`pacing: insert ${i.id} butuh frame bulat > 0`);
	(insBefore[i.before] ??= []).push(i);
}
let shift = 0;
const dialogues = [];
const sceneStart = {};
let curScene = null;
for (const t of timing.dialogues) {
	const m = mById.get(t.dialogue_id);
	if (!m) {
		fail(`${t.dialogue_id} tidak ada di manifest`);
		continue;
	}
	if (t.scene_id !== curScene) {
		curScene = t.scene_id;
		sceneStart[curScene] = timing.scenes.find((s) => s.scene_id === curScene).start_frame + shift;
	}
	for (const i of insBefore[t.dialogue_id] ?? []) shift += i.frames;
	const local = parseSrt(rd(`public/${m.local_subtitle_file}`));
	dialogues.push({
		id: t.dialogue_id,
		scene: t.scene_id,
		turn: m.turn,
		speaker: key(t.speaker),
		voice: m.voice,
		expression: actTag(m),
		direction: m.expression_id,
		text: m.text,
		audio: t.audio_file,
		durationMs: t.audio_duration_ms,
		durationFrames: t.allocated_frames,
		startFrame: t.start_frame + shift,
		referenceStartFrame: t.start_frame,
		speechStartMs: m.local_speech_start_ms,
		speechEndMs: m.local_speech_end_ms,
		cues: local,
		reuseOf: m.reuse_audio_from ?? null,
		words: m.word_activity.map((w) => ({ s: Math.round(w.start * 1000), e: Math.round(w.end * 1000), w: w.word.trim() })),
	});
}
const scenes = timing.scenes.map((s) => ({ id: s.scene_id, title: s.title, start: sceneStart[s.scene_id], end: 0, referenceStart: s.start_frame, referenceEnd: s.end_frame }));
scenes.forEach((s, i) => (s.end = scenes[i + 1]?.start ?? timing.duration_frames + shift));
const durationInFrames = scenes.at(-1).end;

// Named action windows (labels inside the authored gaps): scene-relative anchor + length.
const events = {};
for (const e of pacing.windows ?? []) {
	const m = String(e.at).match(/^(scene|line|lineEnd):([A-Z0-9_]+)([+-]\d+)?$/);
	if (!m) {
		fail(`pacing: window ${e.id}: acuan ${e.at}`);
		continue;
	}
	const off = m[3] ? +m[3] : 0;
	let base;
	if (m[1] === 'scene') base = scenes.find((s) => s.id === m[2])?.start;
	else {
		const d = dialogues.find((x) => x.id === m[2]);
		base = d && (m[1] === 'line' ? d.startFrame : d.startFrame + d.durationFrames);
	}
	if (base === undefined) {
		fail(`pacing: window ${e.id}: ${e.at} tidak ditemukan`);
		continue;
	}
	const start = base + off;
	const sc = scenes.find((s) => start >= s.start && start < s.end);
	events[e.id] = { start, end: start + e.frames, scene: sc.id, desc: e.desc };
	if (events[e.id].end > sc.end) fail(`pacing: window ${e.id} melewati akhir ${sc.id}`);
}
for (let i = 1; i < dialogues.length; i++) if (dialogues[i].startFrame < dialogues[i - 1].startFrame + dialogues[i - 1].durationFrames) fail(`overlap ${dialogues[i - 1].id} / ${dialogues[i].id}`);

const ts = (ms) => {
	const p = (v, n = 2) => String(v).padStart(n, '0');
	return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(Math.round(ms % 1000), 3)}`;
};
let n = 0;
const srt = dialogues.flatMap((d) => d.cues.map((c) => `${++n}\n${ts(Math.round((d.startFrame * 1000) / FPS) + c.s)} --> ${ts(Math.round((d.startFrame * 1000) / FPS) + c.e)}\n${c.text}\n`)).join('\n');
const production = { note: 'GENERATED by scripts/build-timeline.mjs. Do not edit by hand.', episode: 'LONGFORM_KOTA_ROBLOX', title: 'Seluruh Kotaku Berubah Jadi Roblox!', width: timing.width, height: timing.height, fps: FPS, durationInFrames, referenceDurationInFrames: timing.duration_frames, addedActionFrames: durationInFrames - timing.duration_frames, scenes, dialogues, events };
const files = [
	['src/data/production_timeline.json', `${JSON.stringify(production, null, 1)}\n`],
	['public/subtitles/production_global.srt', srt],
];
if (errors.length) {
	console.error(`TIMELINE GAGAL:\n  - ${errors.join('\n  - ')}`);
	process.exit(1);
}
if (check) {
	const stale = files.filter(([p, c]) => !fs.existsSync(path.join(EP, p)) || rd(p) !== c);
	if (stale.length) {
		console.error(`TIMELINE BASI: ${stale.map(([p]) => p).join(', ')} — jalankan npm run timeline.`);
		process.exit(1);
	}
} else
	for (const [p, c] of files) {
		fs.mkdirSync(path.dirname(path.join(EP, p)), { recursive: true });
		fs.writeFileSync(path.join(EP, p), c);
	}
console.log(`[timeline] ${check ? 'OK' : 'ditulis'} — ${dialogues.length} dialog, ${n} cue, ${scenes.length} adegan, ${durationInFrames} frame (${(durationInFrames / FPS).toFixed(2)} s; +${production.addedActionFrames} vs referensi)`);
