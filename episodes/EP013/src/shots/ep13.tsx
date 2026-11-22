import { AYAH, REXLOX } from '../master';
import { Actor, type ActorProps } from '../rig/Actor';
import { airborne, crouch, land, seq, type PoseFn } from '../rig/poses';
import type { CameraKey } from '../master';

/**
 * EP013 shot helpers. Rexlox ("kamu") and Ayah come only from the repository
 * masters (src/master.ts). Jumps are pure functions of the frame: a parabola
 * between two platform tops, with crouch → airborne → landing poses.
 */

type Placed = Omit<ActorProps, 'spec' | 'speaker'>;

/** Rexlox (master), lip-synced to the REXLOX lines. Standard size in the house: unit 0.8. */
export const Rex = (p: Placed) => <Actor spec={REXLOX} speaker="REXLOX" seed={1} unit={0.8} {...p} />;
/** Ayah (master preset, normal clothes), lip-synced to the AYAH lines. */
export const Ayah = (p: Placed) => <Actor spec={AYAH} speaker="AYAH" seed={13} {...p} />;

export type Pt = { x: number; y: number };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Time remap with a slow middle (≈ 40% speed around the top of the arc): the final jump's slow motion. */
export const slowMo = (p: number) => {
	const x = clamp01(p);
	// p(x) = x + k·sin(2πx)/(2π): speed 1 + k·cos(2πx) → 1.6 at take-off/landing, 0.4 at the apex (k = 0.6 < 1, so monotonic).
	return x + (0.6 * Math.sin(2 * Math.PI * x)) / (2 * Math.PI);
};

/**
 * jumpArc — position on a jump from platform top `a` to platform top `b`,
 * taking off at local frame t0 and landing at t1, apex `h` px above the
 * higher end. `slow` stretches the middle (slow motion). Returns the feet
 * position and whether the character is in the air.
 */
export const jumpArc = (f: number, a: Pt, b: Pt, t0: number, t1: number, h = 200, slow = false) => {
	const raw = clamp01((f - t0) / Math.max(1, t1 - t0));
	const p = slow ? slowMo(raw) : raw;
	const top = Math.min(a.y, b.y) - h;
	// Quadratic through a (p=0), b (p=1) with apex ≈ top.
	const y = (1 - p) * (1 - p) * a.y + 2 * (1 - p) * p * (2 * top - (a.y + b.y) / 2) + p * p * b.y;
	return { x: a.x + (b.x - a.x) * p, y, air: raw > 0 && raw < 1, p: raw };
};

/** Pose timeline for a jump: `before` → crouch (8 frames before take-off) → airborne → land into `after`. */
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

/** Camera key that centres world point (wx, wy) at zoom z (see Camera: pan = (w − centre)·zoom). */
export const camOn = (frame: number, z: number, wx: number, wy: number): CameraKey => ({ frame, zoom: z, x: (wx - 540) * z, y: (wy - 960) * z });

/** Camera from one framed point to another over the cut (one eased move). */
export const focus =
	(z0: number, z1: number, wx: number, wy: number, wx1 = wx, wy1 = wy) =>
	(len: number): CameraKey[] => [camOn(0, z0, wx, wy), camOn(Math.max(1, len), z1, wx1, wy1)];

/** Quick comedy zoom: snaps in over `snap` frames, then drifts slightly. */
export const quickZoom =
	(z0: number, z1: number, wx: number, wy: number, snap = 6) =>
	(len: number): CameraKey[] => [camOn(0, z0, wx, wy), camOn(Math.min(snap, Math.max(1, len - 1)), z1, wx, wy), camOn(Math.max(snap + 1, len), z1 * 1.04, wx, wy)];

/** Feet y for Rexlox standing on a platform top (unit 0.8 → head about 515 px above the feet). */
export const REX_UNIT = 0.8;
