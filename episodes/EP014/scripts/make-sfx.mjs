/**
 * Generates the episode sound effects as small WAV files in public/sfx/.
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


/* ---------- EP007 sounds ---------- */
Object.assign(sounds, {
	/** Hammer on wood/metal: sharp click + short ringing tone + low knock. */
	hammer: () => {
		const d = 0.35;
		const n = lowpass(noise(d, 61), 6000);
		const x = buf(d);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			x[i] =
				n[i] * env(t, 0.0005, 0.008) +
				0.5 * Math.sin(2 * Math.PI * 1850 * t) * env(t, 0.001, 0.05) +
				0.7 * Math.sin(2 * Math.PI * (140 - 60 * t) * t) * env(t, 0.001, 0.06);
		}
		return x;
	},
	/** Building collapse: low rumble, cracks and falling debris clatter. */
	collapse: () => {
		const d = 1.6;
		const r = rng(71);
		const rumble = lowpass(noise(d, 72), 220);
		const crack = lowpass(noise(d, 73), 3000);
		const x = buf(d);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			x[i] = 1.6 * rumble[i] * env(t, 0.02, 0.7) + 0.6 * crack[i] * env(t, 0.002, 0.15);
		}
		// debris clicks
		for (let k = 0; k < 26; k++) {
			const at = Math.floor((0.1 + r() * 1.2) * SR);
			const amp = 0.25 + r() * 0.4;
			for (let j = 0; j < 0.03 * SR && at + j < x.length; j++) x[at + j] += amp * (r() * 2 - 1) * Math.exp(-j / (0.006 * SR));
		}
		return x;
	},
	/** Coin pickup: two quick bright tones. */
	coin: () => {
		const x = buf(0.45);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const f = t < 0.08 ? 988 : 1319;
			const tt = t < 0.08 ? t : t - 0.08;
			x[i] = (Math.sign(Math.sin(2 * Math.PI * f * t)) * 0.35 + Math.sin(2 * Math.PI * f * t) * 0.65) * env(tt, 0.002, t < 0.08 ? 0.05 : 0.14);
		}
		return lowpass(x, 7000);
	},
	/** Cash register "ka-ching": drawer clunk + bell. */
	register: () => {
		const d = 1.0;
		const n = lowpass(noise(d, 81), 2500);
		const x = buf(d);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const clunk = n[i] * env(t, 0.001, 0.03) + 0.6 * Math.sin(2 * Math.PI * 180 * t) * env(t, 0.001, 0.05);
			const tb = t - 0.12;
			const bell = tb > 0 ? (Math.sin(2 * Math.PI * 2093 * tb) + 0.6 * Math.sin(2 * Math.PI * 3136 * tb) + 0.3 * Math.sin(2 * Math.PI * 4186 * tb)) * env(tb, 0.002, 0.3) : 0;
			x[i] = clunk + 0.7 * bell;
		}
		return x;
	},
	/** Water drip: falling-pitch "plink". */
	drip: () => {
		const x = buf(0.25);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (1400 + 900 * Math.exp(-t * 40))) / SR;
			x[i] = Math.sin(ph) * env(t, 0.001, 0.04);
		}
		return x;
	},
	/** Record scratch: fast back-and-forth pitch sweep of filtered noise. */
	scratch: () => {
		const d = 0.55;
		const n = noise(d, 91);
		const x = buf(d);
		let s = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const sweep = Math.abs(Math.sin(2 * Math.PI * 3.2 * t));
			const fc = 300 + 2600 * sweep;
			const a = 1 - Math.exp((-2 * Math.PI * fc) / SR);
			s += a * (n[i] - s);
			x[i] = s * (0.4 + sweep) * (t > d - 0.05 ? (d - t) / 0.05 : 1);
		}
		return x;
	},
	/** Wooden creak (building leaning): slow wobbling low tone with grit. */
	creak: () => {
		const d = 0.9;
		const r = rng(101);
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (180 + 70 * Math.sin(2 * Math.PI * 1.3 * t) + 40 * t)) / SR;
			const grit = (r() * 2 - 1) * 0.35;
			x[i] = Math.sign(Math.sin(ph)) * (0.5 + grit) * Math.sin((Math.PI * t) / d);
		}
		return lowpass(x, 1200);
	},
	/** Crowd cheer (players love it): many detuned noisy voices. */
	cheer: () => {
		const d = 1.4;
		const n = lowpass(noise(d, 111), 1800);
		const x = buf(d);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const vib = 0.6 + 0.4 * Math.sin(2 * Math.PI * 7 * t) * Math.sin(2 * Math.PI * 3.1 * t);
			x[i] = n[i] * vib * Math.min(1, t / 0.15) * (t > d - 0.4 ? (d - t) / 0.4 : 1);
		}
		return x;
	},
	/** EP008: big arcade button click (plastic clack + short thump). */
	click: () => {
		const x = buf(0.18);
		const n = lowpass(noise(0.18, 211), 5200);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			x[i] = n[i] * env(t, 0.001, 0.012) + 0.7 * Math.sin(2 * Math.PI * (160 - 300 * t) * t) * env(t, 0.002, 0.05);
		}
		return x;
	},
	/** EP008: bright magic TING (bell partials, long shimmer). */
	ting: () => {
		const x = buf(1.1);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			x[i] = (Math.sin(2 * Math.PI * 1568 * t) + 0.5 * Math.sin(2 * Math.PI * 2352 * t) + 0.3 * Math.sin(2 * Math.PI * 3920 * t)) * env(t, 0.002, 0.32);
		}
		return x;
	},
	/** EP008: counter ticking up (fast soft blips). */
	tick: () => {
		const d = 0.9;
		const x = buf(d);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const k = Math.floor(t / 0.06);
			const tt = t - k * 0.06;
			x[i] = Math.sin(2 * Math.PI * (900 + k * 40) * tt) * env(tt, 0.001, 0.012) * (t > d - 0.15 ? (d - t) / 0.15 : 1);
		}
		return x;
	},
	/** EP008: mysterious notification alert (two rising tones, then one low). */
	alert: () => {
		const x = buf(1.0);
		const notes = [[0, 660], [0.16, 990], [0.42, 523]];
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			let v = 0;
			for (const [at, f] of notes) if (t >= at) v += Math.sin(2 * Math.PI * f * (t - at)) * env(t - at, 0.004, 0.16);
			x[i] = v;
		}
		return x;
	},
	/** EP008: comedic running feet (fast pitter-patter, 1.2 s). */
	run: () => {
		const d = 1.2;
		const x = buf(d);
		const n = lowpass(noise(d, 223), 1400);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const k = Math.floor(t / 0.085);
			const tt = t - k * 0.085;
			x[i] = (n[i] * 1.2 + 0.6 * Math.sin(2 * Math.PI * (k % 2 ? 190 : 150) * tt)) * env(tt, 0.002, 0.02) * (t > d - 0.2 ? (d - t) / 0.2 : 1);
		}
		return x;
	},
	/** EP009: sports car engine (low rumble revving up, 1.6 s). */
	engine: () => {
		const d = 1.6;
		const x = buf(d);
		const n = lowpass(noise(d, 311), 600);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const f = 55 + 70 * Math.min(1, t / 0.6) + 10 * Math.sin(2 * Math.PI * 6 * t);
			ph += (2 * Math.PI * f) / SR;
			const saw = (ph / Math.PI) % 2 - 1;
			x[i] = (0.6 * saw + 0.8 * n[i]) * Math.min(1, t / 0.08) * (t > d - 0.3 ? (d - t) / 0.3 : 1);
		}
		return lowpass(x, 1400);
	},
	/** EP009: classroom door (latch click + creak + soft thud). */
	door: () => {
		const d = 0.7;
		const x = buf(d);
		const n = lowpass(noise(d, 321), 2500);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const latch = n[i] * env(t, 0.001, 0.015);
			const creak = t > 0.05 && t < 0.45 ? Math.sin(2 * Math.PI * (380 + 120 * Math.sin(2 * Math.PI * 9 * t)) * t) * 0.35 * Math.sin((Math.PI * (t - 0.05)) / 0.4) : 0;
			const thud = t > 0.5 ? Math.sin(2 * Math.PI * 90 * (t - 0.5)) * env(t - 0.5, 0.002, 0.06) : 0;
			x[i] = latch + creak + thud;
		}
		return x;
	},
	/** EP009: footsteps (6 soft steps, 1.2 s). */
	steps: () => {
		const d = 1.2;
		const x = buf(d);
		const n = lowpass(noise(d, 331), 900);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const k = Math.floor(t / 0.2);
			const tt = t - k * 0.2;
			x[i] = (n[i] * 1.4 + 0.5 * Math.sin(2 * Math.PI * 110 * tt)) * env(tt, 0.003, 0.035);
		}
		return x;
	},
	/** EP009: dramatic reveal (dun-dun-DUUN stabs, low brass-like). */
	reveal: () => {
		const d = 1.4;
		const x = buf(d);
		const hits = [[0, 147], [0.22, 139], [0.5, 110]];
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			let v = 0;
			for (const [at, f] of hits) {
				if (t < at) continue;
				const tt = t - at;
				const tone = Math.sign(Math.sin(2 * Math.PI * f * tt)) * 0.5 + Math.sin(2 * Math.PI * f * 2 * tt) * 0.4;
				v += tone * env(tt, 0.01, at === 0.5 ? 0.5 : 0.12);
			}
			x[i] = v;
		}
		return lowpass(x, 1800);
	},
	/** EP011: paper rustle / reveal (exam paper pulled out). */
	paper: () => {
		const d = 0.6;
		const x = buf(d);
		const n = lowpass(noise(d, 411), 6000);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const crinkle = 0.5 + 0.5 * Math.sign(Math.sin(2 * Math.PI * 31 * t));
			x[i] = n[i] * crinkle * Math.min(1, t / 0.03) * (t > d - 0.25 ? (d - t) / 0.25 : 1);
		}
		return x;
	},
	/** EP011: coin avalanche (hundreds of coin clinks, 2 s, swelling). */
	avalanche: () => {
		const d = 2.0;
		const x = buf(d);
		for (let k = 0; k < 140; k++) {
			const at = Math.pow(k / 140, 0.8) * (d - 0.2);
			const f = 2200 + ((k * 397) % 1800);
			const start = Math.floor(at * SR);
			for (let i = 0; i < 0.12 * SR && start + i < x.length; i++) {
				const t = i / SR;
				x[start + i] += (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 1.5 * t)) * env(t, 0.001, 0.03) * 0.25;
			}
		}
		const n = lowpass(noise(d, 421), 900);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			x[i] += n[i] * 0.5 * Math.min(1, t / 0.8) * (t > d - 0.3 ? (d - t) / 0.3 : 1);
		}
		return x;
	},
	/** EP011: soft cartoon sob (wobbling "wah" vowel, 0.9 s) — always mixed far under the voice. */
	sob: () => {
		const d = 0.9;
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const f = 420 - 140 * (t / d) + 30 * Math.sin(2 * Math.PI * 7 * t);
			ph += (2 * Math.PI * f) / SR;
			const v = Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph);
			x[i] = v * Math.min(1, t / 0.05) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 5 * t)) * (t > d - 0.3 ? (d - t) / 0.3 : 1);
		}
		return lowpass(x, 1600);
	},
});

Object.assign(sounds, {
	/** EP012: magic sparkle (bright rising chimes with a shimmer tail, 0.8 s). */
	sparkle: () => {
		const d = 0.8;
		const x = buf(d);
		const notes = [1568, 2093, 2637, 3136, 4186];
		notes.forEach((f, k) => {
			const start = Math.floor(k * 0.07 * SR);
			for (let i = 0; start + i < x.length; i++) {
				const t = i / SR;
				x[start + i] += (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.01 * t)) * env(t, 0.002, 0.18) * 0.3;
			}
		});
		const n = lowpass(noise(d, 512), 7000);
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			x[i] += n[i] * 0.05 * Math.sin((Math.PI * t) / d) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 18 * t));
		}
		return x;
	},
	/** EP012: cartoon "ha-ha-ha" (four voiced vowel bursts, falling pitch, 0.9 s) — mixed far under the voice. */
	laugh: () => {
		const d = 0.9;
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const k = Math.floor(t / 0.2);
			const u = (t % 0.2) / 0.2;
			const gate = k < 4 ? Math.sin(Math.PI * Math.min(1, u / 0.7)) ** 1.5 * (u < 0.7 ? 1 : 0) : 0;
			const f = 330 - k * 22 - 40 * u;
			ph += (2 * Math.PI * f) / SR;
			const v = Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.35 * Math.sin(3 * ph) + 0.2 * Math.sin(4 * ph);
			x[i] = v * gate * (1 - k * 0.12);
		}
		const breath = lowpass(noise(d, 77), 2500);
		for (let i = 0; i < x.length; i++) if (x[i] !== 0) x[i] += breath[i] * 0.08;
		return lowpass(x, 2200);
	},
	/** EP012: heavy bag dropping on a floor (low thump + leather slap, 0.5 s). */
	bagdrop: () => {
		const d = 0.5;
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (110 - 60 * t)) / SR;
			x[i] = Math.sin(ph) * env(t, 0.002, 0.09);
		}
		const n = lowpass(noise(d, 909), 1400);
		for (let i = 0; i < x.length; i++) x[i] += n[i] * env(i / SR, 0.001, 0.04) * 0.9;
		return x;
	},
});

Object.assign(sounds, {
	/** EP013: lava bubbling (low rumble + bloops, 1.2 s). Deterministic noise. */
	lava: () => {
		const d = 1.2;
		const x = lowpass(noise(d, 1313), 260).map((v) => v * 0.9);
		const r = rng(77);
		for (let k = 0; k < 9; k++) {
			const at = Math.floor(r() * (d - 0.2) * SR);
			const f0 = 90 + r() * 120;
			let ph = 0;
			for (let i = 0; i < 0.16 * SR && at + i < x.length; i++) {
				const t = i / SR;
				ph += (2 * Math.PI * (f0 + 500 * t)) / SR;
				x[at + i] += Math.sin(ph) * env(t, 0.004, 0.05) * 0.7;
			}
		}
		return x.map((v, i) => v * Math.min(1, i / (0.1 * SR)) * Math.min(1, (x.length - i) / (0.2 * SR)));
	},
	/** EP013: cartoon jump (rising whoop, 0.3 s). */
	jump: () => {
		const x = buf(0.3);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (220 + 900 * Math.pow(t / 0.3, 0.7))) / SR;
			x[i] = Math.sin(ph) * env(t, 0.005, 0.12) * (1 + 0.3 * Math.sin(2 * Math.PI * 30 * t));
		}
		return x;
	},
	/** EP013: wood cracking then a thump (0.7 s). */
	crack: () => {
		const d = 0.7;
		const x = buf(d);
		const r = rng(4242);
		for (let k = 0; k < 14; k++) {
			const at = Math.floor(Math.pow(r(), 1.5) * 0.35 * SR);
			for (let i = 0; i < 0.03 * SR && at + i < x.length; i++) x[at + i] += (r() * 2 - 1) * env(i / SR, 0.0005, 0.006);
		}
		let ph = 0;
		const s0 = Math.floor(0.35 * SR);
		for (let i = 0; s0 + i < x.length; i++) {
			const t = i / SR;
			ph += (2 * Math.PI * (90 - 40 * t)) / SR;
			x[s0 + i] += Math.sin(ph) * env(t, 0.003, 0.09) * 0.9;
		}
		return x;
	},
	/** EP013: furniture sliding (filtered noise with a wobble, 0.9 s). */
	slide: () => {
		const d = 0.9;
		const n = lowpass(noise(d, 808), (t) => 500 + 300 * Math.sin(2 * Math.PI * 3 * t));
		return n.map((v, i) => {
			const t = i / SR;
			return v * Math.sin((Math.PI * t) / d) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 9 * t));
		});
	},
	/** EP013: stomach growl (low wobbling hum, 1.0 s). */
	growl: () => {
		const d = 1.0;
		const x = buf(d);
		let ph = 0;
		for (let i = 0; i < x.length; i++) {
			const t = i / SR;
			const f = 70 + 25 * Math.sin(2 * Math.PI * 2.5 * t) + 15 * Math.sin(2 * Math.PI * 11 * t);
			ph += (2 * Math.PI * f) / SR;
			x[i] = (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3.1 * ph)) * Math.sin((Math.PI * t) / d);
		}
		return lowpass(x, 600);
	},
	/** EP013: munching (three soft crunchy bites, 0.8 s). */
	munch: () => {
		const d = 0.8;
		const x = buf(d);
		const n = noise(d, 2026);
		for (let k = 0; k < 3; k++) {
			const at = Math.floor((0.05 + k * 0.25) * SR);
			for (let i = 0; i < 0.14 * SR && at + i < x.length; i++) {
				const t = i / SR;
				x[at + i] += n[at + i] * env(t, 0.004, 0.035) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 60 * t));
			}
		}
		return lowpass(x, 2500);
	},
});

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
