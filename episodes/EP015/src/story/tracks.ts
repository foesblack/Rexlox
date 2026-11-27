/** Small deterministic animation helpers in GLOBAL frames (EP015 story modules are pure). */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (t: number) => {
	const x = clamp01(t);
	return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t: number) => Math.pow(clamp01(t), 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Eased 0 → 1 between frames a and b. */
export const rampF = (g: number, a: number, b: number) => ease((g - a) / Math.max(1, b - a));
export const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);

/** Piecewise track of numbers with an eased (cubic in-out) blend between keys; clamps outside. */
export const track = (keys: [number, number][], g: number, curve: (t: number) => number = ease) => {
	if (g <= keys[0][0]) return keys[0][1];
	for (let i = 0; i < keys.length - 1; i++) {
		const [f0, v0] = keys[i];
		const [f1, v1] = keys[i + 1];
		if (g < f1) return lerp(v0, v1, curve((g - f0) / Math.max(1e-6, f1 - f0)));
	}
	return keys[keys.length - 1][1];
};

/**
 * Walking curve: trapezoidal speed (accelerate over the first 18 %, steady,
 * slow down over the last 18 %) — peak speed only 1.22 × the average, unlike a
 * cubic ease (3 ×). Used for every body position.
 */
export const walkCurve = (t: number) => {
	const x = clamp01(t);
	const a = 0.18;
	const vmax = 1 / (1 - a);
	if (x < a) return (vmax * x * x) / (2 * a);
	if (x > 1 - a) return 1 - (vmax * (1 - x) * (1 - x)) / (2 * a);
	return vmax * (x - a / 2);
};

/** Piecewise track of 2D points [frame, x, z]. */
export const track2 = (keys: [number, number, number][], g: number, curve: (t: number) => number = walkCurve) => ({
	x: track(
		keys.map((k) => [k[0], k[1]]),
		g,
		curve,
	),
	z: track(
		keys.map((k) => [k[0], k[2]]),
		g,
		curve,
	),
});

/** True while frame g is inside one of the key intervals where the position changes (walking). */
export const moving = (keys: [number, number, number][], g: number) => {
	for (let i = 0; i < keys.length - 1; i++) {
		const [f0, x0, z0] = keys[i];
		const [f1, x1, z1] = keys[i + 1];
		if (g >= f0 && g < f1 && Math.hypot(x1 - x0, z1 - z0) > 4) return true;
	}
	return false;
};

/** Keyed value (step, no blend): latest key ≤ g. */
export const step = <T,>(keys: [number, T][], g: number): T => {
	let v = keys[0][1];
	for (const [f, k] of keys) if (f <= g) v = k;
	return v;
};

/**
 * Ballistic drop with bounces onto a floor at height `floorY`: y(t) for a body
 * released at frame f0 from height y0 with upward speed v0 (cm/s), restitution e.
 * Returns the height and the list of contact frames (for SFX and support checks).
 */
export const bounce = (g: number, f0: number, y0: number, floorY: number, e = 0.3, v0 = 0, maxBounces = 3) => {
	const G = 981;
	const contacts: number[] = [];
	let t0 = f0 / 30;
	let y = y0;
	let v = v0;
	const tg = g / 30;
	for (let k = 0; k <= maxBounces; k++) {
		// Time to hit the floor from (y, v): y + v t − G t² / 2 = floorY.
		const a = -G / 2;
		const disc = v * v - 4 * a * (y - floorY);
		const t = (-v - Math.sqrt(Math.max(0, disc))) / (2 * a);
		const tHit = t0 + t;
		contacts.push(Math.round(tHit * 30));
		if (tg < tHit) {
			const dt = tg - t0;
			return { y: y + v * dt - (G * dt * dt) / 2, contacts, resting: false };
		}
		const vHit = v - G * t;
		v = -vHit * e;
		y = floorY;
		t0 = tHit;
		if (v < 40) break;
	}
	return { y: floorY, contacts, resting: true };
};
