import { OUTLINE, PALETTE } from '../../style/tokens';
import type { AnyDecal, CharacterSpec, Decal } from '../base/types';

/**
 * Ayah preset (family design v1.1).
 *
 * Priority: characters/AYAH.md → references/characters/ayah-concept.svg →
 * character-sheet-v1.1.png (direction only, nothing copied from it).
 * Colors: src/style/tokens.ts. Outline: OUTLINE token (the concept SVG's
 * #1E1B2E outline is replaced by OUTLINE.color everywhere).
 *
 * Not defined yet (AYAH.md §7), so not implemented: nametag name, side/back
 * views, props, voice.
 */

/* ---------- Concept SVG (700×860) → base body coordinates ---------- */

/** Head parts: match the eyes (CHARACTER_SYSTEM.md §3): x − 20, y + 15. */
const hx = (x: number) => x - 20;
const hy = (y: number) => y + 15;

/**
 * Torso decals are written in REFERENCE torso coordinates (201..461 × 342..580)
 * and mapped onto Ayah's 272 × 252 torso by the system. This maps the concept
 * torso (214..486 × 321..573) onto the reference torso, so after the system
 * mapping every decal lands at its concept size and place on the real torso.
 */
const TORSO_CONCEPT = { x: 214, y: 321, w: 272, h: 252 } as const;
const TORSO_REF = { x: 201, y: 342, w: 260, h: 238 } as const;
const tx = (x: number) => +(TORSO_REF.x + ((x - TORSO_CONCEPT.x) * TORSO_REF.w) / TORSO_CONCEPT.w).toFixed(3);
const ty = (y: number) => +(TORSO_REF.y + ((y - TORSO_CONCEPT.y) * TORSO_REF.h) / TORSO_CONCEPT.h).toFixed(3);
const tw = (w: number) => +((w * TORSO_REF.w) / TORSO_CONCEPT.w).toFixed(3);
const th = (h: number) => +((h * TORSO_REF.h) / TORSO_CONCEPT.h).toFixed(3);
const tpts = (pts: [number, number][]) => pts.map(([x, y]) => `${tx(x)},${ty(y)}`).join(' ');

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ---------- Shirt: green plaid, short sleeves (AYAH.md §1, concept SVG) ---------- */

/** Plaid: dark bands at 50% (vertical 16 wide, horizontal 14 tall, every 46) and thin light lines. */
const PLAID: Decal[] = [
	...range(7).map(
		(i): Decal => ({
			type: 'rect',
			x: tx(232 + 46 * i),
			y: ty(TORSO_CONCEPT.y - 10),
			width: tw(16),
			height: th(TORSO_CONCEPT.h + 20),
			fill: PALETTE.ayahPlaid.base,
			opacity: 0.5,
		}),
	),
	...range(6).map(
		(i): Decal => ({
			type: 'rect',
			x: tx(TORSO_CONCEPT.x - 10),
			y: ty(347 + 46 * i),
			width: tw(TORSO_CONCEPT.w + 20),
			height: th(14),
			fill: PALETTE.ayahPlaid.base,
			opacity: 0.5,
		}),
	),
	...range(6).map(
		(i): Decal => ({
			type: 'rect',
			x: tx(252 + 46 * i),
			y: ty(TORSO_CONCEPT.y - 10),
			width: tw(3),
			height: th(TORSO_CONCEPT.h + 20),
			fill: PALETTE.ayahPlaid.highlight!,
			opacity: 0.55,
		}),
	),
];

/**
 * Button placket: vertical line from below the collar to the shirt bottom, 4 white
 * buttons right of the line (AYAH.md §1). Pointed chest pocket on the image-right side.
 */
const FRONT: Decal[] = [
	{ type: 'line', x1: tx(344), y1: ty(365), x2: tx(344), y2: ty(TORSO_CONCEPT.y + TORSO_CONCEPT.h), stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth * 0.7 },
	...[393, 439, 485, 531].map(
		(y): Decal => ({
			type: 'ellipse',
			cx: tx(356),
			cy: ty(y),
			rx: tw(6),
			ry: th(6),
			fill: PALETTE.white.base,
			stroke: OUTLINE.color,
			strokeWidth: 3,
		}),
	),
	{
		type: 'polygon',
		points: tpts([
			[394, 387],
			[456, 387],
			[456, 439],
			[425, 451],
			[394, 439],
		]),
		fill: PALETTE.ayahCollar.base,
		stroke: OUTLINE.color,
		strokeWidth: OUTLINE.detailWidth * 0.7,
		strokeLinejoin: 'round',
	},
];

/** Dark green collar: two pointed flaps over the torso outline. */
const COLLAR: AnyDecal[] = [
	[
		[282, 319],
		[346, 365],
		[328, 383],
		[264, 343],
	],
	[
		[418, 319],
		[354, 365],
		[372, 383],
		[436, 343],
	],
].map(
	(pts): Decal => ({
		type: 'polygon',
		points: tpts(pts as [number, number][]),
		fill: PALETTE.ayahCollar.base,
		stroke: OUTLINE.color,
		strokeWidth: OUTLINE.detailWidth,
		strokeLinejoin: 'round',
	}),
);

/* ---------- Preset ---------- */

export const AYAH: CharacterSpec = {
	name: 'Ayah',
	// Family skin = Rexlox's skin token, exactly (AYAH.md §3).
	skin: PALETTE.skin,
	// Both arms down and slightly open, ±6° (AYAH.md §4).
	masterPose: { armRight: 6, armLeft: -6 },

	// AYAH.md §2 (H = 250). Leg 218 incl. the shoe; shoe width = leg − 8 (system default).
	scale: {
		torso: { w: 272 / 260, h: 252 / 238 },
		arm: { w: 114 / 110, h: 250 / 250 },
		leg: { h: 218 / 168 },
	},

	// Short, neat, swept to the image right; covers the top of the head down to just above the brows.
	hair: {
		tone: PALETTE.ayahHair,
		shape: {
			type: 'path',
			d: `M${hx(215)} ${hy(177)} L${hx(215)} ${hy(111)} Q${hx(217)} ${hy(47)} ${hx(289)} ${hy(45)} L${hx(413)} ${hy(45)} Q${hx(487)} ${hy(47)} ${hx(485)} ${hy(111)} L${hx(485)} ${hy(177)} L${hx(463)} ${hy(177)} L${hx(463)} ${hy(135)} Q${hx(395)} ${hy(143)} ${hx(335)} ${hy(115)} Q${hx(285)} ${hy(137)} ${hx(237)} ${hy(137)} L${hx(237)} ${hy(177)} Z`,
		},
		shade: [{ type: 'rect', x: hx(429), y: hy(37), width: 70, height: 150 }],
		shine: { paths: [`M${hx(265)} ${hy(71)} Q${hx(335)} ${hy(55)} ${hx(397)} ${hy(65)}`], width: 12 },
		top: { x: 330, y: hy(45) },
	},

	// Green plaid shirt, short sleeves (sleeve 110 of 250 = 0.44, AYAH.md §2).
	top: {
		tone: PALETTE.ayahShirt,
		sleeve: { length: 110 / 250 },
		inner: [...PLAID, ...FRONT],
		outer: COLLAR,
	},

	// Long brown pants, dark brown shoes.
	bottom: { kind: 'pants', tone: PALETTE.ayahPants },
	shoes: { tone: PALETTE.ayahShoes },

	face: {
		// Thick square glasses, frame = outline color, nearly clear lenses, temples to the head edges.
		glasses: { frame: OUTLINE.color, lensOpacity: 0.12 },
		// Thin stubble on the jaw and chin, #B8860F at 80%.
		beard: { color: PALETTE.ayahBeard.base, opacity: 0.8 },
		// Signature Senang: eyes open, wide open mouth with upper teeth and tongue.
		senang: { eyes: 'open', mouth: { kind: 'grin', cx: hx(350), y: hy(269), w: 100, h: 52 } },
	},
};
