import type { ReactNode } from 'react';
import type { CameraKey, CameraShake } from '../master';
import { Cut } from '../engine';
import { ShotFrame } from './ShotFrame';

/**
 * Shot kit (style v2): one <CutShot> = one cut with its own camera and blocking metadata.
 * Frames inside are cut-relative (see <Cut> in engine.tsx).
 */
/**
 * Blocking sheet of a cut (EP014 brief §8). scripts/check-tree.mjs reads it from the
 * rendered markup: every cut must have one; `faces` must stay fully in frame, clear of
 * captions and UI, for the whole cut ("ID" or "ID@from-to" in cut frames); a main face
 * that may leave the frame is listed in `offscreen`.
 */
export type CutMeta = {
	type: 'ESTABLISHING' | 'WIDE' | 'TWO-SHOT' | 'MEDIUM' | 'CLOSE' | 'REACTION' | 'TRACK';
	target: string;
	speaker: string;
	reacts?: string;
	faces: string[];
	offscreen?: string[];
	/** EP015: action points that must stay inside the frame for the whole cut (scripts/check-world.mjs). */
	see?: string[];
};

export const CutShot = ({
	from,
	to,
	keys,
	shakes,
	world,
	screen,
	meta,
}: {
	meta: CutMeta;
	from: number;
	to: number;
	keys: CameraKey[] | ((len: number) => CameraKey[]);
	shakes?: CameraShake[];
	world: ReactNode;
	screen?: ReactNode;
}) => (
	<Cut from={from} to={to}>
		<i hidden data-cut={JSON.stringify(meta)} />
		<ShotFrame keys={typeof keys === 'function' ? keys(Math.max(1, to - from)) : keys} shakes={shakes} world={world} screen={screen} />
	</Cut>
);

/** Camera move over a cut: zoom z0 → z1, pan (x, y) → (x + dx, y + dy). */
export const cam =
	(z0: number, z1: number, x = 0, y = 0, dx = 0, dy = 0) =>
	(len: number): CameraKey[] => [
		{ frame: 0, zoom: z0, x, y },
		{ frame: len, zoom: z1, x: x + dx, y: y + dy },
	];

/** Standard players count in the Roblox world HUD. */
export const PLAYERS = 24;

/**
 * Feet y for a close-up so the bottom of the head sits at `headBottom`
 * (SCENE_STYLE.md §0.1). headToFeet: Rexlox/Ibu/NPC 398, Ayah 462 (units).
 */
export const feetFor = (unit: number, headBottom = 1040, headToFeet = 398) => headBottom + headToFeet * unit;
export const AYAH_H2F = 462;
