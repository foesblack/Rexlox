import type { Pose } from '../master';

/**
 * Episode poses, written only with the master rig's Pose values (the rig
 * clamps them to its safe limits, so the blocky body never tears).
 * Angles: 0 = arm hanging down; armRight + = up on the image left side,
 * armLeft − = up on the image right side.
 *
 * Smooth-motion rule (SCENE_STYLE.md §0.13):
 * - no oscillation faster than ~8 frames per cycle (no jitter); shaking
 *   is a slow tremble, emotion comes from pose + face + FX;
 * - every move is eased (sine / cubic curves), never a linear snap;
 * - "static" poses still breathe (slow arm/head sway), nothing freezes;
 * - switching poses inside one cut: use seq() (eased cross-fade), not a
 *   frame condition. The Actor also time-filters every pose.
 */
export type PoseFn = (frame: number, base: Pose) => Partial<Pose>;

const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Ease in-out (cubic), 0..1 → 0..1. */
const ease = (t: number) => {
	const x = clamp01(t);
	return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** Smooth hop curve 0..1..0 over one period (rounded at the top AND soft at the landing). */
const hop = (f: number, period: number, phase = 0) => {
	const t = ((((f + phase) % period) + period) % period) / period;
	return Math.pow(Math.sin(t * Math.PI), 1.4);
};

/** Slow breathing sway that keeps "held" poses alive. */
const breathe = (f: number, amount = 1) => ({
	arm: sin(f, 46) * 3 * amount,
	head: sin(f, 62, 0.8) * 1.6 * amount,
});

/**
 * Pose sequence inside one cut: [[startFrame, pose], ...] with an eased
 * cross-fade of `blend` frames at every change (no snapping).
 */
export const seq =
	(keys: [frame: number, pose: PoseFn][], blend = 10): PoseFn =>
	(f, base) => {
		const sorted = [...keys].sort((a, b) => a[0] - b[0]);
		let k = 0;
		for (let i = 0; i < sorted.length; i++) if (sorted[i][0] <= f) k = i;
		const cur = { ...base, ...sorted[k][1](f, base) };
		if (k === 0) return cur;
		const t = ease((f - sorted[k][0]) / blend);
		if (t >= 1) return cur;
		const prev = { ...base, ...sorted[k - 1][1](f, base) };
		const out: Partial<Pose> = {};
		for (const key of Object.keys(cur) as (keyof Pose)[]) out[key] = prev[key] + (cur[key] - prev[key]) * t;
		return out;
	};

/** Both arms up, waving softly (cheering / playing). */
export const cheer: PoseFn = (f) => ({
	armRight: 140 + sin(f, 18) * 14,
	armLeft: -140 + sin(f, 18, 1.4) * 14,
	headRotate: sin(f, 26) * 5,
	bodyY: -hop(f, 18) * 10,
});

/** Jumping in place (soft take-off and landing). */
export const jump =
	(height = 60, period = 18, phase = 0): PoseFn =>
	(f) => {
		const h = hop(f, period, phase);
		return {
			bodyY: -h * height,
			armRight: 110 + h * 30,
			armLeft: -110 - h * 30,
		};
	};

/** Point toward the image right with the character's left arm. */
export const pointRight: PoseFn = (f) => {
	const b = breathe(f);
	return { armLeft: -95 + sin(f, 30) * 4, armRight: 8 + b.arm, headRotate: 3 + b.head };
};

/** Point toward the image left with the character's right arm. */
export const pointLeft: PoseFn = (f) => {
	const b = breathe(f);
	return { armRight: 95 + sin(f, 30) * 4, armLeft: -8 - b.arm, headRotate: -3 + b.head };
};

/** Shaking a raised fist (scolding) — a slow, firm shake. */
export const scold: PoseFn = (f) => ({ armLeft: -148 + sin(f, 10) * 10, headRotate: sin(f, 10) * 3 });

/** Hands up in shock: a slow tremble, not a jitter. */
export const shock: PoseFn = (f) => ({
	armRight: 120 + sin(f, 14) * 6,
	armLeft: -120 - sin(f, 14, 0.6) * 6,
	torsoY: -4 + sin(f, 20) * 1.5,
	headY: -4,
	headRotate: sin(f, 24) * 2,
});

/** Shrug / confused: both arms out sideways, slow head tilt. */
export const shrug: PoseFn = (f) => ({
	armRight: 60 + sin(f, 40) * 5,
	armLeft: -60 - sin(f, 40, 0.5) * 5,
	headRotate: 6 + sin(f, 34) * 3,
	torsoY: sin(f, 40) * 1.5,
});

/** Belly laugh: rhythmic bounce of the upper body (≈ 3 laughs per second at most). */
export const laugh: PoseFn = (f) => ({
	torsoY: -3 + sin(f, 9) * 4,
	headRotate: sin(f, 18) * 6,
	armRight: 22 + sin(f, 9) * 7,
	armLeft: -22 - sin(f, 9) * 7,
});

/** Front-view push-up stand-in: squat bob with arms forward-out (side view is not defined yet). */
export const pushup: PoseFn = (f) => {
	const d = (1 - Math.cos((f / 16) * Math.PI * 2)) / 2;
	return { bodyY: d * 70, torsoY: 4 * d, armRight: 80, armLeft: -80, headY: 3 * d };
};

/** Sitting down behind a desk: the whole body drops. */
export const sit =
	(amount: number): PoseFn =>
	() => ({ bodyY: 160 * amount });

/** Holding something out with both hands. */
export const give: PoseFn = (f) => {
	const b = breathe(f);
	return { armRight: 70 + b.arm, armLeft: -70 - b.arm, headRotate: b.head };
};

/** Friendly wave with the character's left arm (image right). */
export const wave: PoseFn = (f) => ({ armLeft: -128 + sin(f, 20) * 18, armRight: 6 + breathe(f).arm, headRotate: -3 + sin(f, 40) * 2 });

/* ---------- EP007 gestures ---------- */

/**
 * Hammering: the chosen arm ('right' = character's right arm, image left)
 * lifts with an eased wind-up and accelerates down into the strike every
 * `period` frames. Use with <Actor hold="hammer" holdArm={arm} />.
 * hammerHits() gives the landing frames.
 */
export const hammer =
	(period = 14, phase = 0, arm: 'right' | 'left' = 'right'): PoseFn =>
	(f) => {
		const t = ((((f + phase) % period) + period) % period) / period;
		// Strike 0 → 0.25 (accelerating down, ease-in), lift 0.25 → 1 (ease in-out).
		const lift = t < 0.25 ? 1 - Math.pow(t / 0.25, 2) : ease((t - 0.25) / 0.75);
		const swing = 40 + lift * 105;
		const dir = arm === 'right' ? 1 : -1;
		const recoil = 1 - lift;
		return {
			armRight: arm === 'right' ? swing : 18 + breathe(f).arm,
			armLeft: arm === 'left' ? -swing : -18 - breathe(f).arm,
			torsoY: -2 + recoil * 4,
			headRotate: dir * (-2 + recoil * 3),
			headY: recoil * 2,
		};
	};

/** Local frames (from 0) at which a hammer() pose lands, within `len` frames. */
export const hammerHits = (len: number, period = 14, phase = 0) => {
	const out: number[] = [];
	for (let f = 0; f < len; f++) if ((((f + phase) % period) + period) % period === Math.round(period * 0.25)) out.push(f);
	return out;
};

/** Building: arms alternate reaching up to place blocks, small soft body bounce. */
export const build: PoseFn = (f) => {
	const r = (1 - Math.cos((f / 24) * Math.PI * 2)) / 2; // right arm up 0..1
	const l = (1 - Math.cos((f / 24) * Math.PI * 2 + Math.PI)) / 2; // left arm, opposite phase
	return {
		armRight: 70 + r * 65,
		armLeft: -70 - l * 65,
		bodyY: -hop(f, 12) * 10,
		headRotate: sin(f, 24) * 4,
	};
};

/** Head turn (front view only: tilt + lean toward a side, side views are not defined). Eased over 12 frames. */
export const headTurn =
	(dir: 1 | -1 = 1, at = 0): PoseFn =>
	(f) => {
		const p = ease((f - at) / 12);
		return { headRotate: 8 * dir * p, bodyX: 10 * dir * p };
	};

/** Body bounce: happy bouncing in place (soft landings). */
export const bounce =
	(height = 30, period = 12): PoseFn =>
	(f) => {
		const h = hop(f, period * 2);
		return {
			bodyY: -h * height,
			torsoY: -2 + (1 - h) * 2,
			armRight: 25 + h * 30,
			armLeft: -25 - h * 30,
		};
	};

/** Angry: fists down and out, a firm slow shake (no jitter). */
export const angry: PoseFn = (f) => ({
	armRight: 28 + sin(f, 12) * 6,
	armLeft: -28 - sin(f, 12) * 6,
	torsoY: -3 + sin(f, 12) * 1.2,
	headRotate: sin(f, 12) * 2.5,
});

/** Angry pointing up (at the leaking roof) with the character's left arm. */
export const pointUp: PoseFn = (f) => ({ armLeft: -158 + sin(f, 16) * 5, armRight: 22 + sin(f, 12) * 6, headRotate: -4 + sin(f, 24) * 1.5 });

/** Proud: arms out a little, chest up, slow breathing. */
export const proud: PoseFn = (f) => {
	const b = breathe(f);
	return { armRight: 35 + b.arm, armLeft: -35 - b.arm, torsoY: -4 + sin(f, 46) * 1.5, headRotate: sin(f, 40) * 2 };
};

/** Holding a small device at the lap with both hands (ending punchline only). */
export const playDevice: PoseFn = (f) => ({ armRight: 38 + sin(f, 20) * 2, armLeft: -38 - sin(f, 20, 1) * 2, headRotate: -3 + sin(f, 50) * 1.5, headY: 2 });

/** Presenting something (palm-up offer) with the character's left arm. */
export const offer: PoseFn = (f) => {
	const b = breathe(f);
	return { armLeft: -75 + sin(f, 36) * 4, armRight: 10 + b.arm, headRotate: 3 + b.head };
};
