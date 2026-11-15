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
