import { CAM, project, type V3 } from './space';

/**
 * Flat SVG drawing helpers for blocky props placed in world cm (EP015).
 *
 * Props such as the car and the sofa are built from extruded blocky profiles
 * (Roblox style) and drawn as FLAT 2D SVG polygons: each face is projected with
 * the episode camera (space.ts), hidden faces are dropped, faces are drawn far
 * → near. No 3D engine, no textures, no lighting model — colour per face is
 * chosen from a flat palette by orientation.
 *
 * splitAtPortal() cuts a face at the portal plane z = 0, so the part still inside
 * the TV world can be drawn in the clipped TV layer and the part in the room in
 * the room layer (REXLOX_VISUAL_RULES: "Portal harus membatasi isi pada aperture").
 */

export type Face = {
	pts: V3[];
	fill: string;
	/** Draw an ink outline (false for decals that sit on a face). */
	ink?: boolean;
	/** Faces of one part keep their order (decals after their base face). */
	key: string;
	/** Decals inherit the visibility of their base face. */
	baseNormal?: V3;
	part?: string;
};

const sub = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: V3, b: V3): V3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
export const centroid = (pts: V3[]): V3 => {
	const n = pts.length;
	return pts.reduce((c, p) => ({ x: c.x + p.x / n, y: c.y + p.y / n, z: c.z + p.z / n }), { x: 0, y: 0, z: 0 });
};

/** Newell normal of a polygon (not normalised). */
export const normalOf = (pts: V3[]): V3 => {
	const n = { x: 0, y: 0, z: 0 };
	for (let i = 0; i < pts.length; i++) {
		const a = pts[i];
		const b = pts[(i + 1) % pts.length];
		n.x += (a.y - b.y) * (a.z + b.z);
		n.y += (a.z - b.z) * (a.x + b.x);
		n.z += (a.x - b.x) * (a.y + b.y);
	}
	return n;
};

export const CAMV: V3 = { x: CAM.x, y: CAM.y, z: CAM.z };

/** Local frame of a part: origin + forward (u), up (v) and left (w) axes, plus an optional height offset along u (ramp pitch). */
export type Frame3 = { o: V3; f: V3; l: V3; lift?: (u: number, w: number) => number };

export const toWorld = (fr: Frame3, u: number, v: number, w: number): V3 => {
	const y = v + (fr.lift ? fr.lift(u, w) : 0);
	return { x: fr.o.x + fr.f.x * u + fr.l.x * w, y: fr.o.y + y, z: fr.o.z + fr.f.z * u + fr.l.z * w };
};

/**
 * Extruded profile: polygon (u, v) in the forward/up plane, extruded across w0..w1.
 * Returns outward-facing faces with flat colours: top / front / side / bottom.
 */
export const prism = (
	fr: Frame3,
	profile: [number, number][],
	w0: number,
	w1: number,
	col: { top: string; side: string; front: string; dark?: string },
	key: string,
	part = key,
): Face[] => {
	const faces: Face[] = [];
	const P = (i: number, w: number) => toWorld(fr, profile[i][0], profile[i][1], w);
	const all = profile.flatMap((_, i) => [P(i, w0), P(i, w1)]);
	const c = centroid(all);
	const n = profile.length;
	for (let i = 0; i < n; i++) {
		const j = (i + 1) % n;
		const pts = [P(i, w0), P(j, w0), P(j, w1), P(i, w1)];
		let nn = normalOf(pts);
		if (dot(nn, sub(centroid(pts), c)) < 0) {
			pts.reverse();
			nn = normalOf(pts);
		}
		const len = Math.hypot(nn.x, nn.y, nn.z) || 1;
		const ny = nn.y / len;
		const along = Math.abs((nn.x * fr.f.x + nn.z * fr.f.z) / len);
		const fill = ny > 0.55 ? col.top : ny < -0.5 ? (col.dark ?? col.side) : along > 0.7 ? col.front : col.top;
		faces.push({ pts, fill, ink: true, key: `${key}.e${i}`, part });
	}
	for (const [w, nm] of [
		[w0, 'r'],
		[w1, 'l'],
	] as const) {
		const pts = profile.map((_, i) => P(i, w));
		let nn = normalOf(pts);
		if (dot(nn, sub(centroid(pts), c)) < 0) pts.reverse();
		nn = normalOf(pts);
		faces.push({ pts, fill: col.side, ink: true, key: `${key}.${nm}`, part });
	}
	return faces;
};

/** Axis-aligned box in a frame (u0..u1, v0..v1, w0..w1). */
export const box = (fr: Frame3, u0: number, u1: number, v0: number, v1: number, w0: number, w1: number, col: { top: string; side: string; front: string; dark?: string }, key: string, part = key) =>
	prism(
		fr,
		[
			[u1, v0],
			[u1, v1],
			[u0, v1],
			[u0, v0],
		],
		w0,
		w1,
		col,
		key,
		part,
	);

/** A flat decal polygon on a plane of a part (given in local u, v, w); drawn only if `baseNormal` faces the camera. */
export const decal = (fr: Frame3, pts: [number, number, number][], fill: string, baseNormal: V3, key: string, part = key): Face => ({
	pts: pts.map(([u, v, w]) => toWorld(fr, u, v, w)),
	fill,
	ink: false,
	key,
	baseNormal,
	part,
});

/** Face visible from the camera (back faces dropped). */
export const facesCamera = (f: Face) => {
	const n = f.baseNormal ?? normalOf(f.pts);
	return dot(n, sub(CAMV, centroid(f.pts))) > 0;
};

/** Distance of a face to the camera (painter order key). */
export const depthKey = (f: Face) => {
	const c = centroid(f.pts);
	return Math.hypot(c.x - CAMV.x, c.y - CAMV.y, c.z - CAMV.z);
};

/** Sutherland–Hodgman clip of a polygon against z ≥ 0 (keep = 'room') or z ≤ 0 (keep = 'tv'). */
export const clipZ = (pts: V3[], keep: 'room' | 'tv'): V3[] => {
	const inside = (p: V3) => (keep === 'room' ? p.z >= 0 : p.z <= 0);
	const out: V3[] = [];
	for (let i = 0; i < pts.length; i++) {
		const a = pts[i];
		const b = pts[(i + 1) % pts.length];
		const ia = inside(a);
		const ib = inside(b);
		if (ia) out.push(a);
		if (ia !== ib) {
			const t = a.z / (a.z - b.z);
			out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: 0 });
		}
	}
	return out;
};

/** Splits visible faces into the TV-world part and the room part, each sorted far → near. */
export const splitAtPortal = (faces: Face[]) => {
	const vis = faces.filter(facesCamera);
	const room: Face[] = [];
	const tv: Face[] = [];
	for (const f of vis) {
		const r = clipZ(f.pts, 'room');
		const t = clipZ(f.pts, 'tv');
		if (r.length >= 3) room.push({ ...f, pts: r });
		if (t.length >= 3) tv.push({ ...f, pts: t });
	}
	const order = (a: Face, b: Face) => depthKey(b) - depthKey(a);
	return { room: room.sort(order), tv: tv.sort(order) };
};

export const sortFar = (faces: Face[]) => faces.filter(facesCamera).sort((a, b) => depthKey(b) - depthKey(a));

/** SVG points string of a projected polygon. */
export const svgPts = (pts: V3[]) =>
	pts
		.map((p) => {
			const q = project(p.x, p.y, p.z);
			return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
		})
		.join(' ');

/** Screen bbox (world-layer px) of a set of world points. */
export const screenBox = (pts: V3[]) => {
	let l = Infinity;
	let t = Infinity;
	let r = -Infinity;
	let b = -Infinity;
	for (const p of pts) {
		const q = project(p.x, p.y, p.z);
		l = Math.min(l, q.x);
		r = Math.max(r, q.x);
		t = Math.min(t, q.y);
		b = Math.max(b, q.y);
	}
	return { l, t, r, b };
};

export { cross, dot, sub };
