import { OUTLINE, PALETTE } from '../../style/tokens';
import type { CharacterSpec } from '../base/types';

/**
 * Ibu preset (family design v1.1).
 *
 * Priority: characters/IBU.md → references/characters/ibu-concept.svg →
 * character-sheet-v1.1.png (direction only, nothing copied from it).
 * Colors: src/style/tokens.ts. Outline: OUTLINE token everywhere.
 * Legs: same as Rexlox (168 incl. the shoe, IBU.md §2); the concept's legs
 * are drawn a bit longer and are NOT followed.
 *
 * Not defined yet (IBU.md §7), so not implemented: nametag name, side/back
 * views, apron ties at the back, props, voice.
 */

/**
 * Head parts: concept SVG (700×860) → base body by matching the eyes
 * (CHARACTER_SYSTEM.md §3): concept eye center y 257 → 236, so x − 20, y − 21.
 */
const hx = (x: number) => x - 20;
const hy = (y: number) => y - 21;

export const IBU: CharacterSpec = {
	name: 'Ibu',
	// Family skin = Rexlox's skin token, exactly (IBU.md §3).
	skin: PALETTE.skin,
	// Both arms down and slightly open, ±6° (IBU.md §4).
	masterPose: { armRight: 6, armLeft: -6 },

	// IBU.md §2: Rexlox body, except the arm (245 incl. the hand).
	scale: { arm: { h: 245 / 250 } },

	// Brown hair: side-swept fringe, side locks framing the face down to the mouth.
	hair: {
		tone: PALETTE.ibuHair,
		shape: {
			type: 'path',
			d: `M${hx(211)} ${hy(307)} L${hx(211)} ${hy(137)} Q${hx(215)} ${hy(75)} ${hx(295)} ${hy(73)} L${hx(411)} ${hy(73)} Q${hx(489)} ${hy(77)} ${hx(489)} ${hy(143)} L${hx(489)} ${hy(307)} Q${hx(479)} ${hy(317)} ${hx(465)} ${hy(307)} L${hx(465)} ${hy(177)} Q${hx(390)} ${hy(183)} ${hx(330)} ${hy(137)} Q${hx(290)} ${hy(181)} ${hx(237)} ${hy(189)} L${hx(237)} ${hy(307)} Q${hx(225)} ${hy(317)} ${hx(211)} ${hy(307)} Z`,
		},
		shade: [{ type: 'rect', x: hx(439), y: hy(67), width: 60, height: 260 }],
		shine: { paths: [`M${hx(261)} ${hy(99)} Q${hx(325)} ${hy(83)} ${hx(385)} ${hy(91)}`], width: 12 },
		top: { x: hx(360), y: hy(55 - 44) },
	},
	// Long back hair seen behind the shoulders.
	hairBack: {
		tone: PALETTE.ibuHair,
		shape: { type: 'rect', x: hx(203), y: hy(167), width: 294, height: 230, rx: 30 },
		shade: [{ type: 'rect', x: hx(465), y: hy(147), width: 60, height: 260 }],
	},
	// Round bun on top, slightly to the image right (diameter 88 ≈ 0.35H).
	bun: { tone: PALETTE.ibuHair, cx: hx(360), cy: hy(55), r: 44 },

	// Cream T-shirt with a white round collar; sleeve 118 of 245.
	top: {
		tone: PALETTE.ibuShirt,
		sleeve: { length: 118 / 245 },
		inner: [
			{
				type: 'path',
				d: 'M281 342 Q331 376 381 342',
				fill: PALETTE.white.base,
				stroke: OUTLINE.color,
				strokeWidth: OUTLINE.detailWidth * 0.7,
			},
		],
	},
	// Peach apron with shoulder straps and one big pocket; covers ≈45% of the leg.
	apron: { tone: PALETTE.ibuApron, pocket: PALETTE.ibuApronPocket.base, legCover: 0.45 },

	bottom: { kind: 'pants', tone: PALETTE.ayahPants },
	shoes: { tone: PALETTE.ibuShoes },

	face: {
		// Thin dark-brown brows (IBU.md §3: hair shade, width 10).
		brow: { color: PALETTE.ibuHair.shade, width: 10 },
		eyelashes: 1,
		// Signature Senang: smile eyes "^ ^" (lash kept) and a thin curved smile.
		senang: {
			eyes: 'smile',
			mouth: { kind: 'curve', x1: hx(316), y1: hy(303), cx: hx(350), cy: hy(337), x2: hx(384), y2: hy(303) },
		},
	},
};
