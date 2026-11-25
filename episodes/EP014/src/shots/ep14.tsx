import { IBU_GURU, REXLOX, type CameraKey } from '../master';
import { Actor, type ActorProps } from '../rig/Actor';
import { airborne, crouch, land, seq, type PoseFn } from '../rig/poses';

/**
 * EP014 shot helpers. Rexlox ("kamu") and Ibu Guru come only from the
 * repository masters; the ids feed the framing check (scripts/check-tree.mjs).
 */
type Placed = Omit<ActorProps, 'spec' | 'speaker' | 'id'>;
export const Rex = (p: Placed) => <Actor spec={REXLOX} id="REXLOX" speaker="REXLOX" seed={1} unit={0.9} {...p} />;
export const Guru = (p: Placed) => <Actor spec={IBU_GURU} id="IBU_GURU" speaker="IBU_GURU" seed={8} unit={0.9} {...p} />;

export const REX_TAG = 'Rexlox';
export const GURU_TAG = 'IbuGuru';

/** World y of the bottom of the head for feet at `feet` (398 units head → feet). */
export const chin = (feet: number, unit = 0.9) => feet - 398 * unit;

/**
 * Camera key: the world point (wx, chinY) appears at screen (540, sy). Default
 * sy 1010 keeps every chin above the caption band (which starts at ≈ y 1111).
 */
export const at = (frame: number, zoom: number, wx: number, chinY: number, sy = 1010): CameraKey => ({
	frame,
	zoom,
	x: (wx - 540) * zoom,
	y: (chinY - 960) * zoom + 960 - sy,
});

/** One eased move over the cut. */
export const move =
	(z0: number, z1: number, wx0: number, c0: number, wx1 = wx0, c1 = c0, sy = 1010) =>
	(len: number): CameraKey[] => [at(0, z0, wx0, c0, sy), at(Math.max(1, len), z1, wx1, c1, sy)];

/** Comedy zoom: snaps in over 6 frames, then drifts. */
export const snap =
	(z0: number, z1: number, wx: number, c: number, sy = 1010) =>
	(len: number): CameraKey[] => [at(0, z0, wx, c, sy), at(6, z1, wx, c, sy), at(Math.max(7, len), z1 * 1.03, wx, c, sy)];

export type Pt = { x: number; y: number };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Parabolic jump between two platform tops, apex h above the higher one. */
export const jumpArc = (f: number, a: Pt, b: Pt, t0: number, t1: number, h = 170) => {
	const p = clamp01((f - t0) / Math.max(1, t1 - t0));
	const top = Math.min(a.y, b.y) - h;
	const y = (1 - p) * (1 - p) * a.y + 2 * (1 - p) * p * (2 * top - (a.y + b.y) / 2) + p * p * b.y;
	return { x: a.x + (b.x - a.x) * p, y, air: p > 0 && p < 1 };
};

/** crouch (anticipation) → airborne → landing into `after`. */
export const jumpPose = (t0: number, t1: number, before: PoseFn, after: PoseFn): PoseFn =>
	seq(
		[
			[-9999, before],
			[t0 - 8, crouch],
			[t0, airborne],
			[t1, land(t1, after)],
		],
		5,
	);

/** Pose timeline made of several jumps (short cross-fade between them). */
export const seqJumps = (keys: [number, PoseFn][]): PoseFn => seq(keys, 5);
