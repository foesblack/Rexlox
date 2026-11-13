import { OUTLINE, PALETTE } from '../../style/tokens';
import type { CharacterSpec } from '../base/types';

/**
 * Rexlox preset (main character).
 *
 * DESIGN source of truth: references/rexlox-master.png (124x150 px).
 * Written reference: REXLOX_CHARACTER_BIBLE.md (approved exceptions in §0.1).
 * Colors: src/style/tokens.ts.
 *
 * This preset must render pixel-identically to the Rexlox master component
 * from commit 5f4aa63. Do not "tidy up" these numbers.
 * Body: the reference R6 body (all scales 1). Coordinates: base viewBox units.
 */
export const REXLOX: CharacterSpec = {
	name: 'Rexlox',
	skin: PALETTE.skin,
	eyelid: PALETTE.eyelid,
	// Character's right arm hanging down, left arm raised to wave (master image).
	masterPose: { armRight: 6, armLeft: -57 },

	// Black, spiky, pointing up (center spike tallest).
	hair: {
		tone: PALETTE.hair,
		shape: {
			type: 'polygon',
			points: '200,168 199,92 222,58 242,82 283,25 306,66 346,10 374,62 410,32 428,72 462,55 466,92 466,168 452,168 452,140 214,140 214,168',
		},
		shade: [
			// Lower band above the strap and the right-hand spikes
			{ type: 'rect', x: 190, y: 108, width: 290, height: 70 },
			{ type: 'polygon', points: '374,62 410,32 428,72 462,55 470,60 470,120 380,120' },
		],
		// Soft dark-bluish shine along the left edge of the main spikes
		shine: {
			paths: ['M276 44 L260 86', 'M340 28 L322 80', 'M404 50 L392 82', 'M218 70 L210 96'],
			width: 7,
			opacity: 0.75,
		},
		top: { x: 346, y: 10 },
	},

	// Blue goggles worn on the forehead.
	headAccessories: [{ type: 'goggles', strap: PALETTE.goggleStrap, rim: PALETTE.goggleRim, lens: PALETTE.goggleLens }],

	// Blue hoodie with the white "R" logo.
	top: {
		tone: PALETTE.hoodie,
		sleeve: { length: 'long' },
		inner: [
			// Dark collar just below the chin
			{ type: 'path', d: 'M238 342 Q331 404 424 342 Z', fill: PALETTE.collar.base },
		],
		outer: [
			{
				type: 'path',
				d: 'M238 346 Q331 404 424 346',
				fill: 'none',
				stroke: OUTLINE.color,
				strokeWidth: OUTLINE.detailWidth * 0.7,
				strokeLinecap: 'round',
			},
			// White hoodie strings with round tips
			{ type: 'line', x1: 266, y1: 380, x2: 266, y2: 448, stroke: PALETTE.white.base, strokeWidth: 6, strokeLinecap: 'round' },
			{ type: 'line', x1: 398, y1: 380, x2: 398, y2: 448, stroke: PALETTE.white.base, strokeWidth: 6, strokeLinecap: 'round' },
			{ type: 'circle', cx: 266, cy: 456, r: 7, fill: PALETTE.white.base, stroke: OUTLINE.color, strokeWidth: 3 },
			{ type: 'circle', cx: 398, cy: 456, r: 7, fill: PALETTE.white.base, stroke: OUTLINE.color, strokeWidth: 3 },
			// White block "R" logo with dark outline (exact letterform NOT DEFINED YET)
			{
				type: 'path',
				d: 'M290 398 H348 Q378 398 378 424 Q378 443 360 449 L381 490 H350 L333 453 H320 V490 H290 Z M320 420 H344 Q352 420 352 428 Q352 436 344 436 H320 Z',
				fill: PALETTE.white.base,
				fillRule: 'evenodd',
				stroke: OUTLINE.color,
				strokeWidth: OUTLINE.detailWidth,
				strokeLinejoin: 'round',
			},
			// Kangaroo pocket (trapezoid)
			{
				type: 'layered',
				base: PALETTE.pocket.base,
				strokeWidth: OUTLINE.detailWidth,
				shape: { type: 'polygon', points: '262,518 409,518 451,578 211,578' },
				inner: [{ type: 'rect', x: 400, y: 510, width: 70, height: 80, fill: PALETTE.pocket.shade }],
			},
		],
	},

	// Black pants with a small belt buckle (bible §1).
	bottom: {
		kind: 'pants',
		tone: PALETTE.pants,
		details: [{ type: 'rect', x: 326.5, y: 586, width: 9, height: 20, rx: 3, fill: PALETTE.pantsDetail.base }],
	},

	// White shoes.
	shoes: { tone: PALETTE.shoes },

	// Rexlox keeps the open eyes and the master mouth for Senang.
	face: {},
};
