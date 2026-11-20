import type { ReactNode } from 'react';
import { Easing, interpolate } from 'remotion';
import type { CastPos } from '../acting';
import type { Frame, Shot } from '../engine';
import { H, W } from '../engine';

/**
 * Staging helpers shared by the ten scenes (world px, scene-relative frames).
 * Characters face the camera (R6 front view); movement uses eased paths, and
 * the walk cycle only plays while a character actually moves (no foot sliding).
 */

export const U = 1.5; // Rexlox / Ayah / Ibu world unit
export const UN = 1.3; // NPC world unit

const EASE = Easing.inOut(Easing.cubic);

/** Standing still at (x, y). */
export const at =
	(x: number, y: number, u = U): CastPos =>
	() => ({ x, y, u });

/** Waypoints [frame, x, y?]; eased between keys, holds outside. */
export type Key = [number, number, number?];

export const path = (keys: Key[], y: number, u = U): CastPos => {
	const ks = [...keys].sort((a, b) => a[0] - b[0]);
	return (f) => {
		if (f <= ks[0][0]) return { x: ks[0][1], y: ks[0][2] ?? y, u };
		for (let i = 0; i < ks.length - 1; i++) {
			const [f0, x0, y0] = ks[i];
			const [f1, x1, y1] = ks[i + 1];
			if (f >= f0 && f <= f1) {
				const t = f1 === f0 ? 1 : EASE((f - f0) / (f1 - f0));
				return { x: x0 + (x1 - x0) * t, y: (y0 ?? y) + ((y1 ?? y) - (y0 ?? y)) * t, u };
			}
		}
		const last = ks[ks.length - 1];
		return { x: last[1], y: last[2] ?? y, u };
	};
};

/** Walk (or run) only while the path moves horizontally. */
export const moving =
	(keys: Key[], gait: 'walk' | 'run' = 'walk') =>
	(f: number) => {
		const ks = [...keys].sort((a, b) => a[0] - b[0]);
		for (let i = 0; i < ks.length - 1; i++) {
			if (f >= ks[i][0] + 2 && f < ks[i + 1][0] - 2 && Math.abs(ks[i + 1][1] - ks[i][1]) > 40) return gait;
		}
		return 'idle' as const;
	};

/** Fade-in/out visibility over [from, to). */
export const vis =
	(from: number, to = 1e9, fade = 8) =>
	(f: number) =>
		f < from || f >= to ? 0 : Math.min(1, (f - from) / fade, (to - f) / fade);

/** Wide frame showing world x0..x1 (centered vertically on y). */
export const wide = (x0: number, x1: number, y: number): Frame => ({ x: (x0 + x1) / 2, y, z: W / (x1 - x0) });

/** Shot helper: from..to, eased a → b. */
export const shot = (from: number, to: number, a: Frame, b?: Frame, shake?: number): Shot => ({ from, to, a, b: b ?? { ...a, z: a.z * 1.03 }, shake });

/** Linear 0..1 clamp. */
export const p01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** Eased 0..1 clamp. */
export const e01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** A screen-space insert card (close-up of a device / detail), slides in and out. */
export const InsertFrame = ({ f, from, to, children }: { f: number; from: number; to: number; children: ReactNode }) => {
	if (f < from || f >= to) return null;
	const o = Math.min(1, (f - from) / 6, (to - f) / 6);
	return (
		<g opacity={o}>
			<rect x={0} y={0} width={W} height={H} fill="#1E1A26" opacity={0.55} />
			{children}
		</g>
	);
};

export const sinf = (f: number, p: number, ph = 0) => Math.sin((f / p) * Math.PI * 2 + ph);
