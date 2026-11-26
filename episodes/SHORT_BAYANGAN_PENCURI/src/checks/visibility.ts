import * as THREE from 'three';
import { REXLOX } from '../master';
import { aabb, kinematics, rayOBB, type OBB } from '../three/kinematics';
import { bucketAt, bucketPoint } from '../story/bucket';
import { cameraAt, SETUPS, SHOTS } from '../story/camera';
import { bagAt, coinAt, type CoinId } from '../story/coins';
import type { V3 } from '../story/ease';
import { lampA, lampB } from '../story/lamps';
import { rexPose } from '../story/rexlox';
import { shadowAt, shadowHand, silHand } from '../story/shadows';
import { BUCKET, COIN_R, LAMP_H, P1, P2, SIL_Z, WALL_Z } from '../story/stage';
import { DURATION, H, W } from '../timeline';
import { PROBES, type Probe, type Target } from './probes';

/**
 * Projected visibility from the REAL shot camera (THREE.PerspectiveCamera with
 * the film's fov / position / look-at and the 9:16 aspect) — not render.
 *
 *  - every sample point of a target is projected to the screen: inside the
 *    viewport and the Shorts safe area (x 160–2000, y 260–3300 of 2160×3840);
 *  - a ray from the camera to each sample point is tested against Rexlox's
 *    body boxes (head, hair, torso, arms, legs), the bucket, the pedestals,
 *    the lamp heads and the wall: a point hidden behind them does not count;
 *  - projected size of the target (coin diameter, hand, face width) as a
 *    share of the frame width;
 *  - the camera itself is never inside a body / prop box or behind the wall,
 *    sampled every 2 frames along every move and around every cut.
 * Limits: bodies are boxes (the R6 rig is boxes); sample points, not pixels —
 * a passing target is very likely visible, but lighting / contrast is not judged.
 */
export type VisReport = { lines: string[]; errors: string[]; table: string[] };

const SAFE = { x0: 160, x1: 2000, y0: 260, y1: 3300 };
const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 400);
const setCam = (f: number) => {
	const c = cameraAt(f);
	cam.fov = c.fov;
	cam.position.set(...c.pos);
	cam.up.set(0, 1, 0);
	cam.lookAt(...c.look);
	cam.updateProjectionMatrix();
	cam.updateMatrixWorld(true);
	return c;
};
const project = (p: V3) => {
	const v = new THREE.Vector3(...p).project(cam);
	return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, front: v.z < 1 && v.z > -1 };
};

/** Occluder boxes at frame f (named, so a target can exclude its own parts). */
export const occluders = (f: number): OBB[] => {
	const boxes: OBB[] = kinematics(REXLOX, rexPose(f)).parts.map((p) => ({ ...p, name: `rex.${p.name}` }));
	const m = bucketAt(f).m;
	const c = new THREE.Vector3(0, BUCKET.h / 2, 0).applyMatrix4(m);
	const e = m.elements;
	const ax: [THREE.Vector3, THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(e[0], e[1], e[2]).normalize(), new THREE.Vector3(e[4], e[5], e[6]).normalize(), new THREE.Vector3(e[8], e[9], e[10]).normalize()];
	boxes.push({ name: 'bucket', c, ax, h: [BUCKET.rTop * 0.92, BUCKET.h / 2, BUCKET.rTop * 0.92] });
	boxes.push(aabb('pedestal1', P1.x, P1.top / 2, P1.z, 0.33, P1.top / 2, 0.33));
	boxes.push(aabb('pedestal2', P2.x, P2.top / 2, P2.z, 0.33, P2.top / 2, 0.33));
	const la = lampA();
	const lb = lampB(f);
	boxes.push(aabb('lampA', la.base[0], LAMP_H, la.base[2], 0.36, 0.36, 0.36));
	boxes.push(aabb('lampB', lb.base[0], LAMP_H, lb.base[2], 0.36, 0.36, 0.36));
	return boxes;
};

/** Sample points of a target (world). */
const samples = (t: Target, f: number): V3[] => {
	switch (t.kind) {
		case 'coin': {
			const c = coinAt(t.id as CoinId, f);
			const e = new THREE.Euler(...c.rot);
			const pts: V3[] = [c.pos];
			for (const [x, z] of [
				[1, 0],
				[-1, 0],
				[0, 1],
				[0, -1],
			]) {
				const v = new THREE.Vector3(x * COIN_R * 0.8, 0, z * COIN_R * 0.8).applyEuler(e);
				pts.push([c.pos[0] + v.x, c.pos[1] + v.y, c.pos[2] + v.z]);
			}
			return pts;
		}
		case 'face': {
			const k = kinematics(REXLOX, rexPose(f));
			const n = k.faceN.clone().multiplyScalar(0.02);
			return [k.eyeL, k.eyeR, k.mouth].map((p) => [p.x + n.x, p.y + n.y, p.z + n.z] as V3);
		}
		case 'hand': {
			const k = kinematics(REXLOX, rexPose(f));
			const h = t.side === 'L' ? k.handL : k.handR;
			return [[h.x, h.y, h.z]];
		}
		case 'silFace': {
			const s = shadowAt(t.id as 'A' | 'B', f);
			const y = s.y + (0.672 + s.crouch + 0.92 + 0.44) * s.s;
			return [
				[s.x - 0.2 * s.s, y, SIL_Z],
				[s.x + 0.2 * s.s, y, SIL_Z],
				[s.x, y - 0.25 * s.s, SIL_Z],
			];
		}
		case 'silBody': {
			// whole thief: head top, both hands, both feet
			const s = shadowAt(t.id as 'A' | 'B', f);
			return [[s.x, s.y + (0.672 + s.crouch + 0.92 + 0.95) * s.s, SIL_Z], silHand(s, 'L'), silHand(s, 'R'), [s.x - 0.35 * s.s, s.y + 0.05, SIL_Z], [s.x + 0.35 * s.s, s.y + 0.05, SIL_Z]];
		}
		case 'thiefHand':
			return [shadowHand(t.id as 'A' | 'B', t.side!, f)];
		case 'bag': {
			const b = bagAt(f);
			const pts: V3[] = [[b.cx, b.cy, SIL_Z + 0.04]];
			for (const [x, y] of [
				[-0.45, 0],
				[0.45, 0],
				[0, 0.45],
				[0, -0.45],
			])
				pts.push([b.cx + x * b.w, b.cy + y * b.h, SIL_Z + 0.04]);
			for (const g of b.grips) pts.push(g);
			return pts;
		}
		case 'bucketMouth':
			return [bucketPoint(f, [0, BUCKET.h, 0]), bucketPoint(f, [BUCKET.rTop * 0.8, BUCKET.h, 0]), bucketPoint(f, [-BUCKET.rTop * 0.8, BUCKET.h, 0])];
		case 'bucketLip':
			return [bucketPoint(f, [0, BUCKET.h, -BUCKET.rTop]), bucketPoint(f, [0, BUCKET.h * 0.5, -BUCKET.rTop])];
		case 'point':
			return [t.at!(f)];
	}
};

/** Visible share of a target's samples and the projected size. */
export const visibility = (t: Target, f: number) => {
	setCam(f);
	const boxes = occluders(f).filter((b) => !(t.self ?? []).some((s) => b.name === s));
	const pts = samples(t, f);
	const o = cam.position.clone();
	let seen = 0;
	let inSafe = 0;
	const blockers = new Set<string>();
	for (const p of pts) {
		const q = project(p);
		const ok = q.front && q.x >= 0 && q.x <= W && q.y >= 0 && q.y <= H;
		if (q.front && q.x >= SAFE.x0 && q.x <= SAFE.x1 && q.y >= SAFE.y0 && q.y <= SAFE.y1) inSafe++;
		if (!ok) continue;
		const d = new THREE.Vector3(...p).sub(o);
		const len = d.length();
		d.normalize();
		let hit = false;
		// the wall hides anything behind it
		if (o.z > WALL_Z && p[2] < WALL_Z - 0.01) hit = true;
		for (const b of boxes) {
			const tHit = rayOBB(o, d, b);
			if (tHit < len - 0.06) {
				hit = true;
				blockers.add(b.name);
			}
		}
		if (!hit) seen++;
	}
	// a face only counts when it is turned toward the camera (no back-of-the-head "visible" faces)
	if (t.kind === 'face') {
		const k = kinematics(REXLOX, rexPose(f));
		const toCam = o.clone().sub(k.mouth).normalize();
		if (k.faceN.dot(toCam) < 0.25) seen = 0;
	}
	// projected size along the camera's horizontal axis
	const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
	const c0 = pts[0];
	const size = t.size ?? 0;
	const a = project([c0[0] - (right.x * size) / 2, c0[1] - (right.y * size) / 2, c0[2] - (right.z * size) / 2]);
	const b = project([c0[0] + (right.x * size) / 2, c0[1] + (right.y * size) / 2, c0[2] + (right.z * size) / 2]);
	return { seen: seen / pts.length, safe: inSafe / pts.length, share: Math.abs(b.x - a.x) / W, blockers: [...blockers] };
};

/** Camera clearance: not inside a body / prop box, not behind or at the wall. */
const cameraClear = (f: number) => {
	const c = cameraAt(f);
	const p = new THREE.Vector3(...c.pos);
	if (c.pos[2] < WALL_Z + 0.4) return `kamera di/di belakang dinding (z ${c.pos[2].toFixed(2)})`;
	for (const b of occluders(f)) {
		const q = p.clone().sub(b.c);
		let s = 0;
		for (let i = 0; i < 3; i++) {
			const v = Math.abs(q.dot(b.ax[i])) - b.h[i];
			if (v > 0) s += v * v;
		}
		if (Math.sqrt(s) < 0.35) return `kamera ${Math.sqrt(s).toFixed(2)} dari ${b.name}`;
	}
	return null;
};

export const runVisibility = (probes: Probe[] = PROBES): VisReport => {
	const lines: string[] = [];
	const errors: string[] = [];
	const table: string[] = ['| Frame | Setup | Target | Terlihat | Area aman | Ukuran (lebar layar) | Penghalang | Hasil |', '|---|---|---|---|---|---|---|---|'];
	for (const p of probes) {
		const v = visibility(p.target, p.f);
		const setup = cameraAt(p.f).setup.id;
		const minSeen = p.target.minSeen ?? 0.6;
		const fails: string[] = [];
		if (v.seen < minSeen) fails.push(`hanya ${(v.seen * 100).toFixed(0)} % titik terlihat${v.blockers.length ? ` (tertutup ${v.blockers.join(', ')})` : ''}`);
		if (v.safe < (p.target.minSafe ?? 1)) fails.push(`${(v.safe * 100).toFixed(0)} % di area aman`);
		if (p.target.minShare && v.share < p.target.minShare) fails.push(`ukuran ${(v.share * 100).toFixed(1)} % < ${(p.target.minShare * 100).toFixed(0)} %`);
		table.push(`| ${p.f} | ${setup} | ${p.what} | ${(v.seen * 100).toFixed(0)} % | ${(v.safe * 100).toFixed(0)} % | ${p.target.size ? `${(v.share * 100).toFixed(1)} %` : '–'} | ${v.blockers.join(', ') || '–'} | ${fails.length ? 'GAGAL' : 'lulus'} |`);
		if (fails.length) errors.push(`f${p.f} ${setup} — ${p.what}: ${fails.join('; ')}`);
	}
	// camera path: every 2 frames, plus 3 frames around every cut
	let bad = 0;
	const cuts = new Set(SETUPS.map((s) => s.from));
	for (let f = 0; f < DURATION; f++) {
		if (f % 2 && ![...cuts].some((c) => Math.abs(c - f) <= 3)) continue;
		const r = cameraClear(f);
		if (r) {
			bad++;
			if (bad <= 10) errors.push(`f${f} ${cameraAt(f).setup.id}: ${r}`);
		}
	}
	// shot length: no setup shorter than 0.8 s (24 frames)
	SETUPS.forEach((s, i) => {
		const end = SETUPS[i + 1]?.from ?? DURATION;
		if (end - s.from < 24) errors.push(`setup ${s.id} hanya ${end - s.from} frame (< 24)`);
	});
	lines.push(`${probes.length} target kritis diproyeksikan dari kamera shot (titik sampel + raycast terhadap tubuh/ember/pedestal/lampu/dinding)`);
	lines.push(`jalur kamera: ${bad} frame kamera terlalu dekat/menembus geometri; ${SETUPS.length} setup dalam ${SHOTS.length} shot`);
	return { lines, errors, table };
};
