import { OUTLINE, PALETTE } from '../style/tokens';
import { R6Character, describeCharacter, type R6CharacterProps } from './base/R6Character';
import type { CharacterPart } from './base/rig';
import { REXLOX } from './presets/rexlox';

/**
 * Rexlox: the main character, front view, master pose.
 *
 * DESIGN source of truth: references/rexlox-master.png. Written reference:
 * REXLOX_CHARACTER_BIBLE.md. The character itself is the preset
 * src/characters/presets/rexlox.ts drawn by the shared R6 body
 * (src/characters/base/R6Character.tsx); see CHARACTER_SYSTEM.md.
 *
 * Expressions: only those in bible §6, chosen with `expression` (or `face`
 * for blends and blinks). Side/back views are NOT DEFINED YET.
 */

const INFO = describeCharacter(REXLOX);
const L = INFO.layout;

/** Flat color map (kept for compatibility; values come from the style tokens). */
export const REXLOX_COLORS = {
	skin: PALETTE.skin.base,
	skinShade: PALETTE.skin.shade,
	skinShine: PALETTE.skin.highlight,
	hair: PALETTE.hair.base,
	hairShade: PALETTE.hair.shade,
	hairHighlight: PALETTE.hair.highlight,
	goggleStrap: PALETTE.goggleStrap.base,
	goggleStrapSegment: PALETTE.goggleStrap.highlight,
	goggleRim: PALETTE.goggleRim.base,
	goggleRimShade: PALETTE.goggleRim.shade,
	goggleLens: PALETTE.goggleLens.base,
	goggleLensShade: PALETTE.goggleLens.shade,
	goggleLensHighlight: PALETTE.goggleLens.highlight,
	hoodie: PALETTE.hoodie.base,
	hoodieLight: PALETTE.hoodie.highlight,
	hoodieDark: PALETTE.hoodie.shade,
	hoodieCollar: PALETTE.collar.base,
	pocket: PALETTE.pocket.base,
	pocketShade: PALETTE.pocket.shade,
	white: PALETTE.white.base,
	pants: PALETTE.pants.base,
	pantsShade: PALETTE.pants.shade,
	pantsHighlight: PALETTE.pants.highlight,
	pantsDetail: PALETTE.pantsDetail.base,
	shoes: PALETTE.shoes.base,
	shoesShade: PALETTE.shoes.shade,
	ink: OUTLINE.color,
} as const;

/** Horizontal center of the torso; the two shoulders and legs are mirrored around it. */
export const REXLOX_TORSO_CENTER_X = L.cx;

export const REXLOX_VIEWBOX = INFO.viewBox;
export const REXLOX_ASPECT_RATIO = INFO.aspectRatio;

/** The viewBox as numbers, for placing UI (nametags, effects) relative to Rexlox. */
export const REXLOX_VIEW = INFO.view;

/** Useful anchor points in viewBox units: top of the hair (center spike) and soles of the feet. */
export const REXLOX_ANCHORS = INFO.anchors;

/** Arm angles in the master pose (degrees, SVG clockwise rotation, 0 = hanging straight down). */
export const REXLOX_MASTER_POSE = REXLOX.masterPose;

/** Rotation pivots for animation, in viewBox coordinates (see base/layout.ts). */
export const REXLOX_PIVOTS = INFO.pivots;

/** Where the top of the character's left arm sits when that arm HANGS DOWN. */
export const REXLOX_LEFT_ARM_HANG_ANCHOR = L.leftArmHangAnchor;

/** Armpit hinge of the character's left arm (see base/layout.ts). */
export const REXLOX_LEFT_ARMPIT = L.armpit;

/** Half the arm width, for rig geometry. */
export const REXLOX_ARM_HALF_WIDTH = L.arm.half;

export type RexloxPart = CharacterPart;

export type RexloxProps = Omit<R6CharacterProps, 'spec'>;

export const Rexlox = (props: RexloxProps) => <R6Character spec={REXLOX} {...props} />;

export default Rexlox;
