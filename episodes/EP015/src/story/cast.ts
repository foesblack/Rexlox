import type { Expression, Pose } from '../master';
import { filteredPose, type PoseInput } from '../rig/Actor';
import { aimArm, bodyForGrip, geo, handRel, type CastId } from '../world/body';
import { CAR, LEFT, type V3 } from '../world/space';
import { B } from './beats';
import { gripPoint, sF } from './car';
import { lerp, moving, rampF, sin, step, track, track2 } from './tracks';

/**
 * EP015 cast blocking in world cm, global frames. Every body position, arm
 * angle and expression is a pure function of the global frame, so the
 * picture (Actor) and the checks (scripts/check-world.mjs) use the SAME pose.
 *
 * Rig limits respected: the right arm only reaches to the image left, the left
 * arm only to the image right; nothing is handed from one hand to the other.
 */

type Anim = 'idle' | 'walk' | 'run';
export type CastFrame = { x: number; z: number; anim: Anim; visible: boolean };

const RIGHT = { x: -LEFT.x, z: -LEFT.z };
/** The car is being moved (pulled out or dragged back): the people holding it step. */
const carMoving = (g: number) => Math.abs(sF(g + 1) - sF(g - 1)) > 0.8;

/* ---------------- Fixed spots ---------------- */

/** Rexlox's hand enters the portal here (screen right part, above the floor). */
export const PORTAL_HAND = { x: 125, y: 95 } as const;
export const REX_TV = { x: bodyForGrip('REXLOX', 'R', PORTAL_HAND.x, PORTAL_HAND.y), z: 30 };

/** Ayah's body while gripping the car: beside the grip, never closer to the TV than z 22. */
export const ayahGripBody = (g: number) => {
	const G = gripPoint(g, 'AYAH');
	// Slightly BEHIND the grip (towards the TV): on this flank, stepping towards the camera would walk into the car.
	return { x: bodyForGrip('AYAH', 'L', G.x, G.y), z: Math.max(22, G.z - 12) };
};
export const rexGripBody = (g: number) => {
	const G = gripPoint(g, 'REX');
	return { x: bodyForGrip('REXLOX', 'R', G.x, G.y), z: Math.max(30, G.z) };
};

/* ---------------- Positions ---------------- */

const REX_KEYS_A: [number, number, number][] = [
	[0, REX_TV.x, REX_TV.z],
	[404, REX_TV.x, REX_TV.z],
	[416, 236, 30],
	[446, 236, 30],
];

const rexGripStart = () => rexGripBody(B.REX_GRIP);
const rexLetGo = () => rexGripBody(B.REX_LETGO);

/** Ayah's right hand while being dragged (the hand Rexlox catches): straight out to the image left. */
export const AYAH_RESCUE_ARM = 80;

const rexRescue = (g: number) => {
	// Rexlox's left fist holds Ayah's right fist: body placed so the straight arm reaches it.
	const h = handWorld('AYAH', g, 'R');
	return { x: bodyForGrip('REXLOX', 'L', h.x, h.y), z: Math.max(30, h.z + 10) };
};

export const castAt = (id: CastId, g: number): CastFrame => {
	if (id === 'REXLOX') {
		if (g < 446) {
			const p = track2(REX_KEYS_A, g);
			return { ...p, anim: moving(REX_KEYS_A, g) ? 'walk' : 'idle', visible: true };
		}
		if (g < B.REX_GRIP) {
			// Steps forward first (around the carton he set down), then to the visible flank of the car.
			const b = rexGripStart();
			const keys: [number, number, number][] = [
				[446, 236, 30],
				[466, 240, 112],
				[B.REX_GRIP - 2, b.x, b.z],
			];
			return { ...track2(keys, g), anim: moving(keys, g) ? 'walk' : 'idle', visible: true };
		}
		if (g < B.REX_LETGO) return { ...rexGripBody(g), anim: carMoving(g) ? 'walk' : 'idle', visible: true };
		if (g < 950) {
			const s = rexLetGo();
			const keys: [number, number, number][] = [
				[B.REX_LETGO, s.x, s.z],
				[808, s.x + 6, s.z + 14],
				// Runs round in FRONT of everyone (close to the camera) so he never crosses Ayah's face.
				[842, 60, 790],
				[868, -300, 850],
				[897, -430, 450],
				[932, -392, 80],
				[950, rexRescue(950).x, rexRescue(950).z],
			];
			// Steady running speed between the corners (no speed spikes).
			const p = g >= 808 && g < 932 ? track2(keys, g, (t) => t) : track2(keys, g);
			const run = g >= 808 && g < 934;
			return { ...p, anim: run ? 'run' : moving(keys, g) ? 'walk' : 'idle', visible: true };
		}
		// Holds Ayah's hand while pulling him clear: the body follows that hand until Ayah is safe.
		if (g < B.SAFE + 4) return { ...rexRescue(g), anim: 'walk', visible: true };
		const r = rexRescue(B.SAFE + 4);
		const keys: [number, number, number][] = [
			[B.SAFE + 4, r.x, r.z],
			[1080, -335, 300],
			[1416, -335, 300],
			[1440, -320, 345],
		];
		return { ...track2(keys, g), anim: moving(keys, g) ? 'walk' : 'idle', visible: true };
	}
	if (id === 'AYAH') {
		if (g < B.AYAH_IN) return { x: 470, z: 567, anim: 'idle', visible: false };
		if (g < B.AYAH_GRIP) {
			const keys: [number, number, number][] = [
				[B.AYAH_IN, 432, 567],
				[B.AYAH_ARRIVE, 318, 52],
				[B.AYAH_RUN, 318, 52],
				[398, 300, 110],
				[B.AYAH_LEFT - 4, -196, 110],
				[B.AYAH_LEFT + 6, -196, 40],
				[B.AYAH_GRIP, ayahGripBody(B.AYAH_GRIP).x, ayahGripBody(B.AYAH_GRIP).z],
			];
			const run = g >= B.AYAH_RUN && g < B.AYAH_LEFT;
			return { ...track2(keys, g), anim: run ? 'run' : moving(keys, g) ? 'walk' : 'idle', visible: true };
		}
		if (g < B.RELEASE) return { ...ayahGripBody(g), anim: carMoving(g) ? 'walk' : 'idle', visible: true };
		const a = ayahGripBody(B.RELEASE);
		const keys: [number, number, number][] = [
			[B.RELEASE, a.x, a.z],
			[B.SAFE, -240, 262],
		];
		return { ...track2(keys, g), anim: moving(keys, g) ? 'walk' : 'idle', visible: true };
	}
	// IBU: enters through the right-wall door after it opens.
	if (g < B.DOOR + 2) return { x: 470, z: 567, anim: 'idle', visible: false };
	const keys: [number, number, number][] = [
		[B.DOOR + 2, 432, 567],
		[B.IBU_STOP, 40, 400],
	];
	return { ...track2(keys, g), anim: moving(keys, g) ? 'walk' : 'idle', visible: true };
};

/* ---------------- Poses ---------------- */

const hang = { R: 6, L: -6 };
const breath = (g: number, k = 1) => sin(g, 46) * 3 * k;

/** Arm angle aimed at a world point from the body at frame g (pose-independent solve, neutral torso). */
const aimAt = (id: CastId, g: number, arm: 'R' | 'L', target: { x: number; y: number }) => {
	const b = castAt(id, g);
	return aimArm(id, arm, target.x - b.x, target.y, geo(id).rig.MASTER_POSE);
};

/** Partial pose overrides (absolute) for frame g. */
export const poseAt = (id: CastId, g: number): Partial<Pose> => {
	if (id === 'REXLOX') return rexPose(g);
	if (id === 'AYAH') return ayahPose(g);
	return ibuPose(g);
};

const rexPose = (g: number): Partial<Pose> => {
	const out: Partial<Pose> = {};
	// Right arm.
	const aimTV = aimAt('REXLOX', g, 'R', PORTAL_HAND);
	if (g < B.REACH) out.armRight = hang.R + breath(g);
	else if (g < B.TOUCH) out.armRight = lerp(hang.R, aimTV, rampF(g, B.REACH, B.TOUCH - 4));
	else if (g < B.CHICKEN_PULL) out.armRight = aimTV;
	else if (g < B.CHICKEN_OUT) out.armRight = lerp(aimTV, 128, rampF(g, B.CHICKEN_PULL, B.CHICKEN_OUT));
	else if (g < 205) out.armRight = 128 + sin(g, 30) * 4;
	else if (g < B.TOSS) out.armRight = lerp(128, 156, rampF(g, 205, B.TOSS));
	else if (g < 226) out.armRight = lerp(156, 40, rampF(g, B.TOSS, 226));
	else if (g < B.CARTON_REACH) out.armRight = lerp(40, hang.R + breath(g), rampF(g, 226, 240));
	else if (g < B.CARTON_TOUCH) out.armRight = lerp(hang.R, aimTV, rampF(g, B.CARTON_REACH, B.CARTON_TOUCH - 3));
	else if (g < B.CARTON_GRIP + 2) out.armRight = aimTV;
	else if (g < B.CARTON_OUT) out.armRight = lerp(aimTV, 40, rampF(g, B.CARTON_GRIP + 2, B.CARTON_OUT));
	else if (g < 420) out.armRight = 40 + breath(g, 0.6);
	else if (g < B.CARTON_DROP) out.armRight = lerp(40, 22, rampF(g, 420, B.CARTON_DROP - 2));
	else if (g < 446) out.armRight = lerp(22, hang.R, rampF(g, B.CARTON_DROP, 444));
	else if (g < B.REX_GRIP - 8) out.armRight = hang.R + breath(g);
	else if (g < B.REX_LETGO) {
		const G = gripPoint(g, 'REX');
		const a = aimAt('REXLOX', g, 'R', G);
		out.armRight = g < B.REX_GRIP ? lerp(hang.R, a, rampF(g, B.REX_GRIP - 8, B.REX_GRIP)) : a;
	} else if (g < 815) out.armRight = lerp(60, 110, rampF(g, B.REX_LETGO, 812));
	else if (g < 858) out.armRight = 30 + sin(g, 14) * 18;
	else if (g < B.RELEASE) out.armRight = 40 + sin(g, 30) * 4;
	else if (g < B.SAFE + 4) out.armRight = 60;

	// Left arm (holds the remote until the snatch).
	if (g < B.REMOTE_RAISE) out.armLeft = hang.L - 2 - breath(g, 0.5);
	else if (g < B.PRESS_PHONE) out.armLeft = lerp(-8, -48, rampF(g, B.REMOTE_RAISE, B.PRESS_PHONE - 2));
	else if (g < 290) out.armLeft = lerp(-48, -8, rampF(g, B.PRESS_PHONE + 4, 290));
	else if (g < 358) out.armLeft = -8 - breath(g, 0.5);
	else if (g < B.SNATCH) out.armLeft = lerp(-8, -62, rampF(g, 358, B.SNATCH - 4));
	else if (g < 392) out.armLeft = lerp(-62, -10, rampF(g, B.SNATCH + 2, 392));
	else if (g < 858) out.armLeft = -10 - breath(g);
	else if (g < B.CATCH) {
		const h = handWorld('AYAH', g, 'R');
		const a = aimAt('REXLOX', g, 'L', h);
		out.armLeft = lerp(-10, a, rampF(g, 858, 905));
	} else if (g < B.SAFE + 4) out.armLeft = aimAt('REXLOX', g, 'L', handWorld('AYAH', g, 'R'));

	// Whole-body poses after the rescue.
	if (g >= B.SAFE + 4) {
		if (g < 1240) Object.assign(out, { armRight: 34 + sin(g, 30) * 4, armLeft: -34 - sin(g, 30) * 4, torsoY: 3 + sin(g, 18) * 2, headY: 3 });
		else if (g < 1337) Object.assign(out, { armRight: 120 + sin(g, 14) * 5, armLeft: -120 - sin(g, 14, 0.6) * 5, headY: -3 });
		else if (g < B.CTA) Object.assign(out, { armRight: 6, armLeft: -6, torsoY: 4, headY: 4, headRotate: -5 + sin(g, 60) * 1.5 });
		else Object.assign(out, { armRight: 60 + sin(g, 40) * 5, armLeft: -60 - sin(g, 40, 0.5) * 5, headRotate: 6 + sin(g, 34) * 3 });
	}
	if (g >= B.SOFA_HIT && g < B.SOFA_HIT + 16) out.headRotate = -5 * Math.sin(((g - B.SOFA_HIT) / 16) * Math.PI);
	return out;
};

const ayahPose = (g: number): Partial<Pose> => {
	const out: Partial<Pose> = {};
	// Right arm: snatches and holds the remote, later held by Rexlox.
	if (g < 360) out.armRight = hang.R - breath(g);
	else if (g < B.SNATCH) out.armRight = lerp(hang.R, aimAt('AYAH', g, 'R', handWorld('REXLOX', g, 'L')), rampF(g, 360, B.SNATCH - 1));
	else if (g < 386) out.armRight = lerp(aimAt('AYAH', B.SNATCH, 'R', handWorld('REXLOX', B.SNATCH, 'L')), 70, rampF(g, B.SNATCH, 386));
	else if (g < 410) out.armRight = 70 + sin(g, 12) * 6;
	else if (g < B.PRESS_CAR) out.armRight = lerp(70, 100, rampF(g, 410, B.PRESS_CAR - 1));
	else if (g < B.AYAH_LEFT) out.armRight = lerp(100, 30, rampF(g, B.PRESS_CAR + 3, B.AYAH_LEFT));
	else if (g < B.REMOTE_DROP) out.armRight = 12 + breath(g, 0.6);
	else if (g < 900) out.armRight = lerp(12, 128, rampF(g, B.REMOTE_DROP, 640)) + sin(g, 16) * 8;
	else if (g < B.CATCH) out.armRight = lerp(128, AYAH_RESCUE_ARM, rampF(g, 900, B.CATCH - 6));
	else if (g < B.SAFE + 4) out.armRight = AYAH_RESCUE_ARM;
	// Left arm: reaches for the car and holds the right hood edge.
	if (g < B.AYAH_LEFT) out.armLeft = hang.L - breath(g);
	else if (g < B.AYAH_GRIP - 4) out.armLeft = lerp(hang.L, -82, rampF(g, B.AYAH_LEFT, 460));
	else if (g < B.RELEASE) {
		const a = aimAt('AYAH', g, 'L', gripPoint(g, 'AYAH'));
		out.armLeft = g < B.AYAH_GRIP ? lerp(-82, a, rampF(g, B.AYAH_GRIP - 4, B.AYAH_GRIP)) : a;
	} else if (g < B.SAFE) out.armLeft = lerp(-70, -140, rampF(g, B.RELEASE, B.RELEASE + 10)) + sin(g, 14) * 10;
	// Lean towards the car while dragged.
	if (g >= B.PULL_BACK && g < B.RELEASE) out.headRotate = 6 + sin(g, 20) * 2;
	if (g >= B.SAFE + 4) {
		if (g < 1240) Object.assign(out, { armRight: 34 + sin(g, 30) * 4, armLeft: -34 - sin(g, 30) * 4, torsoY: 3 + sin(g, 18) * 2, headY: 3 });
		else if (g < 1298) Object.assign(out, { armRight: 120 + sin(g, 14) * 5, armLeft: -120 - sin(g, 14, 0.6) * 5, headY: -3 });
		else if (g < 1337) Object.assign(out, { armRight: 60 + sin(g, 40) * 5, armLeft: -60 - sin(g, 40, 0.5) * 5, headRotate: 6 + sin(g, 34) * 3 });
		else Object.assign(out, { armRight: 6, armLeft: -6, torsoY: 4, headY: 4, headRotate: -5 + sin(g, 60) * 1.5 });
	}
	return out;
};

const ibuPose = (g: number): Partial<Pose> => {
	if (g < B.IBU_STOP) return {};
	if (g < 1337) return { armRight: 28 + sin(g, 12) * 6, armLeft: -28 - sin(g, 12) * 6, torsoY: -3 + sin(g, 12) * 1.2, headRotate: sin(g, 12) * 2.5 };
	// Points at Ayah and Rexlox (image left) with the right arm.
	return { armRight: 95 + sin(g, 30) * 4, armLeft: -26 - sin(g, 20) * 3, headRotate: -3 + sin(g, 40) * 2 };
};

/* ---------------- Faces ---------------- */

export const exprAt = (id: CastId, _g: number): [number, Expression][] => {
	if (id === 'REXLOX')
		return [
			[0, 'penasaran'],
			[B.COUNT_30, 'senang'],
			[B.COUNT_25 - 4, 'tekad'],
			[B.CARTON_OUT, 'senang'],
			[B.SNATCH - 2, 'kaget'],
			[400, 'senang'],
			[B.SOFA_HIT, 'kaget'],
			[600, 'senang'],
			[B.BITE, 'kaget'],
			[834, 'kaget'],
			[B.CATCH, 'tekad'],
			[B.SAFE, 'kaget'],
			[1337, 'sedih'],
			[B.CTA, 'penasaran'],
		];
	if (id === 'AYAH')
		return [
			[0, 'tekad'],
			[B.SNATCH, 'senang'],
			[B.NOSE_OUT, 'kaget'],
			[B.AYAH_GRIP, 'tekad'],
			[B.SOFA_HIT, 'kaget'],
			[600, 'senang'],
			[B.BITE, 'kaget'],
			[880, 'marah'],
			[B.SAFE, 'kaget'],
			[1281, 'sedih'],
		];
	return [
		[0, 'kaget'],
		[B.IBU_STOP - 6, 'marah'],
	];
};

/* ---------------- Pose input for Actor and checks ---------------- */

const SEED: Record<CastId, number> = { REXLOX: 1, AYAH: 3, IBU: 5 };

/** Actor pose input in GLOBAL frames (Actor shifts by its cut's timeOffset). */
export const poseInput = (id: CastId, offset = 0): PoseInput => ({
	anim: (t: number) => castAt(id, t + offset).anim,
	pose: (t: number) => poseAt(id, t + offset),
	seed: SEED[id],
	enter: 0,
	timeOffset: offset,
});

const poseCache = new Map<string, Pose>();
/** The filtered pose actually drawn at global frame g. */
export const drawnPose = (id: CastId, g: number): Pose => {
	const k = `${id}:${g}`;
	const hit = poseCache.get(k);
	if (hit) return hit;
	const p = filteredPose(geo(id).rig, poseInput(id, 0), g);
	if (poseCache.size > 4000) poseCache.clear();
	poseCache.set(k, p);
	return p;
};

/** Reach depth (cm) of a hand towards the screen while it is in the portal. */
export const reachDepth = (id: CastId, g: number, arm: 'R' | 'L') => {
	// The fist is at the plane while inside; it comes back out (depth → 0) while pulling.
	if (id === 'REXLOX' && arm === 'R' && g >= B.TOUCH && g < B.CHICKEN_OUT) return REX_TV.z * (1 - rampF(g, B.CHICKEN_PULL, B.CHICKEN_OUT));
	if (id === 'REXLOX' && arm === 'R' && g >= B.CARTON_TOUCH && g < B.CARTON_OUT) return REX_TV.z * (1 - rampF(g, B.CARTON_GRIP + 2, B.CARTON_OUT));
	if (id === 'AYAH' && arm === 'L' && g >= B.AYAH_GRIP && g < B.RELEASE) return castAt('AYAH', g).z - gripPoint(g, 'AYAH').z;
	return 0;
};

/** Fist position in world cm at global frame g, from the drawn pose. */
export const handWorld = (id: CastId, g: number, arm: 'R' | 'L'): V3 => {
	const b = castAt(id, g);
	const p = drawnPose(id, g);
	const h = handRel(id, arm, p);
	return { x: b.x + h.x, y: h.y, z: b.z - reachDepth(id, g, arm) };
};

/** Footstep frames (a foot lands) for a character during walking / running, from the master walk cycle. */
export const footsteps = (id: CastId, from: number, to: number) => {
	const out: number[] = [];
	const seed = SEED[id];
	let prev = 0;
	for (let g = from; g <= to; g++) {
		const c = castAt(id, g);
		if (!c.visible || c.anim === 'idle') {
			prev = 0;
			continue;
		}
		const cycle = c.anim === 'run' ? 2 : 1;
		const s = (g * cycle + seed * 7) / 30;
		const st = Math.sin((s / 0.9) * Math.PI * 2);
		const sign = Math.sign(st);
		if (prev !== 0 && sign !== prev) out.push(g);
		prev = sign;
	}
	return out;
};

export { RIGHT };
export const carTouchesFloor = (g: number) => sF(g) - 95 > 60;
export const CAR_DIMS = CAR;
export { step, track };
