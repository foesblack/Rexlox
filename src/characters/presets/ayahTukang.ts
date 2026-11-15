import { OUTLINE, PALETTE } from '../../style/tokens';
import type { AnyDecal, CharacterSpec, Decal } from '../base/types';
import { AYAH } from './ayah';

/**
 * Ayah — builder costume for the Roblox world (owner request EP007, AYAH.md §8).
 *
 * ONLY the clothes change. Everything that makes Ayah recognizable is taken
 * from the AYAH preset unchanged: skin, body scale, head, hair, glasses,
 * stubble, brows, expressions (no mustache — AYAH.md §1 "Tanpa kumis").
 * In the real world Ayah wears his normal AYAH outfit (green plaid shirt).
 *
 * Costume: blue short-sleeve work shirt (same sleeve length as AYAH, so the
 * arms are identical), orange safety vest with reflective stripes, dark work
 * pants with a tool belt, AYAH's own dark-brown shoes, yellow hard hat.
 * Torso decals are in REFERENCE torso coordinates (201..461 × 342..580).
 */
const VEST_INNER: Decal[] = [
	{ type: 'rect', x: 201, y: 342, width: 92, height: 238, fill: PALETTE.tukangVest.base },
	{ type: 'rect', x: 369, y: 342, width: 92, height: 238, fill: PALETTE.tukangVest.base },
	{ type: 'rect', x: 201, y: 470, width: 92, height: 20, fill: PALETTE.tukangReflective.base },
	{ type: 'rect', x: 369, y: 470, width: 92, height: 20, fill: PALETTE.tukangReflective.base },
	{ type: 'rect', x: 201, y: 520, width: 92, height: 20, fill: PALETTE.tukangReflective.base },
	{ type: 'rect', x: 369, y: 520, width: 92, height: 20, fill: PALETTE.tukangReflective.base },
];

const VEST_OUTER: AnyDecal[] = [
	// Vest edges and the shirt collar (V) between them
	{ type: 'line', x1: 293, y1: 346, x2: 293, y2: 576, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth },
	{ type: 'line', x1: 369, y1: 346, x2: 369, y2: 576, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth },
	{ type: 'path', d: 'M293 346 L331 392 L369 346', fill: 'none', stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth, strokeLinejoin: 'round' },
	// Shirt buttons
	{ type: 'circle', cx: 331, cy: 430, r: 7, fill: PALETTE.white.base, stroke: OUTLINE.color, strokeWidth: 3 },
	{ type: 'circle', cx: 331, cy: 480, r: 7, fill: PALETTE.white.base, stroke: OUTLINE.color, strokeWidth: 3 },
	{ type: 'circle', cx: 331, cy: 530, r: 7, fill: PALETTE.white.base, stroke: OUTLINE.color, strokeWidth: 3 },
];

/** Tool belt across the hips with a pouch on the image-right side. */
const TOOL_BELT: AnyDecal[] = [
	{ type: 'rect', x: 201, y: 566, width: 260, height: 26, rx: 4, fill: PALETTE.tukangBelt.base, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth },
	{ type: 'rect', x: 318, y: 568, width: 26, height: 22, rx: 3, fill: '#C9D3DE', stroke: OUTLINE.color, strokeWidth: 4 },
	{ type: 'rect', x: 388, y: 586, width: 58, height: 52, rx: 6, fill: PALETTE.tukangBelt.base, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth },
	{ type: 'line', x1: 388, y1: 604, x2: 446, y2: 604, stroke: OUTLINE.color, strokeWidth: 4 },
];

export const AYAH_TUKANG: CharacterSpec = {
	...AYAH,
	name: 'Ayah (kostum tukang)',
	headAccessories: [{ type: 'hardhat', tone: PALETTE.tukangHat }],
	top: {
		tone: PALETTE.tukangShirt,
		sleeve: AYAH.top.sleeve,
		inner: VEST_INNER,
		outer: VEST_OUTER,
	},
	bottom: { kind: 'pants', tone: PALETTE.tukangPants, details: TOOL_BELT },
	shoes: AYAH.shoes,
};
