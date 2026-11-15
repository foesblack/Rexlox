import type { Tone } from '../../style/tokens';
import type { Expression, FacePose, MouthPose } from './face/expressions';

/**
 * CharacterSpec: everything that makes one R6 character different from another.
 *
 * Coordinates are viewBox units of the base R6 body (1H = head width = 250
 * units, the Rexlox master scaled up 6x). The head is the same size and in the
 * same place for every character; the body below it is resized by `scale`.
 *
 * Torso and hips decals (`top.inner`, `top.outer`, `bottom.details`) are written
 * in REFERENCE body coordinates (the Rexlox torso: x 201..461, y 342..580). When
 * the torso is scaled they are mapped onto the real torso automatically, with
 * strokes kept at their original width.
 *
 * See CHARACTER_SYSTEM.md for how to add a character.
 */

/** A shape without paint. */
export type Geom =
	| { type: 'rect'; x: number; y: number; width: number; height: number; rx?: number }
	| { type: 'circle'; cx: number; cy: number; r: number }
	| { type: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
	| { type: 'polygon'; points: string }
	| { type: 'path'; d: string }
	| { type: 'line'; x1: number; y1: number; x2: number; y2: number };

export type Paint = {
	fill?: string;
	fillRule?: 'evenodd' | 'nonzero';
	fillOpacity?: number;
	stroke?: string;
	strokeWidth?: number;
	strokeLinecap?: 'round' | 'butt' | 'square';
	strokeLinejoin?: 'round' | 'miter' | 'bevel';
	opacity?: number;
};

/** A flat painted shape. */
export type Decal = Geom & Paint;

/** A 3-layer cel-shaded shape: base fill, shading clipped to the shape, outline on top. */
export type LayeredDecal = {
	type: 'layered';
	shape: Geom;
	base: string;
	/** Outline width. Default: OUTLINE.width. */
	strokeWidth?: number;
	/** Shading drawn inside the shape (clipped). */
	inner?: Decal[];
};

export type AnyDecal = Decal | LayeredDecal;

/** Width/height multiplier. A single number scales both. */
export type Scale2 = number | { w?: number; h?: number };

export type BodyScale = {
	/** Torso: reference 260 x 238. */
	torso?: Scale2;
	/** Arm incl. hand: reference 110 x 250. */
	arm?: Scale2;
	/** Leg: reference width = torso width / 2, visible height 168. */
	leg?: Scale2;
	/** Shoe: reference width = leg width - 8, height 42. */
	shoe?: Scale2;
};

/** Main hair shape (drawn over the head, inside the head group). */
export type HairSpec = {
	tone: Tone;
	shape: Geom;
	/** Cel shadow shapes (clipped to the hair). */
	shade?: Decal[];
	/** Soft shine strokes on the lit side, drawn as one group. */
	shine?: { paths: string[]; width: number; opacity?: number; color?: string };
	/** Top of the hair (for nametags). */
	top?: { x: number; y: number };
};

/** Long hair seen behind the shoulders (drawn behind the whole body, follows the head). */
export type HairBackSpec = {
	tone: Tone;
	shape: Geom;
	shade?: Decal[];
};

/** Round bun on top of the head (drawn behind the main hair). */
export type BunSpec = {
	tone: Tone;
	cx: number;
	cy: number;
	r: number;
	/** Hair tie band at the base of the bun. */
	tie?: string;
	/**
	 * Top y of the tie band. Default: cy + 0.7r (the bun base, which is behind
	 * the hair on most heads). Set it just above the hairline to keep the tie visible.
	 */
	tieY?: number;
};

/** Two side pigtails (drawn behind the head), mirrored around the head center. */
export type PigtailSpec = {
	tone: Tone;
	/** Hair tie at the base of each pigtail. */
	tie?: string;
};

/** Ribbon bow on the head: two wings and a round knot. */
export type RibbonSpec = {
	/** Base = near wing, shade = far wing, highlight = knot. */
	tone: Tone;
	x: number;
	y: number;
	/** Size multiplier. Default 1 (wing ≈ 52 units long). */
	size?: number;
};

export type GogglesSpec = {
	type: 'goggles';
	strap: Tone;
	rim: Tone;
	lens: Tone;
};

/**
 * Construction hard hat (owner request EP007, AYAH.md §8): a dome over the top
 * of the head with a front brim. The hair stays visible below the brim at the
 * sides, so the head, face and hair of the character do not change.
 */
export type HardHatSpec = {
	type: 'hardhat';
	tone: Tone;
	/** y of the brim's lower edge. Default 158. */
	brimY?: number;
};

/** Accessories worn on the head, drawn above the hair. */
export type HeadAccessory = GogglesSpec | HardHatSpec;

export type SleeveSpec = {
	/** 'long' ≈ 70% of the arm (Rexlox hoodie), 'short' ≈ 45%, or an exact fraction 0..1. */
	length: 'long' | 'short' | number;
	/** Sleeve color. Default: the top's tone. */
	tone?: Tone;
};

export type TopSpec = {
	/** Shirt / hoodie color: base, shade (right side), highlight (shine band). */
	tone: Tone;
	sleeve: SleeveSpec;
	/** Decals inside the torso clip, after the cel shading (collars, patterns). Reference coordinates. */
	inner?: Decal[];
	/** Decals over the torso outline (logos, strings, pockets, buttons). Reference coordinates. */
	outer?: AnyDecal[];
};

/** Apron over the top: bib with shoulder straps, front pocket, and a lower part over the legs. */
export type ApronSpec = {
	tone: Tone;
	pocket: string;
	/** Fraction of the visible leg covered by the lower part. Default 0.45. */
	legCover?: number;
};

export type PantsSpec = {
	kind: 'pants';
	tone: Tone;
	/** Hip decals (belt, buckle). Reference coordinates. */
	details?: AnyDecal[];
};

export type SkirtSpec = {
	kind: 'skirt';
	tone: Tone;
	/** Fraction of the visible leg covered by the skirt. */
	legCover: number;
	/** Bottom width / top width. Default 1.1. */
	flare?: number;
	/** Number of pleat lines (0 = plain). */
	pleats?: number;
	details?: AnyDecal[];
};

export type BottomSpec = PantsSpec | SkirtSpec;

export type ShoeSpec = {
	tone: Tone;
	/** Sole color for the bottom band. Default: the shoe shade. */
	sole?: string;
};

export type GlassesSpec = {
	frame: string;
	/** Lens fill opacity (white). Default 0.12. */
	lensOpacity?: number;
	/** Frame line width. Default 9. */
	width?: number;
};

export type FaceSpec = {
	/** Brow color and line width. Default: outline color, 13. */
	brow?: { color?: string; width?: number };
	/** Lashes at the outer corner of each eye. */
	eyelashes?: 1 | 2;
	glasses?: GlassesSpec;
	/** Stubble dots on the jaw and chin. */
	beard?: { color: string; opacity?: number };
	/**
	 * Signature Senang. `eyes: 'smile'` gives the closed "^ ^" eyes;
	 * `mouth` replaces the Senang mouth (e.g. a wide 'grin').
	 */
	senang?: { eyes?: 'open' | 'smile'; mouth?: MouthPose };
	/** Other per-character expression overrides. */
	expressions?: Partial<Record<Expression, Partial<FacePose>>>;
};

export type CharacterSpec = {
	/** Display name, also the default accessible title. */
	name: string;
	skin: Tone;
	/** Eyelid color. Default: the skin tone. */
	eyelid?: Tone;
	scale?: BodyScale;
	/** Arm angles of the reference pose (degrees, 0 = hanging down, SVG clockwise). */
	masterPose: { armRight: number; armLeft: number };
	hair?: HairSpec;
	hairBack?: HairBackSpec;
	bun?: BunSpec;
	pigtails?: PigtailSpec;
	ribbon?: RibbonSpec;
	headAccessories?: HeadAccessory[];
	top: TopSpec;
	apron?: ApronSpec;
	bottom: BottomSpec;
	shoes: ShoeSpec;
	face?: FaceSpec;
};
