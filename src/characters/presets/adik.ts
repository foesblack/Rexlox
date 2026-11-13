import { OUTLINE, PALETTE } from '../../style/tokens';
import type { CharacterSpec } from '../base/types';

/**
 * Adik preset (family design v1.1).
 *
 * Priority: characters/ADIK.md → references/characters/adik-concept.svg →
 * character-sheet-v1.1.png (direction only, nothing copied from it).
 * Colors: src/style/tokens.ts. Outline: OUTLINE token everywhere. Brows: hair
 * shade (the concept's outline-colored brows are a concept error).
 * Smaller body through part scales (CHARACTER_SYSTEM.md §4), same rig.
 *
 * Not defined yet (ADIK.md §7), so not implemented: nametag name, side/back
 * views, the hand-on-chin pose for Penasaran, pigtail secondary motion, voice.
 */

/**
 * Head parts: concept SVG (700×860) → base body by matching the eyes
 * (CHARACTER_SYSTEM.md §3): concept eye center y 369 → 236, so x − 20, y − 133.
 * (The shared pigtail shape in base/parts/head.tsx uses the same mapping.)
 */
const hx = (x: number) => x - 20;
const hy = (y: number) => y - 133;

/**
 * Torso decals are written in REFERENCE torso coordinates (201..461 × 342..580)
 * and mapped onto Adik's 230 × 180 torso by the system. This maps the concept
 * torso (235..465 × 459..639) onto the reference torso, so every decal lands at
 * its concept place on the real torso.
 */
const TORSO_CONCEPT = { x: 235, y: 459, w: 230, h: 180 } as const;
const TORSO_REF = { x: 201, y: 342, w: 260, h: 238 } as const;
const tx = (x: number) => +(TORSO_REF.x + ((x - TORSO_CONCEPT.x) * TORSO_REF.w) / TORSO_CONCEPT.w).toFixed(3);
const ty = (y: number) => +(TORSO_REF.y + ((y - TORSO_CONCEPT.y) * TORSO_REF.h) / TORSO_CONCEPT.h).toFixed(3);
const pt = (x: number, y: number) => `${tx(x)} ${ty(y)}`;

export const ADIK: CharacterSpec = {
	name: 'Adik',
	// Family skin = Rexlox's skin token, exactly (ADIK.md §3).
	skin: PALETTE.skin,
	// Arms down, a bit more open than the adults: ±9° (ADIK.md §4).
	masterPose: { armRight: 9, armLeft: -9 },

	// ADIK.md §2 and CHARACTER_SYSTEM.md §4. Leg width = torso / 2 = 115; shoe width = leg − 8.
	scale: {
		torso: { w: 230 / 260, h: 180 / 238 },
		arm: { w: 96 / 110, h: 190 / 250 },
		leg: { h: 152 / 168 },
		shoe: { h: 38 / 42 },
	},

	// Brown hair (same as Ibu), center fringe.
	hair: {
		tone: PALETTE.ibuHair,
		shape: {
			type: 'path',
			d: `M${hx(211)} ${hy(339)} L${hx(211)} ${hy(249)} Q${hx(215)} ${hy(187)} ${hx(295)} ${hy(185)} L${hx(411)} ${hy(185)} Q${hx(489)} ${hy(189)} ${hx(489)} ${hy(255)} L${hx(489)} ${hy(339)} Q${hx(479)} ${hy(349)} ${hx(465)} ${hy(339)} L${hx(465)} ${hy(289)} Q${hx(410)} ${hy(295)} ${hx(350)} ${hy(249)} Q${hx(310)} ${hy(293)} ${hx(237)} ${hy(301)} L${hx(237)} ${hy(339)} Q${hx(225)} ${hy(349)} ${hx(211)} ${hy(339)} Z`,
		},
		shade: [{ type: 'rect', x: hx(439), y: hy(179), width: 60, height: 180 }],
		shine: { paths: [`M${hx(261)} ${hy(211)} Q${hx(325)} ${hy(195)} ${hx(385)} ${hy(203)}`], width: 12 },
		top: { x: 330, y: hy(185) },
	},
	// Two side pigtails down to the chin, small pink tie at each base.
	pigtails: { tone: PALETTE.ibuHair, tie: PALETTE.adikRibbon.base },
	// Big pink ribbon at the upper right of the head (image right).
	ribbon: { tone: PALETTE.adikRibbon, x: hx(416), y: hy(189) },

	// Pink T-shirt, short sleeves (76 of 190 = 40%), round collar, white heart.
	top: {
		tone: PALETTE.adikShirt,
		sleeve: { length: 76 / 190 },
		inner: [
			{
				type: 'path',
				d: `M${pt(350, 587)} C${pt(290, 549)} ${pt(310, 499)} ${pt(350, 525)} C${pt(390, 499)} ${pt(410, 549)} ${pt(350, 587)} Z`,
				fill: PALETTE.white.base,
				stroke: OUTLINE.color,
				strokeWidth: OUTLINE.detailWidth * 0.7,
				strokeLinejoin: 'round',
			},
			{
				type: 'path',
				d: `M${pt(304, 459)} Q${pt(350, 491)} ${pt(396, 459)}`,
				fill: PALETTE.adikShirt.shade,
				stroke: OUTLINE.color,
				strokeWidth: OUTLINE.detailWidth * 0.7,
			},
		],
	},

	// Purple pleated trapezoid skirt over ≈50% of the leg; lower legs are skin.
	bottom: { kind: 'skirt', tone: PALETTE.adikSkirt, legCover: 0.5, flare: 133 / 107, pleats: 5 },
	// Pink shoes with white soles.
	shoes: { tone: PALETTE.adikShoes, sole: PALETTE.white.base },

	face: {
		// Thin dark-brown brows (ADIK.md §3: hair shade, width 10).
		brow: { color: PALETTE.ibuHair.shade, width: 10 },
		// Signature Senang: smile eyes "^ ^" and the wide open mouth with upper teeth and tongue.
		senang: { eyes: 'smile', mouth: { kind: 'grin', cx: hx(350), y: hy(407), w: 80, h: 52 } },
	},
};
