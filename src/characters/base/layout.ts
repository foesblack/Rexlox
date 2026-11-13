import type { BodyScale, CharacterSpec, Scale2 } from './types';

/**
 * Body layout of an R6 character, computed from its part scales.
 *
 * The reference values are the Rexlox Style Pass v2 body (REXLOX_CHARACTER_BIBLE.md
 * §2). With all scales at 1 every number below is EXACTLY the old Rexlox
 * constant, so Rexlox renders pixel-identically. Every pivot and anchor is
 * derived from the scaled parts, so a bigger or smaller body needs no new rig.
 *
 * Fixed for every character: the head (x 205..455, bottom 350), the torso top
 * (y 342, just under the chin) and the torso center x (331).
 */

/** 1H = head width. */
export const H = 250;

/** Reference body (Rexlox). */
export const REF = {
	cx: 331,
	torso: { x: 201, y: 342, w: Math.round(1.04 * H), h: 238 },
	arm: { w: Math.round(0.44 * H), length: 250 },
	/** Visible leg height below the torso, incl. the shoe. */
	legVisible: Math.round(0.67 * H),
	/** The leg top is hidden this far under the torso bottom. */
	legOverlap: 8,
	shoe: { h: Math.round(0.17 * H), inset: 8 },
	/** Pivot of the character's left arm at the armpit hinge angle (master image). */
	armLeftHingePivot: { x: 495, y: 344 },
	view: { x: 30, y: 0, w: 730, bottomMargin: 27 },
	groundShadow: { rx: 175, ry: 15 },
} as const;

/**
 * Angle at which the character's left arm hinges at the armpit: at this angle
 * or higher the arm's inner top corner touches the torso side (master image).
 */
export const ARMPIT_HINGE_ANGLE = -57;

export const SLEEVE_LENGTH = { long: 0.704, short: 0.45 } as const;

const sc = (s: Scale2 | undefined) => {
	if (s === undefined) return { w: 1, h: 1 };
	if (typeof s === 'number') return { w: s, h: s };
	return { w: s.w ?? 1, h: s.h ?? 1 };
};

export type Point = { x: number; y: number };

export type BodyLayout = ReturnType<typeof computeLayout>;

export const computeLayout = (scale: BodyScale = {}, sleeveLength: CharacterSpec['top']['sleeve']['length'] = 'long') => {
	const st = sc(scale.torso);
	const sa = sc(scale.arm);
	const sl = sc(scale.leg);
	const ss = sc(scale.shoe);
	const CX = REF.cx;

	const torsoW = REF.torso.w * st.w;
	const torso = { x: CX - torsoW / 2, y: REF.torso.y, w: torsoW, h: REF.torso.h * st.h };
	const torsoRight = torso.x + torso.w;
	const torsoBottom = torso.y + torso.h;

	const armW = REF.arm.w * sa.w;
	const armLength = REF.arm.length * sa.h;
	const armHalf = armW / 2;
	const ratio = typeof sleeveLength === 'number' ? sleeveLength : SLEEVE_LENGTH[sleeveLength];
	const sleeve = Math.round(ratio * armLength);

	const legW = (torsoW / 2) * sl.w;
	const legTop = torsoBottom - REF.legOverlap;
	const legBottom = torsoBottom + REF.legVisible * sl.h;
	const shoeH = REF.shoe.h * ss.h;
	const shoeTop = legBottom - shoeH;
	const shoeW = (legW - REF.shoe.inset) * ss.w;
	const legRightX = CX - legW;
	const legLeftX = CX;

	const A = (ARMPIT_HINGE_ANGLE * Math.PI) / 180;
	// Pivot at the hinge angle; the deltas are exactly 0 for the reference body.
	const armLeftHinge = {
		x: REF.armLeftHingePivot.x + (torsoRight - (REF.torso.x + REF.torso.w)) + (armHalf - REF.arm.w / 2) * Math.cos(A),
		y: REF.armLeftHingePivot.y + (armHalf - REF.arm.w / 2) * Math.sin(A),
	};
	const armRight = { x: torso.x - armHalf + 2, y: torso.y + 3 };
	const armpit = {
		x: armLeftHinge.x - armHalf * Math.cos(A),
		y: armLeftHinge.y - armHalf * Math.sin(A),
	};
	const leftArmHangAnchor = { x: 2 * CX - armRight.x, y: armRight.y };

	// Extra room for bigger bodies (0 for the reference body).
	const extra = Math.max(0, (torsoW - REF.torso.w) / 2 + (armW - REF.arm.w) + (armLength - REF.arm.length));
	const view = {
		x: REF.view.x - extra,
		y: REF.view.y,
		w: REF.view.w + 2 * extra,
		h: legBottom + REF.view.bottomMargin - REF.view.y,
	};

	return {
		cx: CX,
		torso,
		torsoRight,
		torsoBottom,
		/** Maps reference body coordinates onto this torso (identity for the reference body). */
		torsoScale: { w: st.w, h: st.h },
		arm: { w: armW, half: armHalf, length: armLength, sleeve },
		leg: { w: legW, top: legTop, bottom: legBottom, visible: legBottom - torsoBottom, rightX: legRightX, leftX: legLeftX },
		shoe: { w: shoeW, h: shoeH, top: shoeTop, rightX: legRightX - 3, leftX: legLeftX + legW + 3 - shoeW },
		pivots: {
			head: { x: 330, y: 350 },
			armRight,
			/** Left arm pivot at the armpit hinge angle; the rig works from this point. */
			armLeftHinge,
			legRight: { x: legRightX + legW / 2, y: torsoBottom },
			legLeft: { x: legLeftX + legW / 2, y: torsoBottom },
		},
		armpit,
		leftArmHangAnchor,
		groundShadow: { cx: CX, cy: legBottom + 4, rx: REF.groundShadow.rx * st.w, ry: REF.groundShadow.ry },
		view,
		feet: { x: CX, y: legBottom } as Point,
	};
};

/**
 * Top of the character's left arm (shoulder joint) for an arm angle.
 * - At the hinge angle or higher (waving): the arm rotates around the armpit
 *   hinge, so its inner corner stays on the torso.
 * - Between the hinge angle and hanging: the top slides to the mirrored
 *   right-shoulder point.
 */
export const leftArmTop = (L: BodyLayout, angle: number, hangAngle: number): Point => {
	const armpitPivot = (deg: number) => {
		const a = (deg * Math.PI) / 180;
		return { x: L.armpit.x + L.arm.half * Math.cos(a), y: L.armpit.y + L.arm.half * Math.sin(a) };
	};
	if (angle <= ARMPIT_HINGE_ANGLE) return armpitPivot(angle);
	const w = Math.min(1, (angle - ARMPIT_HINGE_ANGLE) / (hangAngle - ARMPIT_HINGE_ANGLE));
	const from = armpitPivot(ARMPIT_HINGE_ANGLE);
	return {
		x: from.x + (L.leftArmHangAnchor.x - from.x) * w,
		y: from.y + (L.leftArmHangAnchor.y - from.y) * w,
	};
};

/** Pivot where the left arm is drawn in the master pose. */
export const leftArmMasterPivot = (L: BodyLayout, master: { armRight: number; armLeft: number }): Point =>
	master.armLeft === ARMPIT_HINGE_ANGLE ? L.pivots.armLeftHinge : leftArmTop(L, master.armLeft, -master.armRight);

/** SVG transform mapping reference body coordinates onto this body, or undefined when identical. */
export const referenceToBody = (L: BodyLayout): string | undefined => {
	const { w, h } = L.torsoScale;
	if (w === 1 && h === 1) return undefined;
	return `matrix(${w} 0 0 ${h} ${L.cx - REF.cx * w} ${REF.torso.y - REF.torso.y * h})`;
};
