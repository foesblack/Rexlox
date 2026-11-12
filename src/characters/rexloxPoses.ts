import { interpolate, spring } from 'remotion';
import {
	REXLOX_ARM_HALF_WIDTH,
	REXLOX_LEFT_ARM_HANG_ANCHOR,
	REXLOX_LEFT_ARMPIT,
	REXLOX_MASTER_POSE,
	REXLOX_PIVOTS,
	type RexloxPart,
} from './Rexlox';

/**
 * REXLOX Animation Rig v1
 *
 * A pose is a small set of numbers. The rig converts it into SVG transforms
 * for the groups of the master component (src/characters/Rexlox.tsx), always
 * rotating around the fixed anatomical pivots in REXLOX_PIVOTS, so parts stay
 * attached. The design of the master component is not modified.
 *
 * Units: viewBox units of the master component (1H = head width = 250 units).
 * Angles: degrees, SVG clockwise. Arm angle 0 = hanging straight down;
 * a negative angle swings the character's left arm (image right) outward/up.
 */
export type RexloxPose = {
	/** Whole-body offset (moves everything, including the feet). */
	bodyX: number;
	bodyY: number;
	/** Upper-body offset: torso, head and arms. Legs stay planted. */
	torsoY: number;
	/** Head tilt around the neck pivot. Hair and goggles follow the head. */
	headRotate: number;
	headY: number;
	/** Absolute arm angles (master pose: armRight 6, armLeft -57). */
	armRight: number;
	armLeft: number;
	/** Leg lift (positive = up) and small rotation around the hip pivots. */
	legRightLift: number;
	legLeftLift: number;
	legRightRotate: number;
	legLeftRotate: number;
};

/** The approved master pose (identical to the static component). */
export const MASTER_POSE: RexloxPose = {
	bodyX: 0,
	bodyY: 0,
	torsoY: 0,
	headRotate: 0,
	headY: 0,
	armRight: REXLOX_MASTER_POSE.armRight,
	armLeft: REXLOX_MASTER_POSE.armLeft,
	legRightLift: 0,
	legLeftLift: 0,
	legRightRotate: 0,
	legLeftRotate: 0,
};

/** Safe range per value, so animation never tears the blocky body apart. */
const LIMITS: { [K in keyof RexloxPose]: [number, number] } = {
	bodyX: [-400, 400],
	bodyY: [-200, 200],
	torsoY: [-8, 4],
	headRotate: [-8, 8],
	headY: [-6, 4],
	armRight: [-30, 160],
	armLeft: [-160, 30],
	legRightLift: [0, 30],
	legLeftLift: [0, 30],
	legRightRotate: [-6, 6],
	legLeftRotate: [-6, 6],
};

const clampPose = (pose: RexloxPose): RexloxPose => {
	const out = { ...pose };
	(Object.keys(LIMITS) as (keyof RexloxPose)[]).forEach((key) => {
		const [min, max] = LIMITS[key];
		out[key] = Math.min(max, Math.max(min, pose[key]));
	});
	return out;
};

/** Linear blend between two poses (t = 0 → a, t = 1 → b). */
export const mixPoses = (a: RexloxPose, b: RexloxPose, t: number): RexloxPose => {
	const out = { ...a };
	(Object.keys(a) as (keyof RexloxPose)[]).forEach((key) => {
		out[key] = a[key] + (b[key] - a[key]) * t;
	});
	return out;
};

const fmt = (n: number) => Number(n.toFixed(3));

/** Left-arm angle at which the arm counts as fully hanging (mirror of the right arm). */
const LEFT_ARM_HANG_ANGLE = -REXLOX_MASTER_POSE.armRight;

/** Top-center point of the left arm when it rotates around the armpit hinge. */
const armpitPivot = (angleDeg: number) => {
	const a = (angleDeg * Math.PI) / 180;
	return {
		x: REXLOX_LEFT_ARMPIT.x + REXLOX_ARM_HALF_WIDTH * Math.cos(a),
		y: REXLOX_LEFT_ARMPIT.y + REXLOX_ARM_HALF_WIDTH * Math.sin(a),
	};
};

/**
 * Shoulder anchor offset for the character's left arm.
 * - Master angle or higher (waving): the arm rotates around the armpit hinge,
 *   so its inner corner stays on the torso and no gap can appear.
 * - Between the master angle and hanging: the arm's top slides smoothly to the
 *   mirrored right-shoulder point (REXLOX_LEFT_ARM_HANG_ANCHOR).
 */
const leftShoulderOffset = (angle: number) => {
	const master = REXLOX_MASTER_POSE.armLeft;
	let top: { x: number; y: number };
	if (angle <= master) {
		top = armpitPivot(angle);
	} else {
		const w = Math.min(1, (angle - master) / (LEFT_ARM_HANG_ANGLE - master));
		const from = armpitPivot(master);
		top = {
			x: from.x + (REXLOX_LEFT_ARM_HANG_ANCHOR.x - from.x) * w,
			y: from.y + (REXLOX_LEFT_ARM_HANG_ANCHOR.y - from.y) * w,
		};
	}
	return { x: top.x - REXLOX_PIVOTS.armLeft.x, y: top.y - REXLOX_PIVOTS.armLeft.y };
};

/** Converts a pose into partTransforms for the <Rexlox /> component. */
export const poseToPartTransforms = (rawPose: RexloxPose): Partial<Record<RexloxPart, string>> => {
	const p = clampPose(rawPose);
	const P = REXLOX_PIVOTS;
	const upper = `translate(0 ${fmt(p.torsoY)})`;
	const head = `${upper} translate(0 ${fmt(p.headY)}) rotate(${fmt(p.headRotate)} ${P.head.x} ${P.head.y})`;
	const leftShoulder = leftShoulderOffset(p.armLeft);

	return {
		root: `translate(${fmt(p.bodyX)} ${fmt(p.bodyY)})`,
		// The ground shadow follows horizontal movement only; it stays on the floor.
		shadow: `translate(${fmt(p.bodyX)} 0)`,
		torso: upper,
		// Head, hair and goggles share one transform so they never separate.
		head,
		hair: head,
		goggles: head,
		// The FX layer (tear, anger vein) belongs to the face, so it follows the head.
		fx: head,
		armRight: `${upper} rotate(${fmt(p.armRight - REXLOX_MASTER_POSE.armRight)} ${P.armRight.x} ${P.armRight.y})`,
		armLeft: `${upper} translate(${fmt(leftShoulder.x)} ${fmt(leftShoulder.y)}) rotate(${fmt(p.armLeft - REXLOX_MASTER_POSE.armLeft)} ${P.armLeft.x} ${P.armLeft.y})`,
		legRight: `translate(0 ${fmt(-p.legRightLift)}) rotate(${fmt(p.legRightRotate)} ${P.legRight.x} ${P.legRight.y})`,
		legLeft: `translate(0 ${fmt(-p.legLeftLift)}) rotate(${fmt(p.legLeftRotate)} ${P.legLeft.x} ${P.legLeft.y})`,
	};
};

export type RexloxAnimationName = 'idle' | 'wave' | 'walk';

export type RexloxAnimationInput = {
	frame: number;
	fps: number;
	/** Length of the clip. Used to ease back into the master pose at the end. */
	durationInFrames: number;
};

const BLEND_FRAMES = 12;

/**
 * 0 → 1 at the start of a clip and back to 0 at its end (spring-smoothed),
 * so every clip starts and ends exactly in the master pose.
 */
const clipWeight = ({ frame, fps, durationInFrames }: RexloxAnimationInput): number => {
	const config = { damping: 200 };
	const fadeIn = spring({ frame, fps, config, durationInFrames: BLEND_FRAMES });
	const fadeOut = spring({
		frame: frame - (durationInFrames - BLEND_FRAMES),
		fps,
		config,
		durationInFrames: BLEND_FRAMES,
	});
	return fadeIn * (1 - fadeOut);
};

const wave = (seconds: number, periodSeconds: number, phase = 0) =>
	Math.sin((seconds / periodSeconds) * Math.PI * 2 + phase);

/** Idle: gentle breathing of the upper body, tiny head and arm sway. */
export const idlePose = (input: RexloxAnimationInput): RexloxPose => {
	const s = input.frame / input.fps;
	const breathe = 0.5 + 0.5 * wave(s, 2.4);
	const target: RexloxPose = {
		...MASTER_POSE,
		torsoY: -breathe * 4,
		headY: -breathe * 1,
		headRotate: wave(s, 3.6) * 1.5,
		armRight: MASTER_POSE.armRight + wave(s, 2.4, 0.6) * 1.5,
		armLeft: MASTER_POSE.armLeft + wave(s, 2.4, 0.9) * 2,
	};
	return mixPoses(MASTER_POSE, target, clipWeight(input));
};

/** Wave: the left arm rises with a spring, then waves side to side. */
export const wavePose = (input: RexloxAnimationInput): RexloxPose => {
	const { frame, fps } = input;
	const s = frame / fps;
	const raise = spring({ frame, fps, config: { damping: 12, mass: 0.7 } });
	const swing = wave(s, 0.6) * 16 * Math.min(1, raise);
	const breathe = 0.5 + 0.5 * wave(s, 2.4);
	const target: RexloxPose = {
		...MASTER_POSE,
		torsoY: -breathe * 3,
		headRotate: interpolate(raise, [0, 1], [0, -3]),
		armLeft: interpolate(raise, [0, 1], [MASTER_POSE.armLeft, -128]) + swing,
		armRight: MASTER_POSE.armRight + wave(s, 2.4) * 1.5,
	};
	return mixPoses(MASTER_POSE, target, clipWeight(input));
};

/** Walk (front view, in place): alternating leg lift, upper-body bob, arm swing. */
export const walkPose = (input: RexloxAnimationInput): RexloxPose => {
	const s = input.frame / input.fps;
	const step = wave(s, 0.9);
	const target: RexloxPose = {
		...MASTER_POSE,
		torsoY: -Math.abs(step) * 6,
		headRotate: step * 2,
		// Both arms hang (mirrored) and sway slightly with the steps.
		armRight: 6 - step * 5,
		armLeft: -6 - step * 5,
		legRightLift: Math.max(0, step) * 22,
		legLeftLift: Math.max(0, -step) * 22,
		legRightRotate: Math.max(0, step) * 2,
		legLeftRotate: -Math.max(0, -step) * 2,
	};
	return mixPoses(MASTER_POSE, target, clipWeight(input));
};

export const REXLOX_ANIMATIONS: Record<RexloxAnimationName, (input: RexloxAnimationInput) => RexloxPose> = {
	idle: idlePose,
	wave: wavePose,
	walk: walkPose,
};
