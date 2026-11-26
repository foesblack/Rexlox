import { leverGrip } from '../three/city3d';
import { X } from '../three/places';
import { patternAt, ROUTES } from '../three/sets3d';
import type { PathKey, Vec3 } from '../three/performer';

/**
 * Shared blocking of the three-switch sequence (S11 → S12 → S13): where each holder stands, the lever
 * pull frames (S11 scene frames) and the riser heights of the green pattern stairs.
 */
export const PULL = { A: 110, B: 270, C: 718 } as const;
export const DOOR = [768, 800] as const;
/** Holder spots (local ROUTES): right hand on the grip of the pulled lever (shoulder offset 0.74 adult / 0.69 child; distances from the numeric pose probe). */
export const HOLD = {
	A: [ROUTES.A.lever[0] - 0.74, ROUTES.A.lever[2] + 0.97] as [number, number],
	B: [ROUTES.B.lever[0] - 0.74, ROUTES.B.lever[2] + 0.89] as [number, number],
	C: [ROUTES.C.lever[0] - 0.69, ROUTES.C.lever[2] + 0.76] as [number, number],
};
/** World grip of a lever when held (on = 1). */
export const gripW = (k: 'A' | 'B' | 'C'): Vec3 => {
	const p = ROUTES[k].lever;
	return leverGrip([X('ROUTES', p[0]), p[1], p[2]], 1, 0);
};
/** Lever position 0..1 at an S11 frame (pull over 10 frames, then held). */
export const leverOn = (k: 'A' | 'B' | 'C', f: number) => Math.max(0, Math.min(1, (f - PULL[k] + 6) / 10));
/** Top height of riser i of the green stairs at frame f (matches Routes3D). */
export const riserTop = (f: number, i: number) => 0.25 + 0.4 * i + 0.5 * patternAt(f, i);
/**
 * Path keys for a climb of the pattern stairs: stand on the base until the first take-off, then a hop
 * every `gap` frames (14 in the air), standing keys every 3 frames follow the moving riser.
 */
export const climbKeys = (x: number, takeoffs: number[], steps: number[], end: { x: number; z: number; y: number } | null, baseZ = -1.4): PathKey[] => {
	const Z = ROUTES.C.steps;
	const keys: PathKey[] = [[takeoffs[0], X('ROUTES', x), baseZ, 0]];
	steps.forEach((si, k) => {
		const land = takeoffs[k] + 14;
		const next = takeoffs[k + 1] ?? land;
		keys.push([land, X('ROUTES', x), Z[si], riserTop(land, si)]);
		for (let t = land + 3; t < next; t += 3) keys.push([t, X('ROUTES', x), Z[si], riserTop(t, si)]);
		if (takeoffs[k + 1] !== undefined) keys.push([next, X('ROUTES', x), Z[si], riserTop(next, si)]);
	});
	if (end) {
		const t = takeoffs[steps.length];
		if (t !== undefined) keys.push([t + 14, X('ROUTES', end.x), end.z, end.y]);
	}
	return keys;
};
