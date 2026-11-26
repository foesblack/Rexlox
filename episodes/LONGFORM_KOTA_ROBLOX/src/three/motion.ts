import type { Pose3D } from './Rig3D';

/**
 * Action library for the 3D R6 rig. Every clip is a pure function of frames
 * (deterministic, no wall clock): `t` = frames since the action started,
 * `len` = action length. Clips are SPECIFIC actions with intent, preparation,
 * main action, impact and settle — not looping oscillation. Body sizes come
 * in through `B` (bodyOf()).
 */

/** headPitch convention (Rig3D / kinematics): > 0 tips the face DOWN, < 0 lifts it (verified by the checker's pitch probe). */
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
 * Walk / run with LOCKED stance feet (production direction §3). Each step
 * plants the stance foot at a fixed point on the path; while the body moves
 * over it the stiff R6 leg rotates so the sole stays exactly there:
 *   u = distance from the plant point, stance angle θ = asin(u / L),
 *   hip height = L·cos θ  (no slip, no sinking).
 * The swing leg mirrors with a little extra angle and swings slightly out so
 * the moving foot clears the ground. Arms swing opposite to the legs,
 * shoulders counter-rotate, weight shifts over the stance foot.
 */
export const gait = (dist: number, kind: 'walk' | 'run' | 'sneak', B: BodyDims, stepLen?: number): Partial<Pose3D> => {
	const A = kind === 'run' ? 0.6 : kind === 'sneak' ? 0.3 : 0.42;
	const L = B.legVis;
	// stepLen: a walk segment is split into whole steps, so every walk starts AND ends with the legs together.
	const half = stepLen ?? 2 * L * Math.sin(A);
	// Step i: the stance foot is planted at P = (i + ½)·half − half/2 along the path; at dist 0 the legs are together.
	const d = dist + half / 2;
	const i = Math.floor(d / half);
	const q = d / half - i; // 0..1 inside the step
	const u = (q - 0.5) * half; // hip relative to the stance foot
	const th = Math.asin(Math.max(-0.99, Math.min(0.99, u / L)));
	// Swing foot: from the previous plant point to the next, eased (zero speed at lift-off and landing).
	// Swing foot stays on the old plant point until 15 % of the step, travels, and rests on the new point from 85 %.
	const pq = Math.max(0, Math.min(1, (q - 0.15) / 0.7));
	const prog = pq * pq * (3 - 2 * pq);
	const swOff = -half / 2 + 2 * half * prog - half * q;
	const swing = Math.asin(Math.max(-0.99, Math.min(0.99, swOff / L)));
	const lift = Math.sin(Math.PI * Math.max(0, Math.min(1, (q - 0.1) / 0.8)));
	const leftStance = i % 2 === 0;
	const legL = leftStance ? -th : swing;
	const legR = leftStance ? swing : -th;
	const armK = kind === 'sneak' ? 0.3 : kind === 'run' ? 1.1 : 0.85;
	return {
		legLFwd: legL,
		legRFwd: legR,
		legLOut: leftStance ? 0 : 0.45 * lift,
		legROut: leftStance ? 0.45 * lift : 0,
		armLFwd: -legL * armK,
		armRFwd: -legR * armK,
		armLOut: 0.08,
		armROut: 0.08,
		hipY: L * (Math.cos(th) - 1) - (kind === 'sneak' ? 0.12 : 0),
		lean: kind === 'run' ? 0.2 : kind === 'sneak' ? 0.28 : 0.05,
		headPitch: kind === 'run' ? -0.1 : kind === 'sneak' ? -0.22 : -0.02,
		twist: 0.06 * (leftStance ? 1 : -1) * lift,
		tilt: 0.035 * (leftStance ? 1 : -1) * lift,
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
	(_t, _l, B) => ({ hipY: seat - B.hipH, legLFwd: 1.42, legRFwd: 1.42, legLOut: 0.05, legROut: 0.05, lean: -0.06, armLFwd: 0.85, armRFwd: 0.85, armLOut: -0.04, armROut: -0.04 });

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
		const out: Partial<Pose3D> = { lean, headPitch: 0.08 * seg(t, at - 22, at - 12) }; // face a little down, the eyes do the rest
		if (side === 'R') {
			out.armRFwd = arm;
			out.armROut = -0.08;
		} else {
			out.armLFwd = arm;
			out.armLOut = -0.08;
		}
		return out;
	};

/**
 * Press on an upright panel at the side (S01 focus panel): anticipation (arm draws in,
 * shoulder dips) → reach to a hover pose just in front of the button → press, contact
 * exactly at `at` with the arm at (fwd, out) → hold 3 frames → settle back.
 */
export const pressPanel =
	(at: number, side: 'L' | 'R', fwd: number, out: number, hoverFwd = 0.15, hoverTilt = 0.16): Clip =>
	(t) => {
		// A sideways press runs along the arm's own axis, so the arm cannot leave the panel by rotating:
		// the upper body leans AWAY (side tilt) at the hover and leans into the press — the shoulder
		// carries the hand onto the button and back off it (anticipation → action → settle).
		const ant = seg(t, at - 26, at - 17);
		const reach = seg(t, at - 17, at - 6);
		const hit = easeIn((t - (at - 6)) / 6);
		const lift = seg(t, at + 3, at + 8);
		const rec = seg(t, at + 8, at + 18);
		let F: number;
		let O: number;
		if (t < at - 17) {
			F = mix(0, -0.12, ant);
			O = mix(0, 0.04, ant);
		} else if (t < at - 6) {
			F = mix(-0.12, fwd + hoverFwd, reach);
			O = mix(0.04, out, reach);
		} else if (t < at + 3) {
			F = t < at ? mix(fwd + hoverFwd, fwd, hit) : fwd;
			O = out;
		} else {
			F = mix(mix(fwd, fwd + hoverFwd, lift), -0.05, rec);
			O = mix(out, 0.1, rec);
		}
		const lean = 0.05 * (t < at ? seg(t, at - 26, at - 6) : 1 - rec) - 0.03 * ant * (1 - reach);
		const away = t < at - 6 ? reach : t < at ? 1 - hit : t < at + 3 ? 0 : lift * (1 - rec);
		const o: Partial<Pose3D> = { lean, tilt: (side === 'R' ? 1 : -1) * hoverTilt * away };
		if (side === 'R') {
			o.armRFwd = F;
			o.armROut = O;
		} else {
			o.armLFwd = F;
			o.armLOut = O;
		}
		return o;
	};

/**
 * Panic typing on the SIDE panel (sidePanel): the right arm out sideways to the panel face, quick
 * taps that speed up, the left hand going to the head, body leaning toward the panel.
 */
export const panicTypingSide: Clip = (t, len) => {
	const k = seg(t, 0, 8) * (1 - seg(t, len - 10, len));
	const speed = 1 + 2 * (t / Math.max(1, len));
	const tap = Math.max(0, Math.sin(((t * speed) / 8) * Math.PI));
	return {
		armROut: (1.2 - 0.12 * tap) * k,
		armRFwd: (-0.15 + 0.1 * tap) * k,
		armLFwd: 1.9 * k * seg(t, 10, 22),
		armLOut: 0.35 * k * seg(t, 10, 22),
		tilt: 0.08 * k,
		lean: 0.06 * k,
	};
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
export const holdDevice: Clip = () => ({ armLFwd: 1.0, armRFwd: 1.0, armLOut: -0.2, armROut: -0.2, headPitch: 0.26, lean: 0.06 });

/** Bending to look at a device someone else holds (Ayah over the tablet). */
export const bendToLook: Clip = (t) => {
	const k = seg(t, 0, 14);
	return { lean: 0.36 * k, headPitch: 0.05 * k, armLFwd: 0.35 * k, armRFwd: 0.2 * k, armLOut: -0.1 * k };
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

/** Testing a step with one foot (weight on, wobble, then trust it). `amp` = leg angle that puts the sole on the step top. */
export const testStepUp =
	(amp = 0.6): Clip =>
	(t) => {
		const lift = seg(t, 0, 8) - seg(t, 18, 26);
		const wob = Math.sin(t / 3) * Math.max(0, 1 - t / 24) * 0.12;
		return { legRFwd: amp * lift, armLOut: 0.4 + wob, armROut: 0.4 - wob, headPitch: 0.35, lean: 0.1 * lift + wob * 0.3 };
	};
export const testStep: Clip = testStepUp(0.6);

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
		return { armRFwd: arm, armLFwd: 0.9, armLOut: 0.1, lean: 0.18, headPitch: 0.2 };
	};

/* ---------------- reactions & gestures ---------------- */

/** Startle: quick recoil (2 frames anticipation), arms flare, then a softer hold. */
export const startle: Clip = (t) => {
	const a = seg(t, 0, 3);
	const hit = backOut((t - 2) / 6, 2);
	const settle = seg(t, 14, 30);
	const k = t < 2 ? -0.2 * a : hit * (1 - 0.35 * settle);
	return { lean: -0.16 * k, hipY: 0.03 * k, armLFwd: 0.9 * k, armRFwd: 0.9 * k, armLOut: 0.55 * k, armROut: 0.55 * k, headPitch: -0.12 * k };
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
	return { armLFwd: -0.25 * k, armRFwd: -0.25 * k, armLOut: 0.62 * k, armROut: 0.62 * k, lean: -0.08 * k, headPitch: -0.08 * k };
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
	return { armRFwd: 1.75 * k, armROut: -0.05, lean: -0.04 * k, headPitch: -0.06 * k };
};

/** Cheering with both arms up and small hops. */
export const cheer: Clip = (t) => {
	const k = backOut(t / 8, 1.4);
	const hop = Math.max(0, Math.sin((t / 14) * Math.PI)) * 0.12;
	return { armLFwd: 2.7 * k, armRFwd: 2.7 * k, armLOut: 0.35, armROut: 0.35, y: hop, legLFwd: hop * 1.5, legRFwd: hop * 1.2 };
};

/** Real jump (only when jumping is allowed again): crouch, launch, tuck, land. */
/** Short hop onto the next step (≥ 8 frames): 2-frame push, arc, soft 2-frame landing (small dip, feet stay on the step). */
export const hopUp =
	(height = 0.28, dur = 9): Clip =>
	(t) => {
		const push = seg(t, 0, 2) - seg(t, 2, 3);
		const air = clamp01((t - 2) / Math.max(1, dur - 4));
		const y = t > 2 && t < dur - 2 ? 4 * height * air * (1 - air) : 0;
		const land = seg(t, dur - 2, dur) - seg(t, dur, dur + 5);
		return { y, hipY: -0.05 * push - 0.04 * land, lean: 0.15 * push, armLFwd: t > 2 && t < dur ? 1.6 : -0.4 * push, armRFwd: t > 2 && t < dur ? 1.6 : -0.4 * push, legLFwd: y > 0 ? 0.3 : 0, legRFwd: y > 0 ? -0.12 : 0 };
	};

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
	return { hipY: -0.17 * crouch + 0.015 * push, lean: 0.22 * crouch - 0.05 * push, armLFwd: -0.55 * crouch + 2.4 * push, armRFwd: -0.55 * crouch + 2.4 * push, headPitch: 0.2 * crouch - 0.15 * push };
};

/** Confused look at the own feet after a failed jump. */
export const lookAtFeet: Clip = (t) => {
	const k = seg(t, 0, 10);
	return { headPitch: 0.5 * k, lean: 0.12 * k, armLOut: 0.3 * k, armROut: 0.3 * k, armLFwd: 0.3 * k, armRFwd: 0.3 * k };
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
		const head = t < at ? -0.3 * inhale : mix(-0.3, 0.35, snap) * (1 - after * 0.6);
		return { headPitch: head, lean: t < at ? -0.12 * inhale : 0.35 * snap * (1 - after), armRFwd: 2.15 * smooth(t / 8), armROut: -0.32, hipY: -0.05 };
	};

/** Slump (disappointed / quiet). Slow onset. */
export const slump: Clip = (t) => {
	const k = seg(t, 0, 22);
	return { lean: 0.2 * k, headPitch: 0.3 * k, armLOut: 0.0, armROut: 0.0, armLFwd: 0.08 * k, armRFwd: 0.08 * k, hipY: -0.03 * k };
};

/** Slump while still ducked under something (keeps the duck height, head and shoulders drop). */
export const duckSlump: Clip = (t, l, B) => {
	const k = seg(t, 0, 22);
	return { ...duck(99, l, B), headPitch: 0.12 * k, armLFwd: 0.25 + 0.08 * k, armRFwd: 0.25 + 0.08 * k };
};

/** Hand on someone's shoulder (side = which own arm; reach inward). */
export const handOnShoulder =
	(side: 'L' | 'R', fwd = 1.6): Clip =>
	(t) => {
		const k = seg(t, 0, 16);
		return side === 'L' ? { armLFwd: fwd * k, armLOut: -0.55 * k, twist: -0.12 * k } : { armRFwd: fwd * k, armROut: -0.55 * k, twist: 0.12 * k };
	};

/** Wave / call someone (arm up, swaying). */
export const callOver: Clip = (t) => {
	const k = backOut(t / 8, 1.3);
	return { armLFwd: 0.4 * k, armLOut: (2.4 + 0.25 * Math.sin(t / 4)) * k, lean: -0.04 * k };
};

/** Thinking: hand to chin, head tilt, eyes up. */
export const thinking: Clip = (t) => {
	const k = seg(t, 0, 12);
	return { armRFwd: 2.0 * k, armROut: -0.38 * k, headRoll: 0.12 * k, headPitch: -0.1 * k };
};

/** Laughing: torso bounces, head back. */
export const laugh: Clip = (t) => {
	const k = seg(t, 0, 6);
	const b = Math.abs(Math.sin(t / 3.5)) * k;
	return { lean: -0.12 * k + 0.05 * b, headPitch: -0.2 * k, armLFwd: 0.45 * k, armRFwd: 0.6 * k, hipY: -0.02 * b, armLOut: 0.2, armROut: 0.2 };
};

/** Dismay: arms drop, head back, a little sag (the final "Yaaah!"). */
export const dismay: Clip = (t) => {
	const k = backOut(t / 8, 1.2);
	return { headPitch: -0.3 * k, lean: -0.15 * k, armLOut: 0.35 * k, armROut: 0.35 * k, armLFwd: -0.2 * k, armRFwd: -0.2 * k, hipY: -0.05 * k };
};

/** Peeking from cover: lean sideways and up a little. */
export const peek =
	(dir: 1 | -1): Clip =>
	(t) => {
		const k = seg(t, 0, 10);
		return { tilt: 0.25 * dir * k, headRoll: -0.1 * dir * k };
	};

/* ---------------- S01 performance (production direction §3) ---------------- */

/**
 * Protest with anticipation → action → settle: a small dip, both hands rise to
 * BESIDE the head (never in front of the face), hold with a small beat, settle down.
 */
export const protestUp: Clip = (t, len) => {
	const dip = seg(t, 0, 5) - seg(t, 5, 9);
	const up = backOut((t - 5) / 9, 1.3);
	const down = seg(t, len - 14, len);
	const k = Math.max(0, up * (1 - down));
	const beat = 0.06 * Math.sin(t / 4) * k;
	return { hipY: -0.06 * dip, lean: 0.06 * dip - 0.06 * k, armLFwd: (1.25 + beat) * k, armRFwd: (1.25 - beat) * k, armLOut: 0.95 * k, armROut: 0.95 * k, headPitch: -0.05 * k };
};

/** Weight shift onto one leg (hip drop, slight lean, the free leg relaxes out). side 1 = onto the left leg. */
export const weightShift =
	(side: 1 | -1): Clip =>
	(t, len) => {
		const k = seg(t, 0, 12) * (1 - seg(t, len - 12, len));
		return { tilt: 0.07 * side * k, hipY: -0.02 * k, legLOut: side === 1 ? 0 : 0.08 * k, legROut: side === 1 ? 0.08 * k : 0, twist: -0.05 * side * k };
	};

/** Light tap on a panel beside the torso (one arm): look → reach → tap (contact at `at`) → back. */
export const tapSide =
	(at: number, side: 'L' | 'R', fwd: number, out: number): Clip =>
	(t) => {
		const reach = seg(t, at - 12, at - 3);
		const tap = t < at ? 0 : Math.sin(Math.min(1, (t - at) / 6) * Math.PI) * 0.12;
		const back = seg(t, at + 8, at + 20);
		const k = reach * (1 - back);
		return side === 'R' ? { armRFwd: fwd * k - tap, armROut: out * k, twist: 0.08 * k } : { armLFwd: fwd * k - tap, armLOut: out * k, twist: -0.08 * k };
	};

/** Budi straightens his uniform sleeves: right hand crosses to the left sleeve, two tugs, then the other side. */
export const tugSleeves: Clip = (t, len) => {
	const k = seg(t, 0, 8) * (1 - seg(t, len - 10, len));
	const swap = seg(t, len * 0.45, len * 0.55);
	const tug = Math.max(0, Math.sin(t / 3.2)) * 0.12;
	return {
		armRFwd: (0.85 + tug * (1 - swap)) * k,
		armROut: (-0.62 * (1 - swap) + 0.05 * swap) * k,
		armLFwd: (0.85 * swap + tug * swap + 0.15) * k,
		armLOut: (-0.62 * swap + 0.1 * (1 - swap)) * k,
		headPitch: 0.3 * k,
		headYaw: (0.25 - 0.5 * swap) * k,
	};
};

/** Sinta checks the badge on her chest: head down, hand to the badge, a pleased nod. */
export const checkBadge: Clip = (t, len) => {
	const k = seg(t, 0, 10) * (1 - seg(t, len - 10, len));
	const nod = 0.06 * Math.sin(t / 5) * seg(t, 18, 26);
	return { headPitch: (0.42 + nod) * k, armLFwd: 1.05 * k, armLOut: -0.55 * k, lean: 0.06 * k };
};

/** Dani notices late: keeps walking, glances down at his shirt, double-take (startle), then a slump. */
export const lateNotice =
	(at: number): Clip =>
	(t) => {
		const glance = seg(t, at - 14, at - 6) * (1 - seg(t, at - 4, at));
		const take = t >= at ? backOut((t - at) / 6, 2) * (1 - 0.4 * seg(t, at + 14, at + 26)) : 0;
		return { headPitch: 0.42 * glance - 0.25 * take, armLFwd: 0.7 * take, armRFwd: 0.7 * take, armLOut: 0.4 * take, armROut: 0.4 * take, lean: -0.1 * take };
	};

/** Carry a book in both hands (walking to school). */
export const carryBook: Clip = (t) => {
	const k = seg(t, 0, 8);
	return { armLFwd: 0.95 * k, armRFwd: 0.95 * k, armLOut: -0.22 * k, armROut: -0.22 * k };
};

/** Point sideways with one arm (body stays open to camera): look → raise → hold → settle. side 'R' = character's right. */
export const pointSide =
	(side: 'L' | 'R', back = 0.15): Clip =>
	(t, len) => {
		const k = backOut(t / 8, 1.3) * (1 - seg(t, len - 10, len));
		return side === 'R' ? { armROut: 1.45 * k, armRFwd: -back * k, twist: 0.08 * k } : { armLOut: 1.45 * k, armLFwd: -back * k, twist: -0.08 * k };
	};

/* ---------- S01 acting revision (23 Nov 2026): one gesture per thought, then settle ---------- */

/**
 * Firm statement ("sebelum main, kerjakan PR"): small anticipation (hand draws back), ONE
 * downward open-hand beat at `beat` (the stressed word), hold, then settle to the side.
 * Torso squares up a little (no lean back), chin level.
 */
export const firmBeat =
	(beat: number, side: 'L' | 'R' = 'L'): Clip =>
	(t, len) => {
		const up = seg(t, beat - 14, beat - 4);
		const down = seg(t, beat - 4, beat + 2);
		const settle = seg(t, Math.max(beat + 14, len - 16), len);
		const F = (0.95 - 0.5 * down) * up * (1 - settle); // forearm up to chest height, one beat down
		const o: Partial<Pose3D> = { lean: (0.04 * up + 0.03 * down) * (1 - settle), headPitch: 0.05 * down * (1 - settle) };
		if (side === 'R') {
			o.armRFwd = F;
			o.armROut = -0.12 * up * (1 - settle);
		} else {
			o.armLFwd = F;
			o.armLOut = -0.12 * up * (1 - settle);
		}
		return o;
	};

/** Listening reaction pause: the protest lands — a small head tilt and chin lift, weight back, hold. */
export const reactBeat: Clip = (t, len) => {
	const k = seg(t, 0, 10) * (1 - seg(t, len - 10, len));
	return { headRoll: 0.09 * k, headPitch: -0.05 * k, lean: -0.035 * k, hipY: -0.012 * k };
};

/**
 * Satisfied watching (players obey the rule): hands to the hips (arms out and back), chest up,
 * weight back, and two slow nods — a still, pleased pose, unlike any speaking gesture.
 */
export const pleasedNod: Clip = (t, len) => {
	const k = seg(t, 0, 12) * (1 - seg(t, len - 10, len));
	const nod = Math.max(0, Math.sin(((t - 14) / 22) * Math.PI)) * seg(t, 14, 18) * (1 - seg(t, 58, 64));
	return { armLFwd: -0.32 * k, armRFwd: -0.32 * k, armLOut: 0.7 * k, armROut: 0.7 * k, lean: -0.07 * k, headPitch: (-0.06 + 0.1 * nod) * k };
};

/* ---------- shared longform clips (first used in LONGFORM_TERKAYA) ---------- */

/** Both hands rise to the head beside the crown, settle it, come down slowly. */
export const adjustCrown: Clip = (t, len) => {
	const k = seg(t, 0, 10) * (1 - seg(t, len - 12, len));
	const nudge = 0.06 * Math.sin(t / 3.5) * k;
	return { armLFwd: 0.5 * k, armRFwd: 0.5 * k, armLOut: (2.35 + nudge) * k, armROut: (2.35 - nudge) * k, headPitch: -0.06 * k, lean: -0.05 * k };
};
/** Dismissive wave: one forearm flicks outward, settles; the body does not turn. */
export const waveOff: Clip = (t, len) => {
	const up = seg(t, 0, 7);
	const flick = seg(t, 9, 15);
	const down = seg(t, Math.max(18, len - 14), len);
	return { armLFwd: (1.0 - 0.35 * flick) * up * (1 - down), armLOut: (-0.1 + 0.75 * flick) * up * (1 - down), headRoll: -0.06 * up * (1 - down), lean: -0.03 * up };
};
/** Sitting, fingers tapping the arm rest (impatient). */
export const sitTap =
	(seat: number): Clip =>
	(t, l, B) => ({ ...sitOn(seat)(t, l, B), armROut: 0.3, armRFwd: 0.75 + 0.1 * Math.max(0, Math.sin(t / 2.6)), headRoll: 0.05 });
/** Sitting and leaning forward to read something low (elbows on the knees). */
export const sitLean =
	(seat: number, k = 1): Clip =>
	(t, l, B) => {
		const q = seg(t, 0, 14) * k;
		return { ...sitOn(seat)(t, l, B), lean: -0.06 + 0.4 * q, armLFwd: 0.42 + 0.45 * q, armRFwd: 0.42 + 0.45 * q, headPitch: 0.12 * q };
	};
/** One hop between pads: short crouch, arc, soft landing. `at` = take-off frame in the clip, `dur` air time. */
export const hopArc =
	(at: number, dur: number, h: number): Clip =>
	(t) => {
		const prep = seg(t, at - 8, at - 2) * (1 - seg(t, at - 2, at + 1));
		const q = clamp01((t - at) / dur);
		const air = t > at && t < at + dur ? 4 * q * (1 - q) : 0;
		const land = seg(t, at + dur - 1, at + dur + 2) * (1 - seg(t, at + dur + 2, at + dur + 10));
		// on the ground the gait owns the legs (a runner does not skate before or after the hop)
		const legs = air > 0 ? { legLFwd: 0.45 * air, legRFwd: -0.3 * air } : {};
		return { y: h * air, hipY: -0.1 * prep - 0.1 * land, lean: 0.16 * prep + 0.12 * air + 0.1 * land, armLFwd: -0.5 * prep + 1.5 * air + 0.3 * land, armRFwd: -0.5 * prep + 1.5 * air + 0.3 * land, armLOut: 0.15 + 0.35 * air, armROut: 0.15 + 0.35 * air, ...legs };
	};
/** Knocked off balance and falling back (the missed jump). */
export const knocked: Clip = (t) => {
	const hit = backOut(t / 6, 1.8);
	return { lean: -0.4 * hit, armLFwd: 1.1 * hit, armRFwd: 1.1 * hit, armLOut: 0.8 * hit, armROut: 0.8 * hit, headPitch: -0.15 * hit, legLFwd: 0.4 * hit, legRFwd: 0.15 * hit };
};
/** Hands reach toward something low in front, hesitate, and draw back (the golden shoes). */
export const reachAndStop: Clip = (t, len) => {
	const go = seg(t, 8, 30);
	const stop = seg(t, 44, 66);
	const k = go * (1 - 0.82 * stop) * (1 - seg(t, len - 10, len));
	return { lean: 0.16 * k, armRFwd: 1.12 * k, armROut: -0.06 * k, armLFwd: 0.15 * k, headPitch: 0.1 * go };
};
/** Puts something from both hands down on a table in front, then lets go. */
export const putDown =
	(at: number): Clip =>
	(t) => {
		const hold = seg(t, 0, 10);
		const down = seg(t, at - 12, at);
		const back = seg(t, at + 6, at + 20);
		return { armLFwd: (1.25 - 0.25 * down) * hold * (1 - back), armRFwd: (1.25 - 0.25 * down) * hold * (1 - back), armLOut: -0.16 * hold, armROut: -0.16 * hold, lean: 0.2 * down * (1 - back) };
	};
/** Takes the crown off with both hands and lowers it (release at `at`). */
export const takeCrown =
	(at: number): Clip =>
	(t) => {
		const up = seg(t, 0, 16);
		const low = seg(t, 22, at);
		const back = seg(t, at + 6, at + 22);
		return { armLOut: (2.35 * up * (1 - low) - 0.16 * low) * (1 - back), armROut: (2.35 * up * (1 - low) - 0.16 * low) * (1 - back), armLFwd: (0.5 * up + 1.05 * low) * (1 - back), armRFwd: (0.5 * up + 1.05 * low) * (1 - back), lean: 0.16 * low * (1 - back), headPitch: 0.06 * low };
	};
/** Writing on a tablet held by the left hand. */
export const takeNotes: Clip = (t, len) => {
	const k = seg(t, 0, 8) * (1 - seg(t, len - 8, len));
	const w = Math.sin(t / 3) * 0.06;
	return { armLFwd: 1.05 * k, armLOut: -0.3 * k, armRFwd: (1.0 + w) * k, armROut: (-0.4 + w) * k, headPitch: 0.18 * k };
};
/** Reflex: the hand comes up as if to open the admin panel, stops, is looked at, sinks. */
export const reflexStop: Clip = (t, len) => {
	const up = backOut(t / 8, 1.2);
	const down = seg(t, Math.max(40, len - 24), len);
	const k = up * (1 - down);
	return { armRFwd: 1.2 * k, armROut: -0.14 * k, headPitch: 0.1 * seg(t, 14, 24) * (1 - down), lean: -0.04 * k };
};
/** Small nod(s). */
export const nod: Clip = (t, len) => ({ headPitch: 0.16 * Math.max(0, Math.sin((t / Math.max(12, len / 2)) * Math.PI)) });
/** Kneeling down to work on something low (repair / plant check). */
export const workLow: Clip = (t, len) => {
	const k = seg(t, 0, 12) * (1 - seg(t, len - 12, len));
	const w = Math.sin(t / 5) * 0.12;
	return { lean: 0.62 * k, hipY: -0.2 * k, armLFwd: (1.0 + w) * k, armRFwd: (1.0 - w) * k, headPitch: -0.1 * k };
};

/** Both arms around something at chest height. */
export const hugEgg: Clip = (t) => {
	const k = seg(t, 0, 10);
	return { armLFwd: 1.15 * k, armRFwd: 1.15 * k, armLOut: -0.42 * k, armROut: -0.42 * k };
};
/** Same, then the left arm goes up high ("me!") and comes back. */
export const hugAndRaise: Clip = (t, len) => {
	const up = backOut(t / 8, 1.3) * (1 - seg(t, len - 12, len));
	return { armRFwd: 1.15, armROut: -0.42, armLFwd: 1.15 + 1.5 * up, armLOut: -0.42 + 0.7 * up, lean: -0.03 * up };
};

/** The hand goes to a button and stays just above it (decision interrupted). */
export const pressHover =
	(side: 'L' | 'R', fwd: number): Clip =>
	(t) => {
		const k = seg(t, 0, 12);
		const tremble = 0.02 * Math.sin(t / 2.4) * k;
		return side === 'R' ? { armRFwd: (fwd + tremble) * k, armROut: -0.06, lean: 0.14 * k } : { armLFwd: (fwd + tremble) * k, armLOut: -0.06, lean: 0.14 * k };
	};
/** Sitting: the left hand reaches to a screen's edge and turns it away. */
export const sitTurnScreen =
	(seat: number): Clip =>
	(t, l, B) => {
		const reach = seg(t, 0, 8);
		const push = seg(t, 8, 26);
		return { ...sitOn(seat)(t, l, B), armLFwd: mix(0.42, 1.25, reach), armLOut: mix(0.02, 0.35 + 0.55 * push, reach), twist: 0.14 * push, lean: 0.05 * reach };
	};
/** Triumphant arms, high and held (settles to a stiff hold — nobody answers). */
export const cheerHold: Clip = (t) => {
	const k = backOut(t / 9, 1.3);
	return { armLFwd: 0.5 * k, armRFwd: 0.5 * k, armLOut: 2.2 * k, armROut: 2.2 * k, headPitch: -0.08 * k, lean: -0.06 * k };
};
/** Ready to jump: weight down and forward, arms back, held. */
export const readyCrouch: Clip = (t) => {
	const k = seg(t, 0, 10);
	return { hipY: -0.1 * k, lean: 0.2 * k, armLFwd: -0.5 * k, armRFwd: -0.5 * k, headPitch: -0.1 * k };
};
/** Both hands lift something high (the won egg), small joyful bounce. */
export const raiseEgg: Clip = (t) => {
	const k = backOut(t / 10, 1.3);
	const b = Math.max(0, Math.sin((t / 11) * Math.PI)) * 0.1 * Math.min(1, t / 12);
	return { armLFwd: 2.5 * k, armRFwd: 2.5 * k, armLOut: -0.16 * k, armROut: -0.16 * k, headPitch: -0.1 * k, y: b };
};
/** Embarrassed: one hand to the back of the neck, head tilts. */
export const neckRub: Clip = (t, len) => {
	const k = seg(t, 0, 8) * (1 - seg(t, len - 8, len));
	return { armLFwd: 0.35 * k, armLOut: (2.2 + 0.08 * Math.sin(t / 3)) * k, headRoll: 0.1 * k, headPitch: 0.06 * k };
};
/** Pushing an upright door with both palms, upright body, two shoves that do not move it. */
export const pushDoor: Clip = (t) => {
	const k = seg(t, 0, 8);
	const shove = 0.07 * Math.max(0, Math.sin((t / 16) * Math.PI * 2)) * k;
	return { lean: 0.01 * k + 0.5 * shove, armLFwd: (1.56 + shove) * k, armRFwd: (1.56 + shove) * k, armLOut: -0.05, armROut: -0.05, legRFwd: -0.3 * k, legLFwd: 0.12 * k };
};
/** Holding a phone up in front of the chest with both hands. */
export const holdPhone: Clip = () => ({ armLFwd: 1.62, armRFwd: 1.62, armLOut: -0.24, armROut: -0.24, headPitch: 0.16 });

/* ---------- LONGFORM_KOTA_ROBLOX clips ---------- */

/** Hanging from a ledge in front (both hands on the edge, arms up-forward), legs dangle, small swing. */
export const hangLedge =
	(fwd = 2.55): Clip =>
	(t) => {
		const sw = Math.sin(t / 19);
		return { armLFwd: fwd + 0.03 * sw, armRFwd: fwd - 0.03 * sw, armLOut: 0.08, armROut: 0.08, lean: -0.06 + 0.03 * sw, legLFwd: 0.12 + 0.1 * sw, legRFwd: -0.06 - 0.1 * sw, headPitch: -0.3, rootRoll: 0.02 * sw };
	};
/** Hanging with the feet found on support: legs straight, arms still on the edge, chest breathes out. */
export const hangRest =
	(fwd = 2.55): Clip =>
	(t) => ({ armLFwd: fwd, armRFwd: fwd, armLOut: 0.08, armROut: 0.08, lean: -0.04 + 0.02 * Math.sin(t / 30), headPitch: -0.1 + 0.18 * seg(t, 10, 40) });
/** The catch at the end of a short jump: arms snap up, legs swing forward then back. */
export const catchLedge =
	(fwd = 2.55): Clip =>
	(t) => {
		const k = seg(t, 0, 5);
		const sw = Math.sin(clamp01(t / 26) * Math.PI * 2) * (1 - clamp01(t / 30));
		return { armLFwd: mix(1.8, fwd, k), armRFwd: mix(1.8, fwd, k), armLOut: 0.1, armROut: 0.1, legLFwd: 0.45 * sw, legRFwd: 0.3 * sw, lean: -0.1 * sw, headPitch: -0.3 };
	};
/** Pulled up over a ledge: one arm stays on the edge, the other reaches to the helper, the body rises and leans in. */
export const pulledUp: Clip = (t) => {
	const k = seg(t, 0, 18);
	return { armLFwd: 2.4 - 0.9 * k, armRFwd: 2.6 - 1.2 * k, armROut: 0.1, armLOut: 0.4 * k, lean: 0.35 * k, legLFwd: 0.6 * k, legRFwd: -0.2 * k, headPitch: 0.1 };
};
/** Kneeling at an edge and reaching down with both hands (the helper of pulledUp). */
export const reachDown: Clip = (t, len, B) => {
	const k = seg(t, 0, 10) * (1 - seg(t, len - 10, len));
	const pull = seg(t, 18, 34);
	return { hipY: -0.34 * B.legVis * k, lean: (0.75 - 0.4 * pull) * k, armLFwd: (0.6 - 0.2 * pull) * k, armRFwd: (0.6 - 0.2 * pull) * k, armLOut: -0.1, armROut: -0.1, legLFwd: 0.9 * k, legRFwd: -0.5 * k, headPitch: 0.45 * k };
};
/** Holding a lever down (grip at hip height in front), steady, small breathing; side = hand. */
export const holdLever =
	(side: 'L' | 'R' = 'R', fwd = 0.85): Clip =>
	(t) => {
		const k = seg(t, 0, 10);
		const b = 0.015 * Math.sin(t / 22);
		return side === 'R' ? { armRFwd: fwd * k + b, armROut: -0.12 * k, lean: 0.14 * k, legRFwd: -0.25 * k, legLFwd: 0.12 * k } : { armLFwd: fwd * k + b, armLOut: -0.12 * k, lean: 0.14 * k, legLFwd: -0.25 * k, legRFwd: 0.12 * k };
	};
/** Pulling a lever down at `at` (reach → pull → keep holding); the hand travels with the grip. */
export const pullLever =
	(at: number, side: 'L' | 'R' = 'R', up = 1.35, down = 0.85): Clip =>
	(t) => {
		const reach = seg(t, at - 16, at - 6);
		const pull = seg(t, at - 6, at + 4);
		const arm = t < at - 6 ? mix(0.1, up, reach) : mix(up, down, pull);
		const lean = 0.06 * reach + 0.1 * pull;
		const b = 0.015 * Math.sin(t / 22) * pull;
		return side === 'R' ? { armRFwd: arm + b, armROut: -0.12, lean, legRFwd: -0.25 * pull, legLFwd: 0.12 * pull } : { armLFwd: arm + b, armLOut: -0.12, lean, legLFwd: -0.25 * pull, legRFwd: 0.12 * pull };
	};
/** Carrying a block with both arms in front (chest height). */
export const carryBlock: Clip = (t) => {
	const k = seg(t, 0, 8);
	return { armLFwd: 1.2 * k, armRFwd: 1.2 * k, armLOut: -0.1 * k, armROut: -0.1 * k, lean: 0.04 * k };
};
/** Laying a carried block down in front (bend at `at`, release, straighten). */
export const layBlock =
	(at: number): Clip =>
	(t, _l, B) => {
		const hold = seg(t, 0, 8);
		const down = seg(t, at - 14, at);
		const back = seg(t, at + 6, at + 22);
		const k = down * (1 - back);
		return { armLFwd: (1.2 - 0.35 * k) * hold * (1 - back), armRFwd: (1.2 - 0.35 * k) * hold * (1 - back), armLOut: -0.1, armROut: -0.1, lean: 0.55 * k, hipY: -0.25 * B.legVis * k, headPitch: 0.25 * k };
	};
/** Build tool: arm aims at a spot and places blocks with small taps every `every` frames. */
export const buildAim =
	(side: 'L' | 'R' = 'R', every = 18, fwd = 1.25): Clip =>
	(t, len) => {
		const k = seg(t, 0, 8) * (1 - seg(t, len - 8, len));
		const tap = Math.max(0, Math.sin((t / every) * Math.PI * 2)) ** 3 * 0.12;
		return side === 'R' ? { armRFwd: (fwd + tap) * k, armROut: -0.05 * k, lean: 0.05 * k } : { armLFwd: (fwd + tap) * k, armLOut: -0.05 * k, lean: 0.05 * k };
	};
/** Trying to fold a stiff board in front with both hands: push in, it springs back. */
export const foldTry: Clip = (t, len) => {
	const k = seg(t, 0, 8) * (1 - seg(t, len - 8, len));
	const sq = Math.max(0, Math.sin((t / 22) * Math.PI)) * 0.25;
	return { armLFwd: 1.15 * k, armRFwd: 1.15 * k, armLOut: (0.2 - sq) * k, armROut: (0.2 - sq) * k, lean: 0.08 * k, headPitch: 0.15 * k };
};
/** Rubbing the top of the head (after the bump). */
export const rubHead: Clip = (t, len) => {
	const k = seg(t, 0, 6) * (1 - seg(t, len - 8, len));
	return { armRFwd: 2.6 * k, armROut: 0.5 * k + 0.08 * Math.sin(t / 2.5) * k, headPitch: 0.15 * k, headRoll: -0.08 * k, lean: 0.05 * k };
};
/** Pulling a curtain open with both arms sweeping outward. */
export const openCurtain: Clip = (t) => {
	const k = seg(t, 0, 10);
	const sweep = seg(t, 10, 30);
	return { armLFwd: 1.5 * k * (1 - 0.6 * sweep), armRFwd: 1.5 * k * (1 - 0.6 * sweep), armLOut: 0.9 * sweep * k, armROut: 0.9 * sweep * k, lean: 0.06 * k };
};
/** Showing the inventory: hand taps the hip, then the palm opens up in front (item appears / vanishes). */
export const showInventory: Clip = (t, len) => {
	const k = seg(t, 0, 8) * (1 - seg(t, len - 10, len));
	const tap = seg(t, 2, 10) * (1 - seg(t, 14, 22));
	const open = seg(t, 18, 28);
	return { armRFwd: (0.2 * tap + 1.15 * open) * k, armROut: (0.35 * tap - 0.05 * open) * k, armLFwd: 0.25 * k, headPitch: 0.12 * open * k };
};
/** Lifting something heavy in front (strain, knees bent). */
export const liftHeavy: Clip = (t, len, B) => {
	const k = seg(t, 0, 10) * (1 - seg(t, len - 10, len));
	const sh = 0.04 * Math.sin(t / 2);
	return { armLFwd: 1.0 * k, armRFwd: 1.0 * k, armLOut: -0.15, armROut: -0.15, lean: (0.25 + sh) * k, hipY: -0.18 * B.legVis * k, headPitch: -0.05 * k };
};
/** Lifting something that turns out weightless (up fast, arms overshoot). */
export const liftLight: Clip = (t, len) => {
	const k = backOut(t / 10, 2.0) * (1 - seg(t, len - 10, len));
	return { armLFwd: 2.2 * k, armRFwd: 2.2 * k, armLOut: -0.1, armROut: -0.1, lean: -0.12 * k, headPitch: -0.15 * k };
};
/** Reading something in front (lean in, head down a little), hands on knees. */
export const readLean: Clip = (t, len) => {
	const k = seg(t, 0, 14) * (1 - seg(t, len - 10, len));
	return { lean: 0.28 * k, headPitch: 0.18 * k, armLFwd: 0.4 * k, armRFwd: 0.4 * k, armLOut: -0.05, armROut: -0.05 };
};
/** Stepping back from an edge (arms windmill once). */
export const backOff: Clip = (t) => {
	const k = Math.sin(clamp01(t / 18) * Math.PI);
	return { lean: -0.2 * k, armLFwd: 1.2 * k, armRFwd: 0.8 * k, armLOut: 0.5 * k, armROut: 0.5 * k };
};
/** Looking down with shame (chin down, shoulders in). */
export const shame: Clip = (t, len) => {
	const k = seg(t, 0, 16) * (1 - seg(t, len - 14, len));
	return { headPitch: 0.42 * k, lean: 0.08 * k, armLFwd: 0.15 * k, armRFwd: 0.15 * k, armLOut: -0.08 * k, armROut: -0.08 * k };
};
/** A falling citizen: arms flail up, legs kick (used with a dropping path). */
export const fallFlail: Clip = (t) => ({ armLFwd: 2.6 + 0.4 * Math.sin(t / 2), armRFwd: 2.4 + 0.4 * Math.sin(t / 2 + 1.5), armLOut: 0.6, armROut: 0.6, legLFwd: 0.4 * Math.sin(t / 3), legRFwd: -0.4 * Math.sin(t / 3), lean: -0.2 });
