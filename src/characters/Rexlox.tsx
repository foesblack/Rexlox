import type { CSSProperties } from 'react';

/**
 * Rexlox: the master SVG component (front view, happy expression, master pose).
 *
 * Source of truth: references/rexlox-master.png (124x150 px).
 * Written reference: REXLOX_CHARACTER_BIBLE.md.
 *
 * Coordinate system: one unit = 1/6 px of the master image (the master scaled
 * up 6x). Coordinates are measured directly from the master, so head width
 * (1H) = 250 units, and the whole SVG is scalable through its viewBox.
 *
 * Only the front view, the happy expression, and the master-image pose
 * (character's right arm hanging down, character's left arm raised to wave).
 * Side/back views and other expressions are NOT DEFINED YET; do not add them
 * here without a new reference.
 */

// Palette (sampled from the master image; see bible section 3)
export const REXLOX_COLORS = {
	skin: '#F8D038',
	hair: '#181020',
	hairHighlight: '#29353A',
	goggleFrame: '#1E4DBE',
	goggleFrameDark: '#183070',
	/** Silver-gray lens rim (sampled from the master: #778187 / #717164 / #616E74) */
	goggleRim: '#737E84',
	/** Lighter strap segments beside and between the lenses (sampled: #294FC0 / #3B4DB2) */
	goggleStrapSegment: '#2F4FC0',
	goggleLens: '#38C8E8',
	goggleLensHighlight: '#A8F0F8',
	hoodie: '#2865E8',
	hoodieLight: '#5888F8',
	hoodieDark: '#2050D0',
	hoodieCollar: '#1B46B7',
	pocket: '#1048B0',
	white: '#FFFFFF',
	pants: '#181820',
	pantsHighlight: '#737279',
	pantsDetail: '#949199',
	shoes: '#F8F8F8',
	ink: '#0F121C',
} as const;

const C = REXLOX_COLORS;

/** Outline stroke width: about 3% of head width (bible section 1, Outline). */
const OUTLINE = 7;

/** Master-image region that contains the character (includes the waving arm). */
const VIEW_X = 90;
const VIEW_Y = 0;
const VIEW_W = 620;
const VIEW_H = 790;

export const REXLOX_VIEWBOX = `${VIEW_X} ${VIEW_Y} ${VIEW_W} ${VIEW_H}`;
export const REXLOX_ASPECT_RATIO = VIEW_W / VIEW_H;

/** Arm length from shoulder to the end of the hand (≈0.98H). */
const ARM_LENGTH = 250;
const ARM_WIDTH = 80;
const SLEEVE_LENGTH = 176;

/**
 * Rotation pivots for animation, in viewBox (master-image x6) coordinates.
 * Use them as transform-origin when rotating the matching group.
 */
export const REXLOX_PIVOTS = {
	head: { x: 330, y: 350 },
	armRight: { x: 172, y: 345 },
	armLeft: { x: 474, y: 357 },
	legRight: { x: 276, y: 580 },
	legLeft: { x: 389, y: 580 },
} as const;

/** Arm angles in the master pose (degrees, SVG clockwise rotation, 0 = hanging straight down). */
export const REXLOX_MASTER_POSE = {
	armRight: 6,
	armLeft: -57,
} as const;

export type RexloxPart =
	| 'root'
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
	/** Accessible title. */
	title?: string;
};

/**
 * One arm in local coordinates: pivot (0, 0) at the shoulder, hanging down.
 * Character's right and left arms use the same shape; only the pose angle differs.
 */
const Arm = () => {
	const half = ARM_WIDTH / 2;
	return (
		<>
			{/* Yellow hand block */}
			<rect
				x={-half}
				y={SLEEVE_LENGTH - 14}
				width={ARM_WIDTH}
				height={ARM_LENGTH - SLEEVE_LENGTH + 14}
				rx={14}
				fill={C.skin}
				stroke={C.ink}
				strokeWidth={OUTLINE}
				strokeLinejoin="round"
			/>
			{/* Blue hoodie sleeve */}
			<rect
				x={-half}
				y={0}
				width={ARM_WIDTH}
				height={SLEEVE_LENGTH}
				rx={12}
				fill={C.hoodie}
				stroke={C.ink}
				strokeWidth={OUTLINE}
				strokeLinejoin="round"
			/>
			{/* Lighter vertical highlight on the sleeve */}
			<rect
				x={-half + 12}
				y={14}
				width={14}
				height={SLEEVE_LENGTH - 28}
				rx={6}
				fill={C.hoodieLight}
			/>
		</>
	);
};

export const Rexlox = ({
	width,
	height,
	className,
	style,
	partTransforms = {},
	title = 'Rexlox',
}: RexloxProps) => {
	const t = partTransforms;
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
			<g data-part="root" transform={t.root}>
				{/* ===== ARMS (behind the torso) ===== */}
				{/* Character's right arm (left side of the image): hanging down */}
				<g data-part="armRight" transform={t.armRight}>
					<g transform={`translate(172 345) rotate(${REXLOX_MASTER_POSE.armRight})`}>
						<Arm />
					</g>
				</g>
				{/* Character's left arm (right side of the image): raised, waving */}
				<g data-part="armLeft" transform={t.armLeft}>
					<g
						transform={`translate(${REXLOX_PIVOTS.armLeft.x} ${REXLOX_PIVOTS.armLeft.y}) rotate(${REXLOX_MASTER_POSE.armLeft})`}
					>
						<Arm />
					</g>
				</g>

				{/* ===== LEGS: black pants + white shoes ===== */}
				<g data-part="legRight" transform={t.legRight}>
					<rect
						x={220}
						y={572}
						width={112}
						height={168}
						fill={C.pants}
						stroke={C.ink}
						strokeWidth={OUTLINE}
						strokeLinejoin="round"
					/>
					<rect x={236} y={598} width={9} height={122} rx={4} fill={C.pantsHighlight} />
					<rect
						x={216}
						y={736}
						width={102}
						height={42}
						rx={6}
						fill={C.shoes}
						stroke={C.ink}
						strokeWidth={OUTLINE}
						strokeLinejoin="round"
					/>
				</g>
				<g data-part="legLeft" transform={t.legLeft}>
					<rect
						x={332}
						y={572}
						width={113}
						height={168}
						fill={C.pants}
						stroke={C.ink}
						strokeWidth={OUTLINE}
						strokeLinejoin="round"
					/>
					<rect x={351} y={598} width={9} height={122} rx={4} fill={C.pantsHighlight} />
					<rect
						x={344}
						y={736}
						width={102}
						height={42}
						rx={6}
						fill={C.shoes}
						stroke={C.ink}
						strokeWidth={OUTLINE}
						strokeLinejoin="round"
					/>
				</g>
				{/* Small light-gray detail at the top center of the pants (function NOT DEFINED YET) */}
				<rect x={326} y={586} width={9} height={20} rx={3} fill={C.pantsDetail} />

				{/* ===== TORSO: hoodie ===== */}
				<g data-part="torso" transform={t.torso}>
					<rect
						x={214}
						y={342}
						width={234}
						height={238}
						rx={8}
						fill={C.hoodie}
						stroke={C.ink}
						strokeWidth={OUTLINE}
						strokeLinejoin="round"
					/>
					{/* Two-sided shading: lighter on the image's left, darker on the image's right */}
					<rect x={222} y={360} width={22} height={160} rx={8} fill={C.hoodieLight} opacity={0.55} />
					<rect x={404} y={350} width={40} height={226} rx={6} fill={C.hoodieDark} />
					{/* Dark collar just below the chin */}
					<path d="M238 346 Q331 404 424 346 Z" fill={C.hoodieCollar} stroke={C.ink} strokeWidth={OUTLINE * 0.7} strokeLinejoin="round" />
					{/* White hoodie strings with round tips */}
					<line x1={266} y1={378} x2={266} y2={448} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
					<line x1={398} y1={378} x2={398} y2={448} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
					<circle cx={266} cy={456} r={7} fill={C.white} stroke={C.ink} strokeWidth={3} />
					<circle cx={398} cy={456} r={7} fill={C.white} stroke={C.ink} strokeWidth={3} />
					{/* White block "R" logo with dark outline (exact letterform NOT DEFINED YET) */}
					<path
						d="M290 398 H348 Q378 398 378 424 Q378 443 360 449 L381 490 H350 L333 453 H320 V490 H290 Z M320 420 H344 Q352 420 352 428 Q352 436 344 436 H320 Z"
						fill={C.white}
						fillRule="evenodd"
						stroke={C.ink}
						strokeWidth={5}
						strokeLinejoin="round"
					/>
					{/* Kangaroo pocket (trapezoid) */}
					<polygon
						points="268,518 402,518 440,578 224,578"
						fill={C.pocket}
						stroke={C.ink}
						strokeWidth={OUTLINE * 0.8}
						strokeLinejoin="round"
					/>
				</g>

				{/* ===== HEAD (yellow, no neck) ===== */}
				<g data-part="head" transform={t.head}>
					<path
						d="M205 130 H455 V318 Q455 350 423 350 H237 Q205 350 205 318 Z"
						fill={C.skin}
						stroke={C.ink}
						strokeWidth={OUTLINE}
						strokeLinejoin="round"
					/>

					{/* ===== FACE (happy expression from the master image) ===== */}
					<g data-part="face" transform={t.face}>
						{/* Thick, nearly straight eyebrows right below the lens rims */}
						<path d="M236 184 Q272 180 308 184" fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
						<path d="M349 184 Q385 180 421 184" fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
						{/* Eyes: white ovals, round black pupils looking slightly up, small highlight */}
						<ellipse cx={272} cy={236} rx={31} ry={37} fill={C.white} stroke={C.ink} strokeWidth={6} />
						<ellipse cx={385} cy={236} rx={31} ry={37} fill={C.white} stroke={C.ink} strokeWidth={6} />
						<circle cx={274} cy={222} r={15} fill={C.ink} />
						<circle cx={383} cy={222} r={15} fill={C.ink} />
						<circle cx={279} cy={216} r={4} fill={C.white} />
						<circle cx={388} cy={216} r={4} fill={C.white} />
						{/* Thin curved smile */}
						<path d="M287 292 Q331 330 375 292" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
					</g>
				</g>

				{/* ===== HAIR: black, spiky, pointing up (center spike tallest) ===== */}
				<g data-part="hair" transform={t.hair}>
					<polygon
						points="200,168 199,92 222,58 242,82 283,25 306,66 346,10 374,62 410,32 428,72 462,55 466,92 466,168 452,168 452,140 214,140 214,168"
						fill={C.hair}
						stroke={C.ink}
						strokeWidth={OUTLINE}
						strokeLinejoin="round"
					/>
					{/* Subtle dark bluish highlight strokes in the hair */}
					<path
						d="M272 96 L279 76 M337 94 L343 70 M399 96 L405 80"
						fill="none"
						stroke={C.hairHighlight}
						strokeWidth={4}
						strokeLinecap="round"
						opacity={0.7}
					/>
				</g>

				{/* ===== GOGGLES: worn on the forehead ===== */}
				<g data-part="goggles" transform={t.goggles}>
					{/* Dark blue strap across the front of the head */}
					<rect
						x={198}
						y={127}
						width={270}
						height={28}
						rx={5}
						fill={C.goggleFrameDark}
						stroke={C.ink}
						strokeWidth={OUTLINE}
						strokeLinejoin="round"
					/>
					{/* Lighter strap segments: left end, between the lenses, right end */}
					{[
						[206, 30],
						[309, 39],
						[422, 38],
					].map(([x, w]) => (
						<rect key={x} x={x} y={132} width={w} height={18} rx={3} fill={C.goggleStrapSegment} />
					))}
					{/* Two round lenses: silver-gray rim, thin dark line, cyan lens */}
					{[272, 385].map((cx) => (
						<g key={cx}>
							<circle cx={cx} cy={140} r={31} fill={C.goggleRim} stroke={C.ink} strokeWidth={5} />
							<circle cx={cx} cy={140} r={22} fill={C.goggleLens} stroke={C.ink} strokeWidth={4} />
							<ellipse cx={cx - 7} cy={132} rx={8} ry={5} fill={C.goggleLensHighlight} />
							<circle cx={cx + 9} cy={128} r={3} fill={C.white} />
						</g>
					))}
				</g>
			</g>
		</svg>
	);
};

export default Rexlox;
