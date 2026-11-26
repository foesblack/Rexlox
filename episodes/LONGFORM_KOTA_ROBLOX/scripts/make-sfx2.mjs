/**
 * Extra sound effects of LONGFORM_KOTA_ROBLOX (public/sfx/*.wav), synthesized from oscillators and seeded
 * noise: own work, no samples, deterministic. Not part of `npm run render`.
 *   node scripts/make-sfx2.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'public', 'sfx');
const SR = 44100;
const rng = (seed) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const make = (sec, fn) => Float32Array.from({ length: Math.round(sec * SR) }, (_, i) => fn(i / SR, i));
const noise = (seed) => {
	const r = rng(seed);
	return () => r() * 2 - 1;
};
const lp = (x, fc) => {
	let s = 0;
	const a = 1 - Math.exp((-2 * Math.PI * fc) / SR);
	return x.map((v) => (s += a * (v - s)));
};
const sin = (f, t) => Math.sin(2 * Math.PI * f * t);
const dec = (t, d) => Math.exp(-t / d);

const S = {
	/** Golden shoe: soft thud + bright metallic ring. */
	goldstep: () => {
		const n = noise(3);
		return make(0.42, (t) => 0.5 * sin(95, t) * dec(t, 0.04) + 0.12 * n() * dec(t, 0.015) + 0.28 * (sin(2093, t) + 0.6 * sin(3136, t) + 0.4 * sin(4186, t)) * dec(t, 0.11));
	},
	/** Ordinary shoe: dull short step. */
	step: () => {
		const n = noise(5);
		return lp(make(0.16, (t) => 0.8 * sin(82, t) * dec(t, 0.035) + 0.6 * n() * dec(t, 0.02)), 900);
	},
	/** Teleport: rising shimmer. */
	teleport: () => {
		const n = noise(7);
		return make(0.75, (t) => (0.5 * sin(260 + 900 * t * t, t) + 0.35 * sin(520 + 1500 * t * t, t) + 0.08 * n()) * Math.sin(Math.PI * Math.min(1, t / 0.75)) ** 1.5);
	},
	/** Egg crack + hatch sparkle. */
	hatch: () => {
		const n = noise(11);
		return make(0.9, (t) => [0.02, 0.09, 0.17].reduce((a, s) => a + (t > s ? 0.5 * n() * dec(t - s, 0.012) : 0), 0) + (t > 0.24 ? 0.3 * (sin(1318, t) + sin(1760, t) * 0.7 + sin(2637, t) * 0.5) * dec(t - 0.24, 0.2) : 0));
	},
	/** Someone joins (small, single). */
	join: () => make(0.7, (t) => 0.5 * sin(880, t) * dec(t, 0.12) + (t > 0.13 ? 0.5 * sin(1318, t) * dec(t - 0.13, 0.22) : 0)),
	/** Someone leaves (two falling notes). */
	leave: () => make(0.6, (t) => 0.45 * sin(659, t) * dec(t, 0.12) + (t > 0.13 ? 0.45 * sin(440, t) * dec(t - 0.13, 0.2) : 0)),
	/** Countdown beep / start horn. */
	beep: () => make(0.22, (t) => 0.6 * sin(660, t) * Math.min(1, t * 80) * dec(t, 0.08)),
	start: () => make(0.8, (t) => 0.4 * (sin(880, t) + 0.6 * sin(1320, t) + 0.3 * sin(1760, t)) * Math.min(1, t * 60) * (t < 0.35 ? 1 : dec(t - 0.35, 0.13))),
	/** Firework: whistle, boom, crackle. */
	firework: () => {
		const n = noise(13);
		return make(1.4, (t) => (t < 0.4 ? 0.12 * sin(900 + 1600 * t, t) * (t / 0.4) : 0) + (t > 0.42 ? (0.9 * sin(58, t) + 0.5 * n()) * dec(t - 0.42, 0.12) : 0) + (t > 0.55 ? 0.22 * n() * dec(t - 0.55, 0.3) * (Math.sin(t * 170) > 0.3 ? 1 : 0.1) : 0));
	},
	/** Big chest lands. */
	chest: () => {
		const n = noise(17);
		return make(0.7, (t) => 0.9 * sin(70, t) * dec(t, 0.09) + 0.4 * n() * dec(t, 0.03) + (t > 0.12 ? 0.2 * (sin(1568, t) + sin(2349, t)) * dec(t - 0.12, 0.16) : 0));
	},
	/** Empty arena: slow wind (loopable). */
	wind: () => {
		const n = noise(19);
		const x = lp(make(6, () => n()), 420);
		return x.map((v, i) => v * (0.55 + 0.45 * Math.sin((2 * Math.PI * i) / SR / 3 - 1)) * Math.min(1, i / 8000, (x.length - i) / 8000));
	},
	/** Busy arena: murmur of many (loopable). */
	murmur: () => {
		const n = noise(23);
		const x = lp(make(6, () => n()), 700);
		return x.map((v, i) => {
			const t = i / SR;
			return (v * (0.5 + 0.25 * Math.sin(t * 7.3) + 0.25 * Math.sin(t * 11.9 + 1)) + 0.05 * Math.sin(2 * Math.PI * (210 + 30 * Math.sin(t * 5)) * t) * Math.max(0, Math.sin(t * 3.1))) * Math.min(1, i / 8000, (x.length - i) / 8000);
		});
	},
	/** Swinging bar hits. */
	bonk: () => make(0.35, (t) => 0.8 * sin(190 - 160 * t, t) * dec(t, 0.06) + 0.25 * sin(520, t) * dec(t, 0.03)),
	/** Small hop / landing. */
	hop: () => make(0.2, (t) => 0.5 * sin(330 + 900 * t, t) * dec(t, 0.06)),
	/** Stuck door. */
	stuck: () => {
		const n = noise(29);
		return lp(make(0.55, (t) => [0, 0.18, 0.36].reduce((a, s) => a + (t > s ? (0.7 * sin(110, t) + 0.6 * n()) * dec(t - s, 0.03) : 0), 0)), 1400);
	},
	/** Denial / unfinished tone. */
	denied: () => make(0.4, (t) => 0.4 * (sin(311, t) + 0.5 * sin(233, t)) * (t < 0.12 || (t > 0.18 && t < 0.34) ? 1 : 0.02) * Math.min(1, t * 80)),
};
const write = (file, x) => {
	let m = 1e-6;
	for (const v of x) m = Math.max(m, Math.abs(v));
	const d = Buffer.alloc(x.length * 2);
	x.forEach((v, i) => d.writeInt16LE(Math.round((v / m) * 0.86 * Math.min(1, (x.length - i) / 240) * 32767), i * 2));
	const h = Buffer.alloc(44);
	h.write('RIFF', 0);
	h.writeUInt32LE(36 + d.length, 4);
	h.write('WAVEfmt ', 8);
	h.writeUInt32LE(16, 16);
	h.writeUInt16LE(1, 20);
	h.writeUInt16LE(1, 22);
	h.writeUInt32LE(SR, 24);
	h.writeUInt32LE(SR * 2, 28);
	h.writeUInt16LE(2, 32);
	h.writeUInt16LE(16, 34);
	h.write('data', 36);
	h.writeUInt32LE(d.length, 40);
	fs.writeFileSync(file, Buffer.concat([h, d]));
};
fs.mkdirSync(OUT, { recursive: true });
for (const [k, fn] of Object.entries(S)) write(path.join(OUT, `${k}.wav`), fn());
console.log(`sfx: ${Object.keys(S).join(', ')}`);
