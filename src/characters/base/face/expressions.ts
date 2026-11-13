import type { FaceSpec } from '../types';

/**
 * Facial expressions of the R6 characters (REXLOX_CHARACTER_BIBLE.md §6).
 *
 * Only the expressions written in the bible exist here: Senang (master image)
 * and Sedih, Kaget, Marah, Tekad (Style Pass v2, design decisions).
 * The base table below is Rexlox's. A character can override its Senang
 * (smile eyes, signature mouth) and other expressions via FaceSpec; see
 * buildFacePoses().
 *
 * Every expression is a set of numbers for the SAME face components
 * (brows, eyes with lids, mouth) plus an optional FX, so expressions can be
 * blended smoothly. Coordinates are viewBox units of the base body
 * (1H = head width = 250). The two eyes are mirrored: "inner" means the side
 * toward the nose.
 */

export type Expression = 'senang' | 'sedih' | 'kaget' | 'marah' | 'tekad' | 'penasaran';

/** The five core expressions (bible §6), used by every character. */
export const EXPRESSIONS: readonly Expression[] = ['senang', 'sedih', 'kaget', 'marah', 'tekad'];

/** Extra expressions (bible §6): available to every character, used only by some for now (Penasaran: Adik). */
export const EXTRA_EXPRESSIONS: readonly Expression[] = ['penasaran'];

export const ALL_EXPRESSIONS: readonly Expression[] = [...EXPRESSIONS, ...EXTRA_EXPRESSIONS];

export const EXPRESSION_LABELS: Record<Expression, string> = {
	senang: 'Senang',
	sedih: 'Sedih',
	kaget: 'Kaget',
	marah: 'Marah',
	tekad: 'Tekad',
	penasaran: 'Penasaran',
};

/** Eye centers (x) from the master; character's right eye is on the image left. */
export const EYE_CENTERS_X = [272, 385] as const;
/** Horizontal half-span of each brow (from the master brows). */
export const BROW_HALF_SPAN = 36;

export type BrowPose = {
	/** y of the brow end away from the nose. */
	outerY: number;
	/** y of the brow end toward the nose. */
	innerY: number;
	/** y of the quadratic control point (smaller = arched up). */
	ctrlY: number;
};

export type EyePose = {
	cy: number;
	rx: number;
	ry: number;
	pupilR: number;
	pupilDx: number;
	pupilDy: number;
	/** Pupil shift in image x for BOTH eyes (not mirrored): + = toward the image right. */
	pupilLookX: number;
	/** Upper lid coverage from the top, 0..1 of the eye height. */
	upperLid: number;
	/** Upper lid slant, fraction of eye height: + = inner end lower. */
	upperLidTilt: number;
	/** Upper lid edge curvature: 0 = straight, 1 = round like the eye. */
	upperLidCurve: number;
	/** Lower lid coverage from the bottom, 0..1 of the eye height. */
	lowerLid: number;
	/** Smile eyes ("^ ^", closed arcs): 0 = open eye, 1 = smile arc. */
	smile: number;
};

export type MouthPose =
	| { kind: 'curve'; x1: number; y1: number; cx: number; cy: number; x2: number; y2: number }
	| { kind: 'oval'; cx: number; cy: number; rx: number; ry: number }
	| { kind: 'teeth'; x: number; y: number; w: number; h: number }
	/** Wide open laugh: upper teeth and tongue (family concept SVGs v1.1). `y` = top edge, `cx` = center. */
	| { kind: 'grin'; cx: number; y: number; w: number; h: number };

export type FxKind = 'none' | 'tear' | 'vein' | 'question';

export type FacePose = {
	/** Brows, mirrored per eye. */
	brow: BrowPose;
	/** Optional separate brow for the image-right eye (asymmetric brows). Default: `brow`. */
	browImageRight?: BrowPose;
	eye: EyePose;
	mouth: MouthPose;
	fx: FxKind;
};

export type FacePoses = Record<Expression, FacePose>;

/** Senang: exact values of the master component (must stay pixel-identical). */
const SENANG: FacePose = {
	brow: { outerY: 184, innerY: 184, ctrlY: 180 },
	eye: {
		cy: 236,
		rx: 31,
		ry: 37,
		pupilR: 22.5, // ≈0.18H diameter (bible §1)
		pupilDx: 0,
		pupilDy: 0,
		pupilLookX: 0,
		upperLid: 0,
		upperLidTilt: 0,
		upperLidCurve: 1,
		lowerLid: 0,
		smile: 0,
	},
	mouth: { kind: 'curve', x1: 287, y1: 292, cx: 331, cy: 330, x2: 375, y2: 292 },
	fx: 'none',
};

/** Base expression table (Rexlox). */
export const FACE_POSES: FacePoses = {
	senang: SENANG,

	/** Sedih: inner brow ends raised; upper lid slightly down; pupils a bit down; mouth curved down; one tear. */
	sedih: {
		brow: { outerY: 190, innerY: 172, ctrlY: 182 },
		eye: { ...SENANG.eye, pupilDy: 7, upperLid: 0.2, upperLidTilt: -0.06, upperLidCurve: 0.6 },
		mouth: { kind: 'curve', x1: 295, y1: 312, cx: 331, cy: 282, x2: 367, y2: 312 },
		fx: 'tear',
	},

	/**
	 * Kaget: brows arched high; eyes ±1.2× larger, pupils ≈0.12H; open "O" mouth.
	 * The brow apex stays just below the goggle lens rims (they sit right above
	 * the eyes), so the "raised" look comes from a strong arch.
	 */
	kaget: {
		brow: { outerY: 190, innerY: 190, ctrlY: 171 },
		eye: { ...SENANG.eye, cy: 240, rx: 31 * 1.2, ry: 37 * 1.2, pupilR: 15 },
		mouth: { kind: 'oval', cx: 331, cy: 306, rx: 16, ry: 21 },
		fx: 'none',
	},

	/** Marah: V brows down to the center; flat upper lid covering the top third; teeth clenched; anger vein. */
	marah: {
		brow: { outerY: 180, innerY: 200, ctrlY: 190 },
		eye: { ...SENANG.eye, upperLid: 1 / 3, upperLidTilt: 0, upperLidCurve: 0 },
		mouth: { kind: 'teeth', x: 300, y: 292, w: 62, h: 24 },
		fx: 'vein',
	},

	/** Tekad: brows slightly down to the center (lighter than Marah); lower lids up; lopsided smile. */
	tekad: {
		brow: { outerY: 181, innerY: 191, ctrlY: 185 },
		eye: { ...SENANG.eye, lowerLid: 0.24 },
		mouth: { kind: 'curve', x1: 290, y1: 300, cx: 338, cy: 318, x2: 377, y2: 287 },
		fx: 'none',
	},

	/**
	 * Penasaran (family design v1.1, ADIK.md §5): image-right brow raised and
	 * arched, image-left brow lowered and slanted; eyes open, pupils glancing up
	 * toward the raised brow; small mouth tilted up to the image right; red
	 * question mark at the upper right of the head.
	 */
	penasaran: {
		brow: { outerY: 186, innerY: 194, ctrlY: 190 },
		browImageRight: { outerY: 172, innerY: 176, ctrlY: 160 },
		eye: { ...SENANG.eye, pupilDy: -7, pupilLookX: 6 },
		mouth: { kind: 'curve', x1: 312, y1: 306, cx: 330, cy: 313, x2: 352, y2: 297 },
		fx: 'question',
	},
};

/**
 * Expression table for one character: the base table plus the character's
 * Senang variant (smile eyes, signature mouth) and other overrides.
 * Returns the base table itself when nothing is overridden.
 */
export const buildFacePoses = (face: FaceSpec | undefined): FacePoses => {
	if (!face || (!face.senang && !face.expressions)) return FACE_POSES;
	const out: FacePoses = { ...FACE_POSES };
	if (face.expressions) {
		(Object.keys(face.expressions) as Expression[]).forEach((k) => {
			out[k] = { ...out[k], ...face.expressions![k] };
		});
	}
	if (face.senang) {
		const s = out.senang;
		out.senang = {
			...s,
			eye: face.senang.eyes === 'smile' ? { ...s.eye, smile: 1 } : s.eye,
			mouth: face.senang.mouth ?? s.mouth,
		};
	}
	return out;
};

/**
 * Face state for rendering and rig use: a blend from one expression to another
 * plus a blink amount (0 = open, 1 = closed; half blinks are allowed).
 */
export type FaceState = {
	from: Expression;
	to: Expression;
	/** 0 = fully `from`, 1 = fully `to`. */
	progress: number;
	/** Extra lid closure on top of the expression, 0..1. */
	blink: number;
};

export const staticFace = (expression: Expression): FaceState => ({
	from: expression,
	to: expression,
	progress: 1,
	blink: 0,
});

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, v: number) => {
	const t = clamp01((v - e0) / (e1 - e0));
	return t * t * (3 - 2 * t);
};

/**
 * Expression change with a short blink, for use in the rig.
 * Before `at` the face shows `from`; over `durationInFrames` it blends to `to`
 * while the eyes close and reopen once (the mouth swaps while the eyes are shut).
 */
export const expressionChange = ({
	frame,
	at,
	from,
	to,
	durationInFrames = 10,
	blink = true,
}: {
	frame: number;
	at: number;
	from: Expression;
	to: Expression;
	durationInFrames?: number;
	blink?: boolean;
}): FaceState => {
	const progress = clamp01((frame - at) / durationInFrames);
	return { from, to, progress, blink: blink ? Math.sin(Math.PI * progress) : 0 };
};

/** A single blink pulse (0 → 1 → 0) starting at `at`. `depth` < 1 gives a half blink. */
export const blinkPulse = (frame: number, at: number, durationInFrames = 6, depth = 1): number => {
	const t = (frame - at) / durationInFrames;
	if (t <= 0 || t >= 1) return 0;
	return Math.sin(Math.PI * t) * depth;
};

/** Adds a blink amount to a face state (keeps the stronger closure). */
export const withBlink = (state: FaceState, blink: number): FaceState => ({
	...state,
	blink: Math.max(state.blink, clamp01(blink)),
});

const mixBrow = (a: BrowPose, b: BrowPose, t: number): BrowPose => ({
	outerY: lerp(a.outerY, b.outerY, t),
	innerY: lerp(a.innerY, b.innerY, t),
	ctrlY: lerp(a.ctrlY, b.ctrlY, t),
});

const mixEye = (a: EyePose, b: EyePose, t: number): EyePose => {
	const out = { ...a };
	(Object.keys(a) as (keyof EyePose)[]).forEach((k) => {
		out[k] = lerp(a[k], b[k], t);
	});
	return out;
};

export type ResolvedMouth = { mouth: MouthPose; opacity: number };
export type ResolvedFx = { fx: Exclude<FxKind, 'none'>; amount: number };

export type ResolvedFace = {
	brow: BrowPose;
	/** Brow of the image-right eye (same as `brow` unless an expression makes them differ). */
	browImageRight: BrowPose;
	eye: EyePose;
	mouths: ResolvedMouth[];
	fx: ResolvedFx[];
};

/** Turns a face state into concrete geometry for the face components. */
export const resolveFace = (state: FaceState, poses: FacePoses = FACE_POSES): ResolvedFace => {
	const a = poses[state.from];
	const b = poses[state.to];
	const p = clamp01(state.progress);
	const e = smoothstep(0, 1, p);

	const eye = mixEye(a.eye, b.eye, e);
	// Smile eyes swap around the middle of the change, while the eyes are shut.
	if (a.eye.smile !== b.eye.smile) eye.smile = lerp(a.eye.smile, b.eye.smile, smoothstep(0.4, 0.6, p));
	// Blink: the upper lid closes over the expression's own lid; the edge becomes round.
	const blink = clamp01(state.blink);
	if (blink > 0) {
		eye.upperLid = lerp(eye.upperLid, 1.08, blink);
		eye.upperLidTilt = lerp(eye.upperLidTilt, 0, blink);
		eye.upperLidCurve = lerp(eye.upperLidCurve, 1, blink);
	}

	let mouths: ResolvedMouth[];
	if (a.mouth.kind === 'curve' && b.mouth.kind === 'curve') {
		const m = a.mouth;
		const n = b.mouth;
		mouths = [
			{
				mouth: {
					kind: 'curve',
					x1: lerp(m.x1, n.x1, e),
					y1: lerp(m.y1, n.y1, e),
					cx: lerp(m.cx, n.cx, e),
					cy: lerp(m.cy, n.cy, e),
					x2: lerp(m.x2, n.x2, e),
					y2: lerp(m.y2, n.y2, e),
				},
				opacity: 1,
			},
		];
	} else {
		// Different mouth shapes swap around the middle of the change (eyes closed).
		const out = 1 - smoothstep(0.35, 0.55, p);
		const inn = smoothstep(0.45, 0.65, p);
		mouths = [
			...(out > 0 ? [{ mouth: a.mouth, opacity: out }] : []),
			...(inn > 0 ? [{ mouth: b.mouth, opacity: inn }] : []),
		];
	}

	const fx: ResolvedFx[] = [];
	if (a.fx !== 'none' && a.fx === b.fx) {
		fx.push({ fx: a.fx, amount: 1 });
	} else {
		if (a.fx !== 'none' && 1 - e > 0) fx.push({ fx: a.fx, amount: 1 - e });
		if (b.fx !== 'none' && e > 0) fx.push({ fx: b.fx, amount: e });
	}

	const brow = mixBrow(a.brow, b.brow, e);
	const browImageRight =
		a.browImageRight || b.browImageRight ? mixBrow(a.browImageRight ?? a.brow, b.browImageRight ?? b.brow, e) : brow;
	return { brow, browImageRight, eye, mouths, fx };
};

// Names kept from the Rexlox-only version.
export type RexloxExpression = Expression;
export type RexloxFaceState = FaceState;
export const REXLOX_EXPRESSIONS = EXPRESSIONS;
export const REXLOX_EXPRESSION_LABELS = EXPRESSION_LABELS;
