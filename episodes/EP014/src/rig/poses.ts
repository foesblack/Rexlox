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

/* ---------- EP008 gestures (all smooth, SCENE_STYLE.md §0.13) ---------- */

/**
 * Button pressing: the chosen arm lifts with an eased wind-up, then pushes
 * straight down onto a button in front of the character, the body dips on
 * contact and bounces back. One press every `period` frames, starting at
 * `phase`. pressHits() gives the contact frames (for TING!, SFX, shake).
 * 'both' presses with both arms (a big press).
 */
export const press =
	(period = 24, phase = 0, arm: 'right' | 'left' | 'both' = 'right'): PoseFn =>
	(f) => {
		const t = ((((f - phase) % period) + period) % period) / period;
		// 0 → 0.55 wind-up (arm rises, ease in-out), 0.55 → 0.7 push down (ease-in), 0.7 → 1 settle.
		const up = t < 0.55 ? ease(t / 0.55) : t < 0.7 ? 1 - Math.pow((t - 0.55) / 0.15, 2) : 0;
		const dip = t >= 0.7 ? Math.sin(((t - 0.7) / 0.3) * Math.PI) * (1 - (t - 0.7) / 0.3) : 0;
		const a = 30 + up * 95;
		const idle = 14 + breathe(f).arm;
		return {
			armRight: arm === 'left' ? idle : a,
			armLeft: arm === 'right' ? -idle : -a,
			bodyY: dip * 16,
			torsoY: -2 + dip * 6 - up * 2,
			headY: dip * 4,
			headRotate: (arm === 'left' ? -1 : 1) * (up * 3 - dip * 2),
		};
	};

/** Local frames (from 0) where a press() pose touches the button, within `len` frames. */
export const pressHits = (len: number, period = 24, phase = 0) => {
	const out: number[] = [];
	const contact = Math.round(period * 0.7);
	for (let f = 0; f < len; f++) if ((((f - phase) % period) + period) % period === contact) out.push(f);
	return out;
};

/** Running (use with anim="run"): arms pump opposite to the legs, body leans and bobs, legs lift higher. */
export const run: PoseFn = (f, base) => ({
	armRight: 40 + sin(f, 15) * 45,
	armLeft: -40 + sin(f, 15) * 45,
	torsoY: -3 - Math.abs(sin(f, 15)) * 4,
	bodyY: -hop(f, 7.5) * 12,
	headRotate: 4 + sin(f, 15) * 3,
	legRightLift: base.legRightLift * 1.6,
	legLeftLift: base.legLeftLift * 1.6,
});

/** Panicked running (anim="run"): both arms flailing up, wobbling head. */
export const panicRun: PoseFn = (f, base) => ({
	armRight: 130 + sin(f, 8) * 22,
	armLeft: -130 + sin(f, 8, 1.2) * 22,
	torsoY: -4,
	bodyY: -hop(f, 7.5) * 14,
	headRotate: sin(f, 12) * 7,
	legRightLift: base.legRightLift * 1.7,
	legLeftLift: base.legLeftLift * 1.7,
});

/** Sneaking (anim="walk", animSpeed≈0.55): crouched, arms raised in front like tiptoeing, slow look-around. */
export const sneak: PoseFn = (f) => ({
	armRight: 70 + sin(f, 36) * 8,
	armLeft: -70 + sin(f, 36, 0.8) * 8,
	torsoY: 6 + sin(f, 36) * 2,
	bodyY: 14 - hop(f, 36) * 6,
	headRotate: sin(f, 60) * 8,
	headY: 4,
});

/** Whispering: one hand at the mouth side, head leaning in. */
export const whisper: PoseFn = (f) => ({
	armLeft: -150 + sin(f, 40) * 3,
	armRight: 12 + breathe(f).arm,
	headRotate: -7 + sin(f, 50) * 1.5,
	bodyX: -6,
	torsoY: 2,
});

/** Celebrating: jumping with both arms up (soft landings). */
export const celebrate =
	(height = 50, period = 20): PoseFn =>
	(f) => {
		const h = hop(f, period);
		return {
			bodyY: -h * height,
			armRight: 125 + h * 30 + sin(f, period, 0.4) * 6,
			armLeft: -125 - h * 30 - sin(f, period, 0.4) * 6,
			headRotate: sin(f, period * 2) * 5,
			torsoY: -2 - h * 2,
		};
	};

/** Nudged aside (Rexlox gets pushed by Ayah): eased slide + stumble starting at `at`. */
export const nudged =
	(dx = -140, at = 0): PoseFn =>
	(f) => {
		const p = ease((f - at) / 12);
		const wob = f > at ? Math.sin(((f - at) / 16) * Math.PI * 2) * Math.max(0, 1 - (f - at) / 28) : 0;
		return { bodyX: dx * p, headRotate: -8 * p + wob * 6, armRight: 40 + wob * 20, armLeft: -40 + wob * 20 };
	};

/**
 * One single press landing exactly at local frame `at` (contact), with an
 * eased cross-fade from/to the `rest` pose. Pair with pressHits / buttonPress.
 */
export const pressOnce =
	(at: number, period = 24, arm: 'right' | 'left' | 'both' = 'left', rest: PoseFn = proud): PoseFn =>
	(f, base) => {
		const start = at - Math.round(period * 0.7);
		return seq(
			[
				[-9999, rest],
				[start, press(period, start, arm)],
				[start + period, rest],
			],
			6,
		)(f, base);
	};

/* ---------- EP009 gestures (smooth, SCENE_STYLE.md §0.13) ---------- */

/** Driving: both hands on the wheel in front, small steering sway and road bumps. */
export const drive: PoseFn = (f) => ({
	armRight: 62 + sin(f, 30) * 6,
	armLeft: -62 + sin(f, 30) * 6,
	torsoY: -1 + sin(f, 9) * 1.2,
	headRotate: sin(f, 30) * 3,
});

/** Holding something up high beside the head with the character's left arm (image right): showing off. Use hold=… holdArm="left". */
export const holdUp: PoseFn = (f) => ({
	armLeft: -150 + sin(f, 30) * 4,
	armRight: 20 + breathe(f).arm,
	headRotate: -4 + sin(f, 40) * 2,
	torsoY: -3,
});

/** Showing an ID card forward at chest/face height with the left arm (image right). Use hold="card" holdArm="left". */
export const showCard: PoseFn = (f) => ({
	armLeft: -112 + sin(f, 36) * 3,
	armRight: 26 + breathe(f).arm,
	headRotate: 4 + sin(f, 50) * 1.5,
	torsoY: -4,
});

/** Announcing: both arms up and out, chest proud, small bounce on the words. */
export const announce: PoseFn = (f) => ({
	armRight: 130 + sin(f, 16) * 10,
	armLeft: -130 - sin(f, 16, 0.5) * 10,
	torsoY: -4,
	bodyY: -Math.abs(sin(f, 32)) * 8,
	headRotate: sin(f, 24) * 3,
});

/** Protesting: both arms forward-out pleading, leaning in. */
export const protest: PoseFn = (f) => ({
	armRight: 78 + sin(f, 12) * 8,
	armLeft: -78 - sin(f, 12, 0.6) * 8,
	torsoY: -2,
	headRotate: sin(f, 18) * 4,
	bodyX: 6,
});

/** Smug finger wag ("Eits!"): left arm raised, waving slowly side to side; head tilted. */
export const fingerWag: PoseFn = (f) => ({
	armLeft: -140 + sin(f, 14) * 12,
	armRight: 24 + breathe(f).arm,
	headRotate: 6 + sin(f, 28) * 2,
	torsoY: -3,
});

/** Hands on the head in panic (both arms up near the head), trembling slowly. */
export const panicHead: PoseFn = (f) => ({
	armRight: 152 + sin(f, 12) * 4,
	armLeft: -152 - sin(f, 12, 0.7) * 4,
	torsoY: -2 + sin(f, 16) * 1.5,
	headRotate: sin(f, 14) * 4,
});

/** Slumped / disappointed: shoulders down, head low, arms hanging. */
export const slump: PoseFn = (f) => ({
	armRight: 6,
	armLeft: -6,
	torsoY: 4,
	headY: 4,
	headRotate: -5 + sin(f, 60) * 1.5,
});

/** Talking with alternating arm gestures (explaining / bragging). */
export const gesture: PoseFn = (f) => ({
	armRight: 40 + Math.max(0, sin(f, 26)) * 40,
	armLeft: -40 - Math.max(0, sin(f, 26, Math.PI)) * 40,
	headRotate: sin(f, 26) * 4,
	torsoY: -1,
});

/** Pointing forward/down firmly (commanding "DUDUK!"): left arm down-forward, a firm slow beat. */
export const command: PoseFn = (f) => ({
	armLeft: -95 + sin(f, 12) * 6,
	armRight: 30 + breathe(f).arm,
	torsoY: -4,
	headRotate: 3 + sin(f, 24) * 2,
});

/* ---------- EP011 gestures ---------- */

/** Crying with both hands at the face (rubbing the eyes), shoulders shaking slowly. */
export const cryHands: PoseFn = (f) => ({
	armRight: 148 + sin(f, 14) * 6,
	armLeft: -148 - sin(f, 14, 0.8) * 6,
	torsoY: 2 + sin(f, 10) * 2,
	headRotate: sin(f, 20) * 3,
	headY: 2,
});

/** Wailing: head back, arms hanging out, body shaking (big cry). */
export const wail: PoseFn = (f) => ({
	armRight: 40 + sin(f, 12) * 10,
	armLeft: -40 - sin(f, 12, 0.6) * 10,
	torsoY: -4 + sin(f, 9) * 2,
	headRotate: sin(f, 16) * 5,
	headY: -4,
});

/** Flailing for help (stuck in the coins): both arms waving high, alternating. */
export const flail: PoseFn = (f) => ({
	armRight: 130 + sin(f, 12) * 24,
	armLeft: -130 + sin(f, 12, Math.PI) * 24,
	headRotate: sin(f, 16) * 6,
	torsoY: -2 + sin(f, 8) * 2,
});

/** Trying hard to cry: squeezing, shoulders up, fists by the face (pair with quiver + eyesClosed). */
export const strain: PoseFn = (f) => ({
	armRight: 110 + sin(f, 10) * 6,
	armLeft: -110 - sin(f, 10, 0.5) * 6,
	torsoY: -6 + sin(f, 8) * 1.5,
	headY: 3,
	headRotate: sin(f, 22) * 2,
});

/* ---------- EP012 gestures (Ibu ikut main Roblox; all smooth, SCENE_STYLE.md §0.13) ---------- */

/** Walking backward by mistake (anim="walk"): arms forward and a bit up, leaning back, unsure head wobble. */
export const walkBack: PoseFn = (f) => ({
	armRight: 55 + sin(f, 30) * 8,
	armLeft: -55 + sin(f, 30, 1.2) * 8,
	torsoY: 2,
	headRotate: -4 + sin(f, 40) * 4,
});

/**
 * Bumping into something behind (at local frame `at`): an eased jolt forward,
 * arms fly up, head snaps, then it settles into the given `rest` pose.
 */
export const bump =
	(at: number, rest: PoseFn = shock): PoseFn =>
	(f, base) => {
		const t = f - at;
		if (t < 0) return walkBack(f, base);
		const k = Math.exp(-t / 10);
		const jolt = Math.sin(Math.min(1, t / 6) * Math.PI) * k;
		const r = rest(f, base);
		return {
			...r,
			bodyX: (r.bodyX ?? 0) + jolt * 18,
			bodyY: (r.bodyY ?? 0) - jolt * 20,
			headRotate: (r.headRotate ?? 0) + jolt * 10,
			armRight: (r.armRight ?? base.armRight) + jolt * 30,
			armLeft: (r.armLeft ?? base.armLeft) - jolt * 30,
		};
	};

/** Bargaining: one hand chops forward on the words (palm out), the other on the hip — a firm, slow beat. */
export const bargain: PoseFn = (f) => {
	const beat = Math.max(0, sin(f, 16));
	return {
		armLeft: -70 - beat * 28,
		armRight: 34 + breathe(f).arm,
		torsoY: -2 + beat * 1.5,
		headRotate: 4 + sin(f, 16) * 3,
		bodyX: beat * 4,
	};
};

/** "Beli dua!": hand raised high showing two fingers, small wiggle. */
export const raiseTwo: PoseFn = (f) => ({
	armLeft: -150 + sin(f, 12) * 6,
	armRight: 24 + breathe(f).arm,
	headRotate: -5 + sin(f, 30) * 2,
	torsoY: -3,
});

/** Open arms for a hug (CTA): both arms wide, gentle sway, warm lean. */
export const offerHug: PoseFn = (f) => ({
	armRight: 98 + sin(f, 36) * 8,
	armLeft: -98 - sin(f, 36, 0.4) * 8,
	torsoY: -3 + sin(f, 46) * 1.5,
	headRotate: sin(f, 50) * 3,
	bodyY: -Math.abs(sin(f, 72)) * 6,
});

/** Apologizing: bowing (head and torso down), hands together in front, slow nod. */
export const bow: PoseFn = (f) => ({
	armRight: 26,
	armLeft: -26,
	torsoY: 10 + Math.max(0, sin(f, 30)) * 4,
	headY: 10,
	headRotate: sin(f, 60) * 2,
	bodyY: 8,
});

/**
 * Tug-of-war over a sword: arms reach toward the opponent (`dir` 1 = pulling
 * from the image left toward the right), leaning back, rhythmic heave.
 */
export const tug =
	(dir: 1 | -1, phase = 0): PoseFn =>
	(f) => {
		const heave = sin(f + phase, 20);
		return {
			// Reaching toward the opponent: the arm on that side is horizontal (±90°), the other hangs.
			armRight: dir === 1 ? 26 + heave * 4 : 88 + heave * 6,
			armLeft: dir === 1 ? -88 - heave * 6 : -26 - heave * 4,
			bodyX: -dir * (6 + heave * 10),
			torsoY: -2 + Math.abs(heave) * 2,
			headRotate: -dir * (6 + heave * 3),
		};
	};

/** Lifting a carpet (at local frame `at`): crouch and grab low, then swing both arms up. */
export const liftCarpet =
	(at: number): PoseFn =>
	(f) => {
		const down = ease((f - (at - 16)) / 12);
		const up = ease((f - at) / 12);
		return {
			bodyY: 46 * down * (1 - up * 0.8),
			torsoY: 6 * down * (1 - up),
			armRight: 18 + 50 * down + 70 * up,
			armLeft: -18 - 50 * down - 70 * up,
			headY: 4 * down * (1 - up),
			headRotate: sin(f, 40) * 2,
		};
	};

/** Pointing at the own eyes ("pakai MATA!"): left hand raised beside the eyes, smug head tilt. */
export const pointEyes: PoseFn = (f) => ({
	armLeft: -162 + sin(f, 24) * 3,
	armRight: 30 + breathe(f).arm,
	headRotate: 6 + sin(f, 36) * 2,
	torsoY: -3,
});

/** Tired walk-in with a bag (anim="walk", slow): shoulders low, bag arm hanging, head drooping. Use hold="briefcase". */
export const tiredBag: PoseFn = (f) => ({
	armRight: 4 + sin(f, 50) * 2,
	armLeft: -10 - breathe(f).arm,
	torsoY: 5,
	headY: 5,
	headRotate: -6 + sin(f, 70) * 2,
});

/** Typing on a laptop on the lap, totally absorbed (Ibu bargaining online). */
export const typing: PoseFn = (f) => ({
	armRight: 44 + Math.max(0, sin(f, 8)) * 8,
	armLeft: -44 - Math.max(0, sin(f, 8, Math.PI)) * 8,
	headY: 3,
	headRotate: 3 + sin(f, 40) * 2,
});

/* ---------- EP013 gestures (room Obby; smooth, SCENE_STYLE.md §0.13) ---------- */

/** Anticipation before a jump: knees bent (body dips), arms swing back/down, head forward. */
export const crouch: PoseFn = (f) => ({
	bodyY: 34 + sin(f, 30) * 2,
	torsoY: 6,
	armRight: -18 + sin(f, 24) * 4,
	armLeft: 18 - sin(f, 24) * 4,
	headY: 4,
	headRotate: sin(f, 40) * 2,
});

/** In the air: arms thrown up, legs tucked. */
export const airborne: PoseFn = (f) => ({
	armRight: 150 + sin(f, 16) * 6,
	armLeft: -150 - sin(f, 16) * 6,
	legRightLift: 22,
	legLeftLift: 22,
	torsoY: -4,
	headRotate: sin(f, 20) * 3,
});

/**
 * Landing at local frame `at`: a soft squash (body dips, arms out for balance)
 * that recovers into `rest`. Small impact, R6 proportions untouched (only
 * pose offsets, no scaling).
 */
export const land =
	(at: number, rest: PoseFn = proud): PoseFn =>
	(f, base) => {
		const t = f - at;
		const r = rest(f, base);
		if (t < 0) return airborne(f, base);
		// Dip in over 4 frames, then recover exponentially (≈ 0.3 s).
		const dip = Math.exp(-t / 8) * Math.min(1, t / 4);
		return {
			...r,
			bodyY: (r.bodyY ?? 0) + dip * 30,
			torsoY: (r.torsoY ?? 0) + dip * 6,
			armRight: (r.armRight ?? base.armRight) * (1 - dip) + 80 * dip,
			armLeft: (r.armLeft ?? base.armLeft) * (1 - dip) - 80 * dip,
		};
	};

/** Balancing on a small or wobbly platform: arms out, slow tilt from side to side. */
export const balance: PoseFn = (f) => ({
	armRight: 88 + sin(f, 26) * 14,
	armLeft: -88 + sin(f, 26) * 14,
	headRotate: sin(f, 26, 0.4) * 6,
	bodyX: sin(f, 26) * 8,
	torsoY: -2,
});

/** Hanging on to a ledge (nearly fell): both arms straight up, body low, legs kicking slowly. */
export const hang: PoseFn = (f) => ({
	armRight: 168,
	armLeft: -168,
	torsoY: 4,
	headY: 4,
	legRightLift: Math.max(0, sin(f, 18)) * 18,
	legLeftLift: Math.max(0, -sin(f, 18)) * 18,
	headRotate: sin(f, 30) * 3,
});

/** Hungry: both hands on the belly, slumped, slow sway. */
export const hungry: PoseFn = (f) => ({
	armRight: 34 + sin(f, 40) * 3,
	armLeft: -34 - sin(f, 40) * 3,
	torsoY: 6,
	headY: 5,
	headRotate: -5 + sin(f, 60) * 2,
});

/** Seated at a table eating: the right hand brings food to the mouth every `period` frames (eased). */
export const eat =
	(period = 40): PoseFn =>
	(f) => {
		const t = ((f % period) + period) % period / period;
		const up = t < 0.4 ? ease(t / 0.4) : t < 0.6 ? 1 : 1 - ease((t - 0.6) / 0.4);
		return {
			armRight: 40 + up * 105,
			armLeft: -50 + sin(f, 50) * 2,
			headY: 2 - up * 2,
			headRotate: -2 + up * 3,
		};
	};

/** Reading a newspaper held up in front with both hands (pair with the Newspaper prop). */
export const readPaper: PoseFn = (f) => ({
	armRight: 70 + sin(f, 60) * 2,
	armLeft: -70 - sin(f, 60) * 2,
	headRotate: -3 + sin(f, 70) * 2,
	headY: 2,
});

/* ---------- EP014 gestures (Ibu Guru di Roblox; smooth, SCENE_STYLE.md §0.13) ---------- */

/** Falling: arms thrown up and circling, legs kicking, body tilting back. */
export const fall: PoseFn = (f) => ({
	armRight: 142 + sin(f, 14) * 20,
	armLeft: -142 - sin(f, 14, 1.2) * 20,
	legRightLift: 14 + sin(f, 12) * 12,
	legLeftLift: 14 - sin(f, 12) * 12,
	headRotate: -6 + sin(f, 18) * 4,
});

/** Splashing in the lava, furious: both arms slap the surface in turn. */
export const lavaRage: PoseFn = (f) => ({
	armRight: 100 + sin(f, 14) * 28,
	armLeft: -100 + sin(f, 14) * 28,
	headRotate: sin(f, 18) * 5,
	torsoY: sin(f, 14) * 2,
});

/** Chasing (anim="run"): one arm reaches forward for the runaway, the other pumps. */
export const chase: PoseFn = (f, base) => ({
	armLeft: -98 + sin(f, 15) * 10,
	armRight: 46 + sin(f, 15) * 38,
	torsoY: -3 - Math.abs(sin(f, 15)) * 4,
	bodyY: -hop(f, 7.5) * 10,
	headRotate: 6 + sin(f, 15) * 2,
	legRightLift: base.legRightLift * 1.6,
	legLeftLift: base.legLeftLift * 1.6,
});

/** Writing homework at a desk: the right hand scribbles, head down, quick worried look-ups. */
export const write: PoseFn = (f) => ({
	armRight: 34 + sin(f, 12) * 7,
	armLeft: -26 + sin(f, 50) * 2,
	headY: 4 - Math.max(0, sin(f, 70)) * 5,
	headRotate: -4 + sin(f, 46) * 4,
	torsoY: 2,
});
