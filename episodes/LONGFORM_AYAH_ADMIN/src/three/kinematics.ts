import * as THREE from 'three';
import type { CharacterSpec } from '../master';
import { bodyOf, U, type Pose3D } from './Rig3D';

/**
 * Pure forward kinematics of the 3D R6 rig — the SAME hierarchy, pivots and
 * sizes as Rig3D.tsx (root → root tilt → hips → legs | upper body → arms | neck
 * → head), evaluated with three.js math only (no scene, no renderer). Used by
 * the director (camera planning) and by the numeric framing / contact checker,
 * so both test exactly what the renderer draws.
 */

export type OBB = { name: string; c: THREE.Vector3; ax: [THREE.Vector3, THREE.Vector3, THREE.Vector3]; h: [number, number, number]; /** UI panels: smallest action label, canvas px at 1280 wide. */ labelPx?: number };

export type Kin = {
	parts: OBB[];
	/** Face landmarks (front face of the head): character's right eye (image left), left eye, mouth. */
	eyeR: THREE.Vector3;
	eyeL: THREE.Vector3;
	mouth: THREE.Vector3;
	/** Face normal (world) — the direction the face looks. */
	faceN: THREE.Vector3;
	/** 8 corners of the head box (for face framing margins). */
	headCorners: THREE.Vector3[];
	headTop: THREE.Vector3;
	handL: THREE.Vector3;
	handR: THREE.Vector3;
	/** Sole centre of each foot (bottom of the shoe). */
	footL: THREE.Vector3;
	footR: THREE.Vector3;
};

const node = () => new THREE.Object3D();

/** Face texture coordinates (master units, head box 205..455 × 130..350) → head-local point on the face plane. */
const facePoint = (B: ReturnType<typeof bodyOf>, tx: number, ty: number) =>
	new THREE.Vector3(((tx - 330) / 250) * (B.headW - 0.1), B.headH / 2 + (0.5 - (ty - 130) / 220) * (B.headH - 0.08), B.headD / 2 + 0.002);

const hairBounds = new WeakMap<CharacterSpec, { x0: number; x1: number; top: number }>();
const hairOf = (spec: CharacterSpec) => {
	let hb = hairBounds.get(spec);
	if (hb) return hb;
	let x0 = 205;
	let x1 = 455;
	let top = 130;
	const g = spec.hair?.shape;
	if (g) {
		const nums =
			g.type === 'polygon' ? g.points.match(/-?\d*\.?\d+/g)?.map(Number) ?? [] : g.type === 'path' ? g.d.match(/-?\d*\.?\d+/g)?.map(Number) ?? [] : g.type === 'rect' ? [g.x, g.y, g.x + g.width, g.y + g.height] : [];
		for (let i = 0; i + 1 < nums.length; i += 2) {
			x0 = Math.min(x0, nums[i]);
			x1 = Math.max(x1, nums[i]);
			top = Math.min(top, nums[i + 1]);
		}
	}
	if (spec.bun) top = Math.min(top, spec.bun.cy - spec.bun.r);
	hb = { x0, x1, top };
	hairBounds.set(spec, hb);
	return hb;
};

const obbOf = (name: string, o: THREE.Object3D, local: THREE.Vector3, size: [number, number, number]): OBB => {
	const m = o.matrixWorld;
	const c = local.clone().applyMatrix4(m);
	const e = m.elements;
	const ax: [THREE.Vector3, THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(e[0], e[1], e[2]), new THREE.Vector3(e[4], e[5], e[6]), new THREE.Vector3(e[8], e[9], e[10])];
	const sc = ax.map((a) => a.length());
	ax.forEach((a) => a.normalize());
	return { name, c, ax, h: [(size[0] / 2) * sc[0], (size[1] / 2) * sc[1], (size[2] / 2) * sc[2]] };
};

/** Full kinematics of one character at a pose (visible = scale, as in Rig3D). */
export const kinematics = (spec: CharacterSpec, p: Pose3D, visible = 1): Kin => {
	const B = bodyOf(spec);
	const root = node();
	root.position.set(p.x, p.y, p.z);
	root.rotation.set(0, p.yaw, 0);
	root.scale.setScalar(Math.min(1, Math.max(0.001, visible)));
	const tiltN = node();
	tiltN.rotation.set(p.rootPitch, 0, p.rootRoll);
	root.add(tiltN);
	const hips = node();
	hips.position.set(0, B.hipH + p.hipY, 0);
	tiltN.add(hips);
	const legN = (side: 1 | -1) => {
		const n = node();
		n.position.set(side * (B.legW / 2), 0, 0);
		n.rotation.set(-(side === 1 ? p.legLFwd : p.legRFwd), 0, side * (side === 1 ? p.legLOut : p.legROut));
		hips.add(n);
		return n;
	};
	const lL = legN(1);
	const lR = legN(-1);
	const upper = node();
	upper.rotation.set(p.lean, p.twist, -p.tilt);
	hips.add(upper);
	const armN = (side: 1 | -1) => {
		const n = node();
		n.position.set(side * (B.torsoW / 2 + B.armW / 2 - 2 * U), B.torsoH - 3 * U - B.armW / 2, 0);
		n.rotation.set(-(side === 1 ? p.armLFwd : p.armRFwd), 0, side * (side === 1 ? p.armLOut : p.armROut));
		upper.add(n);
		return n;
	};
	const aL = armN(1);
	const aR = armN(-1);
	const neck = node();
	neck.position.set(0, B.torsoH - 8 * U, 0);
	neck.rotation.order = 'YXZ';
	neck.rotation.set(p.headPitch, p.headYaw, -p.headRoll);
	upper.add(neck);
	root.updateMatrixWorld(true);

	const legLen = B.legVis + 8 * U;
	const hb = hairOf(spec);
	const hairTopLocal = (350 - hb.top) * U;
	const parts: OBB[] = [
		obbOf('head', neck, new THREE.Vector3(0, B.headH / 2, 0), [B.headW, B.headH, B.headD]),
		obbOf('hair', neck, new THREE.Vector3(((hb.x0 + hb.x1) / 2 - 330) * U, (B.headH * 0.82 + hairTopLocal) / 2, 0), [(hb.x1 - hb.x0) * U, Math.max(0.05, hairTopLocal - B.headH * 0.82), B.headD + 0.07]),
		obbOf('torso', upper, new THREE.Vector3(0, B.torsoH / 2, 0), [B.torsoW, B.torsoH, B.torsoD]),
		obbOf('armL', aL, new THREE.Vector3(0, B.armW / 2 - B.armL / 2, 0), [B.armW, B.armL, B.armW]),
		obbOf('armR', aR, new THREE.Vector3(0, B.armW / 2 - B.armL / 2, 0), [B.armW, B.armL, B.armW]),
		obbOf('legL', lL, new THREE.Vector3(0, 8 * U - legLen / 2, 0.012), [B.legW - 0.01, legLen, B.torsoD * 1.04]),
		obbOf('legR', lR, new THREE.Vector3(0, 8 * U - legLen / 2, 0.012), [B.legW - 0.01, legLen, B.torsoD * 1.04]),
	];
	const w = (o: THREE.Object3D, v: THREE.Vector3) => v.applyMatrix4(o.matrixWorld);
	const eyeR = w(neck, facePoint(B, 272, 236));
	const eyeL = w(neck, facePoint(B, 385, 236));
	const mouth = w(neck, facePoint(B, 331, 305));
	const faceC = w(neck, new THREE.Vector3(0, B.headH / 2, 0));
	const faceN = w(neck, new THREE.Vector3(0, B.headH / 2, 1)).sub(faceC).normalize();
	const headCorners: THREE.Vector3[] = [];
	for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz of [-1, 1]) headCorners.push(w(neck, new THREE.Vector3((sx * B.headW) / 2, sy * B.headH, (sz * B.headD) / 2)));
	const handLocal = () => new THREE.Vector3(0, B.armW / 2 - B.armL + B.armW / 2, 0);
	const footLocal = () => new THREE.Vector3(0, 8 * U - legLen, 0.025);
	return {
		parts,
		eyeR,
		eyeL,
		mouth,
		faceN,
		headCorners,
		headTop: w(neck, new THREE.Vector3(0, hairTopLocal, 0)),
		handL: w(aL, handLocal()),
		handR: w(aR, handLocal()),
		footL: w(lL, footLocal()),
		footR: w(lR, footLocal()),
	};
};

/* ---------------- geometry tests ---------------- */

const tmp = new THREE.Vector3();

/** Ray (origin o, unit dir d) vs OBB: entry distance or Infinity. */
export const rayOBB = (o: THREE.Vector3, d: THREE.Vector3, b: OBB): number => {
	let tMin = -Infinity;
	let tMax = Infinity;
	tmp.copy(b.c).sub(o);
	for (let i = 0; i < 3; i++) {
		const a = b.ax[i];
		const e = a.dot(tmp);
		const f = a.dot(d);
		if (Math.abs(f) > 1e-9) {
			let t1 = (e + b.h[i]) / f;
			let t2 = (e - b.h[i]) / f;
			if (t1 > t2) [t1, t2] = [t2, t1];
			tMin = Math.max(tMin, t1);
			tMax = Math.min(tMax, t2);
			if (tMin > tMax || tMax < 0) return Infinity;
		} else if (-e - b.h[i] > 0 || -e + b.h[i] < 0) return Infinity;
	}
	return tMin > 0 ? tMin : tMax >= 0 ? 0 : Infinity;
};

/** Distance from a point to an OBB (0 inside). */
export const pointOBB = (p: THREE.Vector3, b: OBB): number => {
	tmp.copy(p).sub(b.c);
	let s = 0;
	for (let i = 0; i < 3; i++) {
		const v = Math.abs(tmp.dot(b.ax[i])) - b.h[i];
		if (v > 0) s += v * v;
	}
	return Math.sqrt(s);
};

/** Axis-aligned box (set / prop collider) as an OBB. */
export const aabb = (name: string, cx: number, cy: number, cz: number, hx: number, hy: number, hz: number, yaw = 0): OBB => {
	const c = Math.cos(yaw);
	const s = Math.sin(yaw);
	return { name, c: new THREE.Vector3(cx, cy, cz), ax: [new THREE.Vector3(c, 0, -s), new THREE.Vector3(0, 1, 0), new THREE.Vector3(s, 0, c)], h: [hx, hy, hz] };
};
