/**
 * Pure, frame-based helpers (no wall clock, no randomness). Every value in the
 * film is a function of the frame number only.
 */
export type V3 = [number, number, number];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (v: number) => {
	const t = clamp(v);
	return t * t * (3 - 2 * t);
};
export const easeOut = (v: number) => 1 - (1 - clamp(v)) ** 2;
export const easeIn = (v: number) => clamp(v) ** 2;
/** Ease out with a small overshoot (snappy accents). */
export const backOut = (v: number, k = 1.5) => {
	const t = clamp(v) - 1;
	return 1 + t * t * ((k + 1) * t + k);
};
/** 0 → 1 over frames [a, b] (smoothstep). */
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1e-6, b - a));
/** Window 0 → 1 → 0: rises over [a, a+i], holds, falls over [b-o, b]. */
export const win = (f: number, a: number, b: number, i = 6, o = 6) => Math.min(ramp(f, a, a + i), 1 - ramp(f, b - o, b));
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const dist3 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Quadratic Bézier point. */
export const bez3 = (a: V3, c: V3, b: V3, t: number): V3 => {
	const u = 1 - t;
	return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * a[2] + 2 * u * t * c[2] + t * t * b[2]];
};

/**
 * Scalar key track: [frame, value] sorted. Holds before the first and after
 * the last key; smoothstep between keys (ease in/out on every move).
 */
export const track = (keys: [number, number][], f: number, ease: (v: number) => number = smooth): number => {
	if (f <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		const [k1, v1] = keys[i];
		if (f < k1) {
			const [k0, v0] = keys[i - 1];
			return lerp(v0, v1, ease((f - k0) / Math.max(1e-6, k1 - k0)));
		}
	}
	return keys[keys.length - 1][1];
};

/**
 * Record key track (partial objects). Each field interpolates between the
 * nearest keys that define it; fields no key defines fall back to `base`.
 */
export const recordTrack = <T extends Record<string, number>>(keys: [number, Partial<T>][], f: number, base: T): T => {
	const out = { ...base };
	for (const field of Object.keys(base) as (keyof T)[]) {
		let k0 = -1;
		let k1 = -1;
		for (let i = 0; i < keys.length; i++) {
			if (keys[i][1][field] === undefined) continue;
			if (keys[i][0] <= f) k0 = i;
			else {
				k1 = i;
				break;
			}
		}
		if (k0 < 0 && k1 < 0) continue;
		if (k0 < 0) {
			// a field first set later in the film starts from the base and eases in over the 12 frames before its key
			const kf = keys[k1][0];
			out[field] = lerp(base[field] as number, keys[k1][1][field] as number, smooth((f - (kf - 12)) / 12)) as T[keyof T];
		}
		else if (k1 < 0) out[field] = keys[k0][1][field] as T[keyof T];
		else {
			const a = keys[k0];
			const b = keys[k1];
			out[field] = lerp(a[1][field] as number, b[1][field] as number, smooth((f - a[0]) / (b[0] - a[0]))) as T[keyof T];
		}
	}
	return out;
};

/** Stepped (non-interpolated) label track: the value of the last key at or before f. */
export const stepTrack = <T>(keys: [number, T][], f: number): T => {
	let v = keys[0][1];
	for (const [k, x] of keys) if (k <= f) v = x;
	return v;
};
