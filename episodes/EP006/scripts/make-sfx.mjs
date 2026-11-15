/**
 * Generates the EP006 sound effects as small WAV files in public/sfx/.
 *
 * Every sound is synthesized here from oscillators and seeded noise, so the
 * SFX have no third-party license and are identical on every machine.
 * The WAV files are committed; this script only needs to run again if a
 * sound is changed. It is NOT part of `npm run render`.
 *
 *   node scripts/make-sfx.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'sfx');
const SR = 44100;

/** Seeded PRNG (mulberry32) so noise is the same on every run. */
const rng = (seed) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const buf = (seconds) => new Float32Array(Math.round(seconds * SR));
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

/** One-pole low-pass filter with a per-sample cutoff (Hz). */
const lowpass = (x, cutoff) => {
	const y = new Float32Array(x.length);
	let s = 0;
	for (let i = 0; i < x.length; i++) {
		const fc = typeof cutoff === 'function' ? cutoff(i / SR) : cutoff;
		const a = 1 - Math.exp((-2 * Math.PI * fc) / SR);
		s += a * (x[i] - s);
		y[i] = s;
	}
	return y;
};

const noise = (seconds, seed) => {
	const r = rng(seed);
	const x = buf(seconds);
	for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1;
	return x;
};

const normalize = (x, peak = 0.89) => {
	let m = 0;
	for (const v of x) m = Math.max(m, Math.abs(v));
	const k = m > 0 ? peak / m : 1;
	return x.map((v, i) => {
		// 5 ms fade-out at the very end to avoid clicks.
		const tail = Math.min(1, (x.length - i) / (0.005 * SR));
		return v * k * tail;
	});
};

const sounds = {
	/** Air whoosh: band of noise sweeping up then down. */
	whoosh: () => {
		const d = 0.45;
		const n = noise(d, 11);
		const f = lowpass(n, (t) => 300 + 2600 * Math.sin((Math.PI * t) / d));
		return f.map((v, i) => v * Math.sin((Math.PI * (i / SR)) / d) ** 2);
	},
	/** Cartoon pop: short falling sine blip. */
	pop: () => {
		const x = buf(0.14);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (900 - 3500 * t)) / SR;
			x[i] = Math.sin(ph) * env(t, 0.002, 0.035);
		}
		return x;
	},
	/** Magic poof: noise burst with a sparkle chirp. */
	poof: () => {
		const d = 0.7;
		const n = lowpass(noise(d, 21), (t) => 3500 * Math.exp(-t * 5) + 200);
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (1200 + 2400 * t)) / SR;
			x[i] = n[i] * env(t, 0.01, 0.18) + 0.25 * Math.sin(ph) * env(t, 0.02, 0.12);
		}
		return x;
	},
	/** Bright ding (two partials). */
	ding: () => {
		const x = buf(1.0);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			x[i] = (Math.sin(2 * Math.PI * 1318 * t) + 0.5 * Math.sin(2 * Math.PI * 2637 * t)) * env(t, 0.003, 0.28);
		}
		return x;
	},
	/** School bell: fast tremolo on a metallic tone. */
	bell: () => {
		const x = buf(0.9);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const trem = 0.6 + 0.4 * Math.sign(Math.sin(2 * Math.PI * 22 * t));
			const tone = Math.sin(2 * Math.PI * 880 * t) + 0.6 * Math.sin(2 * Math.PI * 2210 * t);
			x[i] = tone * trem * (t < 0.7 ? 1 : Math.exp(-(t - 0.7) / 0.06));
		}
		return x;
	},
	/** Wrong-answer buzzer: low square wave. */
	buzzer: () => {
		const x = buf(0.6);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const sq = Math.sign(Math.sin(2 * Math.PI * 140 * t)) + 0.5 * Math.sign(Math.sin(2 * Math.PI * 147 * t));
			x[i] = sq * (t < 0.5 ? 1 : Math.exp(-(t - 0.5) / 0.03));
		}
		return lowpass(x, 2500);
	},
	/** Cartoon boing: wobbling pitch spring. */
	boing: () => {
		const x = buf(0.6);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const f = 220 + 160 * Math.exp(-t * 4) * Math.sin(2 * Math.PI * 14 * t) + 120 * t;
			ph += (2 * Math.PI * f) / SR;
			x[i] = Math.sin(ph) * env(t, 0.005, 0.2);
		}
		return x;
	},
	/** Desk slam / impact: low thump plus a noise crack. */
	slam: () => {
		const d = 0.5;
		const n = lowpass(noise(d, 31), 1800);
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (110 - 60 * t)) / SR;
			x[i] = Math.sin(ph) * env(t, 0.002, 0.12) + 0.7 * n[i] * env(t, 0.001, 0.04);
		}
		return x;
	},
	/** Soft thud (sitting down, door knock). */
	thud: () => {
		const x = buf(0.3);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (90 - 40 * t)) / SR;
			x[i] = Math.sin(ph) * env(t, 0.002, 0.07);
		}
		return x;
	},
	/** Rubber stamp: short click and thump. */
	stamp: () => {
		const d = 0.32;
		const n = lowpass(noise(d, 41), 4000);
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * 160) / SR;
			x[i] = 0.8 * Math.sin(ph) * env(t, 0.001, 0.05) + n[i] * env(t, 0.0005, 0.015);
		}
		return x;
	},
	/** Rising build-up (fence growing to the sky). */
	rise: () => {
		const d = 1.6;
		const n = lowpass(noise(d, 51), (t) => 200 + 3000 * (t / d));
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (120 + 500 * (t / d) ** 2)) / SR;
			const a = (t / d) ** 1.5;
			x[i] = (0.6 * n[i] + 0.5 * Math.sign(Math.sin(ph)) * 0.4) * a * (t > d - 0.05 ? (d - t) / 0.05 : 1);
		}
		return x;
	},
	/** Join notification: two rising chime notes. */
	notify: () => {
		const x = buf(0.7);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const a = Math.sin(2 * Math.PI * 784 * t) * env(t, 0.003, 0.12);
			const t2 = t - 0.12;
			const b = t2 > 0 ? Math.sin(2 * Math.PI * 1175 * t2) * env(t2, 0.003, 0.2) : 0;
			x[i] = a + b;
		}
		return x;
	},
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
	h.writeUInt16LE(1, 20); // PCM
	h.writeUInt16LE(1, 22); // mono
	h.writeUInt32LE(SR, 24);
	h.writeUInt32LE(SR * 2, 28);
	h.writeUInt16LE(2, 32);
	h.writeUInt16LE(16, 34);
	h.write('data', 36);
	h.writeUInt32LE(data.length, 40);
	fs.writeFileSync(file, Buffer.concat([h, data]));
};

fs.mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(sounds)) {
	const file = path.join(OUT, `${name}.wav`);
	writeWav(file, normalize(make()));
	console.log(`sfx: ${path.relative(ROOT, file)}`);
}
