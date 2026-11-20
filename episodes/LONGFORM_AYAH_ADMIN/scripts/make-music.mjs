/**
 * Generates the longform background music as loopable WAV files in public/music/.
 *
 * Everything is synthesized here (sine/triangle voices, seeded noise
 * percussion) — own work, no samples, no third-party license. Output is
 * deterministic. The WAV files are committed; run again only to change a cue.
 *
 *   node scripts/make-music.mjs
 *
 * Cues (see src/data/cues.json for where they play):
 *   comedy     — bouncy major, early comedy (S01–S04)
 *   chaos      — faster, staccato, cleaner chaos (S05–S06)
 *   emotional  — slow soft pad + simple melody, Ayah's choice (S07–S08)
 *   tension    — pulsing low minor toward the reset (S09)
 *   warm       — warm major resolution (S10)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'music');
const SR = 22050;

const rng = (seed) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
const tri = (ph) => (2 / Math.PI) * Math.asin(Math.sin(ph));

/**
 * Render a loop: `bars` of 4 beats at `bpm`; chords = midi roots per bar
 * (triads by `quality`), melody = [beat, midi, lengthBeats] events.
 */
const song = ({ bpm, bars, chords, quality, melody = [], pad = 0.25, pluck = 0.3, bass = 0.35, kick = 0, hat = 0, stacc = false, seed = 1 }) => {
	const beat = 60 / bpm;
	const len = Math.round(bars * 4 * beat * SR);
	const x = new Float32Array(len);
	const r = rng(seed);
	const third = quality === 'minor' ? 3 : 4;
	for (let i = 0; i < len; i++) {
		const t = i / SR;
		const b = t / beat;
		const bar = Math.floor(b / 4) % bars;
		const root = chords[bar];
		const inBeat = b % 1;
		let v = 0;
		// Pad: soft sustained triad with slow swell per bar.
		const swell = 0.6 + 0.4 * Math.sin(Math.PI * ((b % 4) / 4));
		for (const iv of [0, third, 7]) v += pad * 0.33 * swell * Math.sin(2 * Math.PI * midi(root + 12 + iv) * t);
		// Pluck arpeggio on 8ths.
		const eighth = Math.floor(b * 2);
		const arp = [0, third, 7, 12][eighth % 4];
		const pe = (b * 2) % 1;
		v += pluck * tri(2 * Math.PI * midi(root + 24 + arp) * t) * Math.exp(-pe * (stacc ? 9 : 4)) * 0.5;
		// Bass on beats 1 and 3.
		const bb = b % 2;
		v += bass * Math.sin(2 * Math.PI * midi(root) * t) * Math.exp(-bb * 2.2);
		// Kick on every beat, hat on off-beats (seeded noise).
		if (kick) v += kick * Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-inBeat * 30)) * t) * Math.exp(-inBeat * 14);
		if (hat) {
			const off = (b + 0.5) % 1;
			v += hat * (r() * 2 - 1) * Math.exp(-off * 40) * 0.6;
		}
		// Melody.
		for (const [mb, n, ml] of melody) {
			const bl = (b % (bars * 4)) - mb;
			if (bl >= 0 && bl < ml) v += 0.28 * Math.sin(2 * Math.PI * midi(n) * t) * Math.min(1, bl * 20) * Math.exp(-bl * 1.2) * (1 - bl / ml) ** 0.3;
		}
		x[i] = v;
	}
	// Loop-safe: 20 ms fade at both ends (cues also fade in/out).
	const fade = Math.round(0.02 * SR);
	for (let i = 0; i < fade; i++) {
		x[i] *= i / fade;
		x[len - 1 - i] *= i / fade;
	}
	let m = 0;
	for (const v of x) m = Math.max(m, Math.abs(v));
	return x.map((v) => (v / m) * 0.8);
};

const CUES = {
	comedy: song({ bpm: 118, bars: 8, quality: 'major', chords: [60, 65, 67, 60, 60, 65, 67, 67], melody: [[0, 72, 1], [1, 76, 0.5], [1.5, 79, 0.5], [2, 77, 1], [4, 77, 1], [5, 81, 1], [8, 79, 1.5], [10, 76, 1], [12, 72, 2], [16, 72, 1], [17, 76, 0.5], [17.5, 79, 0.5], [18, 81, 1], [20, 77, 1], [24, 79, 1], [25, 74, 1], [28, 74, 2]], kick: 0.18, hat: 0.12, seed: 3 }),
	chaos: song({ bpm: 148, bars: 8, quality: 'minor', chords: [57, 57, 53, 55, 57, 57, 53, 52], melody: [[0, 69, 0.5], [0.5, 72, 0.5], [1, 76, 0.5], [2, 75, 0.5], [3, 74, 0.5], [8, 69, 0.5], [8.5, 72, 0.5], [9, 77, 1], [16, 81, 0.5], [17, 79, 0.5], [18, 76, 0.5], [19, 74, 0.5], [24, 72, 0.5], [25, 71, 1]], pluck: 0.4, stacc: true, kick: 0.22, hat: 0.18, seed: 5 }),
	emotional: song({ bpm: 72, bars: 8, quality: 'major', chords: [65, 69, 62, 60, 65, 69, 62, 60], melody: [[0, 77, 2], [2, 76, 2], [4, 72, 3], [8, 74, 2], [10, 72, 2], [12, 69, 3], [16, 77, 2], [18, 79, 2], [20, 81, 3], [24, 79, 2], [26, 77, 4]], pad: 0.4, pluck: 0.15, bass: 0.25, seed: 7 }),
	tension: song({ bpm: 100, bars: 4, quality: 'minor', chords: [50, 50, 51, 49], melody: [[0, 62, 0.5], [2, 62, 0.5], [4, 63, 0.5], [6, 63, 0.5], [8, 65, 0.5], [10, 66, 0.5], [12, 67, 1], [14, 68, 1]], pad: 0.3, pluck: 0.25, bass: 0.45, kick: 0.2, stacc: true, seed: 9 }),
	warm: song({ bpm: 96, bars: 8, quality: 'major', chords: [55, 60, 62, 55, 52, 60, 62, 55], melody: [[0, 71, 1], [1, 74, 1], [2, 79, 2], [4, 76, 2], [6, 74, 2], [8, 72, 1], [9, 76, 1], [10, 79, 2], [12, 78, 2], [16, 79, 1], [17, 81, 1], [18, 83, 2], [20, 81, 2], [24, 79, 4]], pad: 0.3, pluck: 0.25, kick: 0.1, hat: 0.07, seed: 11 }),
};

const writeWav = (file, samples) => {
	const data = Buffer.alloc(samples.length * 2);
	samples.forEach((v, i) => data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2));
	const h = Buffer.alloc(44);
	h.write('RIFF', 0);
	h.writeUInt32LE(36 + data.length, 4);
	h.write('WAVE', 8);
	h.write('fmt ', 12);
	h.writeUInt32LE(16, 16);
	h.writeUInt16LE(1, 20);
	h.writeUInt16LE(1, 22);
	h.writeUInt32LE(SR, 24);
	h.writeUInt32LE(SR * 2, 28);
	h.writeUInt16LE(2, 32);
	h.writeUInt16LE(16, 34);
	h.write('data', 36);
	h.writeUInt32LE(data.length, 40);
	fs.writeFileSync(file, Buffer.concat([h, data]));
};

fs.mkdirSync(OUT, { recursive: true });
for (const [name, x] of Object.entries(CUES)) {
	const file = path.join(OUT, `${name}.wav`);
	writeWav(file, x);
	console.log(`music: ${path.relative(ROOT, file)} (${(x.length / SR).toFixed(1)} s)`);
}
