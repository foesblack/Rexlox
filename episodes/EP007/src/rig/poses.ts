import type { Pose } from '../master';

/**
 * Episode poses, written only with the master rig's Pose values (the rig
 * clamps them to its safe limits, so the blocky body never tears).
 * Angles: 0 = arm hanging down; armRight + = up on the image left side,
 * armLeft − = up on the image right side.
 */
type PoseFn = (frame: number, base: Pose) => Partial<Pose>;

const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);

/** Both arms straight up, waving a little (cheering / playing). */
export const cheer: PoseFn = (f) => ({
	armRight: 145 + sin(f, 14) * 12,
	armLeft: -145 + sin(f, 14, 1.4) * 12,
	headRotate: sin(f, 20) * 5,
});

/** Jumping in place. */
export const jump =
	(height = 60, period = 16, phase = 0): PoseFn =>
	(f) => ({
		bodyY: -Math.abs(sin(f, period * 2, phase)) * height,
		armRight: 120 + sin(f, period, phase) * 25,
		armLeft: -120 - sin(f, period, phase) * 25,
	});

/** Point toward the image right with the character's left arm. */
export const pointRight: PoseFn = () => ({ armLeft: -95, headRotate: 3 });

/** Point toward the image left with the character's right arm. */
export const pointLeft: PoseFn = () => ({ armRight: 95, headRotate: -3 });

/** Shaking a raised fist (scolding). */
export const scold: PoseFn = (f) => ({ armLeft: -150 + sin(f, 6) * 10, headRotate: sin(f, 6) * 3 });

/** Hands up in shock. */
export const shock: PoseFn = (f) => ({
	armRight: 120 + sin(f, 5) * 4,
	armLeft: -120 - sin(f, 5) * 4,
	torsoY: -4,
	headY: -4,
});

/** Shrug / confused: both arms out sideways. */
export const shrug: PoseFn = (f) => ({ armRight: 60, armLeft: -60, headRotate: 6 + sin(f, 30) * 2 });

/** Belly laugh: fast bounce of the upper body. */
export const laugh: PoseFn = (f) => ({
	torsoY: -3 + sin(f, 5) * 4,
	headRotate: sin(f, 10) * 6,
	armRight: 20 + sin(f, 5) * 6,
	armLeft: -20 - sin(f, 5) * 6,
});

/** Front-view push-up stand-in: squat bob with arms forward-out (side view is not defined yet). */
export const pushup: PoseFn = (f) => {
	const d = (1 - Math.cos((f / 14) * Math.PI * 2)) / 2;
	return { bodyY: d * 70, torsoY: 4 * d, armRight: 80, armLeft: -80, headY: 3 * d };
};

/** Sitting down behind a desk: the whole body drops. */
export const sit =
	(amount: number): PoseFn =>
	() => ({ bodyY: 160 * amount });

/** Holding something out with both hands (giving the report card). */
export const give: PoseFn = () => ({ armRight: 70, armLeft: -70 });

/** Friendly wave with the character's left arm (image right). */
export const wave: PoseFn = (f) => ({ armLeft: -128 + sin(f, 18) * 16, headRotate: -3 });

/* ---------- EP007 gestures ---------- */

/**
 * Hammering: the chosen arm ('right' = character's right arm, image left)
 * swings up and strikes down every `period` frames. Use with
 * <Actor hold="hammer" holdArm={arm} />. hammerHits() gives the landing frames.
 */
export const hammer =
	(period = 14, phase = 0, arm: 'right' | 'left' = 'right'): PoseFn =>
	(f) => {
		const t = (((f + phase) % period) + period) % period / period;
		// Fast strike (0 → 0.25), slower lift (0.25 → 1).
		const lift = t < 0.25 ? 1 - t / 0.25 : (t - 0.25) / 0.75;
		const swing = 40 + lift * 110;
		const dir = arm === 'right' ? 1 : -1;
		return {
			armRight: arm === 'right' ? swing : 20,
			armLeft: arm === 'left' ? -swing : -20,
			torsoY: -2 + (1 - lift) * 4,
			headRotate: dir * (-2 + (1 - lift) * 3),
			headY: (1 - lift) * 2,
		};
	};

/** Local frames (from 0) at which a hammer() pose lands, within `len` frames. */
export const hammerHits = (len: number, period = 14, phase = 0) => {
	const out: number[] = [];
	for (let f = 0; f < len; f++) if ((((f + phase) % period) + period) % period === Math.round(period * 0.25)) out.push(f);
	return out;
};

/** Building: alternate arms reaching up to place blocks, small body bounce. */
export const build: PoseFn = (f) => ({
	armRight: 70 + Math.max(0, sin(f, 20)) * 70,
	armLeft: -70 - Math.max(0, -sin(f, 20)) * 70,
	bodyY: -Math.abs(sin(f, 20)) * 14,
	headRotate: sin(f, 20) * 4,
});

/** Head turn (front view only: tilt + lean toward a side, side views are not defined). */
export const headTurn =
	(dir: 1 | -1 = 1, at = 0): PoseFn =>
	(f) => {
		const p = Math.min(1, Math.max(0, (f - at) / 8));
		return { headRotate: 8 * dir * p, bodyX: 10 * dir * p };
	};

/** Body bounce: happy bouncing in place. */
export const bounce =
	(height = 30, period = 12): PoseFn =>
	(f) => ({
		bodyY: -Math.abs(sin(f, period * 2)) * height,
		torsoY: -2,
		armRight: 25 + Math.abs(sin(f, period * 2)) * 30,
		armLeft: -25 - Math.abs(sin(f, period * 2)) * 30,
	});

/** Angry: fists down and out, shaking. */
export const angry: PoseFn = (f) => ({
	armRight: 28 + sin(f, 4) * 6,
	armLeft: -28 - sin(f, 4) * 6,
	torsoY: -3,
	headRotate: sin(f, 4) * 2.5,
});

/** Angry pointing up (at the leaking roof) with the character's left arm. */
export const pointUp: PoseFn = (f) => ({ armLeft: -160, armRight: 20 + sin(f, 5) * 6, headRotate: -4 });

/** Proud: hands on hips feel (arms out), chest up. */
export const proud: PoseFn = (f) => ({ armRight: 35, armLeft: -35, torsoY: -4, headRotate: sin(f, 40) * 2 });

/** Holding a small device at the lap with both hands (ending punchline only). */
export const playDevice: PoseFn = (f) => ({ armRight: 38, armLeft: -38, headRotate: -3 + sin(f, 50) * 1.5, headY: 2 });

/** Presenting something (palm-up offer) with the character's left arm. */
export const offer: PoseFn = () => ({ armLeft: -75, armRight: 10, headRotate: 3 });
