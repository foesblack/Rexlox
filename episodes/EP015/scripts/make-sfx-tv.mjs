/**
 * EP015 sound effects (REXLOX_SFX_RULES.md) — generated here, deterministic,
 * no third-party recordings (so no licence question; see docs/SFX_ASSETS.md).
 *
 * Foley is LAYERED to follow the material and the contact (e.g. the bumper hit =
 * low body thump + upholstery noise + plastic crack; the bite = two jaw clicks +
 * metal crunch + growl). Two acoustic spaces:
 *  - room(): full band + short early reflections of the living room (≈ 11–31 ms),
 *  - tv():   sound coming OUT of the TV speakers: band-limited 280 Hz … 3.8 kHz,
 *            small-speaker resonance at 1.2 kHz, soft saturation, no room detail.
 * Main transients start at sample 0 unless a `lead` is listed in src/story/sfx.ts.
 *
 *   node scripts/make-sfx-tv.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'sfx');
fs.mkdirSync(OUT, { recursive: true });

let SR = 44100;
const rng = (seed) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const buf = (s) => new Float32Array(Math.max(1, Math.round(s * SR)));
const noise = (s, seed) => {
	const r = rng(seed);
	const x = buf(s);
	for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1;
	return x;
};
const add = (dst, src, at = 0, gain = 1) => {
	const o = Math.round(at * SR);
	for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * gain;
	return dst;
};
const envAD = (x, a, d, hold = 0) => {
	for (let i = 0; i < x.length; i++) {
		const t = i / SR;
		x[i] *= t < a ? t / a : t < a + hold ? 1 : Math.exp(-(t - a - hold) / d);
	}
	return x;
};
const fadeOut = (x, s = 0.01) => {
	const n = Math.round(s * SR);
	for (let i = 0; i < n && i < x.length; i++) x[x.length - 1 - i] *= i / n;
	return x;
};
/** RBJ biquad (lp / hp / bp / peak). */
const biquad = (x, type, f, q = 0.707, gainDb = 0) => {
	const w = (2 * Math.PI * Math.min(f, SR * 0.45)) / SR;
	const c = Math.cos(w);
	const s = Math.sin(w);
	const al = s / (2 * q);
	const A = Math.pow(10, gainDb / 40);
	let b0, b1, b2, a0, a1, a2;
	if (type === 'lp') [b0, b1, b2, a0, a1, a2] = [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al];
	else if (type === 'hp') [b0, b1, b2, a0, a1, a2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al];
	else if (type === 'bp') [b0, b1, b2, a0, a1, a2] = [al, 0, -al, 1 + al, -2 * c, 1 - al];
	else [b0, b1, b2, a0, a1, a2] = [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A];
	const y = new Float32Array(x.length);
	let x1 = 0,
		x2 = 0,
		y1 = 0,
		y2 = 0;
	for (let i = 0; i < x.length; i++) {
		const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
		x2 = x1;
		x1 = x[i];
		y2 = y1;
		y1 = v;
		y[i] = v;
	}
	return y;
};
const tone = (s, f, { type = 'sine', glide = null, vib = 0, vibF = 5, phase = 0 } = {}) => {
	const x = buf(s);
	let ph = phase;
	for (let i = 0; i < x.length; i++) {
		const t = i / SR;
		const fr = (glide ? glide(t) : f) * (1 + vib * Math.sin(2 * Math.PI * vibF * t));
		ph += (2 * Math.PI * fr) / SR;
		const p = ph / (2 * Math.PI);
		x[i] = type === 'sine' ? Math.sin(ph) : type === 'saw' ? 2 * (p - Math.floor(p + 0.5)) : Math.sign(Math.sin(ph)) * 0.6;
	}
	return x;
};
const mix = (...parts) => {
	const n = Math.max(...parts.map((p) => p.length));
	const y = new Float32Array(n);
	for (const p of parts) for (let i = 0; i < p.length; i++) y[i] += p[i];
	return y;
};
const gain = (x, g) => x.map((v) => v * g);
/** Living-room acoustics: short early reflections, slightly darker. */
const room = (x) => {
	const taps = [
		[0.011, 0.32],
		[0.017, 0.24],
		[0.023, 0.17],
		[0.031, 0.12],
		[0.047, 0.07],
	];
	const tail = Math.round(0.08 * SR);
	const y = new Float32Array(x.length + tail);
	y.set(x);
	const dark = biquad(x, 'lp', 4500);
	for (const [d, g] of taps) add(y, dark, d, g);
	return y;
};
/** Sound from the TV speakers: band-limited, small-speaker resonance, soft clip, no room detail. */
const tv = (x) => {
	let y = biquad(x, 'hp', 280, 0.8);
	y = biquad(y, 'lp', 3800, 0.8);
	y = biquad(y, 'peak', 1200, 1.2, 4);
	return y.map((v) => Math.tanh(v * 1.4) / 1.4);
};
const normalize = (x, peak = 0.89) => {
	let m = 0;
	for (const v of x) m = Math.max(m, Math.abs(v));
	return m > 0 ? fadeOut(x.map((v) => (v * peak) / m), 0.008) : x;
};
const write = (name, x, peak = 0.89) => {
	const y = normalize(x, peak);
	const data = Buffer.alloc(y.length * 2);
	for (let i = 0; i < y.length; i++) data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(y[i] * 32767))), i * 2);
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
	fs.writeFileSync(path.join(OUT, name), Buffer.concat([h, data]));
	made.push(`${name} ${(y.length / SR).toFixed(2)} s`);
};
const made = [];

/* Small building blocks */
const thump = (s, f0, f1, d, seed = 1) => mix(envAD(tone(s, f0, { glide: (t) => f1 + (f0 - f1) * Math.exp(-t / 0.05) }), 0.002, d), gain(envAD(biquad(noise(s, seed), 'lp', 400), 0.001, d * 0.6), 0.5));
const click = (s, f, d, seed = 1, g = 1) => gain(envAD(biquad(noise(s, seed), 'bp', f, 3), 0.0005, d), g);
const knock = (s, f, d) => envAD(mix(tone(s, f), gain(tone(s, f * 2.7), 0.4), gain(tone(s, f * 5.1), 0.15)), 0.001, d);
const swish = (s, f0, f1, seed, peakAt = 0.1) => {
	const x = noise(s, seed);
	const y = new Float32Array(x.length);
	// Sweep a band-pass by blocks.
	const blk = 256;
	for (let b = 0; b < x.length; b += blk) {
		const t = b / SR / s;
		const f = f0 + (f1 - f0) * t;
		const seg = biquad(x.slice(Math.max(0, b - 512), b + blk), 'bp', f, 1.4);
		for (let i = 0; i < blk && b + i < y.length; i++) y[b + i] = seg[seg.length - blk + i] ?? 0;
	}
	for (let i = 0; i < y.length; i++) {
		const t = i / SR;
		y[i] *= t < peakAt ? Math.pow(t / peakAt, 2) : Math.exp(-(t - peakAt) / (s * 0.3));
	}
	return y;
};

/* ---------------- Beds ---------------- */
SR = 22050;
{
	const s = 50.5;
	const n = biquad(biquad(noise(s, 11), 'lp', 380), 'hp', 40);
	const far = biquad(noise(s, 12), 'bp', 160, 0.6);
	for (let i = 0; i < far.length; i++) far[i] *= 0.4 + 0.6 * Math.pow(Math.max(0, Math.sin((i / SR) * 0.21)), 3);
	write('room_tone.wav', mix(n, gain(far, 0.5)), 0.4);
}
{
	// Cooking show: sizzle + crackle + light plucked music, out of the TV.
	const s = 9.6;
	const sz = biquad(noise(s, 21), 'bp', 4500, 0.9);
	const r = rng(22);
	const crack = buf(s);
	for (let k = 0; k < 160; k++) add(crack, click(0.02, 3000 + r() * 3000, 0.004, 100 + k), r() * s, 0.5 + r());
	const mus = buf(s);
	const notes = [392, 494, 587, 494, 440, 523, 659, 523];
	for (let k = 0; k < 38; k++) add(mus, envAD(mix(tone(0.5, notes[k % 8]), gain(tone(0.5, notes[k % 8] * 2), 0.3)), 0.004, 0.12), k * 0.25, 0.5);
	write('tv_cook.wav', tv(mix(gain(sz, 0.35), crack, gain(mus, 0.7))), 0.7);
}
{
	const s = 5.0;
	const x = buf(s);
	const chime = [1047, 1319, 1568, 2093];
	for (let k = 0; k < 18; k++) add(x, envAD(mix(tone(0.9, chime[k % 4]), gain(tone(0.9, chime[k % 4] * 2.01), 0.2)), 0.003, 0.35), k * 0.27, 0.5);
	add(x, envAD(mix(tone(s, 262), tone(s, 330), tone(s, 392)), 0.6, 3, 1), 0, 0.25);
	write('tv_phone.wav', tv(x), 0.7);
}
{
	// Car ad: engine idle → big rev at 1.17 s (nose bursts out at f455 = 35 frames after the bed starts), beat.
	const s = 8.0;
	const eng = tone(s, 60, { type: 'saw', glide: (t) => 55 + 95 * Math.exp(-Math.pow((t - 1.25) / 0.45, 2)) + 10 * Math.sin(t * 7) });
	const engF = biquad(eng, 'lp', 900);
	const kick = buf(s);
	for (let k = 0; k < 16; k++) add(kick, thump(0.25, 140, 50, 0.08, 30 + k), k * 0.5);
	write('tv_car.wav', tv(mix(gain(engF, 0.6), gain(biquad(noise(s, 31), 'bp', 700, 0.5), 0.1), gain(kick, 0.5))), 0.7);
}
{
	// Dinosaur show: birds, insects, far rumbles.
	const s = 15.0;
	const r = rng(41);
	const x = buf(s);
	for (let k = 0; k < 40; k++) {
		const f = 2200 + r() * 1800;
		add(x, envAD(tone(0.18, f, { glide: (t) => f * (1 + 0.3 * Math.sin(t * 60)) }), 0.01, 0.05), r() * s, 0.25);
	}
	const ins = biquad(noise(s, 42), 'bp', 5200, 4);
	for (let i = 0; i < ins.length; i++) ins[i] *= 0.5 + 0.5 * Math.sin((i / SR) * 2 * Math.PI * 9);
	add(x, ins, 0, 0.15);
	add(x, envAD(biquad(noise(s, 43), 'lp', 140), 1.5, 4, 3), 2, 0.6);
	write('tv_dino.wav', tv(x), 0.6);
}
{
	const s = 2.9;
	// Tyres rolling on wood: low rumble + plank seams + tread hiss (room).
	const rum = biquad(noise(s, 51), 'lp', 260);
	const seams = buf(s);
	for (let k = 0; k < 32; k++) add(seams, thump(0.08, 110, 70, 0.025, 60 + k), k * 0.09, 0.35);
	const hiss = biquad(noise(s, 52), 'bp', 1800, 0.7);
	write('tire_roll.wav', room(mix(rum, seams, gain(hiss, 0.12))), 0.8);
}
{
	const s = 4.8;
	const rum = biquad(noise(s, 56), 'lp', 220);
	const r = rng(57);
	const sq = buf(s);
	for (let k = 0; k < 6; k++) add(sq, envAD(tone(0.3, 700 + r() * 300, { vib: 0.02, vibF: 23 }), 0.03, 0.1), 0.4 + k * 0.75, 0.2);
	write('car_drag_low.wav', room(mix(rum, sq)), 0.6);
}

/* ---------------- Events (44.1 kHz) ---------------- */
SR = 44100;
write('portal_touch.wav', mix(envAD(tone(0.9, 600, { glide: (t) => 520 + 260 * Math.sin(t * 9), vib: 0.04, vibF: 11 }), 0.005, 0.25), gain(swish(0.6, 3000, 900, 71, 0.04), 0.6), gain(envAD(tone(0.9, 1240), 0.02, 0.4), 0.15)));
write('portal_out.wav', mix(envAD(tone(0.45, 900, { glide: (t) => 300 + 600 * Math.exp(-t / 0.05) }), 0.001, 0.09), click(0.05, 2500, 0.006, 72, 0.8)));
write('portal_stretch.wav', mix(envAD(tone(1.4, 220, { glide: (t) => 180 + 420 * Math.min(1, t / 0.5) + 30 * Math.sin(t * 40), vib: 0.03, vibF: 7 }), 0.02, 0.5), tv(gain(biquad(tone(1.4, 70, { type: 'saw', glide: (t) => 70 + 120 * Math.exp(-Math.pow((t - 0.3) / 0.25, 2)) }), 'lp', 900), 0.8)), gain(swish(1.0, 600, 3000, 73, 0.2), 0.4)));
write('portal_suck.wav', mix(gain(swish(0.8, 4000, 300, 74, 0.6), 1), envAD(tone(0.8, 160, { glide: (t) => 160 - 90 * t }), 0.3, 0.3)));
write('portal_close.wav', mix(envAD(tone(0.9, 700, { glide: (t) => 700 * Math.exp(-t / 0.12) + 90 }), 0.002, 0.18), thump(0.5, 120, 45, 0.12, 75), gain(envAD(tone(0.9, 2600, { vib: 0.05, vibF: 13 }), 0.05, 0.25), 0.15)));
{
	// Crispy chicken skin under fingers (inside the TV → tv()).
	const x = buf(0.36);
	const r = rng(81);
	for (let k = 0; k < 26; k++) add(x, click(0.015, 2500 + r() * 3500, 0.003, 200 + k), Math.pow(r(), 1.5) * 0.3, 0.4 + r() * 0.8);
	write('chicken_grip.wav', tv(x));
}
write('carton_grip.wav', tv(mix(click(0.12, 2200, 0.012, 82), gain(knock(0.2, 210, 0.03), 0.5))));
{
	const s = 0.55;
	const x = biquad(noise(s, 83), 'bp', 1800, 0.8);
	const r = rng(84);
	for (let i = 0; i < x.length; i++) x[i] *= (0.6 + 0.4 * r()) * Math.sin(Math.PI * (i / x.length));
	write('carton_slide.wav', room(x));
}
{
	const x = mix(thump(0.4, 130, 70, 0.07, 85), gain(envAD(biquad(noise(0.4, 86), 'bp', 900, 0.6), 0.001, 0.05), 0.7));
	const r = rng(87);
	for (let k = 0; k < 5; k++) add(x, click(0.02, 3500, 0.003, 300 + k), 0.03 + r() * 0.08, 0.25);
	write('carton_drop.wav', room(x));
}
write('whoosh_small.wav', room(swish(0.45, 500, 2200, 91, 0.1)));
write('soft_land.wav', room(mix(envAD(biquad(noise(0.3, 92), 'lp', 600), 0.001, 0.04), gain(thump(0.3, 90, 60, 0.05, 93), 0.5))));
write('remote_click.wav', room(mix(click(0.05, 3200, 0.004, 94), add(buf(0.06), click(0.04, 2600, 0.004, 95, 0.7), 0.016))));
write('remote_snatch.wav', room(mix(swish(0.4, 700, 2600, 96, 0.07), add(buf(0.5), mix(click(0.04, 2800, 0.005, 97), click(0.04, 3400, 0.004, 98, 0.6)), 0.07, 0.8))));
write('channel_zap.wav', tv(mix(envAD(noise(0.3, 99), 0.002, 0.06), envAD(tone(0.3, 1500, { glide: (t) => 1500 - 2000 * t }), 0.002, 0.08))));
for (const [k, f] of [
	[1, 120],
	[2, 105],
	[3, 132],
])
	write(`step_wood_${k}.wav`, room(mix(thump(0.25, f, f * 0.6, 0.035, 100 + k), gain(knock(0.2, 760 + k * 40, 0.015), 0.35))));
for (const k of [1, 2]) write(`step_heel_${k}.wav`, room(mix(click(0.08, 2100 + k * 200, 0.01, 110 + k), gain(thump(0.2, 140, 90, 0.03, 112 + k), 0.6))));
write('metal_palm.wav', room(mix(envAD(biquad(noise(0.4, 120), 'lp', 1800), 0.001, 0.02), gain(envAD(mix(tone(0.4, 1130), tone(0.4, 2710), tone(0.4, 4290)), 0.001, 0.09), 0.25))));
write('bumper_fabric.wav', room(mix(thump(0.9, 75, 38, 0.18, 121), gain(envAD(biquad(noise(0.9, 122), 'lp', 900), 0.002, 0.12), 0.8), gain(envAD(biquad(noise(0.9, 123), 'bp', 2600, 1.2), 0.001, 0.03), 0.4), add(buf(0.9), gain(envAD(biquad(noise(0.5, 124), 'bp', 1200, 0.7), 0.05, 0.15), 0.25), 0.08))));
{
	// Wooden frame cracking: sharp break + splintering crackle + groan.
	const x = buf(0.9);
	add(x, envAD(biquad(noise(0.2, 131), 'hp', 900), 0.0005, 0.03), 0, 1.2);
	const r = rng(132);
	for (let k = 0; k < 24; k++) add(x, click(0.03, 1200 + r() * 2500, 0.006, 400 + k), 0.02 + Math.pow(r(), 2) * 0.4, 0.3 + r() * 0.5);
	add(x, envAD(biquad(tone(0.8, 170, { type: 'saw', glide: (t) => 190 - 70 * t, vib: 0.06, vibF: 17 }), 'lp', 900), 0.02, 0.25), 0.05, 0.35);
	add(x, thump(0.5, 90, 50, 0.08, 133), 0, 0.6);
	write('sofa_crack.wav', room(x));
}
for (const [k, f] of [
	[1, 640],
	[2, 860],
	[3, 1120],
])
	write(`debris_wood_${k}.wav`, room(mix(knock(0.25, f, 0.03), click(0.03, f * 3, 0.004, 140 + k, 0.5))));
write('debris_foam.wav', room(envAD(biquad(noise(0.2, 150), 'lp', 500), 0.002, 0.03)));
write('remote_hit_1.wav', room(mix(click(0.06, 2400, 0.006, 151), gain(knock(0.25, 420, 0.025), 0.6))));
write('remote_hit_2.wav', room(mix(click(0.05, 2700, 0.005, 152, 0.7), gain(knock(0.2, 470, 0.018), 0.4))));
{
	const s = 1.6;
	const br = biquad(noise(s, 160), 'lp', 420);
	for (let i = 0; i < br.length; i++) {
		const t = i / SR;
		br[i] *= Math.sin(Math.PI * Math.min(1, t / s)) * (0.6 + 0.4 * Math.sin(t * 20));
	}
	write('trex_breath.wav', tv(mix(br, gain(envAD(biquad(tone(s, 72, { type: 'saw', vib: 0.08, vibF: 9 }), 'lp', 500), 0.4, 0.5), 0.35))));
}
{
	// Bite through the open portal: two jaw clicks, metal crunch, growl punch.
	const x = buf(0.9);
	add(x, mix(click(0.05, 1800, 0.006, 171), knock(0.1, 260, 0.02)), 0, 1);
	add(x, mix(click(0.05, 1500, 0.006, 172), knock(0.1, 230, 0.02)), 0.03, 0.8);
	add(x, mix(envAD(biquad(noise(0.5, 173), 'bp', 2400, 0.8), 0.001, 0.08), gain(envAD(mix(tone(0.5, 870), tone(0.5, 1930), tone(0.5, 3110)), 0.001, 0.12), 0.35)), 0.01, 0.9);
	add(x, tv(gain(envAD(biquad(tone(0.6, 80, { type: 'saw', vib: 0.1, vibF: 11 }), 'lp', 600), 0.01, 0.2), 1)), 0.0, 0.6);
	write('trex_bite.wav', room(x));
}
write('metal_bend.wav', room(mix(envAD(tone(0.7, 520, { glide: (t) => 520 - 260 * t, vib: 0.05, vibF: 31 }), 0.02, 0.25), gain(envAD(tone(0.7, 1390, { glide: (t) => 1390 - 500 * t, vib: 0.04, vibF: 27 }), 0.02, 0.18), 0.5), gain(envAD(biquad(noise(0.7, 180), 'bp', 2000, 1.5), 0.01, 0.15), 0.3))));
write('car_drag.wav', room(mix(envAD(tone(1.3, 920, { vib: 0.025, vibF: 19 }), 0.04, 0.6, 0.4), gain(envAD(biquad(noise(1.3, 190), 'bp', 1300, 0.7), 0.02, 0.5, 0.4), 0.8), gain(biquad(noise(1.3, 191), 'lp', 200), 0.6))));
write('trex_growl.wav', tv(mix(envAD(biquad(tone(0.9, 66, { type: 'saw', glide: (t) => 66 + 20 * Math.sin(t * 9), vib: 0.12, vibF: 13 }), 'lp', 700), 0.05, 0.3), gain(envAD(biquad(noise(0.9, 200), 'lp', 900), 0.05, 0.3), 0.4))));
write('cloth_grab.wav', room(envAD(biquad(noise(0.3, 210), 'bp', 2400, 0.6), 0.002, 0.06)));
write('count_beep.wav', envAD(tone(0.18, 880), 0.003, 0.06, 0.05));
write('count_beep_last.wav', envAD(mix(tone(0.3, 1320), gain(tone(0.3, 1980), 0.3)), 0.003, 0.12, 0.08));
write('shoe_scuff.wav', room(mix(envAD(tone(0.35, 1100, { glide: (t) => 1100 + 500 * t, vib: 0.03, vibF: 29 }), 0.01, 0.1), gain(envAD(biquad(noise(0.35, 220), 'bp', 1600, 0.8), 0.005, 0.1), 0.7))));
write('door_open.wav', room(mix(click(0.08, 2600, 0.008, 230), add(buf(1.0), envAD(tone(0.8, 320, { glide: (t) => 300 + 220 * t, vib: 0.08, vibF: 37 }), 0.05, 0.3, 0.2), 0.1, 0.3))));

console.log(`[make-sfx-tv] ${made.length} files → public/sfx/`);
for (const m of made) console.log(`  · ${m}`);
