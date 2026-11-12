import { cloneElement, useId, type CSSProperties, type ReactElement, type ReactNode, type SVGProps } from 'react';
import { GROUND_SHADOW, OUTLINE, PALETTE, RADIUS } from '../style/tokens';

/**
 * Rexlox: the master SVG component (front view, happy expression, master pose).
 *
 * DESIGN source of truth: references/rexlox-master.png (124x150 px).
 * Written reference: REXLOX_CHARACTER_BIBLE.md.
 * RENDER STYLE: src/style/tokens.ts (after references/style/style_reference.png).
 *
 * Coordinate system: one unit = 1/6 px of the master image (the master scaled
 * up 6x). Coordinates are measured directly from the master, so head width
 * (1H) = 250 units, and the whole SVG is scalable through its viewBox.
 *
 * Every body part is drawn in 3 layers: base color, one hard cel shadow
 * (right side / bottom, clipped to the part), then the outline.
 *
 * Only the front view, the happy expression, and the master-image pose
 * (character's right arm hanging down, character's left arm raised to wave).
 * Side/back views and other expressions are NOT DEFINED YET; do not add them
 * here without a new reference.
 */

/** Flat color map (kept for compatibility; values come from the style tokens). */
export const REXLOX_COLORS = {
	skin: PALETTE.skin.base,
	skinShade: PALETTE.skin.shade,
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

/** Master-image region that contains the character (includes the waving arm and ground shadow). */
const VIEW_X = 90;
const VIEW_Y = 0;
const VIEW_W = 620;
const VIEW_H = 800;

export const REXLOX_VIEWBOX = `${VIEW_X} ${VIEW_Y} ${VIEW_W} ${VIEW_H}`;
export const REXLOX_ASPECT_RATIO = VIEW_W / VIEW_H;

/** Arm length from shoulder to the end of the hand (≈0.98H) and width (≈0.32H). */
const ARM_LENGTH = 250;
const ARM_WIDTH = 80;
const SLEEVE_LENGTH = 176;

/**
 * Rotation pivots for animation, in viewBox (master-image x6) coordinates.
 * Use them as transform-origin when rotating the matching group.
 * Arm pivots sit at the center of the top end of each arm (shoulder joint).
 */
export const REXLOX_PIVOTS = {
	head: { x: 330, y: 350 },
	armRight: { x: 172, y: 345 },
	armLeft: { x: 474, y: 357 },
	legRight: { x: 276, y: 580 },
	legLeft: { x: 389, y: 580 },
} as const;

/** Horizontal center of the torso; the two shoulders are mirrored around it. */
export const REXLOX_TORSO_CENTER_X = 331;

/**
 * Where the top of the character's left arm sits when that arm HANGS DOWN:
 * the mirror image of the right shoulder. In the master the raised left arm is
 * attached lower than the right one, so the rig slides the left shoulder anchor
 * from REXLOX_PIVOTS.armLeft (raised) to this point (hanging).
 */
export const REXLOX_LEFT_ARM_HANG_ANCHOR = {
	x: 2 * REXLOX_TORSO_CENTER_X - REXLOX_PIVOTS.armRight.x,
	y: REXLOX_PIVOTS.armRight.y,
} as const;

/** Arm angles in the master pose (degrees, SVG clockwise rotation, 0 = hanging straight down). */
export const REXLOX_MASTER_POSE = {
	armRight: 6,
	armLeft: -57,
} as const;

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
	| 'legLeft';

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
	/** Accessible title. */
	title?: string;
};

type ShapeElement = ReactElement<SVGProps<SVGElement>>;

/**
 * 3-layer part: base fill, cel shadow/highlight clipped to the shape, outline on top.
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
	const half = ARM_WIDTH / 2;
	const top = 0;
	const sleeveBottom = SLEEVE_LENGTH;
	const handBottom = ARM_LENGTH;
	return (
		<>
			{/* Yellow hand block */}
			<Layered
				id={`${uid}-hand`}
				base={C.skin}
				shape={
					<rect x={-half} y={sleeveBottom - 14} width={ARM_WIDTH} height={handBottom - sleeveBottom + 14} rx={RADIUS.hand} />
				}
			>
				<rect x={half - 20} y={top} width={30} height={ARM_LENGTH} fill={C.skinShade} />
				<rect x={-half} y={handBottom - 16} width={ARM_WIDTH} height={20} fill={C.skinShade} />
			</Layered>
			{/* Blue hoodie sleeve */}
			<Layered
				id={`${uid}-sleeve`}
				base={C.hoodie}
				shape={<rect x={-half} y={top} width={ARM_WIDTH} height={sleeveBottom - top} rx={RADIUS.sleeve} />}
			>
				<rect x={half - 20} y={top} width={30} height={SLEEVE_LENGTH} fill={C.hoodieDark} />
				{/* Soft vertical highlight (from the master) */}
				<rect x={-half + 12} y={top + 14} width={14} height={SLEEVE_LENGTH - 28} rx={7} fill={C.hoodieLight} />
			</Layered>
		</>
	);
};

const cssId = (raw: string) => `rx${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;

export const Rexlox = ({
	width,
	height,
	className,
	style,
	partTransforms = {},
	groundShadow = true,
	title = 'Rexlox',
}: RexloxProps) => {
	const uid = cssId(useId());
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
					<ellipse cx={331} cy={782} rx={150} ry={15} fill={GROUND_SHADOW.color} opacity={GROUND_SHADOW.opacity} />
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
					<Layered id={`${uid}-legr`} base={C.pants} shape={<rect x={220} y={572} width={112} height={168} rx={RADIUS.leg} />}>
						<rect x={310} y={560} width={30} height={190} fill={C.pantsShade} />
						<rect x={236} y={598} width={9} height={122} rx={4} fill={C.pantsHighlight} />
					</Layered>
					<Layered id={`${uid}-shoer`} base={C.shoes} shape={<rect x={216} y={736} width={102} height={42} rx={RADIUS.shoe} />}>
						<rect x={210} y={762} width={115} height={20} fill={C.shoesShade} />
					</Layered>
				</g>
				<g data-part="legLeft" transform={t.legLeft}>
					<Layered id={`${uid}-legl`} base={C.pants} shape={<rect x={332} y={572} width={113} height={168} rx={RADIUS.leg} />}>
						<rect x={423} y={560} width={30} height={190} fill={C.pantsShade} />
						<rect x={351} y={598} width={9} height={122} rx={4} fill={C.pantsHighlight} />
					</Layered>
					<Layered id={`${uid}-shoel`} base={C.shoes} shape={<rect x={344} y={736} width={102} height={42} rx={RADIUS.shoe} />}>
						<rect x={338} y={762} width={115} height={20} fill={C.shoesShade} />
					</Layered>
				</g>
				{/* Small light-gray detail at the top center of the pants (function NOT DEFINED YET) */}
				<rect x={326} y={586} width={9} height={20} rx={3} fill={C.pantsDetail} />

				{/* ===== TORSO: hoodie ===== */}
				<g data-part="torso" transform={t.torso}>
					<Layered id={`${uid}-torso`} base={C.hoodie} shape={<rect x={214} y={342} width={234} height={238} rx={RADIUS.torso} />}>
						{/* Cel shadow on the right side (master: two-sided shading) */}
						<rect x={404} y={330} width={50} height={260} fill={C.hoodieDark} />
						{/* Soft highlight on the left side */}
						<rect x={222} y={366} width={22} height={150} rx={11} fill={C.hoodieLight} opacity={0.55} />
						{/* Shadow cast by the head onto the hoodie */}
						<ellipse cx={331} cy={344} rx={122} ry={40} fill={C.hoodieDark} />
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
					{/* Kangaroo pocket (trapezoid) */}
					<Layered
						id={`${uid}-pocket`}
						base={C.pocket}
						strokeWidth={OUTLINE.detailWidth}
						shape={<polygon points="268,518 402,518 440,578 224,578" />}
					>
						<rect x={392} y={510} width={60} height={80} fill={C.pocketShade} />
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
					</Layered>

					{/* ===== FACE (happy expression from the master image) ===== */}
					<g data-part="face" transform={t.face}>
						{/* Thick, nearly straight eyebrows right below the lens rims */}
						<path d="M236 184 Q272 180 308 184" fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
						<path d="M349 184 Q385 180 421 184" fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
						{/* Eyes: white ovals, round dark pupils looking slightly up (bible), small highlight */}
						<ellipse cx={272} cy={236} rx={31} ry={37} fill={PALETTE.eyeWhite.base} stroke={C.ink} strokeWidth={OUTLINE.detailWidth} />
						<ellipse cx={385} cy={236} rx={31} ry={37} fill={PALETTE.eyeWhite.base} stroke={C.ink} strokeWidth={OUTLINE.detailWidth} />
						<circle cx={274} cy={222} r={15} fill={C.ink} />
						<circle cx={383} cy={222} r={15} fill={C.ink} />
						<circle cx={279} cy={216} r={4.5} fill={C.white} />
						<circle cx={388} cy={216} r={4.5} fill={C.white} />
						{/* Thin curved smile */}
						<path d="M287 292 Q331 330 375 292" fill="none" stroke={C.ink} strokeWidth={OUTLINE.detailWidth} strokeLinecap="round" />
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
			</g>
		</svg>
	);
};

export default Rexlox;
