import { OUTLINE, PALETTE } from '../../style/tokens';
import type { AnyDecal, CharacterSpec, Decal } from '../base/types';

/**
 * Ibu Guru preset (family design v1.1). Rexlox's teacher, not a family member.
 *
 * Priority: characters/IBU_GURU.md → references/characters/ibu_guru-concept.svg →
 * character-sheet-v1.1.png (direction only, nothing copied from it).
 * Colors: src/style/tokens.ts. Outline: OUTLINE token everywhere (the concept's
 * #1E1B2E outline is replaced; #1E1B2E stays only as the name plate color, §3).
 * Legs: 168 incl. the shoe (IBU_GURU.md §2); the concept's legs are drawn
 * longer and are NOT followed.
 * Brows: #4E2D19 (hair shade), width 12; the concept's outline-colored brows
 * are a concept error.
 *
 * Not defined yet (IBU_GURU.md §7), so not implemented: the name on the name
 * plate and nametag, side/back views, the pointer stick, the red shock-line
 * FX, voice.
 */

/** Head parts: concept SVG (700×860) → base body by matching the eyes: x − 20, y − 21 (same as Ibu). */
const hx = (x: number) => x - 20;
const hy = (y: number) => y - 21;

/**
 * Torso decals in REFERENCE torso coordinates (201..461 × 342..580). Ibu Guru's
 * torso is the reference size, so the concept torso (220..480 × 347..585) only
 * shifts: x − 19, y − 5.
 */
const tx = (x: number) => x - 19;
const ty = (y: number) => y - 5;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ---------- Batik: own simple repeating motif (IBU_GURU.md §1, concept SVG) ---------- */

/**
 * One motif tile: a pointed leaf with a gold dot in its center, and a small
 * wave line under it. Tiles are 52 apart in rows 44 apart; odd rows are offset
 * by half a tile. Not a copy of any traditional batik motif.
 */
const motifTile = (x: number, y: number): Decal[] => [
	{
		type: 'path',
		d: `M${tx(x)} ${ty(y)} q12 -16 24 0 q-12 16 -24 0 Z`,
		fill: PALETTE.guruBatikMotif.base,
		opacity: 0.85,
	},
	{ type: 'circle', cx: tx(x + 12), cy: ty(y), r: 4, fill: PALETTE.guruBatikMotif.highlight! },
	{
		type: 'path',
		d: `M${tx(x - 6)} ${ty(y + 18)} q18 10 36 0`,
		fill: 'none',
		stroke: PALETTE.guruBatikMotif.base,
		strokeWidth: 4,
		opacity: 0.8,
	},
];

const BATIK: Decal[] = range(5).flatMap((c) => range(6).flatMap((r) => motifTile(234 + 52 * c + (r % 2) * 26, 377 + 44 * r)));

/**
 * Button placket from below the collar to the shirt bottom, 4 gold buttons
 * right of the line, black name plate on the image-left chest (IBU_GURU.md §1).
 */
const FRONT: Decal[] = [
	{ type: 'line', x1: tx(350), y1: ty(387), x2: tx(350), y2: ty(585), stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth * 0.7 },
	...[417, 461, 505, 549].map(
		(y): Decal => ({
			type: 'circle',
			cx: tx(362),
			cy: ty(y),
			r: 6,
			fill: PALETTE.guruButton.base,
			stroke: OUTLINE.color,
			strokeWidth: 3,
		}),
	),
	{
		type: 'rect',
		x: tx(246),
		y: ty(417),
		width: 74,
		height: 22,
		rx: 4,
		fill: PALETTE.guruNamePlate.base,
		stroke: OUTLINE.color,
		strokeWidth: 3,
	},
	{ type: 'rect', x: tx(254), y: ty(425), width: 56, height: 6, rx: 3, fill: PALETTE.guruNamePlate.highlight! },
];

/** Shirt collar: two pointed flaps over the torso outline. */
const COLLAR: AnyDecal[] = [
	[
		[286, 345],
		[348, 387],
		[330, 405],
		[268, 367],
	],
	[
		[414, 345],
		[352, 387],
		[370, 405],
		[432, 367],
	],
].map(
	(pts): Decal => ({
		type: 'polygon',
		points: pts.map(([x, y]) => `${tx(x)},${ty(y)}`).join(' '),
		fill: PALETTE.guruCollar.base,
		stroke: OUTLINE.color,
		strokeWidth: OUTLINE.detailWidth,
		strokeLinejoin: 'round',
	}),
);

/* ---------- Preset ---------- */

export const IBU_GURU: CharacterSpec = {
	name: 'Ibu Guru',
	// Kuning langsat, lighter and warmer than the family yellow (IBU_GURU.md §1, §3).
	skin: PALETTE.guruSkin,
	// Both arms down and slightly open, ±6° (IBU_GURU.md §4).
	masterPose: { armRight: 6, armLeft: -6 },

	// IBU_GURU.md §2: Rexlox body, except the arm (245 incl. the hand). Legs 168 incl. the shoe (default).
	scale: { arm: { h: 245 / 250 } },

	// Dark-brown hair: side-swept fringe, side locks down to mouth height (bible text, §1).
	hair: {
		tone: PALETTE.guruHair,
		shape: {
			type: 'path',
			d: `M${hx(211)} ${hy(307)} L${hx(211)} ${hy(137)} Q${hx(215)} ${hy(75)} ${hx(295)} ${hy(73)} L${hx(411)} ${hy(73)} Q${hx(489)} ${hy(77)} ${hx(489)} ${hy(143)} L${hx(489)} ${hy(307)} Q${hx(479)} ${hy(317)} ${hx(465)} ${hy(307)} L${hx(465)} ${hy(177)} Q${hx(385)} ${hy(183)} ${hx(325)} ${hy(137)} Q${hx(285)} ${hy(181)} ${hx(237)} ${hy(189)} L${hx(237)} ${hy(307)} Q${hx(225)} ${hy(317)} ${hx(211)} ${hy(307)} Z`,
		},
		shade: [{ type: 'rect', x: hx(439), y: hy(67), width: 60, height: 260 }],
		shine: { paths: [`M${hx(261)} ${hy(99)} Q${hx(325)} ${hy(83)} ${hx(385)} ${hy(91)}`], width: 12 },
		top: { x: hx(344), y: hy(57 - 46) },
	},
	// Round bun on top (diameter 92 ≈ 0.37H) with a pink hair tie. The concept draws
	// the tie fully behind the hair; it sits just above the hairline (y hy(73)) here so
	// it stays visible (bible decision, IBU_GURU.md §8).
	bun: { tone: PALETTE.guruHair, cx: hx(344), cy: hy(57), r: 46, tie: PALETTE.guruHairTie.base, tieY: hy(73) - 12 },

	// Golden-brown batik shirt, long sleeves down to the hand (sleeve 173 of 245, concept SVG).
	top: {
		tone: PALETTE.guruBatik,
		sleeve: { length: 173 / 245 },
		inner: [...BATIK, ...FRONT],
		outer: COLLAR,
	},

	// Black knee-length trapezoid skirt, bottom ≈1.14H (285) wide. It covers the same
	// share of the leg as in the concept (104 of its 206 leg incl. the shoe), applied to
	// the 168 leg (IBU_GURU.md §2), so the lower legs stay visible.
	bottom: { kind: 'skirt', tone: PALETTE.guruSkirt, legCover: 104 / 206, flare: 285 / 248 },
	shoes: { tone: PALETTE.ibuShoes },

	face: {
		// Thick dark-brown brows (IBU_GURU.md §3).
		brow: { color: PALETTE.guruHair.shade, width: 12 },
		eyelashes: 1,
		// Thick red square glasses, nearly clear lenses (concept frame width 10).
		glasses: { frame: PALETTE.guruGlasses.base, lensOpacity: 0.12, width: 10 },
		// Signature Senang: eyes open, thin curved smile.
		senang: {
			eyes: 'open',
			mouth: { kind: 'curve', x1: hx(318), y1: hy(303), cx: hx(350), cy: hy(337), x2: hx(382), y2: hy(303) },
		},
		expressions: {
			// Brows slanting down toward the center (stern look, IBU_GURU.md §1), kept clear of the glasses.
			senang: { brow: { outerY: 177, innerY: 187, ctrlY: 180 } },
		},
	},
};
