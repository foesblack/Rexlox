import { interpolate, spring } from 'remotion';
import { computeLayout, leftArmMasterPivot, leftArmTop, type BodyLayout } from './layout';
import type { CharacterSpec } from './types';

/**
 * R6 Animation Rig (v1, generalized from the Rexlox rig).
 *
 * A pose is a small set of numbers. The rig converts it into SVG transforms
 * for the groups of <R6Character />, always rotating around the pivots of the
 * character's own BodyLayout, so parts stay attached at any body scale.
 *
 * Units: base viewBox units (1H = head width = 250 units).
 * Angles: degrees, SVG clockwise. Arm angle 0 = hanging straight down;
 * a negative angle swings the character's left arm (image right) outward/up.
 */
export type Pose = {
	/** Whole-body offset (moves everything, including the feet). */
	bodyX: number;
	bodyY: number;
	/** Upper-body offset: torso, head and arms. Legs stay planted. */
	torsoY: number;
	/** Head tilt around the neck pivot. Hair and accessories follow the head. */
	headRotate: number;
	headY: number;
	/** Absolute arm angles. */
	armRight: number;
	armLeft: number;
	/** Leg lift (positive = up) and small rotation around the hip pivots. */
	legRightLift: number;
	legLeftLift: number;
	legRightRotate: number;
	legLeftRotate: number;
};

export type CharacterPart =
	| 'root'
	| 'shadow'
	| 'hairBack'
	| 'head'
	| 'face'
	| 'hair'
	| 'accessories'
	| 'torso'
	| 'armRight'
	| 'armLeft'
	| 'legRight'
	| 'legLeft'
	| 'hips'
	| 'fx';

export type PartTransforms = Partial<Record<CharacterPart, string>>;

export type AnimationName = 'idle' | 'wave' | 'walk';

export type AnimationInput = {
	frame: number;
	fps: number;
	/** Length of the clip. Used to ease back into the master pose at the end. */
	durationInFrames: number;
};

/** Safe range per value, so animation never tears the blocky body apart. */
const LIMITS: { [K in keyof Pose]: [number, number] } = {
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

const clampPose = (pose: Pose): Pose => {
	const out = { ...pose };
	(Object.keys(LIMITS) as (keyof Pose)[]).forEach((key) => {
		const [min, max] = LIMITS[key];
		out[key] = Math.min(max, Math.max(min, pose[key]));
	});
	return out;
};

/** Linear blend between two poses (t = 0 → a, t = 1 → b). */
export const mixPoses = (a: Pose, b: Pose, t: number): Pose => {
	const out = { ...a };
	(Object.keys(a) as (keyof Pose)[]).forEach((key) => {
		out[key] = a[key] + (b[key] - a[key]) * t;
	});
	return out;
};

const fmt = (n: number) => Number(n.toFixed(3));

const BLEND_FRAMES = 12;

/**
 * 0 → 1 at the start of a clip and back to 0 at its end (spring-smoothed),
 * so every clip starts and ends exactly in the master pose.
 */
const clipWeight = ({ frame, fps, durationInFrames }: AnimationInput): number => {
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

export type Rig = ReturnType<typeof createRig>;

/** Builds the rig for one character spec (pivots come from its scaled body). */
export const createRig = (spec: Pick<CharacterSpec, 'scale' | 'masterPose' | 'top'>, layout?: BodyLayout) => {
	const L = layout ?? computeLayout(spec.scale, spec.top.sleeve.length);
	const master = spec.masterPose;
	const P = L.pivots;
	const armLeftPivot = leftArmMasterPivot(L, master);
	/** Left-arm angle at which the arm counts as fully hanging (mirror of the right arm). */
	const leftHangAngle = -master.armRight;

	/** The approved master pose (identical to the static component). */
	const MASTER_POSE: Pose = {
		bodyX: 0,
		bodyY: 0,
		torsoY: 0,
		headRotate: 0,
		headY: 0,
		armRight: master.armRight,
		armLeft: master.armLeft,
		legRightLift: 0,
		legLeftLift: 0,
		legRightRotate: 0,
		legLeftRotate: 0,
	};

	const leftShoulderOffset = (angle: number) => {
		const top = leftArmTop(L, angle, leftHangAngle);
		return { x: top.x - armLeftPivot.x, y: top.y - armLeftPivot.y };
	};

	/** Converts a pose into partTransforms for <R6Character />. */
	const poseToPartTransforms = (rawPose: Pose): PartTransforms => {
		const p = clampPose(rawPose);
		const upper = `translate(0 ${fmt(p.torsoY)})`;
		const head = `${upper} translate(0 ${fmt(p.headY)}) rotate(${fmt(p.headRotate)} ${P.head.x} ${P.head.y})`;
		const leftShoulder = leftShoulderOffset(p.armLeft);

		return {
			root: `translate(${fmt(p.bodyX)} ${fmt(p.bodyY)})`,
			// The ground shadow follows horizontal movement only; it stays on the floor.
			shadow: `translate(${fmt(p.bodyX)} 0)`,
			torso: upper,
			// Hair, accessories and the FX layer are inside the head group and follow it.
			head,
			// Long back hair is drawn behind the body but belongs to the head.
			hairBack: head,
			armRight: `${upper} rotate(${fmt(p.armRight - master.armRight)} ${P.armRight.x} ${P.armRight.y})`,
			armLeft: `${upper} translate(${fmt(leftShoulder.x)} ${fmt(leftShoulder.y)}) rotate(${fmt(p.armLeft - master.armLeft)} ${armLeftPivot.x} ${armLeftPivot.y})`,
			legRight: `translate(0 ${fmt(-p.legRightLift)}) rotate(${fmt(p.legRightRotate)} ${P.legRight.x} ${P.legRight.y})`,
			legLeft: `translate(0 ${fmt(-p.legLeftLift)}) rotate(${fmt(p.legLeftRotate)} ${P.legLeft.x} ${P.legLeft.y})`,
		};
	};

	/** Idle: gentle breathing of the upper body, tiny head and arm sway. */
	const idlePose = (input: AnimationInput): Pose => {
		const s = input.frame / input.fps;
		const breathe = 0.5 + 0.5 * wave(s, 2.4);
		const target: Pose = {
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
	const wavePose = (input: AnimationInput): Pose => {
		const { frame, fps } = input;
		const s = frame / fps;
		const raise = spring({ frame, fps, config: { damping: 12, mass: 0.7 } });
		const swing = wave(s, 0.6) * 16 * Math.min(1, raise);
		const breathe = 0.5 + 0.5 * wave(s, 2.4);
		const target: Pose = {
			...MASTER_POSE,
			torsoY: -breathe * 3,
			headRotate: interpolate(raise, [0, 1], [0, -3]),
			armLeft: interpolate(raise, [0, 1], [MASTER_POSE.armLeft, -128]) + swing,
			armRight: MASTER_POSE.armRight + wave(s, 2.4) * 1.5,
		};
		return mixPoses(MASTER_POSE, target, clipWeight(input));
	};

	/** Walk (front view, in place): alternating leg lift, upper-body bob, arm swing. */
	const walkPose = (input: AnimationInput): Pose => {
		const s = input.frame / input.fps;
		const step = wave(s, 0.9);
		const target: Pose = {
			...MASTER_POSE,
			torsoY: -Math.abs(step) * 6,
			headRotate: step * 2,
			// Both arms hang (mirrored) and sway slightly with the steps.
			armRight: master.armRight - step * 5,
			armLeft: leftHangAngle - step * 5,
			legRightLift: Math.max(0, step) * 22,
			legLeftLift: Math.max(0, -step) * 22,
			legRightRotate: Math.max(0, step) * 2,
			legLeftRotate: -Math.max(0, -step) * 2,
		};
		return mixPoses(MASTER_POSE, target, clipWeight(input));
	};

	const animations: Record<AnimationName, (input: AnimationInput) => Pose> = {
		idle: idlePose,
		wave: wavePose,
		walk: walkPose,
	};

	return { layout: L, MASTER_POSE, poseToPartTransforms, animations, idlePose, wavePose, walkPose, armLeftPivot };
};
