import * as THREE from 'three';
import type { CharacterSpec } from '../master';
import { kinematics, pointOBB, rayOBB, type Kin, type OBB } from './kinematics';
import type { CastFrame } from './performer';
import type { V3 } from './shotTypes';

/**
 * Framing rules (PRODUCTION_DIRECTION.md §2) — one set of constants for the
 * director (camera planning) and the numeric checker (scripts/check-framing.mjs).
 * Screen units are fractions of the 16:9 frame (0..1); world units are head widths.
 */
export const RULES = {
	/** Face (head box) margin to the left/right frame edge. */
	faceMarginX: 0.05,
	/** Face margin to the top edge. */
	faceMarginTop: 0.06,
	/** Important information keeps out of the bottom 8 % (outside the caption slot). */
	actionSafeBottom: 0.08,
	/** Camera clearance to any body part, prop or set piece (head widths). */
	camClearance: 0.25,
	/** Near plane of the render camera. */
	near: 0.2,
	/** OTS foreground shoulder: max share of the frame. */
	otsShoulderMaxArea: 0.2,
	/** OTS shoulder must touch a side edge (within this fraction). */
	otsEdge: 0.04,
	/** A face landmark counts as visible only if the face turns toward the camera at least this much (cos). */
	faceFacingMinCos: 0.2,
	/** Hand ↔ prop contact tolerance at the impact frame (head widths). */
	contactTol: 0.08,
	/** Planted foot slip during contact / ground tolerance (head widths). */
	footSlipMax: 0.05,
	groundTol: 0.03,
} as const;

/** Caption slot (Film.tsx: centred chunks at y = H − 250, up to 168 px). */
export const CAPTION_RECT = { x0: 0.1, x1: 0.9, y0: 0.8, y1: 0.935 } as const;

export const ASPECT = 16 / 9;

export type Cam = { pos: V3; look: V3; fov: number };

export type Violation = { rule: string; value: number; who?: string; occluder?: string; detail?: string };

const camCache = new THREE.PerspectiveCamera();
export const makeCamera = (c: Cam) => {
	const cam = camCache;
	cam.fov = c.fov;
	cam.aspect = ASPECT;
	cam.near = RULES.near;
	cam.far = 400;
	cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
	cam.up.set(0, 1, 0);
	cam.lookAt(c.look[0], c.look[1], c.look[2]);
	cam.updateMatrixWorld(true);
	cam.updateProjectionMatrix();
	return cam;
};

/** World point → screen (0..1, y down) and whether it is in front of the camera. */
export const project = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
	const v = p.clone().project(cam);
	const inFront = p.clone().applyMatrix4(cam.matrixWorldInverse).z < -RULES.near;
	return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, inFront };
};

/** First occluder on the segment camera → point (excluding names in `skip`), or null. */
export const occluderOf = (camPos: THREE.Vector3, p: THREE.Vector3, occ: OBB[], skip: (b: OBB) => boolean): { name: string; t: number; box: OBB } | null => {
	const d = p.clone().sub(camPos);
	const dist = d.length();
	d.divideScalar(dist);
	let best: { name: string; t: number; box: OBB } | null = null;
	for (const b of occ) {
		if (skip(b)) continue;
		const t = rayOBB(camPos, d, b);
		if (t < dist - 0.03 && (!best || t < best.t)) best = { name: b.name, t, box: b };
	}
	return best;
};

/** Convex hull (screen) of an OBB's 8 corners. */
const hull = (cam: THREE.PerspectiveCamera, b: OBB): [number, number][] | null => {
	const pts: [number, number][] = [];
	for (const sx of [-1, 1])
		for (const sy of [-1, 1])
			for (const sz of [-1, 1]) {
				const w = b.c
					.clone()
					.addScaledVector(b.ax[0], sx * b.h[0])
					.addScaledVector(b.ax[1], sy * b.h[1])
					.addScaledVector(b.ax[2], sz * b.h[2]);
				const pr = project(cam, w);
				if (!pr.inFront) return null;
				pts.push([pr.x, pr.y]);
			}
	pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
	const lo: [number, number][] = [];
	for (const p of pts) {
		while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
		lo.push(p);
	}
	const up: [number, number][] = [];
	for (let i = pts.length - 1; i >= 0; i--) {
		const p = pts[i];
		while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
		up.push(p);
	}
	return lo.slice(0, -1).concat(up.slice(0, -1));
};
const inPoly = (poly: [number, number][], x: number, y: number) => {
	let s = 0;
	for (let i = 0; i < poly.length; i++) {
		const [ax, ay] = poly[i];
		const [bx, by] = poly[(i + 1) % poly.length];
		const c = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
		if (c !== 0) {
			if (s === 0) s = Math.sign(c);
			else if (Math.sign(c) !== s) return false;
		}
	}
	return true;
};

/** Share of the frame covered by a set of boxes (raster 128×72) + their screen bbox. */
export const screenArea = (cam: THREE.PerspectiveCamera, boxes: OBB[]) => {
	const polys = boxes.map((b) => hull(cam, b)).filter((p): p is [number, number][] => !!p);
	let n = 0;
	let x0 = 1;
	let x1 = 0;
	for (let j = 0; j < 72; j++)
		for (let i = 0; i < 128; i++) {
			const x = (i + 0.5) / 128;
			const y = (j + 0.5) / 72;
			if (polys.some((p) => inPoly(p, x, y))) {
				n++;
				x0 = Math.min(x0, x);
				x1 = Math.max(x1, x);
			}
		}
	return { area: n / (128 * 72), x0, x1 };
};

export type FrameInput = {
	cam: Cam;
	kin: Record<string, Kin>;
	/** Set/prop boxes (colliders.ts) and world UI panels. */
	world: OBB[];
	/** Who speaks now (speech window), if anyone. */
	speaker?: string | null;
	captionOn?: boolean;
	/** OTS shot: the foreground shoulder character. */
	otsShoulder?: string | null;
	/** Rules switched off for this frame (explicit, written exceptions). */
	except?: string[];
	/**
	 * Characters whose HAIR TOP must stay in frame (≥ 2 %) whenever their eyes are on screen
	 * (scene opt-in; S01 revision — the head box alone let hair be cut off at the top).
	 */
	headroom?: string[];
	/** WIDE shot: faces are small — the speaker keeps the base face angle rule, not the strict one. */
	wide?: boolean;
	/** Max share of the frame that OTHER characters (not the main cast listed in `headroom`) nearer than the speaker may fill (scene opt-in). */
	crowd?: number;
};

/** Coarse screen share of a set of boxes (48 × 27 samples) — cheap enough for camera planning. */
const coarseArea = (cam: THREE.PerspectiveCamera, boxes: OBB[]) => {
	const polys = boxes.map((b) => hull(cam, b)).filter((p): p is [number, number][] => !!p);
	if (!polys.length) return 0;
	let n = 0;
	for (let j = 0; j < 27; j++) for (let i = 0; i < 48; i++) if (polys.some((p) => inPoly(p, (i + 0.5) / 48, (j + 0.5) / 27))) n++;
	return n / (48 * 27);
};

export const kinOfCast = (cast: Record<string, CastFrame>, specs: Record<string, CharacterSpec>) => {
	const out: Record<string, Kin> = {};
	for (const [k, c] of Object.entries(cast)) if (c.visible > 0 && specs[k]) out[k] = kinematics(specs[k], c.pose, c.visible);
	return out;
};

/** Evaluate one frame. Returns violations (empty = pass) and a score (lower = better) for planning. */
export const evaluateFrame = (fi: FrameInput): { v: Violation[]; score: number } => {
	const v: Violation[] = [];
	const ex = new Set(fi.except ?? []);
	const cam = makeCamera(fi.cam);
	const cp = cam.position.clone();
	const allParts: (OBB & { owner: string })[] = [];
	for (const [k, kn] of Object.entries(fi.kin)) for (const b of kn.parts) allParts.push({ ...b, owner: k });
	const occ = [...allParts, ...fi.world.map((b) => ({ ...b, owner: '' }))];
	let score = 0;

	// 1. Camera clearance (+ near plane).
	if (!ex.has('clearance')) {
		let minD = Infinity;
		let who = '';
		for (const b of occ) {
			const d = pointOBB(cp, b);
			if (d < minD) {
				minD = d;
				who = b.owner ? `${b.owner}.${b.name}` : b.name;
			}
		}
		if (cp.y < RULES.camClearance) {
			minD = Math.min(minD, cp.y);
			if (cp.y <= minD) who = 'ground';
		}
		if (minD < RULES.camClearance) v.push({ rule: 'clearance', value: minD, occluder: who });
		score += Math.max(0, RULES.camClearance - minD) * 10;
	}

	// 2. Speaker: eyes + mouth visible, facing the camera, inside the face margins, clear of caption/UI.
	const sp = fi.speaker && fi.kin[fi.speaker] ? fi.speaker : null;
	if (sp && !ex.has('speaker')) {
		const k = fi.kin[sp];
		const marks: [string, THREE.Vector3][] = [
			['eyeR', k.eyeR],
			['eyeL', k.eyeL],
			['mouth', k.mouth],
		];
		const toCam = cp.clone().sub(k.mouth).normalize();
		const facing = toCam.dot(k.faceN);
		// Scenes with the headroom opt-in read faces stricter: the speaker within ~63° of the lens.
		const minCos = fi.headroom && !fi.wide ? 0.45 : RULES.faceFacingMinCos;
		if (facing < minCos) v.push({ rule: 'face-turned', value: facing, who: sp });
		score += Math.max(0, minCos - facing) * 6;
		for (const [name, p] of marks) {
			const pr = project(cam, p);
			if (!pr.inFront || pr.x < 0 || pr.x > 1 || pr.y < 0 || pr.y > 1) {
				v.push({ rule: 'landmark-offscreen', value: 0, who: `${sp}.${name}` });
				score += 5;
				continue;
			}
			const o = occluderOf(cp, p, occ, (b) => (b as OBB & { owner: string }).owner === sp && b.name === 'head');
			if (o) {
				const ow = o.box; // the box that really blocks (not the first one with that name)
				v.push({ rule: 'landmark-occluded', value: o.t, who: `${sp}.${name}`, occluder: ow && (ow as OBB & { owner: string }).owner ? `${(ow as OBB & { owner: string }).owner}.${o.name}` : o.name });
				score += 4;
			}
			if (fi.captionOn && pr.x > CAPTION_RECT.x0 && pr.x < CAPTION_RECT.x1 && pr.y > CAPTION_RECT.y0 && pr.y < CAPTION_RECT.y1) {
				v.push({ rule: 'landmark-under-caption', value: pr.y, who: `${sp}.${name}` });
				score += 2;
			}
		}
		// Face margins (head box).
		let x0 = 1;
		let x1 = 0;
		let y0 = 1;
		let ok = true;
		for (const c of k.headCorners) {
			const pr = project(cam, c);
			if (!pr.inFront) ok = false;
			x0 = Math.min(x0, pr.x);
			x1 = Math.max(x1, pr.x);
			y0 = Math.min(y0, pr.y);
		}
		if (ok && !ex.has('margin')) {
			const m = Math.min(x0 - RULES.faceMarginX, 1 - RULES.faceMarginX - x1, y0 - RULES.faceMarginTop);
			if (m < 0) v.push({ rule: 'face-margin', value: Math.min(x0, 1 - x1, y0), who: sp, detail: `x ${x0.toFixed(3)}–${x1.toFixed(3)}, top ${y0.toFixed(3)}` });
			score += Math.max(0, -m) * 20;
		}
	}

	// 2b. Headroom with hair (opt-in): a framed face never has its hair cut by the top edge.
	for (const who of fi.headroom ?? []) {
		const k = fi.kin[who];
		if (!k || ex.has('margin') || who === fi.otsShoulder) continue; // the OTS shoulder is cut by the frame on purpose
		const eyes = [project(cam, k.eyeR), project(cam, k.eyeL)];
		if (!eyes.some((q) => q.inFront && q.x > 0 && q.x < 1 && q.y > 0 && q.y < 1)) continue;
		const top = project(cam, k.headTop);
		if (top.inFront && top.y < 0.02) v.push({ rule: 'head-cut-top', value: top.y, who });
		// planning aims for ≥ 4 % so a chosen camera is never right at the limit
		if (top.inFront && top.y < 0.04) score += (0.04 - top.y) * 25;
	}
	// 2d. No big back of a main character's head (opt-in): a head larger than 25 % of the frame
	// height turned away from the lens reads as a blocker, not a person (OTS shoulder excepted).
	for (const who of fi.headroom ?? []) {
		const k = fi.kin[who];
		if (!k || who === fi.otsShoulder || ex.has('away')) continue; // 'away': a written exception (walking off, no dialogue)
		const ys = k.headCorners.map((c) => project(cam, c));
		if (!ys.every((q) => q.inFront)) continue;
		const xs = ys.map((q) => q.x);
		if (Math.max(...xs) < 0 || Math.min(...xs) > 1) continue;
		const hh = Math.max(...ys.map((q) => q.y)) - Math.min(...ys.map((q) => q.y));
		if (hh < 0.25) continue; // only a FOREGROUND head (≥ 25 % of the frame height) blocks; background figures may face away
		// A foreground head cut by the side of the frame is a "dirty single" — allowed under the OTS limits
		// (touches the edge, the character fills ≤ 20 % of the frame).
		if ((Math.min(...xs) < RULES.otsEdge || Math.max(...xs) > 1 - RULES.otsEdge) && coarseArea(cam, k.parts) <= RULES.otsShoulderMaxArea) continue;
		const toCam = cp.clone().sub(k.mouth).normalize();
		const facing = toCam.dot(k.faceN);
		if (facing < 0.15) {
			v.push({ rule: 'face-away', value: facing, who, detail: `kepala ${(hh * 100).toFixed(0)} % tinggi bingkai` });
			score += (0.15 - facing) * 8;
		}
	}
	// 2c. Foreground crowd (opt-in): others between the camera and the speaker filling the frame.
	if (fi.crowd !== undefined && sp && !ex.has('speaker')) {
		const ds = cp.distanceTo(fi.kin[sp].mouth);
		const near = Object.entries(fi.kin).filter(([k, kn]) => k !== sp && !(fi.headroom ?? []).includes(k) && kn.parts.some((b) => cp.distanceTo(b.c) < ds - 0.3)).flatMap(([, kn]) => kn.parts.filter((b) => cp.distanceTo(b.c) < ds - 0.3));
		const a = near.length ? coarseArea(cam, near) : 0;
		if (a > fi.crowd) {
			v.push({ rule: 'foreground-crowd', value: a, who: sp });
			score += (a - fi.crowd) * 12;
		}
	}

	// 3. OTS foreground shoulder: ≤ 20 % of the frame and on a side edge.
	if (fi.otsShoulder && fi.kin[fi.otsShoulder] && !ex.has('ots')) {
		const sa = screenArea(cam, fi.kin[fi.otsShoulder].parts);
		if (sa.area > RULES.otsShoulderMaxArea) v.push({ rule: 'ots-shoulder-area', value: sa.area, who: fi.otsShoulder });
		if (sa.area > 0 && sa.x0 > RULES.otsEdge && sa.x1 < 1 - RULES.otsEdge) v.push({ rule: 'ots-shoulder-not-edge', value: Math.min(sa.x0, 1 - sa.x1), who: fi.otsShoulder });
		score += Math.max(0, sa.area - RULES.otsShoulderMaxArea) * 20;
	}

	// 4. World UI panels: not over the caption slot when captions show.
	if (fi.captionOn && !ex.has('ui')) {
		for (const b of fi.world.filter((w) => w.name === 'uiPanel')) {
			const sa = screenArea(cam, [b]);
			if (sa.area > 0) {
				const h = hull(cam, b);
				if (h && h.some(([, y]) => y > CAPTION_RECT.y0) && h.some(([x]) => x > CAPTION_RECT.x0 && x < CAPTION_RECT.x1)) {
					const yMax = Math.max(...h.map((p) => p[1]));
					if (yMax > CAPTION_RECT.y0 + 0.01) v.push({ rule: 'ui-over-caption', value: yMax });
				}
			}
		}
	}
	return { v, score };
};
