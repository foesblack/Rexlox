import { AYAH, IBU, REXLOX, computeLayout, createRig, describeCharacter, leftArmTop, type CharacterSpec, type Pose, type Rig } from '../master';
import { UNITS_PER_CM } from './space';

/**
 * Rig geometry in centimetres (EP015): shoulder pivots, hand positions and a
 * one-bone arm solver, all derived from the master layout of each preset
 * (nothing redrawn). Front view only (Character Bible: side / back views are
 * not defined), so a hand's height and sideways position come from the rig;
 * its depth is the body's depth plus a declared reach (towards the screen).
 *
 * Rig limits (master rig.ts): armRight −30…160 (only reaches to the IMAGE LEFT),
 * armLeft −160…30 (only reaches to the IMAGE RIGHT). Blocking respects them.
 */

export type CastId = 'REXLOX' | 'AYAH' | 'IBU';
export const SPECS: Record<CastId, CharacterSpec> = { REXLOX, AYAH, IBU };

type Geo = {
	rig: Rig;
	layout: ReturnType<typeof computeLayout>;
	/** Fist distance from the shoulder pivot (cm): arm length − 30 units (as the held-prop rule). */
	reach: number;
	/** Height of the sole above the floor = 0; feet anchor in units. */
	feet: { x: number; y: number };
	leftHang: number;
};

const cache = new Map<CastId, Geo>();
export const geo = (id: CastId): Geo => {
	const hit = cache.get(id);
	if (hit) return hit;
	const spec = SPECS[id];
	const layout = computeLayout(spec.scale, spec.top.sleeve.length);
	const g: Geo = {
		rig: createRig(spec),
		layout,
		reach: (layout.arm.length - 30) / UNITS_PER_CM,
		feet: layout.feet,
		leftHang: -spec.masterPose.armRight,
	};
	cache.set(id, g);
	return g;
};

/** Rig units (body space, y down) → cm relative to the feet (x right, y up). */
const cm = (g: Geo, u: { x: number; y: number }, p: Pose) => ({
	x: (u.x - g.feet.x + p.bodyX) / UNITS_PER_CM,
	y: (g.feet.y - u.y - p.bodyY - p.torsoY) / UNITS_PER_CM,
});

/** Shoulder pivot (cm, relative to the feet) for an arm at angle `a`. */
export const shoulder = (id: CastId, arm: 'R' | 'L', a: number, p: Pose) => {
	const g = geo(id);
	const u = arm === 'R' ? g.layout.pivots.armRight : leftArmTop(g.layout, a, g.leftHang);
	return cm(g, u, p);
};

/** Fist centre (cm, relative to the feet) for the arm angle in pose p. Angle: 0 = down, + = towards image left. */
export const handRel = (id: CastId, arm: 'R' | 'L', p: Pose) => {
	const a = arm === 'R' ? clampArm('R', p.armRight) : clampArm('L', p.armLeft);
	const s = shoulder(id, arm, a, p);
	const r = geo(id).reach;
	const rad = (a * Math.PI) / 180;
	return { x: s.x - r * Math.sin(rad), y: s.y - r * Math.cos(rad) };
};

export const clampArm = (arm: 'R' | 'L', a: number) => (arm === 'R' ? Math.min(160, Math.max(-30, a)) : Math.min(30, Math.max(-160, a)));

/** Arm angle that points the fist at a target (cm, relative to the feet). Two passes for the moving left pivot. */
export const aimArm = (id: CastId, arm: 'R' | 'L', tx: number, ty: number, p: Pose) => {
	let a = arm === 'R' ? 60 : -60;
	for (let i = 0; i < 3; i++) {
		const s = shoulder(id, arm, a, p);
		a = (Math.atan2(s.x - tx, s.y - ty) * 180) / Math.PI;
		a = clampArm(arm, a);
	}
	return a;
};

/**
 * Body x (cm) so that the fist reaches the target point (tx, ty) with the arm
 * straight, the target on the arm's own side. Neutral pose assumed (the check
 * measures the real filtered pose afterwards).
 */
export const bodyForGrip = (id: CastId, arm: 'R' | 'L', tx: number, ty: number) => {
	const g = geo(id);
	const p = g.rig.MASTER_POSE;
	const guess = arm === 'R' ? 70 : -70;
	const s = shoulder(id, arm, guess, p);
	const dy = s.y - ty;
	const dx = Math.sqrt(Math.max(0, g.reach * g.reach - dy * dy));
	// Right arm reaches to the image left: target = shoulder − dx.
	return arm === 'R' ? tx - (s.x - dx) : tx - (s.x + dx);
};

/** Rig units from hair top to sole (master anchors). */
export const heightUnits = (id: CastId) => {
	const d = describeCharacter(SPECS[id]);
	return d.anchors.feet.y - d.anchors.hairTop.y;
};
/** Head-top height (cm) of a standing character (for checks). */
export const heightCm = (id: CastId) => {
	const d = describeCharacter(SPECS[id]);
	return (d.anchors.feet.y - d.anchors.hairTop.y) / UNITS_PER_CM;
};
