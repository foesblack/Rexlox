import { OUTLINE, PALETTE } from '../../style/tokens';
import type { CharacterSpec, Decal } from '../base/types';

/**
 * Nenek preset: design v1 (characters/NENEK.md), approved by the owner 16 Dec 2026.
 * Rexlox's grandmother. Same R6 body, rig, face and render style as the family.
 * Colors: src/style/tokens.ts. Outline: OUTLINE token everywhere.
 *
 * Not defined yet (NENEK.md §7), so not implemented: nametag name, side/back
 * views, props.
 */

/** Head parts use the same concept → base mapping as Ibu: x − 20, y − 21. */
const hx = (x: number) => x - 20;
const hy = (y: number) => y - 21;

/**
 * Kebaya front in REFERENCE torso coordinates (201..461 × 342..580):
 * a white V-neck trim and three gold brooches down the opening.
 */
const KEBAYA_FRONT: Decal[] = [
	{
		type: 'path',
		d: 'M271 342 L331 430 L391 342',
		fill: 'none',
		stroke: PALETTE.nenekKebayaTrim.base,
		strokeWidth: 14,
		strokeLinejoin: 'round',
	},
	{
		type: 'path',
		d: 'M271 342 L331 430 L391 342',
		fill: 'none',
		stroke: OUTLINE.color,
		strokeWidth: OUTLINE.detailWidth * 0.6,
		strokeLinejoin: 'round',
	},
	{ type: 'line', x1: 331, y1: 430, x2: 331, y2: 580, stroke: OUTLINE.color, strokeWidth: OUTLINE.detailWidth * 0.6 },
	...[452, 492, 532].map(
		(y): Decal => ({
			type: 'circle',
			cx: 331,
			cy: y,
			r: 9,
			fill: PALETTE.nenekBrooch.base,
			stroke: OUTLINE.color,
			strokeWidth: 3,
		}),
	),
];

export const NENEK: CharacterSpec = {
	name: 'Nenek',
	// Family skin (she is family), same token as Rexlox.
	skin: PALETTE.skin,
	// Both arms down and slightly open, ±6° (adult master pose).
	masterPose: { armRight: 6, armLeft: -6 },
	// Adult arm (245 incl. the hand), like Ibu.
	scale: { arm: { h: 245 / 250 } },

	// Silver-gray hair combed back into a bun; side locks down to mouth height.
	hair: {
		tone: PALETTE.nenekHair,
		shape: {
			type: 'path',
			d: `M${hx(211)} ${hy(287)} L${hx(211)} ${hy(137)} Q${hx(215)} ${hy(75)} ${hx(295)} ${hy(73)} L${hx(411)} ${hy(73)} Q${hx(489)} ${hy(77)} ${hx(489)} ${hy(143)} L${hx(489)} ${hy(287)} Q${hx(479)} ${hy(297)} ${hx(465)} ${hy(287)} L${hx(465)} ${hy(167)} Q${hx(350)} ${hy(150)} ${hx(237)} ${hy(167)} L${hx(237)} ${hy(287)} Q${hx(225)} ${hy(297)} ${hx(211)} ${hy(287)} Z`,
		},
		shade: [{ type: 'rect', x: hx(439), y: hy(67), width: 60, height: 240 }],
		shine: { paths: [`M${hx(261)} ${hy(99)} Q${hx(325)} ${hy(83)} ${hx(385)} ${hy(91)}`], width: 12 },
		top: { x: hx(350), y: hy(50 - 48) },
	},
	// Round bun on top, centered (diameter 96 ≈ 0.38H), no hair tie.
	bun: { tone: PALETTE.nenekHair, cx: hx(350), cy: hy(50), r: 48 },

	// Lavender long-sleeve kebaya with a white V trim and three gold brooches.
	top: {
		tone: PALETTE.nenekKebaya,
		sleeve: { length: 173 / 245 },
		inner: KEBAYA_FRONT,
	},
	// Long brown jarik (wrap skirt) down to the ankles, with front pleats.
	bottom: { kind: 'skirt', tone: PALETTE.nenekJarik, legCover: 0.8, flare: 1.04, pleats: 3 },
	shoes: { tone: PALETTE.ibuShoes },

	face: {
		brow: { color: PALETTE.nenekBrow.base, width: 10 },
		eyelashes: 1,
		// Thin brown square reading glasses.
		glasses: { frame: PALETTE.nenekGlasses.base, lensOpacity: 0.1, width: 7 },
		// Signature Senang: warm smile eyes "^ ^" and a thin curved smile.
		senang: {
			eyes: 'smile',
			mouth: { kind: 'curve', x1: hx(316), y1: hy(303), cx: hx(350), cy: hy(337), x2: hx(384), y2: hy(303) },
		},
	},
};
