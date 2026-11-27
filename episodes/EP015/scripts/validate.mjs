/**
 * Episode validation (REXLOX style v2 template). Runs automatically before every `npm run render`.
 *
 * Checks (stops with exit code 1 on any error):
 *  1. Inputs: narasi.mp3 / narasi.srt / naskah.txt exist and match input.lock.json
 *     (narasi.mp3 must never be modified, CLAUDE.md).
 *  2. Audio: valid MPEG audio, duration measured from the frames.
 *  3. SRT: parse, sequential indices, start < end, no overlaps, inside the audio.
 *  4. Script: every SRT line is found in naskah.txt under the speaker the
 *     timeline gives it.
 *  5. Timeline: shots cover every cue once, in order; SFX files exist; every SFX
 *     is quieter than the narration.
 *  6. Captions: every on-screen caption has 1–3 words.
 *  6b. Sync holds (REXLOX rule, SCENE_STYLE.md §0.13): optional silent pauses
 *     after a sentence so its visual can finish before the next line starts.
 *     narasi.mp3 itself is never changed: it is played in segments, split in
 *     the silence between two SRT cues; cues, captions, SFX, shots and
 *     lip-sync all move with the pause, so everything stays in sync.
 *  7. Master assets: character presets, rig, components, font exist in the
 *     repository; Rexlox's design tokens still match the Character Bible.
 *  8. Character consistency: the episode does not redefine master characters
 *     or override their colors.
 *  9. Render config: 1080x1920, 30 fps, H.264 + AAC.
 *
 * On success it writes src/generated/episode.json (cues, captions, audio length),
 * which the Remotion composition reads. All timing comes from narasi.srt.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(EP, '..', '..');
const rel = (p) => path.relative(EP, p).replace(/\\/g, '/');

const errors = [];
const warnings = [];
const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);
const section = (t) => console.log(`\n[${t}]`);

const timeline = JSON.parse(fs.readFileSync(path.join(EP, 'src/data/timeline.json'), 'utf8'));
const FPS = timeline.video.fps;
const PUB = path.join(EP, 'public');

/* ---------- 1. Inputs ---------- */
section('1. Input files');
const lock = JSON.parse(fs.readFileSync(path.join(EP, 'scripts/input.lock.json'), 'utf8'));
let lockChanged = false;
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
for (const name of ['narasi.mp3', 'narasi.srt', 'naskah.txt']) {
	const file = path.join(PUB, name);
	if (!fs.existsSync(file)) {
		fail(`Missing input: public/${name}`);
		continue;
	}
	const h = sha(file);
	if (!lock[name]) {
		lock[name] = h;
		lockChanged = true;
		ok(`public/${name} locked now (sha256 ${h.slice(0, 12)}…)`);
	} else if (h !== lock[name]) {
		fail(`public/${name} differs from the delivered file (sha256 ${h.slice(0, 12)}… ≠ ${lock[name].slice(0, 12)}…). narasi.mp3 must not be modified; if you replaced the inputs on purpose, update scripts/input.lock.json.`);
	} else ok(`public/${name} (sha256 ${h.slice(0, 12)}…)`);
}
if (errors.length) {
	fail('PRAPRODUKSI: audio/SRT belum tersedia. Masukkan input final (narasi.mp3, narasi.srt, naskah.txt dari ZIP produksi) ke public/; timing produksi tidak bisa dibuat tanpa rekaman.');
	finish();
}
if (lockChanged) fs.writeFileSync(path.join(EP, 'scripts/input.lock.json'), `${JSON.stringify(lock, null, 2)}
`);

/* ---------- 2. Audio ---------- */
section('2. Audio (narasi.mp3)');
const BITRATES = {
	1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
	2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
};
const RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };

/** Measures an MP3 by walking its frames (works for CBR and VBR). */
const measureMp3 = (b) => {
	let i = 0;
	if (b.slice(0, 3).toString('latin1') === 'ID3') {
		const size = ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f);
		i = 10 + size + (b[5] & 0x10 ? 10 : 0);
	}
	let frames = 0;
	let samples = 0;
	let sampleRate = 0;
	let channels = 0;
	let bitrate = 0;
	let first = true;
	while (i + 4 <= b.length) {
		if (b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) {
			if (frames === 0) {
				i++;
				continue;
			}
			break; // trailing tag (e.g. ID3v1 "TAG")
		}
		const ver = (b[i + 1] >> 3) & 3; // 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5
		const layer = (b[i + 1] >> 1) & 3; // 1 = Layer III
		const bri = b[i + 2] >> 4;
		const sri = (b[i + 2] >> 2) & 3;
		const pad = (b[i + 2] >> 1) & 1;
		if (ver === 1 || layer !== 1 || bri === 0 || bri === 15 || sri === 3) {
			if (frames === 0) {
				i++;
				continue;
			}
			break;
		}
		const sr = RATES[ver][sri];
		const kbps = BITRATES[ver === 3 ? 1 : 2][bri];
		const spf = ver === 3 ? 1152 : 576;
		const len = Math.floor(((spf / 8) * kbps * 1000) / sr) + pad;
		const mono = (b[i + 3] >> 6) === 3;
		// The first frame may be a Xing/Info header frame (silent, skipped by decoders).
		const side = ver === 3 ? (mono ? 17 : 32) : mono ? 9 : 17;
		const tag = b.slice(i + 4 + side, i + 8 + side).toString('latin1');
		if (!(first && (tag === 'Xing' || tag === 'Info'))) {
			frames++;
			samples += spf;
		}
		first = false;
		sampleRate = sr;
		channels = mono ? 1 : 2;
		bitrate = kbps;
		i += len;
	}
	return { frames, sampleRate, channels, bitrate, durationMs: sampleRate ? (samples / sampleRate) * 1000 : 0 };
};
const mp3 = measureMp3(fs.readFileSync(path.join(PUB, 'narasi.mp3')));
if (mp3.frames < 10) fail('narasi.mp3 is not a valid MPEG Layer III file.');
else ok(`${mp3.frames} MPEG frames, ${mp3.sampleRate} Hz, ${mp3.channels === 1 ? 'mono' : 'stereo'}, ${mp3.bitrate} kbps, ${(mp3.durationMs / 1000).toFixed(3)} s`);

/* ---------- 3. SRT ---------- */
section('3. Subtitles (narasi.srt)');
const toMs = (t) => {
	const m = /(\d+):(\d{2}):(\d{2})[,.](\d{1,3})/.exec(t);
	if (!m) throw new Error(`Invalid SRT time "${t}"`);
	return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +m[4].padEnd(3, '0');
};
let cues = [];
try {
	const raw = fs.readFileSync(path.join(PUB, 'narasi.srt'), 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n').trim();
	cues = raw.split(/\n{2,}/).map((block, n) => {
		const lines = block.split('\n').filter((l) => l.trim());
		const ti = lines.findIndex((l) => l.includes('-->'));
		if (ti < 0) throw new Error(`Block ${n + 1} has no timing line`);
		const [a, b] = lines[ti].split('-->');
		return { index: ti > 0 ? Number(lines[0].trim()) : n + 1, startMs: toMs(a.trim()), endMs: toMs(b.trim()), text: lines.slice(ti + 1).join(' ').trim() };
	});
} catch (e) {
	fail(`narasi.srt cannot be parsed: ${e.message}`);
}
cues.forEach((c, n) => {
	if (c.index !== n + 1) fail(`SRT cue #${n + 1} has index ${c.index} (expected ${n + 1}).`);
	if (!(c.endMs > c.startMs)) fail(`SRT cue #${c.index}: end (${c.endMs} ms) is not after start (${c.startMs} ms).`);
	if (!c.text) fail(`SRT cue #${c.index} is empty.`);
	if (n > 0 && c.startMs < cues[n - 1].endMs) fail(`SRT cue #${c.index} overlaps cue #${cues[n - 1].index}.`);
});
const lastEnd = cues.length ? cues[cues.length - 1].endMs : 0;
if (lastEnd > mp3.durationMs + 250) fail(`Last SRT cue ends at ${lastEnd} ms, after the audio (${Math.round(mp3.durationMs)} ms).`);
if (cues.length) ok(`${cues.length} cues, 0.000 s → ${(lastEnd / 1000).toFixed(3)} s, sequential, no overlaps, inside the audio`);

/* ---------- 4. Script ---------- */
section('4. Script (naskah.txt) vs SRT and speakers');
const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const naskah = fs.readFileSync(path.join(PUB, 'naskah.txt'), 'utf8').replace(/\r\n?/g, '\n');
// Split the script into speaker blocks. Accepted headers: "[NARATOR — GANESH]" (EP007+) or "NARATOR (GANESH)".
const blocks = [];
let current = null;
// EP013: production scripts may end with "LAMPIRAN ACUAN REPOSITORY" (copies of repo docs) — not dialogue.
const naskahBody = naskah.split(/\n\s*LAMPIRAN ACUAN REPOSITORY/)[0];
for (const line of naskahBody.split('\n')) {
	// Header styles seen so far:
	//   EP007/008  [NARATOR — GANESH]
	//   EP009      **[NARATOR — GANESH]**          (Markdown bold)
	//   EP010      NARATOR — Ganesh (antusias) [excited]   (voice name in any case, notes after it)
	// Lines starting with "VISUAL" are directions, not dialogue.
	//   EP012      [NARATOR - Ganesh]                (ASCII hyphen, voice name in any case)
	const t = line.trim().replace(/^\*+|\*+$/g, '').trim();
	const ep12 = /^\[([A-Z][A-Z ]*[A-Z])\s+[-–—]\s+([A-Za-z]+)\]$/.exec(t);
	const ep10 = /^([A-Z][A-Z ]*[A-Z]) — ([A-Za-z]+)\s*(\([^)]*\))?\s*(\[[^\]]*\])?$/.exec(t);
	const head =
		(ep12 ? [t, `${ep12[1]} — ${ep12[2].toUpperCase()}`] : null) ??
		/^\[([A-Z ]+ — [A-Z ]+)\]$/.exec(t) ??
		(/^[A-Z ]+\([A-Z ]+\)$/.test(t) ? [t, t] : null) ??
		(ep10 && ep10[1] !== 'VISUAL' ? [t, `${ep10[1]} — ${ep10[2].toUpperCase()}`] : null);
	//   EP013      [NARATOR — GANESH] [excited] Teks yang dibacakan…   (header + direction + text on one line)
	const ep13 = /^\[([A-Z][A-Z ]*[A-Z]) [—–-] ([A-Za-z]+)\]\s*((?:\[[^\]]*\]\s*)*)(\S.*)$/.exec(t);
	if (ep13) {
		current = { speaker: `${ep13[1]} — ${ep13[2].toUpperCase()}`, text: '' };
		blocks.push(current);
		current.text += ` ${ep13[4].replace(/\[[^\]]*\]/g, ' ')}`;
		continue;
	}
	if (head) {
		current = { speaker: head[1], text: '' };
		blocks.push(current);
	} else if (/^VISUAL\b/.test(t) || /^(HOOK|DAY \d+|ENDING|CTA)$/.test(t)) {
		// stage direction / section heading: not spoken
	} else if (current && t && !/^\[.*\]$/.test(t) && !/^DAY \d+$/.test(t)) {
		current.text += ` ${t.replace(/\[[^\]]*\]/g, ' ')}`;
	}
}
const bySpeaker = {};
for (const b of blocks) bySpeaker[b.speaker] = `${bySpeaker[b.speaker] ?? ''} ${norm(b.text)} `;
let scriptOk = 0;
for (const c of cues) {
	const key = timeline.cueSpeaker[String(c.index)];
	if (!key) {
		fail(`SRT cue #${c.index} has no speaker in src/data/timeline.json (cueSpeaker).`);
		continue;
	}
	const label = timeline.speakers[key];
	if (!label) {
		fail(`Unknown speaker "${key}" for cue #${c.index}.`);
		continue;
	}
	if (!(bySpeaker[label] ?? '').includes(` ${norm(c.text)} `)) {
		fail(`SRT cue #${c.index} "${c.text}" is not in naskah.txt under ${label}.`);
	} else scriptOk++;
}
const extra = Object.keys(timeline.cueSpeaker).filter((k) => !cues.some((c) => String(c.index) === k));
if (extra.length) fail(`timeline.json has speakers for cues that are not in the SRT: ${extra.join(', ')}`);
ok(`${scriptOk}/${cues.length} SRT lines found in naskah.txt under the right speaker`);

/* ---------- 5. Timeline: shots and SFX ---------- */
section('5. Timeline (shots, SFX, mix)');
const shots = timeline.shots;
let expect = 1;
for (const s of shots) {
	if (s.first !== expect) fail(`Shot ${s.id} starts at cue ${s.first}, expected ${expect} (every cue must belong to exactly one shot).`);
	if (s.last < s.first) fail(`Shot ${s.id}: last cue before first cue.`);
	expect = s.last + 1;
}
if (expect - 1 !== cues.length) fail(`Shots cover cues 1..${expect - 1}, but the SRT has ${cues.length} cues.`);
const shotFile = (id) => path.join(EP, 'src/shots', `${id}.tsx`);
const shotIndex = fs.readFileSync(path.join(EP, 'src/shots/index.ts'), 'utf8');
for (const s of shots) {
	if (!fs.existsSync(shotFile(s.id))) fail(`Missing shot component src/shots/${s.id}.tsx`);
	if (!new RegExp(`\\b${s.id}\\b`).test(shotIndex.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(`Shot ${s.id} is not registered in src/shots/index.ts`);
}
if (shots.length === 0) fail('No shots in src/data/timeline.json yet.');
const NARR = timeline.audio.narrationVolume;
for (const [n, s] of timeline.sfx.entries()) {
	if (!fs.existsSync(path.join(PUB, 'sfx', s.file))) fail(`SFX #${n + 1}: missing public/sfx/${s.file}`);
	if (!cues.some((c) => c.index === s.cue)) fail(`SFX #${n + 1} (${s.file}) points to cue ${s.cue}, which is not in the SRT.`);
	if (!(s.volume > 0 && s.volume <= 0.35 && s.volume < NARR)) fail(`SFX #${n + 1} (${s.file}) volume ${s.volume} must be > 0, ≤ 0.35 and below the narration (${NARR}).`);
}
const longest = shots.map((s, i) => {
	const a = i === 0 ? 0 : cues[s.first - 1]?.startMs ?? 0;
	const b = i === shots.length - 1 ? mp3.durationMs : cues[shots[i + 1].first - 1]?.startMs ?? 0;
	return { id: s.id, ms: b - a };
});
const badShots = longest.filter((s) => !(s.ms > 0));
if (badShots.length) fail(`Shots with zero or negative duration: ${badShots.map((s) => s.id).join(', ')}`);
else ok(`All ${longest.length} shots have a positive duration (no negative or empty scenes)`);
const maxShot = longest.reduce((m, s) => (s.ms > m.ms ? s : m), { id: '', ms: 0 });
ok(`${shots.length} shots cover all ${cues.length} cues; longest shot ${maxShot.id} = ${(maxShot.ms / 1000).toFixed(2)} s (inner cuts/camera moves keep it moving)`);
if (timeline.sfx.length) ok(`${timeline.sfx.length} SFX placed, all files present, max volume ${Math.max(...timeline.sfx.map((s) => s.volume))} < narration ${NARR}`);
else ok('SFX are placed by src/story/sfx.ts on contact frames (checked by scripts/check-world.mjs)');

/* ---------- 6. Captions ---------- */
section('6. Captions (style v2: 1–2 words on screen, SCENE_STYLE.md §0.4)');
/** Words shown in yellow / red (emphasis). Everything in CAPS is yellow. */
const RED = new Set(['LIMA', 'MERAH', 'PENJARA', 'SERATUS', 'LANGIT', 'RAPOR', 'KAKEK', 'ULANGAN']);
const clean = (w) => w.replace(/[^A-Za-z0-9]/g, '');
const isCaps = (w) => clean(w).length >= 2 && clean(w) === clean(w).toUpperCase() && /[A-Z]/.test(clean(w));
const colorize = (w) => {
	const c = clean(w).toUpperCase();
	if (RED.has(c) && isCaps(w)) return `{merah:${w}}`;
	if (isCaps(w)) return `{kuning:${w}}`;
	return w;
};
/** Splits one cue into chunks of at most 2 words (and ~14 letters) with proportional timing. */
const chunkCue = (c) => {
	const words = c.text.split(/\s+/).filter(Boolean);
	const groups = [];
	let g = [];
	for (const w of words) {
		const len = [...g, w].join(' ').length;
		const breakAfterPrev = g.length > 0 && /[.!?…]$/.test(g[g.length - 1]) && g.length >= 1;
		if (g.length === 2 || (g.length >= 1 && len > 14) || breakAfterPrev) {
			groups.push(g);
			g = [];
		}
		g.push(w);
	}
	if (g.length) groups.push(g);
	const weights = groups.map((gr) => Math.max(4, gr.join(' ').length));
	const total = weights.reduce((s, v) => s + v, 0);
	// EP015: when word onsets of the real recording exist (src/data/words.json), map the
	// chunk boundaries (as a fraction of the cue's letters) onto the spoken words' time line.
	const timeAt = wordTimeline(c);
	let acc = 0;
	return groups.map((gr, i) => {
		const a = acc / total;
		acc += weights[i];
		const b = acc / total;
		const at = (fr) => (timeAt ? timeAt(fr) : c.startMs + (c.endMs - c.startMs) * fr);
		const startMs = i === 0 ? c.startMs : Math.round(at(a));
		const endMs = i === groups.length - 1 ? c.endMs : Math.round(at(b));
		return { cue: c.index, startMs, endMs, words: gr.length, text: gr.map(colorize).join(' ') };
	});
};
const WORDS_FILE = path.join(EP, 'src/data/words.json');
const ASR = fs.existsSync(WORDS_FILE) ? JSON.parse(fs.readFileSync(WORDS_FILE, 'utf8')) : null;
if (ASR && ASR.audioSha256 && ASR.audioSha256 !== lock['narasi.mp3']) fail('src/data/words.json was made from a different narasi.mp3 (sha256 mismatch).');
/** Letter fraction (0..1) of a cue → time (ms) along the recognised words inside the cue. */
function wordTimeline(c) {
	if (!ASR) return null;
	const ws = ASR.words.filter(([, s, e]) => s * 1000 >= c.startMs - 200 && e * 1000 <= c.endMs + 250);
	if (ws.length < 2) return null;
	const lens = ws.map(([w]) => Math.max(1, w.replace(/[^\p{L}\p{N}]/gu, '').length));
	const tot = lens.reduce((a, b) => a + b, 0);
	const pts = [[0, Math.max(c.startMs, ws[0][1] * 1000)]];
	let k = 0;
	ws.forEach(([, s, e], i) => {
		pts.push([k / tot, Math.max(c.startMs, s * 1000)]);
		k += lens[i];
		pts.push([k / tot, Math.min(c.endMs, e * 1000)]);
	});
	return (fr) => {
		for (let i = 0; i < pts.length - 1; i++) if (fr <= pts[i + 1][0]) {
			const [f0, t0] = pts[i];
			const [f1, t1] = pts[i + 1];
			return f1 > f0 ? t0 + ((t1 - t0) * (fr - f0)) / (f1 - f0) : t0;
		}
		return pts[pts.length - 1][1];
	};
}
const captions = cues.flatMap(chunkCue);
for (const cap of captions) if (!(cap.endMs > cap.startMs)) fail(`Caption "${cap.text}" (cue ${cap.cue}) has no duration.`);
if (ASR) ok(`Caption timing follows ${ASR.words.length} word onsets of the actual recording (src/data/words.json)`);
const bad = captions.filter((c) => c.words < 1 || c.words > 2);
if (bad.length) fail(`${bad.length} caption(s) have more than 2 words.`);
else ok(`${captions.length} captions, all 1–2 words, timed inside their SRT cue`);

/* ---------- 6b. Sync holds ---------- */
section('6b. Timing = audio (no sync holds, owner decision 16 Nov 2026)');
const AUDIO_FRAMES = Math.ceil((mp3.durationMs / 1000) * FPS);
const holdsIn = timeline.holds ?? {};
const holds = {};
// Owner decision 16 Nov 2026: NO sync holds — the video follows narasi.mp3 and narasi.srt exactly
// (holds made the Shorts too long). Visuals must fit inside their SRT timestamps (SCENE_STYLE.md §0.13 B).
const holdKeys = Object.keys(holdsIn).filter((k) => !k.startsWith('_'));
if (holdKeys.length) fail(`timeline.json "holds" are switched off (owner, 16 Nov 2026): the video must follow the audio timestamps exactly. Remove: ${holdKeys.join(', ')}`);
for (const [k, v] of Object.entries(holdsIn)) {
	if (k.startsWith('_')) continue;
	const i = Number(k);
	const cue = cues[i - 1];
	if (!cue || cue.index !== i) {
		fail(`holds: cue ${k} is not in the SRT.`);
		continue;
	}
	if (!Number.isInteger(v) || v < 0 || v > 90) {
		fail(`holds: cue ${k} = ${v}; a hold must be a whole number of frames, 0–90 (max 3 s).`);
		continue;
	}
	if (v === 0) continue;
	const next = cues[i];
	if (next && next.startMs - cue.endMs < 40) {
		fail(`holds: no silence between cue ${i} and cue ${i + 1} (${next.startMs - cue.endMs} ms) — a pause there would cut a word. Put the hold on another cue.`);
		continue;
	}
	holds[i] = v;
}
/** Split frame (original audio) for a hold after cue i: middle of the silence before the next cue; the end of the audio after the last cue. */
const splitFrame = (i) => {
	const cue = cues[i - 1];
	const next = cues[i];
	if (!next) return AUDIO_FRAMES;
	const f = Math.round((((cue.endMs + next.startMs) / 2) / 1000) * FPS);
	return Math.min(Math.max(f, Math.ceil((cue.endMs / 1000) * FPS)), Math.floor((next.startMs / 1000) * FPS));
};
const holdCues = Object.keys(holds).map(Number).sort((a, b) => a - b);
const segments = [];
{
	let src = 0;
	let at = 0;
	for (const i of holdCues) {
		const split = splitFrame(i);
		if (split > src) segments.push({ from: at, trimBefore: src, durationInFrames: split - src });
		at += split - src + holds[i];
		src = split;
	}
	if (AUDIO_FRAMES > src) segments.push({ from: at, trimBefore: src, durationInFrames: AUDIO_FRAMES - src });
}
const totalHold = holdCues.reduce((sum, i) => sum + holds[i], 0);
/** Frames of pause inserted before cue i (all holds of earlier cues). */
const shiftFrames = (i) => holdCues.filter((k) => k < i).reduce((sum, k) => sum + holds[k], 0);
const shiftMs = (i) => Math.round((shiftFrames(i) * 1000) / FPS);
const syncedCues = cues.map((c) => ({ ...c, startMs: c.startMs + shiftMs(c.index), endMs: c.endMs + shiftMs(c.index), srtStartMs: c.startMs, srtEndMs: c.endMs }));
const syncedCaptions = captions.map((c) => ({ ...c, startMs: c.startMs + shiftMs(c.cue), endMs: c.endMs + shiftMs(c.cue) }));
for (let n = 1; n < syncedCues.length; n++) {
	if (syncedCues[n].startMs < syncedCues[n - 1].endMs) fail(`Sync: cue ${n + 1} overlaps cue ${n} after the holds.`);
}
if (holdCues.length) {
	ok(`${holdCues.length} holds, +${totalHold} frames (+${(totalHold / FPS).toFixed(2)} s) of silence between sentences: ${holdCues.map((i) => `#${i}+${holds[i]}`).join(' ')}`);
	ok(`narasi.mp3 untouched: played as ${segments.length} segments, every split inside the silence between two SRT lines; cues, captions, SFX, shots and lip-sync shifted with them`);
} else ok('No holds: narasi.mp3 plays in one piece, video length = audio, timing = narasi.srt');

/* ---------- 7. Master assets ---------- */
section('7. Repository master (characters, rig, components)');
const MASTER = [
	'REXLOX_CHARACTER_BIBLE.md',
	'CHARACTER_SYSTEM.md',
	'SCENE_STYLE.md',
	'characters/IBU_GURU.md',
	'characters/AYAH.md',
	'characters/IBU.md',
	'characters/NPC.md',
	'references/rexlox-master.png',
	'src/characters/base/R6Character.tsx',
	'src/characters/base/rig.ts',
	'src/characters/base/face/expressions.ts',
	'src/characters/presets/rexlox.ts',
	'src/characters/presets/ibuGuru.ts',
	'src/characters/presets/ibu.ts',
	'src/characters/presets/ayah.ts',
	'src/characters/presets/adik.ts',
	'src/components/Camera.tsx',
	'src/components/Background.tsx',
	'src/components/Nametag.tsx',
	'src/components/StatCard.tsx',
	'src/components/caption/Caption.tsx',
	'src/style/tokens.ts',
	'src/style/fonts.ts',
	'src/components/DayTitle.tsx',
	'src/components/RobloxHud.tsx',
	'src/components/ComicText.tsx',
	'src/components/ComicFx.tsx',
	'src/components/GameBanner.tsx',
	'src/components/CommentsPanel.tsx',
	'src/components/Vignette.tsx',
	'src/sets/HomeLivingRoom.tsx',
	'src/sets/RobloxPlaza.tsx',
	'src/sets/Classroom.tsx',
	'public/fonts/Fredoka-Variable.ttf',
];
const missingMaster = MASTER.filter((p) => !fs.existsSync(path.join(REPO, p)));
if (missingMaster.length) fail(`Missing master files in the repository: ${missingMaster.join(', ')}`);
else ok(`${MASTER.length} master files present (R6 rig, presets, components, bibles, font)`);
if (!fs.existsSync(path.join(PUB, 'fonts/Fredoka-Variable.ttf'))) fail('public/fonts/Fredoka-Variable.ttf missing — run `npm run sync`.');

/* Rexlox design tokens vs the Character Bible (yellow skin, black spiky hair, blue goggles, blue hoodie, black pants, white shoes). */
const tokens = fs.readFileSync(path.join(REPO, 'src/style/tokens.ts'), 'utf8');
const DESIGN = {
	skin: '#F8D038',
	hair: '#181020',
	goggleLens: '#38C8E8',
	hoodie: '#2865E8',
	pants: '#181820',
	shoes: '#F8F8F8',
};
for (const [key, hex] of Object.entries(DESIGN)) {
	const m = new RegExp(`\\n\\t${key}: \\{ base: '(#[0-9A-Fa-f]{6})'`).exec(tokens);
	if (!m) fail(`tokens.ts: PALETTE.${key} not found.`);
	else if (m[1].toUpperCase() !== hex) fail(`tokens.ts: PALETTE.${key} is ${m[1]}, Character Bible says ${hex}.`);
}
const rexPreset = fs.readFileSync(path.join(REPO, 'src/characters/presets/rexlox.ts'), 'utf8');
for (const needle of ["type: 'goggles'", 'PALETTE.hoodie', 'PALETTE.hair', 'PALETTE.skin']) {
	if (!rexPreset.includes(needle)) fail(`presets/rexlox.ts no longer contains ${needle}.`);
}
if (!errors.some((e) => e.includes('tokens.ts') || e.includes('rexlox.ts'))) ok('Rexlox palette = bible: yellow skin, black hair, blue goggles, blue hoodie, black pants, white shoes');

/* ---------- 8. Character consistency in the episode ---------- */
section('8. Character consistency (episode code)');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
const srcFiles = walk(path.join(EP, 'src')).filter((f) => /\.tsx?$/.test(f));
const MASTER_NAMES = ['Rexlox', 'Ibu Guru', 'Ibu', 'Ayah', 'Adik'];
for (const f of srcFiles) {
	const code = fs.readFileSync(f, 'utf8');
	const r = rel(f);
	if (/presets\//.test(code) && !r.endsWith('src/master.ts')) fail(`${r} imports a master preset directly; import it from src/master.ts.`);
	for (const n of MASTER_NAMES) {
		if (new RegExp(`name:\\s*'${n}'`).test(code)) fail(`${r} defines a character named "${n}" — master characters must come from the repository presets.`);
	}
	if (/\.\.\.(REXLOX|IBU_GURU|IBU|AYAH|ADIK)\s*,\s*(skin|hair|top|bottom|shoes|headAccessories|bun|scale)\s*:/.test(code)) {
		fail(`${r} overrides the design of a master character.`);
	}
}
const npcFile = path.join(EP, 'src/npc/temporary.ts');
const npc = fs.existsSync(npcFile) ? fs.readFileSync(npcFile, 'utf8') : '';
if (!/SEMENTARA/.test(npc)) fail('src/npc/temporary.ts must be marked SEMENTARA (not an official master).');
ok(`${srcFiles.length} episode source files: master characters only via src/master.ts, no redefinitions or color overrides`);
warn('NPC master belum tersedia di repository. NPC dari src/npc/temporary.ts adalah NPC SEMENTARA — bukan master resmi.');

/* ---------- 9. Render config ---------- */
section('9. Render config');
const pkg = JSON.parse(fs.readFileSync(path.join(EP, 'package.json'), 'utf8'));
const r = pkg.scripts?.render ?? '';
for (const need of ['validate', 'scripts/render.mjs']) {
	if (!r.includes(need)) fail(`package.json "render" script must contain "${need}".`);
}
const renderJs = fs.readFileSync(path.join(EP, 'scripts/render.mjs'), 'utf8');
for (const need of ['timeline.composition', 'out/REXLOX_', '--codec=h264', '--audio-codec=aac']) {
	if (!renderJs.includes(need)) fail(`scripts/render.mjs must contain "${need}".`);
}
if (!/^EP\d{3}$/.test(timeline.episode ?? '')) fail(`timeline.json "episode" must look like EP007 (now "${timeline.episode}").`);
const v = timeline.video;
if (v.width !== 1080 || v.height !== 1920 || v.fps !== 30) fail(`Video must be 1080x1920 @ 30 fps (timeline.json has ${v.width}x${v.height} @ ${v.fps}).`);
const root = fs.readFileSync(path.join(EP, 'src/Root.tsx'), 'utf8');
const COMP = timeline.composition ?? 'REXLOX-EPISODE';
if (!new RegExp(`id="${COMP}"`).test(root)) fail(`src/Root.tsx must register the composition id "${COMP}" (timeline.json "composition").`);
const durationInFrames = AUDIO_FRAMES + totalHold;
ok(`${COMP}: ${v.width}x${v.height}, ${v.fps} fps, ${durationInFrames} frames (${(durationInFrames / FPS).toFixed(2)} s = audio ${(AUDIO_FRAMES / FPS).toFixed(2)} s + holds ${(totalHold / FPS).toFixed(2)} s), H.264 + AAC → out/REXLOX_${timeline.episode}.mp4`);

/* ---------- 10. Dependencies ---------- */
section('10. Dependencies (node_modules vs package.json)');
{
	const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
	const missingDeps = [];
	const wrongDeps = [];
	for (const [name, want] of Object.entries(deps)) {
		const pj = path.join(EP, 'node_modules', name, 'package.json');
		if (!fs.existsSync(pj)) {
			missingDeps.push(name);
			continue;
		}
		const have = JSON.parse(fs.readFileSync(pj, 'utf8')).version;
		if (/^\d/.test(want) && have !== want) wrongDeps.push(`${name} ${have} (package.json: ${want})`);
	}
	if (missingDeps.length) fail(`Not installed: ${missingDeps.join(', ')} — run \`npm install\` in this folder.`);
	if (wrongDeps.length) fail(`Wrong versions: ${wrongDeps.join('; ')} — run \`npm install\`.`);
	if (!missingDeps.length && !wrongDeps.length) ok(`${Object.keys(deps).length} dependencies installed at the pinned versions (Remotion ${deps.remotion})`);
}

/* ---------- Write generated data ---------- */
if (!errors.length) {
	const out = {
		note: 'GENERATED by scripts/validate.mjs from public/narasi.srt and public/narasi.mp3. Do not edit by hand.',
		fps: FPS,
		audio: {
			file: 'narasi.mp3',
			durationMs: Math.round(mp3.durationMs),
			audioFrames: AUDIO_FRAMES,
			holdFrames: totalHold,
			durationInFrames,
			sha256: lock['narasi.mp3'],
			holds,
			segments,
		},
		cues: syncedCues.map((c) => ({ ...c, speaker: timeline.cueSpeaker[String(c.index)] })),
		captions: syncedCaptions,
	};
	const file = path.join(EP, 'src/generated/episode.json');
	fs.mkdirSync(path.dirname(file), { recursive: true });
	const next = `${JSON.stringify(out, null, 2)}\n`;
	if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== next) fs.writeFileSync(file, next);
	console.log(`\n  → ${rel(file)}`);
}

finish();

function finish() {
	for (const w of warnings) console.log(`\n  ! ${w}`);
	if (errors.length) {
		console.error(`\nVALIDASI GAGAL (${errors.length}):`);
		for (const e of errors) console.error(`  ✗ ${e}`);
		process.exit(1);
	}
	console.log('\nVALIDASI OK');
	process.exit(0);
}
