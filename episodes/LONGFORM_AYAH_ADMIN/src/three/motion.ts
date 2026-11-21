import type { Pose3D } from './Rig3D';

/**
 * Action library for the 3D R6 rig. Every clip is a pure function of frames
 * (deterministic, no wall clock): `t` = frames since the action started,
 * `len` = action length. Clips are SPECIFIC actions with intent, preparation,
 * main action, impact and settle — not looping oscillation. Body sizes come
 * in through `B` (bodyOf()).
 */

export type BodyDims = { hipH: number; legVis: number; armL: number; armW: number; torsoH: number };
export type Clip = (t: number, len: number, B: BodyDims) => Partial<Pose3D>;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => {
	const t = clamp01(v);
	return t * t * (3 - 2 * t);
};
/** Ease out with a small overshoot (snappy reactions). */
export const backOut = (v: number, k = 1.6) => {
	const t = clamp01(v) - 1;
	return 1 + t * t * ((k + 1) * t + k);
};
const easeIn = (v: number) => clamp01(v) ** 2;
const easeOut = (v: number) => 1 - (1 - clamp01(v)) ** 2;
/** 0→1 over [a, b] of t (smooth). */
const seg = (t: number, a: number, b: number) => smooth((t - a) / Math.max(1, b - a));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const HALF_PI = Math.PI / 2;

/* ---------------- locomotion ---------------- */

/**
 * Walk/run from the distance travelled (feet planted): stride = 2π·leg·A so the
 * stance foot's speed equals the body's speed. Hip height follows the leg
 * angle (stiff R6 legs), shoulders counter-rotate, arms swing opposite.
 */
export const gait = (dist: number, kind: 'walk' | 'run' | 'sneak', B: BodyDims): Partial<Pose3D> => {
	const A = kind === 'run' ? 0.82 : kind === 'sneak' ? 0.34 : 0.5;
	const stride = 2 * Math.PI * B.legVis * A;
	const ph = (dist / stride) * Math.PI * 2;
	const s = Math.sin(ph);
	const th = A * s;
	const drop = B.legVis * (Math.cos(th) - 1);
	const flight = kind === 'run' ? Math.max(0, Math.sin(ph * 2)) * 0.06 : 0;
	return {
		legLFwd: th,
		legRFwd: -th,
		armLFwd: -th * (kind === 'sneak' ? 0.3 : 0.85),
		armRFwd: th * (kind === 'sneak' ? 0.3 : 0.85),
		armLOut: 0.08,
		armROut: 0.08,
		hipY: drop + flight - (kind === 'sneak' ? 0.12 : 0),
		lean: kind === 'run' ? 0.2 : kind === 'sneak' ? 0.28 : 0.05,
		headPitch: kind === 'run' ? -0.1 : kind === 'sneak' ? -0.22 : -0.02,
		twist: -0.07 * s,
		tilt: 0.03 * Math.sin(ph * 2) * (kind === 'run' ? 0.4 : 1),
	};
};

/** Hands-and-knees crawl (R6: torso near horizontal, arms to the floor, legs back to the floor). */
export const crawl = (dist: number, B: BodyDims): Partial<Pose3D> => {
	const lean = 1.2;
	const shoulder = B.torsoH - B.armW / 2;
	const reach = B.armL - B.armW / 2;
	const hipAbs = Math.max(0.25, reach - shoulder * Math.cos(lean) + 0.02);
	const legBack = Math.acos(Math.min(1, hipAbs / (B.legVis + 0.03)));
	const ph = (dist / 0.9) * Math.PI * 2;
	const s = Math.sin(ph);
	return {
		lean,
		hipY: hipAbs - B.hipH + Math.abs(Math.cos(ph)) * 0.015,
		armLFwd: lean + 0.22 * s,
		armRFwd: lean - 0.22 * s,
		armLOut: 0.04,
		armROut: 0.04,
		legLFwd: -legBack - 0.14 * s,
		legRFwd: -legBack + 0.14 * s,
		headPitch: -0.95,
		twist: 0.05 * s,
	};
};

/** Crawl hold (stopped on all fours). */
export const crawlStill: Clip = (_t, _l, B) => crawl(0, B);

/* ---------------- sitting / ducking ---------------- */

/** Sitting on a seat of height `seat` (sofa), hands resting on the lap. */
export const sitOn =
	(seat: number): Clip =>
	(_t, _l, B) => ({ hipY: seat - B.hipH, legLFwd: 1.42, legRFwd: 1.42, legLOut: 0.05, legROut: 0.05, lean: -0.06, armLFwd: 0.42, armRFwd: 0.42, armLOut: 0.02, armROut: 0.02 });

/** Ducked under a table: sitting on the floor, knees up, torso bent, head low. */
export const duck: Clip = (t, _l, B) => {
	const k = backOut(t / 9, 1.2);
	return {
		hipY: mix(0, 0.26 - B.hipH, k),
		legLFwd: mix(0, 1.25, k),
		legRFwd: mix(0, 1.3, k),
		legLOut: 0.14,
		legROut: 0.14,
		lean: mix(0, 0.62, k),
		armLFwd: mix(0, 1.05, k),
		armRFwd: mix(0, 1.05, k),
		armLOut: -0.05,
		armROut: -0.05,
		headPitch: mix(0, -0.45, k),
	};
};

/* ---------------- contact actions ---------------- */

/** Push something in front at chest/hip height: weight forward, arms out, back leg braced. */
export const push: Clip = (t) => {
	const k = seg(t, 0, 8);
	const shove = 0.06 * Math.sin((t / 22) * Math.PI * 2);
	return {
		lean: mix(0, 0.5 + shove, k),
		armLFwd: mix(0, HALF_PI - 0.5 + 0.15, k),
		armRFwd: mix(0, HALF_PI - 0.5 + 0.15, k),
		armLOut: 0.02,
		armROut: 0.02,
		headPitch: mix(0, -0.35, k),
	};
};

/** Pushing while standing still (legs braced, one back). */
export const pushBraced: Clip = (t, l, B) => ({ ...push(t, l, B), legLFwd: 0.18, legRFwd: -0.42, hipY: B.legVis * (Math.cos(0.42) - 1) });

/**
 * Press a button with one arm, contact at `at` frames into the action:
 * look → lean in → arm rises (anticipation) → quick press → recoil → settle.
 */
export const pressAt =
	(at: number, side: 'L' | 'R' = 'R', height = 1.25): Clip =>
	(t) => {
		const up = seg(t, at - 16, at - 5);
		const hit = easeIn((t - (at - 5)) / 5);
		const rec = seg(t, at, at + 10);
		const arm = t < at - 5 ? mix(0.2, height + 0.45, up) : t < at ? mix(height + 0.45, height - 0.1, hit) : mix(height - 0.1, height * 0.55, rec);
		const lean = t < at ? mix(0, 0.22, seg(t, at - 18, at - 2)) : mix(0.22, 0.05, rec);
		const out: Partial<Pose3D> = { lean, headPitch: -0.32 * seg(t, at - 22, at - 12) };
		if (side === 'R') {
			out.armRFwd = arm;
			out.armROut = -0.08;
		} else {
			out.armLFwd = arm;
			out.armLOut = -0.08;
		}
		return out;
	};

/** Tapping several commands on a floating panel, faster and faster (panic). */
export const panicTyping: Clip = (t, len) => {
	const speed = 1 + 2 * (t / Math.max(1, len));
	const ph = ((t * speed) / 9) * Math.PI;
	return {
		lean: 0.16 + 0.04 * Math.sin(ph * 0.5),
		armLFwd: 1.15 + 0.22 * Math.max(0, Math.sin(ph)),
		armRFwd: 1.15 + 0.22 * Math.max(0, Math.sin(ph + Math.PI)),
		armLOut: -0.12,
		armROut: -0.12,
		headPitch: -0.2,
		headYaw: 0.08 * Math.sin(ph * 0.25),
	};
};

/** Holding a tablet in front with both hands. */
export const holdDevice: Clip = () => ({ armLFwd: 1.0, armRFwd: 1.0, armLOut: -0.2, armROut: -0.2, headPitch: -0.32, lean: 0.06 });

/** Bending to look at a device someone else holds (Ayah over the tablet). */
export const bendToLook: Clip = (t) => {
	const k = seg(t, 0, 14);
	return { lean: 0.36 * k, headPitch: -0.3 * k, armLFwd: 0.35 * k, armRFwd: 0.2 * k, armLOut: -0.1 * k };
};

/** Reach toward something low (pick up / point at a book on the floor). */
export const reachLow: Clip = (t) => {
	const k = seg(t, 0, 10);
	return { lean: 0.85 * k, armRFwd: 1.05 * k, armLFwd: 0.5 * k, headPitch: -0.3 * k, hipY: -0.08 * k };
};

/**
 * Stacking books: pick up from the floor, carry, place on the pile — repeated
 * every `period` frames (each cycle is a full pick → lift → place).
 */
export const stackBooks =
	(period = 26): Clip =>
	(t) => {
		const c = (t % period) / period;
		const bend = c < 0.3 ? smooth(c / 0.3) : c < 0.55 ? 1 - smooth((c - 0.3) / 0.25) : c < 0.8 ? smooth((c - 0.55) / 0.25) * 0.55 : 0.55 * (1 - smooth((c - 0.8) / 0.2));
		const arms = 0.7 + 0.5 * bend;
		return { lean: 0.9 * bend, armLFwd: arms, armRFwd: arms, armLOut: -0.12, armROut: -0.12, hipY: -0.1 * bend, headPitch: -0.25 * bend };
	};

/** Testing a step with one foot (weight on, wobble, then trust it). */
export const testStep: Clip = (t) => {
	const lift = seg(t, 0, 8) - seg(t, 18, 26);
	const wob = Math.sin(t / 3) * Math.max(0, 1 - t / 24) * 0.12;
	return { legRFwd: 0.6 * lift, armLOut: 0.4 + wob, armROut: 0.4 - wob, headPitch: -0.35, lean: 0.1 + wob * 0.3 };
};

/** Sliding a book along the floor with one hand (lure the broom). */
export const slideBook: Clip = (t) => {
	const k = seg(t, 0, 10);
	const thrust = seg(t, 10, 16) - 0.4 * seg(t, 22, 34);
	return { lean: 0.95 * k, hipY: -0.18 * k, armRFwd: 0.8 + 0.6 * thrust, armLFwd: 0.4 * k, legRFwd: -0.35 * k, legLFwd: 0.3 * k, headPitch: -0.4 * k };
};

/** Crossing a narrow, wobbling table on all fours: balance shifts left/right. */
export const balanceCrawl =
	(wobble: (t: number) => number): Clip =>
	(t, _l, B) => {
		const w = wobble(t);
		return { ...crawl(t * 0.012, B), rootRoll: w * 0.09, tilt: -w * 0.12, headRoll: -w * 0.1 };
	};

/** Arms-out balance while standing on something unsteady. */
export const balanceStand =
	(wobble: (t: number) => number): Clip =>
	(t) => {
		const w = wobble(t);
		return { armLOut: 1.25 + w * 0.3, armROut: 1.25 - w * 0.3, rootRoll: w * 0.08, tilt: -w * 0.1, lean: 0.12, hipY: -0.06 };
	};

/** Hammering / building with one arm (strike every `period`). */
export const build =
	(period = 18): Clip =>
	(t) => {
		const c = (t % period) / period;
		const arm = c < 0.6 ? mix(0.9, 2.3, smooth(c / 0.6)) : mix(2.3, 0.85, easeIn((c - 0.6) / 0.25));
		return { armRFwd: arm, armLFwd: 0.9, armLOut: 0.1, lean: 0.18, headPitch: -0.28 };
	};

/* ---------------- reactions & gestures ---------------- */

/** Startle: quick recoil (2 frames anticipation), arms flare, then a softer hold. */
export const startle: Clip = (t) => {
	const a = seg(t, 0, 3);
	const hit = backOut((t - 2) / 6, 2);
	const settle = seg(t, 14, 30);
	const k = t < 2 ? -0.2 * a : hit * (1 - 0.35 * settle);
	return { lean: -0.16 * k, hipY: 0.03 * k, armLFwd: 0.9 * k, armRFwd: 0.9 * k, armLOut: 0.55 * k, armROut: 0.55 * k, headPitch: 0.12 * k };
};

/** Hands to the head (panic / "what?!"). */
export const handsOnHead: Clip = (t) => {
	const k = backOut(t / 8, 1.3);
	const shake = Math.sin(t / 2.2) * 0.05 * Math.max(0, 1 - t / 40);
	return { armLFwd: 2.55 * k, armRFwd: 2.55 * k, armLOut: 0.42 * k, armROut: 0.42 * k, headRoll: shake, lean: -0.05 * k };
};

/** Proud: hands on hips, chest out, chin up. */
export const proudStance: Clip = (t) => {
	const k = smooth(t / 10);
	return { armLFwd: -0.25 * k, armRFwd: -0.25 * k, armLOut: 0.62 * k, armROut: 0.62 * k, lean: -0.08 * k, headPitch: 0.1 * k };
};

/** One clear explanatory gesture: open hand forward, beat, settle. */
export const explain =
	(side: 'L' | 'R' = 'R'): Clip =>
	(t, len) => {
		const k = seg(t, 0, 8) * (1 - seg(t, len - 10, len));
		const beat = 0.12 * Math.sin((t / 20) * Math.PI) * k;
		const o: Partial<Pose3D> = { lean: 0.05 * k };
		if (side === 'R') {
			o.armRFwd = 0.95 * k + beat;
			o.armROut = 0.25 * k;
		} else {
			o.armLFwd = 0.95 * k + beat;
			o.armLOut = 0.25 * k;
		}
		return o;
	};

/** Pointing (arm straight, slight lean toward it). */
export const point =
	(side: 'L' | 'R' = 'R', up = 0): Clip =>
	(t) => {
		const k = backOut(t / 7, 1.4);
		return side === 'R' ? { armRFwd: (1.5 + up) * k, armROut: 0.1, lean: 0.06 * k } : { armLFwd: (1.5 + up) * k, armLOut: 0.1, lean: 0.06 * k };
	};

/** Shrug: shoulders/arms up and out, then down. */
export const shrug: Clip = (t) => {
	const k = Math.sin(Math.PI * clamp01(t / 24));
	return { armLFwd: 0.55 * k, armRFwd: 0.55 * k, armLOut: 0.55 * k, armROut: 0.55 * k, headRoll: 0.12 * k, hipY: 0.02 * k };
};

/** Protest: both forearms out, small emphatic beats. */
export const protest: Clip = (t) => {
	const k = seg(t, 0, 6);
	const beat = Math.abs(Math.sin(t / 5)) * 0.15;
	return { armLFwd: (0.95 + beat) * k, armRFwd: (0.95 + beat) * k, armLOut: 0.35 * k, armROut: 0.35 * k, lean: 0.1 * k };
};

/** Command: arm thrust forward-up (admin order). */
export const command: Clip = (t) => {
	const k = backOut(t / 8, 1.5);
	return { armRFwd: 1.75 * k, armROut: -0.05, lean: -0.04 * k, headPitch: 0.08 * k };
};

/** Cheering with both arms up and small hops. */
export const cheer: Clip = (t) => {
	const k = backOut(t / 8, 1.4);
	const hop = Math.max(0, Math.sin((t / 14) * Math.PI)) * 0.12;
	return { armLFwd: 2.7 * k, armRFwd: 2.7 * k, armLOut: 0.35, armROut: 0.35, y: hop, legLFwd: hop * 1.5, legRFwd: hop * 1.2 };
};

/** Real jump (only when jumping is allowed again): crouch, launch, tuck, land. */
export const jumpOnce =
	(height = 1.1, dur = 26): Clip =>
	(t) => {
		const prep = seg(t, 0, 6) - seg(t, 6, 8);
		const air = clamp01((t - 7) / (dur - 9));
		const y = t > 7 && t < dur - 2 ? 4 * height * air * (1 - air) : 0;
		const land = seg(t, dur - 3, dur) - seg(t, dur, dur + 8);
		return {
			y,
			hipY: -0.18 * prep - 0.14 * land,
			lean: 0.2 * prep,
			armLFwd: t > 7 && t < dur ? 2.6 : -0.6 * prep,
			armRFwd: t > 7 && t < dur ? 2.6 : -0.6 * prep,
			legLFwd: y > 0 ? 0.35 : 0,
			legRFwd: y > 0 ? -0.15 : 0,
		};
	};

/** Trying to jump while /jump is OFF: wind-up and push, but the feet never leave the floor. */
export const tryJump: Clip = (t) => {
	const c = (t % 22) / 22;
	const crouch = c < 0.4 ? smooth(c / 0.4) : 1 - easeOut((c - 0.4) / 0.2);
	const push = c >= 0.4 && c < 0.75 ? Math.sin(((c - 0.4) / 0.35) * Math.PI) : 0;
	return { hipY: -0.17 * crouch + 0.015 * push, lean: 0.22 * crouch - 0.05 * push, armLFwd: -0.55 * crouch + 2.4 * push, armRFwd: -0.55 * crouch + 2.4 * push, headPitch: -0.2 * crouch + 0.2 * push };
};

/** Confused look at the own feet after a failed jump. */
export const lookAtFeet: Clip = (t) => {
	const k = seg(t, 0, 10);
	return { headPitch: -0.55 * k, lean: 0.12 * k, armLOut: 0.3 * k, armROut: 0.3 * k, armLFwd: 0.3 * k, armRFwd: 0.3 * k };
};

/** Panicked run (arms high). Combine with movement. */
export const flailRun: Clip = (t) => ({ armLFwd: 2.3 + 0.3 * Math.sin(t / 2.5), armRFwd: 2.3 + 0.3 * Math.sin(t / 2.5 + 2), armLOut: 0.5, armROut: 0.5 });

/** Sneeze gag: in-breath (head back, hand to nose) → hold → choked sneeze into the hand. */
export const sneeze =
	(at: number): Clip =>
	(t) => {
		const inhale = seg(t, 0, at - 4);
		const snap = backOut((t - at) / 5, 2);
		const after = seg(t, at + 8, at + 26);
		const head = t < at ? 0.35 * inhale : mix(0.35, -0.4, snap) * (1 - after * 0.6);
		return { headPitch: head, lean: t < at ? -0.12 * inhale : 0.35 * snap * (1 - after), armRFwd: 2.15 * smooth(t / 8), armROut: -0.32, hipY: -0.05 };
	};

/** Slump (disappointed / quiet). Slow onset. */
export const slump: Clip = (t) => {
	const k = seg(t, 0, 22);
	return { lean: 0.2 * k, headPitch: -0.38 * k, armLOut: 0.0, armROut: 0.0, armLFwd: 0.08 * k, armRFwd: 0.08 * k, hipY: -0.03 * k };
};

/** Hand on someone's shoulder (side = which own arm; reach inward). */
export const handOnShoulder =
	(side: 'L' | 'R'): Clip =>
	(t) => {
		const k = seg(t, 0, 16);
		return side === 'L' ? { armLFwd: 1.6 * k, armLOut: -0.55 * k, twist: -0.12 * k } : { armRFwd: 1.6 * k, armROut: -0.55 * k, twist: 0.12 * k };
	};

/** Wave / call someone (arm up, swaying). */
export const callOver: Clip = (t) => {
	const k = backOut(t / 8, 1.3);
	return { armLFwd: 0.4 * k, armLOut: (2.4 + 0.25 * Math.sin(t / 4)) * k, lean: -0.04 * k };
};

/** Thinking: hand to chin, head tilt, eyes up. */
export const thinking: Clip = (t) => {
	const k = seg(t, 0, 12);
	return { armRFwd: 2.0 * k, armROut: -0.38 * k, headRoll: 0.12 * k, headPitch: 0.12 * k };
};

/** Laughing: torso bounces, head back. */
export const laugh: Clip = (t) => {
	const k = seg(t, 0, 6);
	const b = Math.abs(Math.sin(t / 3.5)) * k;
	return { lean: -0.12 * k + 0.05 * b, headPitch: 0.25 * k, armLFwd: 0.45 * k, armRFwd: 0.6 * k, hipY: -0.02 * b, armLOut: 0.2, armROut: 0.2 };
};

/** Dismay: arms drop, head back, a little sag (the final "Yaaah!"). */
export const dismay: Clip = (t) => {
	const k = backOut(t / 8, 1.2);
	return { headPitch: 0.4 * k, lean: -0.15 * k, armLOut: 0.35 * k, armROut: 0.35 * k, armLFwd: -0.2 * k, armRFwd: -0.2 * k, hipY: -0.05 * k };
};

/** Peeking from cover: lean sideways and up a little. */
export const peek =
	(dir: 1 | -1): Clip =>
	(t) => {
		const k = seg(t, 0, 10);
		return { tilt: 0.25 * dir * k, headRoll: -0.1 * dir * k };
	};
