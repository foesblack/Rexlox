import * as THREE from 'three';
import { lerp, ramp, smooth, track, win, type V3 } from './ease';
import { BUCKET_GRIP_R, BUCKET_GRIP_Y, BUCKET_HOME, BUCKET_TRAP } from './geometry';
import { BUCKET_LIFT_GRIP, BUCKET_PICK_GRIP, LIFT, hold2Mid, rexBody, rexGrip } from './rexlox';
import { BUCKET, C05_FLOOR } from './stage';

/**
 * THE bucket (one for the whole film; rotationally symmetric, so a re-grip
 * never shows a jump). Its world matrix (local origin = centre of the base,
 * axis = +y) is either:
 *   rest   — fixed on the floor (upright at home, or inverted over C05);
 *   carry  — following ONE hand: matrix = T(grip)·Ry(g)·Rx(flip)·T(−G), with G
 *            the side point at mid-height, so the hand is always ON the bucket;
 *   hold2  — two hands on opposite sides in front of the chest (tilt = pour);
 *   tilted — the shadow's fingers lift the wall-side lip of the trap (SH04).
 */
const G = new THREE.Vector3(0, BUCKET_GRIP_Y, BUCKET_GRIP_R);
const m4 = () => new THREE.Matrix4();
const fromGrip = (grip: V3, g: number, flip: number) =>
	m4()
		.makeTranslation(grip[0], grip[1], grip[2])
		.multiply(m4().makeRotationY(g))
		.multiply(m4().makeRotationX(flip))
		.multiply(m4().makeTranslation(-G.x, -G.y, -G.z));
const fromHold2 = (mid: V3, yaw: number, tilt: number) =>
	m4()
		.makeTranslation(mid[0], mid[1], mid[2])
		.multiply(m4().makeRotationY(yaw))
		.multiply(m4().makeRotationX(tilt))
		.multiply(m4().makeTranslation(0, -BUCKET_GRIP_Y, 0));

const gOf = (grip: V3, axis: V3) => Math.atan2(axis[0] - grip[0], axis[2] - grip[2]); // inverted: u = grip → axis
const G_LIFT = gOf(BUCKET_LIFT_GRIP, C05_FLOOR);
const G_PICK = gOf(BUCKET_PICK_GRIP, C05_FLOOR);

const REST_HOME = fromGrip(BUCKET_HOME.grip, BUCKET_HOME.yaw, 0);
const REST_TRAP = fromGrip(BUCKET_TRAP.grip, BUCKET_TRAP.yaw, Math.PI);

/** Shadow lift of the trap (SH04): the RIGHT lip (+x, toward the thief, seen from the camera) rises; pivot on the left rim. */
export const SHADOW_LIFT = { grab: 312, up0: 316, up1: 324, down0: 340, down1: 349 };
const shadowTilt = (f: number) => 0.42 * Math.min(smooth((f - SHADOW_LIFT.up0) / (SHADOW_LIFT.up1 - SHADOW_LIFT.up0)), 1 - smooth((f - SHADOW_LIFT.down0) / (SHADOW_LIFT.down1 - SHADOW_LIFT.down0)));
const PIVOT = new THREE.Vector3(C05_FLOOR[0] - BUCKET.rTop, 0, C05_FLOOR[2]);
void BUCKET_GRIP_R;
const tilted = (rest: THREE.Matrix4, a: number) => m4().makeTranslation(PIVOT.x, PIVOT.y, PIVOT.z).multiply(m4().makeRotationZ(a)).multiply(m4().makeTranslation(-PIVOT.x, -PIVOT.y, -PIVOT.z)).multiply(rest);

export type BucketMode = 'rest' | 'carry' | 'hold2';
const cache = new Map<number, { m: THREE.Matrix4; mode: BucketMode; holder?: 'L' | 'R' }>();

/** Phases (contact frames are in rexlox.ts REACH). */
export const BUCKET_PHASES = { pick1: 274, place1: 278, lift: LIFT.from, liftDown: LIFT.down, pick2: 906, both: 952, down2: 1124 };

export const bucketAt = (f: number) => {
	const hit = cache.get(f);
	if (hit) return hit;
	let out: { m: THREE.Matrix4; mode: BucketMode; holder?: 'L' | 'R' };
	if (f < BUCKET_PHASES.pick1) out = { m: REST_HOME, mode: 'rest' };
	else if (f < BUCKET_PHASES.place1) {
		// swung over from his right side and slammed mouth-down over C05
		const k = smooth((f - BUCKET_PHASES.pick1) / (BUCKET_PHASES.place1 - BUCKET_PHASES.pick1));
		let dg = BUCKET_TRAP.yaw - BUCKET_HOME.yaw;
		while (dg > Math.PI) dg -= 2 * Math.PI;
		while (dg < -Math.PI) dg += 2 * Math.PI;
		out = { m: fromGrip(rexGrip(f, 'R'), BUCKET_HOME.yaw + dg * k, Math.PI * k), mode: 'carry', holder: 'R' };
	} else if (f < BUCKET_PHASES.lift) out = { m: tilted(REST_TRAP, shadowTilt(f)), mode: 'rest' };
	else if (f < BUCKET_PHASES.liftDown) {
		// lifted to look under it (mouth tipped toward him), then put back on the same spot
		const peek = win(f, LIFT.from, LIFT.down, 6, 7) * 0.4;
		out = { m: fromGrip(rexGrip(f, 'L'), G_LIFT, Math.PI + peek), mode: 'carry', holder: 'L' };
	} else if (f < BUCKET_PHASES.pick2) out = { m: REST_TRAP, mode: 'rest' };
	else if (f < BUCKET_PHASES.both) {
		// picked up by its side, turned upright in the hand, held out in front (left hand)
		const k = smooth((f - BUCKET_PHASES.pick2) / 24);
		const gEnd = rexBody(f).yaw + Math.PI / 2;
		let dg = gEnd - G_PICK;
		while (dg > Math.PI) dg -= 2 * Math.PI;
		while (dg < -Math.PI) dg += 2 * Math.PI;
		out = { m: fromGrip(rexGrip(f, 'L'), G_PICK + dg * k, Math.PI * (1 - k)), mode: 'carry', holder: 'L' };
	} else if (f < BUCKET_PHASES.down2) {
		// both hands; proof (raised) and the pour toward his pocket (tilt toward him)
		// proof (1066–1090): mouth tipped toward the camera; pour (1092–1118): toward his pocket
		const tilt = track([[1062, 0], [1072, 0.55], [1088, 0.55], [1094, 0], [1102, -1.55], [1110, -1.6], [1118, 0]], f);
		out = { m: fromHold2(hold2Mid(f), rexBody(f).yaw, tilt), mode: 'hold2' };
	} else out = { m: fromHold2(hold2Mid(BUCKET_PHASES.down2), rexBody(BUCKET_PHASES.down2).yaw, 0), mode: 'rest' };
	if (cache.size > 3000) cache.clear();
	cache.set(f, out);
	return out;
};

const tmp = new THREE.Vector3();
/** A bucket-local point in world space at frame f. */
export const bucketPoint = (f: number, local: V3): V3 => {
	tmp.set(local[0], local[1], local[2]).applyMatrix4(bucketAt(f).m);
	return [tmp.x, tmp.y, tmp.z];
};
/** Inside the bucket (where caught coins rest): slot i of 6, local. */
export const bucketSlot = (i: number): V3 => {
	// a heap on the far side of the bucket (away from his face), each coin a little higher
	const a = i * 2.1;
	const r = i === 0 ? 0.08 : 0.12;
	return [Math.cos(a) * r * 0.6, 0.05 + i * 0.035, 0.1 + Math.sin(a) * r * 0.5];
};
/** The wall-side lip of the trap (world), where the shadow's fingers go under. */
export const trapLip = (f: number): V3 => {
	// fingers hook under the lip from OUTSIDE the bucket wall
	const rest = new THREE.Vector3(C05_FLOOR[0] + BUCKET.rTop + 0.1, 0.03, C05_FLOOR[2]);
	rest.applyMatrix4(m4().makeTranslation(PIVOT.x, PIVOT.y, PIVOT.z).multiply(m4().makeRotationZ(shadowTilt(f))).multiply(m4().makeTranslation(-PIVOT.x, -PIVOT.y, -PIVOT.z)));
	return [rest.x, rest.y, rest.z];
};
export const bucketMouthUp = (f: number) => {
	const e = bucketAt(f).m.elements;
	return e[5]; // local +y · world +y
};
export const bucketRim = (f: number): V3 => bucketPoint(f, [0, BUCKET.h, 0]);
export { lerp, ramp };
