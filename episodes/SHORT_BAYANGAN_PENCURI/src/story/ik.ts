import * as THREE from 'three';
import { REXLOX } from '../master';
import { bodyOf, NEUTRAL, U, type Pose3D } from '../three/Rig3D';
import type { V3 } from './ease';

/**
 * Arm kinematics of the master R6 rig (same hierarchy and pivots as Rig3D /
 * kinematics.ts): root(yaw) → root tilt → hips → upper body (lean, twist,
 * tilt) → shoulder pivot → straight arm. Used to aim a hand at a prop
 * (contacts are exact, not eyeballed) and to place the body so the hand can
 * reach without stretching or sinking into the prop.
 */
export const B = bodyOf(REXLOX);
/** Shoulder pivot → grip point (bottom of the hand, where a coin / switch / handle is held). */
export const GRIP = B.armL - B.armW / 2 - 0.06;

const root = new THREE.Object3D();
const tiltN = new THREE.Object3D();
const hips = new THREE.Object3D();
const upper = new THREE.Object3D();
const shL = new THREE.Object3D();
const shR = new THREE.Object3D();
root.add(tiltN);
tiltN.add(hips);
hips.add(upper);
upper.add(shL);
upper.add(shR);
shL.position.set(B.torsoW / 2 + B.armW / 2 - 2 * U, B.torsoH - 3 * U - B.armW / 2, 0);
shR.position.set(-(B.torsoW / 2 + B.armW / 2 - 2 * U), B.torsoH - 3 * U - B.armW / 2, 0);

const setBody = (p: Pose3D) => {
	root.position.set(p.x, p.y, p.z);
	root.rotation.set(0, p.yaw, 0);
	tiltN.rotation.set(p.rootPitch, 0, p.rootRoll);
	hips.position.set(0, B.hipH + p.hipY, 0);
	upper.rotation.set(p.lean, p.twist, -p.tilt);
	root.updateMatrixWorld(true);
};

const v = new THREE.Vector3();
const q = new THREE.Quaternion();

/** World position of a shoulder pivot for a body pose. */
export const shoulderAt = (p: Pose3D, side: 'L' | 'R'): V3 => {
	setBody(p);
	(side === 'L' ? shL : shR).getWorldPosition(v);
	return [v.x, v.y, v.z];
};

/** World grip point of an arm (pose arm angles applied). */
export const gripAt = (p: Pose3D, side: 'L' | 'R', reach = GRIP): V3 => {
	setBody(p);
	const s = side === 'L' ? 1 : -1;
	const fwd = side === 'L' ? p.armLFwd : p.armRFwd;
	const out = side === 'L' ? p.armLOut : p.armROut;
	const a = s * out;
	// arm local direction (Euler XYZ: Rx(-fwd)·Rz(a)·(0,-1,0))
	const d = new THREE.Vector3(Math.sin(a), -Math.cos(a) * Math.cos(fwd), Math.cos(a) * Math.sin(fwd));
	upper.getWorldQuaternion(q);
	d.applyQuaternion(q);
	(side === 'L' ? shL : shR).getWorldPosition(v);
	return [v.x + d.x * reach, v.y + d.y * reach, v.z + d.z * reach];
};

/** Arm angles that point the arm (straight R6 arm) from the shoulder toward a world target. */
export const aimArm = (p: Pose3D, side: 'L' | 'R', target: V3): { fwd: number; out: number; dist: number } => {
	setBody(p);
	(side === 'L' ? shL : shR).getWorldPosition(v);
	const d = new THREE.Vector3(target[0] - v.x, target[1] - v.y, target[2] - v.z);
	const dist = d.length();
	d.normalize();
	upper.getWorldQuaternion(q);
	d.applyQuaternion(q.invert());
	const a = Math.asin(Math.max(-1, Math.min(1, d.x)));
	const fwd = Math.atan2(d.z, -d.y);
	const s = side === 'L' ? 1 : -1;
	return { fwd, out: a * s, dist };
};

/**
 * Where to stand so the grip lands exactly on `target`: the arm leaves the
 * shoulder along `heading` (world yaw of the reach, radians) at the elevation
 * the target height needs. Returns the body x/z (y = floor).
 */
export const standToReach = (target: V3, side: 'L' | 'R', base: Partial<Pose3D>, heading: number, reach = GRIP): [number, number] => {
	const p: Pose3D = { ...NEUTRAL, ...base, x: 0, y: 0, z: 0 };
	const sh = shoulderAt(p, side);
	const dy = Math.max(-0.98, Math.min(0.98, (target[1] - sh[1]) / reach));
	const h = Math.sqrt(1 - dy * dy) * reach;
	return [target[0] - sh[0] - Math.sin(heading) * h, target[2] - sh[2] - Math.cos(heading) * h];
};

/** Hoodie pocket (front pouch) of a pose, world; `side` = the pocket opening that hand uses (within arm's reach). */
export const pocketAt = (p: Pose3D, side?: 'L' | 'R'): V3 => {
	setBody(p);
	v.set(side === 'L' ? 0.3 : side === 'R' ? -0.3 : 0, 0.3, B.torsoD / 2 + 0.06);
	upper.localToWorld(v);
	return [v.x, v.y, v.z];
};

/**
 * Grip point on a bucket side (radius r around the axis at height y) that the
 * hand of `shoulder` reaches exactly (|grip - shoulder| = GRIP), preferring the
 * side facing the shoulder. Deterministic scan.
 */
export const gripOnBucket = (axis: V3, shoulder: V3, y: number, r: number, reach = GRIP): V3 => {
	let best: V3 = [axis[0], y, axis[2] + r];
	let err = 1e9;
	for (let i = 0; i < 720; i++) {
		const a = (i / 720) * Math.PI * 2;
		const g: V3 = [axis[0] + Math.sin(a) * r, y, axis[2] + Math.cos(a) * r];
		const d = Math.hypot(g[0] - shoulder[0], g[1] - shoulder[1], g[2] - shoulder[2]);
		const facing = Math.hypot(g[0] - shoulder[0], g[2] - shoulder[2]) < Math.hypot(axis[0] - shoulder[0], axis[2] - shoulder[2]) ? 0 : 0.02;
		const e = Math.abs(d - reach) + facing;
		if (e < err) {
			err = e;
			best = g;
		}
	}
	return best;
};

/** A held coin sits beyond the fist along the arm (pinched at the fingertips), not inside the hand. */
export const COIN_OUT = 0.24;
export const heldCoinAt = (p: Pose3D, side: 'L' | 'R'): V3 => {
	const sh = shoulderAt(p, side);
	const g = gripAt(p, side);
	const d = [g[0] - sh[0], g[1] - sh[1], g[2] - sh[2]];
	const n = Math.hypot(d[0], d[1], d[2]) || 1;
	return [g[0] + (d[0] / n) * COIN_OUT, g[1] + (d[1] / n) * COIN_OUT, g[2] + (d[2] / n) * COIN_OUT];
};
/** Where the grip must go so that the held coin lands exactly on `coin` (reach toward it, stop a coin-length short). */
export const gripForCoin = (p: Pose3D, side: 'L' | 'R', coin: V3, short = 0): V3 => {
	const sh = shoulderAt(p, side);
	const d = [coin[0] - sh[0], coin[1] - sh[1], coin[2] - sh[2]];
	const n = Math.hypot(d[0], d[1], d[2]) || 1;
	const k = COIN_OUT + short;
	return [coin[0] - (d[0] / n) * k, coin[1] - (d[1] / n) * k, coin[2] - (d[2] / n) * k];
};
