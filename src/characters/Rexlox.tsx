import { cloneElement, useId, type CSSProperties, type ReactElement, type ReactNode, type SVGProps } from 'react';
import { GROUND_SHADOW, OUTLINE, PALETTE, RADIUS } from '../style/tokens';
import { resolveFace, staticFace, type RexloxExpression, type RexloxFaceState } from './face/expressions';
import { FxLayer, RexloxFace } from './face/RexloxFace';

/**
 * Rexlox: the master SVG component (front view, happy expression, master pose).
 *
 * DESIGN source of truth: references/rexlox-master.png (124x150 px).
 * Written reference: REXLOX_CHARACTER_BIBLE.md.
 * Approved exceptions (bible §0.1, Style Pass v2): torso, arm and leg
 * proportions and the pupils follow the bible instead of the master image.
 * RENDER STYLE: src/style/tokens.ts (bible §3, "Aturan gaya render").
 *
 * Coordinate system: one unit = 1/6 px of the master image (the master scaled
 * up 6x). Head, hair, goggles, face and hoodie details keep the coordinates
 * measured from the master; 1H = head width = 250 units. The whole SVG is
 * scalable through its viewBox.
 *
 * Every body part is drawn in 3 layers: base color, one hard cel shadow
 * (right side / bottom, clipped to the part) plus at most one shine band on
 * the lit side, then the outline.
 *
 * Front view and the master-image pose (character's right arm hanging down,
 * character's left arm raised to wave). Expressions: only those in bible §6,
 * chosen with the `expression` prop (or `face` for blends and blinks).
 * Side/back views are NOT DEFINED YET; do not add them without a new reference.
 */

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

const C = REXLOX_COLORS;

/** 1H = head width (bible §2). */
const H = 250;

/** Horizontal center of the torso; the two shoulders and legs are mirrored around it. */
export const REXLOX_TORSO_CENTER_X = 331;
const CX = REXLOX_TORSO_CENTER_X;

/** Torso: ≈1.04H wide, ≈0.95H tall (bible §2, Style Pass v2). */
const TORSO_W = Math.round(1.04 * H); // 260
const TORSO = { x: CX - TORSO_W / 2, y: 342, w: TORSO_W, h: 238 } as const;
const TORSO_RIGHT = TORSO.x + TORSO.w;

/** Arms: ≈0.44H wide, ≈1.0H long (bible §2, Style Pass v2). */
const ARM_WIDTH = Math.round(0.44 * H); // 110
const ARM_LENGTH = 250;
const SLEEVE_LENGTH = 176;
const ARM_HALF = ARM_WIDTH / 2;

/** Legs: each ≈0.52H wide (two legs = torso width), ≈0.67H visible height incl. shoe ≈0.17H. */
const LEG_W = TORSO_W / 2; // 130
const LEG_TOP = 572; // hidden under the torso bottom (580)
const LEG_BOTTOM = TORSO.y + TORSO.h + Math.round(0.67 * H); // 748
const SHOE_H = Math.round(0.17 * H); // 42
const SHOE_TOP = LEG_BOTTOM - SHOE_H;
const SHOE_W = 122; // slightly narrower than the leg, leaving the gap between the shoes seen in the master
const LEG_RIGHT_X = TORSO.x;
const LEG_LEFT_X = CX;

/** Region that contains the character (incl. the waving arm, arm swing and ground shadow). */
const VIEW_X = 30;
const VIEW_Y = 0;
const VIEW_W = 730;
const VIEW_H = 775;

export const REXLOX_VIEWBOX = `${VIEW_X} ${VIEW_Y} ${VIEW_W} ${VIEW_H}`;
export const REXLOX_ASPECT_RATIO = VIEW_W / VIEW_H;

/** The viewBox as numbers, for placing UI (nametags, effects) relative to Rexlox. */
export const REXLOX_VIEW = { x: VIEW_X, y: VIEW_Y, w: VIEW_W, h: VIEW_H } as const;

/** Useful anchor points in viewBox units: top of the hair (center spike) and soles of the feet. */
export const REXLOX_ANCHORS = {
	hairTop: { x: 346, y: 10 },
	feet: { x: CX, y: LEG_BOTTOM },
} as const;

const REXLOX_MASTER_POSE_RIGHT_ARM = 6;
const REXLOX_MASTER_POSE_LEFT_ARM = -57;

/** Arm angles in the master pose (degrees, SVG clockwise rotation, 0 = hanging straight down). */
export const REXLOX_MASTER_POSE = {
	armRight: REXLOX_MASTER_POSE_RIGHT_ARM,
	armLeft: REXLOX_MASTER_POSE_LEFT_ARM,
} as const;

/**
 * Rotation pivots for animation, in viewBox (master-image x6) coordinates.
 * Use them as transform-origin when rotating the matching group.
 * Arm pivots sit at the center of the top end of each arm (shoulder joint).
 * - armRight: hanging arm, inner edge touching the torso's left side.
 * - armLeft: raised (master pose -57°); its inner top corner touches the
 *   torso's right side at the same spot as in the master image.
 * - legs: center of each leg at the bottom of the torso (hip).
 */
export const REXLOX_PIVOTS = {
	head: { x: 330, y: 350 },
	armRight: { x: TORSO.x - ARM_HALF + 2, y: 345 }, // (148, 345)
	armLeft: { x: 495, y: 344 },
	legRight: { x: LEG_RIGHT_X + LEG_W / 2, y: TORSO.y + TORSO.h }, // (266, 580)
	legLeft: { x: LEG_LEFT_X + LEG_W / 2, y: TORSO.y + TORSO.h }, // (396, 580)
} as const;

/**
 * Where the top of the character's left arm sits when that arm HANGS DOWN:
 * the mirror image of the right shoulder.
 */
export const REXLOX_LEFT_ARM_HANG_ANCHOR = {
	x: 2 * CX - REXLOX_PIVOTS.armRight.x,
	y: REXLOX_PIVOTS.armRight.y,
} as const;

/**
 * Armpit hinge of the character's left arm: the arm's inner top corner in the
 * master pose, where it touches the torso's right side. When the arm is raised
 * to the master angle or higher (waving), the rig rotates the arm around this
 * point, so the arm base can never separate from the shoulder.
 */
export const REXLOX_LEFT_ARMPIT = {
	x: REXLOX_PIVOTS.armLeft.x - ARM_HALF * Math.cos((REXLOX_MASTER_POSE_LEFT_ARM * Math.PI) / 180),
	y: REXLOX_PIVOTS.armLeft.y - ARM_HALF * Math.sin((REXLOX_MASTER_POSE_LEFT_ARM * Math.PI) / 180),
} as const;

/** Half the arm width, for rig geometry. */
export const REXLOX_ARM_HALF_WIDTH = ARM_HALF;


export type RexloxPart =
	| 'root'
	| 'shadow'
	| 'head'
	| 'face'
	| 'hair'
	| 'goggles'
	| 'torso'
	| 'armRight'
	| 'armLeft'
	| 'legRight'
	| 'legLeft'
	| 'hips'
	| 'fx';

export type RexloxProps = {
	/** Width in px. If only width is set, height follows the aspect ratio. */
	width?: number | string;
	/** Height in px. If only height is set, width follows the aspect ratio. */
	height?: number | string;
	className?: string;
	style?: CSSProperties;
	/** Extra SVG transform per group, for animation. Applied on top of the master pose. */
	partTransforms?: Partial<Record<RexloxPart, string>>;
	/** Soft ellipse shadow under the feet. Default: true. */
	groundShadow?: boolean;
	/** Facial expression (bible §6). Default: 'senang'. */
	expression?: RexloxExpression;
	/** Full face state (blend between expressions + blink). Overrides `expression`. */
	face?: RexloxFaceState;
	/** Accessible title. */
	title?: string;
};

type ShapeElement = ReactElement<SVGProps<SVGElement>>;

/**
 * 3-layer part: base fill, cel shadow/shine clipped to the shape, outline on top.
 * `shape` is a geometry-only element (rect/path/polygon/circle).
 */
const Layered = ({
	id,
	shape,
	base,
	children,
	strokeWidth = OUTLINE.width,
}: {
	id: string;
	shape: ShapeElement;
	base: string;
	children?: ReactNode;
	strokeWidth?: number;
}) => (
	<>
		<clipPath id={id}>{shape}</clipPath>
		{cloneElement(shape, { fill: base })}
		{children ? <g clipPath={`url(#${id})`}>{children}</g> : null}
		{cloneElement(shape, {
			fill: 'none',
			stroke: OUTLINE.color,
			strokeWidth,
			strokeLinejoin: OUTLINE.linejoin,
		})}
	</>
);

/**
 * One arm in local coordinates: pivot (0, 0) at the top center (shoulder), hanging down.
 * Character's right and left arms use the same shape; only the pose angle differs.
 */
const Arm = ({ uid }: { uid: string }) => {
	const half = ARM_HALF;
	return (
		<>
			{/* Yellow hand block */}
			<Layered
				id={`${uid}-hand`}
				base={C.skin}
				shape={
					<rect x={-half} y={SLEEVE_LENGTH - 14} width={ARM_WIDTH} height={ARM_LENGTH - SLEEVE_LENGTH + 14} rx={RADIUS.hand} />
				}
			>
				<rect x={half - 24} y={0} width={34} height={ARM_LENGTH + 10} fill={C.skinShade} />
				<rect x={-half} y={ARM_LENGTH - 16} width={ARM_WIDTH} height={20} fill={C.skinShade} />
				{/* Shine band on the lit side */}
				<rect x={-half + 12} y={SLEEVE_LENGTH + 4} width={11} height={36} rx={5.5} fill={C.skinShine} />
			</Layered>
			{/* Blue hoodie sleeve */}
			<Layered
				id={`${uid}-sleeve`}
				base={C.hoodie}
				shape={<rect x={-half} y={0} width={ARM_WIDTH} height={SLEEVE_LENGTH} rx={RADIUS.sleeve} />}
			>
				<rect x={half - 24} y={-10} width={34} height={SLEEVE_LENGTH + 20} fill={C.hoodieDark} />
				{/* Shine band on the lit side (the sleeve highlight from the master) */}
				<rect x={-half + 14} y={14} width={16} height={SLEEVE_LENGTH - 28} rx={8} fill={C.hoodieLight} />
			</Layered>
		</>
	);
};

const cssId = (raw: string) => `rx${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;

/** One leg: black pants block + white shoe. */
const Leg = ({ uid, x, shoeX }: { uid: string; x: number; shoeX: number }) => (
	<>
		<Layered
			id={`${uid}-pants`}
			base={C.pants}
			shape={<rect x={x} y={LEG_TOP} width={LEG_W} height={SHOE_TOP + 4 - LEG_TOP} rx={RADIUS.leg} />}
		>
			<rect x={x + LEG_W - 22} y={LEG_TOP - 10} width={32} height={SHOE_TOP - LEG_TOP + 30} fill={C.pantsShade} />
			{/* Gray highlight strip from the master = shine band on the lit side */}
			<rect x={x + 16} y={594} width={9} height={SHOE_TOP - 594 - 14} rx={4} fill={C.pantsHighlight} />
		</Layered>
		<Layered
			id={`${uid}-shoe`}
			base={C.shoes}
			shape={<rect x={shoeX} y={SHOE_TOP} width={SHOE_W} height={SHOE_H} rx={RADIUS.shoe} />}
		>
			<rect x={shoeX - 6} y={LEG_BOTTOM - 16} width={SHOE_W + 12} height={20} fill={C.shoesShade} />
		</Layered>
	</>
);

export const Rexlox = ({
	width,
	height,
	className,
	style,
	partTransforms = {},
	groundShadow = true,
	expression = 'senang',
	face,
	title = 'Rexlox',
}: RexloxProps) => {
	const uid = cssId(useId());
	const resolvedFace = resolveFace(face ?? staticFace(expression));
	const t = partTransforms;
	const P = REXLOX_PIVOTS;
	const resolvedWidth =
		width ?? (typeof height === 'number' ? height * REXLOX_ASPECT_RATIO : undefined);
	const resolvedHeight =
		height ?? (typeof width === 'number' ? width / REXLOX_ASPECT_RATIO : undefined);

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox={REXLOX_VIEWBOX}
			width={resolvedWidth}
			height={resolvedHeight}
			className={className}
			style={style}
			role="img"
			aria-label={title}
		>
			<title>{title}</title>

			{/* ===== GROUND SHADOW (stays on the ground; not part of the character) ===== */}
			{groundShadow ? (
				<g data-part="shadow" transform={t.shadow}>
					<ellipse
						cx={CX}
						cy={LEG_BOTTOM + 4}
						rx={175}
						ry={15}
						fill={GROUND_SHADOW.color}
						opacity={GROUND_SHADOW.opacity}
					/>
				</g>
			) : null}

			<g data-part="root" transform={t.root}>
				{/* ===== ARMS (behind the torso) ===== */}
				{/* Character's right arm (left side of the image): hanging down */}
				<g data-part="armRight" transform={t.armRight}>
					<g transform={`translate(${P.armRight.x} ${P.armRight.y}) rotate(${REXLOX_MASTER_POSE.armRight})`}>
						<Arm uid={`${uid}-ar`} />
					</g>
				</g>
				{/* Character's left arm (right side of the image): raised, waving */}
				<g data-part="armLeft" transform={t.armLeft}>
					<g transform={`translate(${P.armLeft.x} ${P.armLeft.y}) rotate(${REXLOX_MASTER_POSE.armLeft})`}>
						<Arm uid={`${uid}-al`} />
					</g>
				</g>

				{/* ===== LEGS: black pants + white shoes ===== */}
				<g data-part="legRight" transform={t.legRight}>
					<Leg uid={`${uid}-lr`} x={LEG_RIGHT_X} shoeX={LEG_RIGHT_X - 3} />
				</g>
				<g data-part="legLeft" transform={t.legLeft}>
					<Leg uid={`${uid}-ll`} x={LEG_LEFT_X} shoeX={TORSO_RIGHT + 3 - SHOE_W} />
				</g>
				{/* ===== HIPS: small belt buckle (bible §1); stays with the hips, not the legs ===== */}
				<g data-part="hips" transform={t.hips}>
					<rect x={CX - 4.5} y={586} width={9} height={20} rx={3} fill={C.pantsDetail} />
				</g>

				{/* ===== TORSO: hoodie ===== */}
				<g data-part="torso" transform={t.torso}>
					<Layered
						id={`${uid}-torso`}
						base={C.hoodie}
						shape={<rect x={TORSO.x} y={TORSO.y} width={TORSO.w} height={TORSO.h} rx={RADIUS.torso} />}
					>
						{/* Cel shadow on the right side (master: two-sided shading) */}
						<rect x={TORSO_RIGHT - 44} y={TORSO.y - 12} width={56} height={TORSO.h + 24} fill={C.hoodieDark} />
						{/* Shine band on the lit (left) side */}
						<rect x={TORSO.x + 9} y={368} width={16} height={136} rx={8} fill={C.hoodieLight} />
						{/* Shadow cast by the head onto the hoodie */}
						<ellipse cx={CX} cy={344} rx={130} ry={40} fill={C.hoodieDark} />
						{/* Dark collar just below the chin */}
						<path d="M238 342 Q331 404 424 342 Z" fill={C.hoodieCollar} />
					</Layered>
					<path
						d="M238 346 Q331 404 424 346"
						fill="none"
						stroke={C.ink}
						strokeWidth={OUTLINE.detailWidth * 0.7}
						strokeLinecap="round"
					/>
					{/* White hoodie strings with round tips */}
					<line x1={266} y1={380} x2={266} y2={448} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
					<line x1={398} y1={380} x2={398} y2={448} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
					<circle cx={266} cy={456} r={7} fill={C.white} stroke={C.ink} strokeWidth={3} />
					<circle cx={398} cy={456} r={7} fill={C.white} stroke={C.ink} strokeWidth={3} />
					{/* White block "R" logo with dark outline (exact letterform NOT DEFINED YET) */}
					<path
						d="M290 398 H348 Q378 398 378 424 Q378 443 360 449 L381 490 H350 L333 453 H320 V490 H290 Z M320 420 H344 Q352 420 352 428 Q352 436 344 436 H320 Z"
						fill={C.white}
						fillRule="evenodd"
						stroke={C.ink}
						strokeWidth={OUTLINE.detailWidth}
						strokeLinejoin="round"
					/>
					{/* Kangaroo pocket (trapezoid), widened with the torso */}
					<Layered
						id={`${uid}-pocket`}
						base={C.pocket}
						strokeWidth={OUTLINE.detailWidth}
						shape={
							<polygon
								points={`262,518 409,518 ${TORSO_RIGHT - 10},578 ${TORSO.x + 10},578`}
							/>
						}
					>
						<rect x={400} y={510} width={70} height={80} fill={C.pocketShade} />
					</Layered>
				</g>

				{/* ===== HEAD (yellow, no neck) ===== */}
				<g data-part="head" transform={t.head}>
					<Layered
						id={`${uid}-head`}
						base={C.skin}
						shape={
							<path
								d={`M205 130 H455 V${350 - RADIUS.head} Q455 350 ${455 - RADIUS.head} 350 H${205 + RADIUS.head} Q205 350 205 ${350 - RADIUS.head} Z`}
							/>
						}
					>
						{/* Cel shadow: right side and bottom of the head */}
						<rect x={430} y={120} width={40} height={240} fill={C.skinShade} />
						<rect x={195} y={330} width={280} height={30} fill={C.skinShade} />
						{/* Shine band on the lit (left) side */}
						<rect x={214} y={178} width={11} height={118} rx={5.5} fill={C.skinShine} />
					</Layered>

					{/* ===== FACE (bible §6): brows, eyes with lids, mouth ===== */}
					<g data-part="face" transform={t.face}>
						<RexloxFace uid={`${uid}-face`} face={resolvedFace} />
					</g>
				</g>

				{/* ===== HAIR: black, spiky, pointing up (center spike tallest) ===== */}
				<g data-part="hair" transform={t.hair}>
					<Layered
						id={`${uid}-hair`}
						base={C.hair}
						shape={
							<polygon points="200,168 199,92 222,58 242,82 283,25 306,66 346,10 374,62 410,32 428,72 462,55 466,92 466,168 452,168 452,140 214,140 214,168" />
						}
					>
						{/* Cel shadow: lower band above the strap and the right-hand spikes */}
						<rect x={190} y={108} width={290} height={70} fill={C.hairShade} />
						<polygon points="374,62 410,32 428,72 462,55 470,60 470,120 380,120" fill={C.hairShade} />
						{/* Soft dark-bluish shine along the left edge of the main spikes */}
						<g fill="none" stroke={C.hairHighlight} strokeWidth={7} strokeLinecap="round" opacity={0.75}>
							<path d="M276 44 L260 86" />
							<path d="M340 28 L322 80" />
							<path d="M404 50 L392 82" />
							<path d="M218 70 L210 96" />
						</g>
					</Layered>
				</g>

				{/* ===== GOGGLES: worn on the forehead ===== */}
				<g data-part="goggles" transform={t.goggles}>
					{/* Dark blue strap across the front of the head (master shows no strap shadow) */}
					<Layered
						id={`${uid}-strap`}
						base={C.goggleStrap}
						shape={<rect x={198} y={127} width={270} height={28} rx={RADIUS.strap} />}
					>
						{/* Lighter strap segments: left end, between the lenses, right end */}
						{(
							[
								[206, 30],
								[309, 39],
								[422, 38],
							] as const
						).map(([x, w]) => (
							<rect key={x} x={x} y={132} width={w} height={18} rx={3} fill={C.goggleStrapSegment} />
						))}
					</Layered>
					{/* Two round lenses: silver-gray rim, thin dark line, cyan lens */}
					{([272, 385] as const).map((cx) => (
						<g key={cx}>
							<Layered
								id={`${uid}-rim${cx}`}
								base={C.goggleRim}
								strokeWidth={OUTLINE.width * 0.75}
								shape={<circle cx={cx} cy={140} r={31} />}
							>
								<rect x={cx} y={140} width={40} height={40} fill={C.goggleRimShade} />
							</Layered>
							<Layered
								id={`${uid}-lens${cx}`}
								base={C.goggleLensShade}
								strokeWidth={4}
								shape={<circle cx={cx} cy={140} r={22} />}
							>
								<circle cx={cx - 5} cy={135} r={21} fill={C.goggleLens} />
								<ellipse cx={cx - 7} cy={132} rx={8} ry={5} fill={C.goggleLensHighlight} />
								<circle cx={cx + 9} cy={128} r={3} fill={C.white} />
							</Layered>
						</g>
					))}
				</g>

				{/* ===== FX LAYER (bible §3 exception): tear / anger vein, above hair and goggles ===== */}
				{resolvedFace.fx.length > 0 ? (
					<g data-part="fx" transform={t.fx}>
						<FxLayer uid={`${uid}-fx`} fx={resolvedFace.fx} />
					</g>
				) : null}
			</g>
		</svg>
	);
};

export default Rexlox;
