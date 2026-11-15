import { OUTLINE, PALETTE, type CharacterSpec, type Tone } from '../master';

/**
 * ⚠ NPC SEMENTARA — BUKAN MASTER RESMI ⚠
 *
 * The repository has no master/preset yet for the NPCs this script needs
 * (characters/NPC.md is only a list; the NPC generator is not built). These
 * specs exist ONLY for EP006 so the episode can be produced. They are built on
 * the shared R6 body and rig (CHARACTER_SYSTEM.md) with the shared outline
 * token, and follow NPC.md where it says something:
 *   - school uniform: white short-sleeve shirt, red tie, own orange shield
 *     badge on the image-right chest (NPC.md §1, §0);
 *   - Budi: orange spiky hair; Sinta: long black hair with a big red ribbon (NPC.md §2).
 * Things NPC.md marks BELUM DITENTUKAN were filled with placeholders for this
 * episode only (uniform bottoms = red, as NPC.md's own suggestion; black shoes).
 *
 * "Noob" is the generic default-avatar look (bald yellow head, blue torso,
 * green legs). "Builderman" here is a generic builder (hard hat, safety vest),
 * not a copy of any existing artwork.
 *
 * Do NOT move these into src/characters/presets without design approval.
 */

const tone = (base: string, shade: string, highlight?: string): Tone => ({ base, shade, highlight });

const C = {
	skinTan: tone('#C98A55', '#A86D3E', '#DDA878'),
	hairBlack: tone('#1E1A26', '#0E0B12', '#4A4258'),
	hairOrange: tone('#F08A24', '#C96A12', '#F7B060'),
	uniformShirt: tone('#F7F7F7', '#D5DCE6', '#FFFFFF'),
	uniformRed: tone('#D7343F', '#AE2330', '#E8636B'),
	shoesBlack: tone('#2A2A33', '#16161C'),
	ribbonRed: tone('#E5384B', '#B3203A', '#F2737F'),
	noobShirt: tone('#1C7FD6', '#1563AB', '#56A2E8'),
	noobLegs: tone('#7DBA3C', '#5E9A28', '#A4D46A'),
	hardHat: tone('#FFD02E', '#E0A800', '#FFE680'),
	workShirt: tone('#8A929E', '#6C7480', '#AAB2BD'),
	jeans: tone('#3D5A99', '#2C4377', '#6683BF'),
	boots: tone('#6B4226', '#4A2C18'),
	vest: '#FF8A1E',
	reflective: '#EEF2F6',
	badge: '#FF9F2E',
};

/* ---------- Hair shapes (head is x 205..455, top y 130) ---------- */

const SHORT_HAIR: CharacterSpec['hair'] = {
	tone: C.hairBlack,
	shape: {
		type: 'path',
		d: 'M199 206 L199 140 Q204 92 262 90 L398 90 Q458 92 462 140 L462 206 L440 206 L440 162 Q392 176 344 150 Q300 176 222 164 L222 206 Z',
	},
	shade: [{ type: 'rect', x: 425, y: 80, width: 50, height: 140 }],
	shine: { paths: ['M246 110 Q300 98 352 104'], width: 10, opacity: 0.8 },
	top: { x: 330, y: 90 },
};

const SPIKY_HAIR: CharacterSpec['hair'] = {
	tone: C.hairOrange,
	shape: {
		type: 'polygon',
		points: '199,172 203,112 226,80 248,104 268,58 300,94 330,44 360,94 392,60 412,100 440,76 460,112 462,172 446,172 446,150 216,150 216,172',
	},
	shade: [{ type: 'polygon', points: '392,60 412,100 440,76 460,112 470,120 470,180 400,180' }],
	shine: { paths: ['M262 76 L252 100', 'M326 62 L314 96'], width: 8, opacity: 0.8 },
	top: { x: 330, y: 44 },
};

const LONG_HAIR: CharacterSpec['hair'] = {
	tone: C.hairBlack,
	shape: {
		type: 'path',
		d: 'M197 300 L197 140 Q202 90 262 88 L398 88 Q460 90 464 140 L464 300 Q452 312 440 300 L440 168 Q380 172 330 140 Q290 176 222 170 L222 300 Q210 312 197 300 Z',
	},
	shade: [{ type: 'rect', x: 428, y: 80, width: 50, height: 240 }],
	shine: { paths: ['M246 108 Q300 96 352 102'], width: 10, opacity: 0.8 },
	top: { x: 330, y: 88 },
};

/** Hard hat drawn as the "hair" shape (dome + brim), so it follows the head. */
const HARD_HAT: CharacterSpec['hair'] = {
	tone: C.hardHat,
	shape: {
		type: 'path',
		d: 'M178 172 L178 152 L204 152 Q208 70 330 62 Q452 70 456 152 L482 152 L482 172 Z',
	},
	shade: [
		{ type: 'rect', x: 170, y: 152, width: 320, height: 22 },
		{ type: 'rect', x: 420, y: 60, width: 70, height: 100 },
	],
	shine: { paths: ['M246 120 Q262 88 300 78'], width: 10, opacity: 0.9 },
	top: { x: 330, y: 62 },
};

/* ---------- Uniform decals (reference torso x 201..461, y 342..580) ---------- */

const UNIFORM_OUTER: CharacterSpec['top']['outer'] = [
	// Collar
	{ type: 'path', d: 'M262 342 L331 376 L400 342', fill: 'none', stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth, strokeLinejoin: 'round' },
	// Red tie
	{
		type: 'polygon',
		points: '318,352 344,352 338,374 352,462 331,486 310,462 324,374',
		fill: C.uniformRed.base,
		stroke: OUTLINE.color,
		strokeWidth: OUTLINE.detailWidth,
		strokeLinejoin: 'round',
	},
	// Orange shield badge on the image-right chest pocket (own design, NPC.md §0)
	{
		type: 'path',
		d: 'M392 398 H426 V418 Q426 436 409 442 Q392 436 392 418 Z',
		fill: C.badge,
		stroke: OUTLINE.color,
		strokeWidth: 5,
		strokeLinejoin: 'round',
	},
];

const VEST_INNER: CharacterSpec['top']['inner'] = [
	{ type: 'rect', x: 201, y: 342, width: 86, height: 238, fill: C.vest },
	{ type: 'rect', x: 375, y: 342, width: 86, height: 238, fill: C.vest },
	{ type: 'rect', x: 201, y: 478, width: 86, height: 18, fill: C.reflective },
	{ type: 'rect', x: 375, y: 478, width: 86, height: 18, fill: C.reflective },
];
const VEST_OUTER: CharacterSpec['top']['outer'] = [
	{ type: 'line', x1: 287, y1: 346, x2: 287, y2: 576, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth },
	{ type: 'line', x1: 375, y1: 346, x2: 375, y2: 576, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth },
];

/* ---------- NPC specs ---------- */

export const NOOB: CharacterSpec = {
	name: 'Noob (NPC sementara)',
	skin: PALETTE.skin,
	masterPose: { armRight: 6, armLeft: -6 },
	// Bare yellow arms: a tiny sleeve stub only.
	top: { tone: C.noobShirt, sleeve: { length: 0.08 } },
	bottom: { kind: 'pants', tone: C.noobLegs },
	shoes: { tone: C.noobLegs },
};

export const MURID_BUDI: CharacterSpec = {
	name: 'Budi (NPC sementara)',
	skin: PALETTE.skin,
	masterPose: { armRight: 6, armLeft: -6 },
	hair: SPIKY_HAIR,
	top: { tone: C.uniformShirt, sleeve: { length: 'short' }, outer: UNIFORM_OUTER },
	bottom: { kind: 'pants', tone: C.uniformRed },
	shoes: { tone: C.shoesBlack },
};

export const MURID_SINTA: CharacterSpec = {
	name: 'Sinta (NPC sementara)',
	skin: C.skinTan,
	masterPose: { armRight: 6, armLeft: -6 },
	hair: LONG_HAIR,
	hairBack: { tone: C.hairBlack, shape: { type: 'rect', x: 196, y: 150, width: 270, height: 300, rx: 30 } },
	ribbon: { tone: C.ribbonRed, x: 420, y: 104, size: 1.3 },
	top: { tone: C.uniformShirt, sleeve: { length: 'short' }, outer: UNIFORM_OUTER },
	bottom: { kind: 'skirt', tone: C.uniformRed, legCover: 0.45, flare: 1.12, pleats: 3 },
	shoes: { tone: C.shoesBlack },
	face: { eyelashes: 1 },
};

export const MURID_DANI: CharacterSpec = {
	name: 'Dani (NPC sementara)',
	skin: C.skinTan,
	masterPose: { armRight: 6, armLeft: -6 },
	hair: SHORT_HAIR,
	top: { tone: C.uniformShirt, sleeve: { length: 'short' }, outer: UNIFORM_OUTER },
	bottom: { kind: 'pants', tone: C.uniformRed },
	shoes: { tone: C.shoesBlack },
};

export const BUILDERMAN: CharacterSpec = {
	name: 'Builderman (NPC sementara)',
	skin: PALETTE.skin,
	masterPose: { armRight: 6, armLeft: -6 },
	scale: { torso: { w: 1.06, h: 1.04 } },
	hair: HARD_HAT,
	top: { tone: C.workShirt, sleeve: { length: 'long' }, inner: VEST_INNER, outer: VEST_OUTER },
	bottom: { kind: 'pants', tone: C.jeans },
	shoes: { tone: C.boots },
	face: { beard: { color: '#5C3A22', opacity: 0.7 } },
};
