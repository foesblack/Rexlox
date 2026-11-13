import { OUTLINE, PALETTE, type Tone } from '../../../style/tokens';
import type { FaceSpec, GlassesSpec } from '../types';
import {
	BROW_HALF_SPAN,
	EYE_CENTERS_X,
	type BrowPose,
	type EyePose,
	type MouthPose,
	type ResolvedFace,
	type ResolvedFx,
	type ResolvedMouth,
} from './expressions';

/**
 * Face components shared by every R6 character (bible §6). Render style
 * follows bible §3: outline, one hard cel shadow, at most one shine band.
 * All geometry comes from a ResolvedFace (see expressions.ts); colors and
 * optional features (lashes, glasses, beard) come from the CharacterSpec.
 */

const INK = OUTLINE.color;
const n = (v: number) => Number(v.toFixed(3));

/**
 * Side of the nose for each eye: +1 when the inner end is toward +x
 * (character's right eye, image left), -1 for the other eye.
 */
const innerSign = (cx: number) => (cx === EYE_CENTERS_X[0] ? 1 : -1);

/** Thick brows (round caps), mirrored per eye. */
export const Brows = ({
	brow: browImageLeft,
	browImageRight = browImageLeft,
	color = INK,
	width = 13,
}: {
	brow: BrowPose;
	browImageRight?: BrowPose;
	color?: string;
	width?: number;
}) => (
	<>
		{EYE_CENTERS_X.map((cx) => {
			const brow = cx === EYE_CENTERS_X[0] ? browImageLeft : browImageRight;
			const left = innerSign(cx) > 0 ? brow.outerY : brow.innerY;
			const right = innerSign(cx) > 0 ? brow.innerY : brow.outerY;
			return (
				<path
					key={cx}
					d={`M${n(cx - BROW_HALF_SPAN)} ${n(left)} Q${n(cx)} ${n(brow.ctrlY)} ${n(cx + BROW_HALF_SPAN)} ${n(right)}`}
					fill="none"
					stroke={color}
					strokeWidth={width}
					strokeLinecap="round"
				/>
			);
		})}
	</>
);

const LID_SHADE_BAND = 7;

/** Geometry of the upper lid edge line (shared by the lid and the lashes). */
const upperLidLine = (cx: number, eye: EyePose) => {
	const top = eye.cy - eye.ry;
	const h = eye.ry * 2;
	const base = top + eye.upperLid * h;
	const d = eye.upperLidTilt * h;
	const inner = base + d;
	const outer = base - d;
	const yL = innerSign(cx) > 0 ? outer : inner;
	const yR = innerSign(cx) > 0 ? inner : outer;
	const L = cx - eye.rx - 12;
	const R = cx + eye.rx + 12;
	const droop = eye.upperLidCurve * 0.6 * eye.ry;
	const ctrl = base + droop;
	// When the lid is (almost) closed, the fill still covers the whole eye white,
	// but the thin edge line and its shade band stop above the bottom of the eye
	// so the curved lid line stays visible (bible §6, Kedip).
	const lineShift = Math.max(0, base - (eye.cy + 0.62 * eye.ry));
	return { top, base, yL, yR, L, R, ctrl, lL: yL - lineShift, lR: yR - lineShift, lC: ctrl - lineShift };
};

/** Skin-colored eyelid (base + cel shade band at its edge + thin curved edge line). */
const UpperLid = ({ cx, eye, lid }: { cx: number; eye: EyePose; lid: Tone }) => {
	const { top, yL, yR, L, R, ctrl, lL, lR, lC } = upperLidLine(cx, eye);
	const band = LID_SHADE_BAND;
	return (
		<>
			<path
				d={`M${n(L)} ${n(top - 12)} H${n(R)} V${n(yR)} Q${n(cx)} ${n(ctrl)} ${n(L)} ${n(yL)} Z`}
				fill={lid.base}
			/>
			<path
				d={`M${n(L)} ${n(lL - band)} Q${n(cx)} ${n(lC - band)} ${n(R)} ${n(lR - band)} V${n(lR)} Q${n(cx)} ${n(lC)} ${n(L)} ${n(lL)} Z`}
				fill={lid.shade}
			/>
			<path
				d={`M${n(L)} ${n(lL)} Q${n(cx)} ${n(lC)} ${n(R)} ${n(lR)}`}
				fill="none"
				stroke={INK}
				strokeWidth={OUTLINE.lidLineWidth}
				strokeLinecap="round"
			/>
		</>
	);
};

/** Lower eyelid rising from the bottom (Tekad). */
const LowerLid = ({ cx, eye, lid }: { cx: number; eye: EyePose; lid: Tone }) => {
	const bottom = eye.cy + eye.ry;
	const base = bottom - eye.lowerLid * eye.ry * 2;
	const L = cx - eye.rx - 12;
	const R = cx + eye.rx + 12;
	const ctrl = base - 0.35 * eye.ry * eye.lowerLid;
	return (
		<>
			<path d={`M${n(L)} ${n(bottom + 12)} H${n(R)} V${n(base)} Q${n(cx)} ${n(ctrl)} ${n(L)} ${n(base)} Z`} fill={lid.base} />
			<rect x={n(L)} y={n(bottom - LID_SHADE_BAND)} width={n(R - L)} height={LID_SHADE_BAND + 12} fill={lid.shade} />
			<path
				d={`M${n(L)} ${n(base)} Q${n(cx)} ${n(ctrl)} ${n(R)} ${n(base)}`}
				fill="none"
				stroke={INK}
				strokeWidth={OUTLINE.lidLineWidth}
				strokeLinecap="round"
			/>
		</>
	);
};

/** Lash lines (from the family concept SVGs v1.1): start offset and direction, for the image-left eye. */
const OPEN_LASHES = [
	{ dx: -26, dy: -22, vx: -14, vy: -10 },
	{ dx: -30, dy: -8, vx: -15, vy: -4 },
] as const;
const LASH_WIDTH = 6;

/** Lashes at the outer corner of an open eye; they ride down with the upper lid. */
const OpenLashes = ({ cx, eye, count }: { cx: number; eye: EyePose; count: 1 | 2 }) => {
	const out = -innerSign(cx);
	const sx = eye.rx / 31;
	const sy = eye.ry / 37;
	const hasLid = eye.upperLid > 0.001;
	// Lid edge height near the outer corner (quadratic edge at t = 0.2 from the outer end).
	const lidY = (() => {
		if (!hasLid) return -Infinity;
		const l = upperLidLine(cx, eye);
		const [y0, y1] = innerSign(cx) > 0 ? [l.lL, l.lR] : [l.lR, l.lL];
		return 0.64 * y0 + 0.32 * l.lC + 0.04 * y1;
	})();
	return (
		<>
			{OPEN_LASHES.slice(0, count).map((lash, i) => {
				const x = cx + out * -lash.dx * sx;
				const y = Math.max(eye.cy + lash.dy * sy, lidY);
				return (
					<path
						key={i}
						d={`M${n(x)} ${n(y)} l${n(out * -lash.vx)} ${n(lash.vy)}`}
						stroke={INK}
						strokeWidth={LASH_WIDTH}
						strokeLinecap="round"
					/>
				);
			})}
		</>
	);
};

/**
 * Smile eye ("^"): one closed arc (family concept SVGs v1.1), plus the lash
 * at its outer end when the character has lashes.
 */
const SmileEye = ({ cx, eye, lashes }: { cx: number; eye: EyePose; lashes: number }) => {
	const half = 28 * (eye.rx / 31);
	const base = eye.cy + 2 * (eye.ry / 37);
	const ctrl = eye.cy - 34 * (eye.ry / 37);
	const out = -innerSign(cx);
	const ox = cx + out * half;
	return (
		<>
			<path
				d={`M${n(cx - half)} ${n(base)} Q${n(cx)} ${n(ctrl)} ${n(cx + half)} ${n(base)}`}
				fill="none"
				stroke={INK}
				strokeWidth={11}
				strokeLinecap="round"
			/>
			{lashes > 0 ? (
				<path
					d={`M${n(ox - out * 2)} ${n(base - 6)} l${n(out * 14)} -8`}
					stroke={INK}
					strokeWidth={LASH_WIDTH}
					strokeLinecap="round"
				/>
			) : null}
		</>
	);
};

/** One open eye: white oval, big round pupil with one white dot, optional lids, outline on top. */
const OpenEye = ({ uid, cx, eye, lid }: { uid: string; cx: number; eye: EyePose; lid: Tone }) => {
	const id = `${uid}-eye${cx}`;
	const px = cx + innerSign(cx) * eye.pupilDx + eye.pupilLookX;
	const py = eye.cy + eye.pupilDy;
	const s = eye.pupilR / 22.5;
	const hasUpper = eye.upperLid > 0.001;
	const hasLower = eye.lowerLid > 0.001;
	// Clip only when something can cross the eye edge (lids, or a pupil pushed
	// outside); an unclipped pupil keeps Senang pixel-identical to the master.
	const pupilInside =
		Math.abs(px - cx) + eye.pupilR <= eye.rx - OUTLINE.detailWidth / 2 &&
		Math.abs(py - eye.cy) + eye.pupilR <= eye.ry - OUTLINE.detailWidth / 2;
	const needsClip = hasUpper || hasLower || !pupilInside;
	const content = (
		<>
			<circle cx={n(px)} cy={n(py)} r={n(eye.pupilR)} fill={INK} />
			<circle cx={n(px + 8 * s)} cy={n(py - 9 * s)} r={n(5 * s)} fill={PALETTE.white.base} />
			{hasUpper ? <UpperLid cx={cx} eye={eye} lid={lid} /> : null}
			{hasLower ? <LowerLid cx={cx} eye={eye} lid={lid} /> : null}
		</>
	);
	return (
		<>
			{needsClip ? (
				<clipPath id={id}>
					<ellipse cx={n(cx)} cy={n(eye.cy)} rx={n(eye.rx)} ry={n(eye.ry)} />
				</clipPath>
			) : null}
			<ellipse cx={n(cx)} cy={n(eye.cy)} rx={n(eye.rx)} ry={n(eye.ry)} fill={PALETTE.eyeWhite.base} />
			{needsClip ? <g clipPath={`url(#${id})`}>{content}</g> : content}
			<ellipse
				cx={n(cx)}
				cy={n(eye.cy)}
				rx={n(eye.rx)}
				ry={n(eye.ry)}
				fill="none"
				stroke={INK}
				strokeWidth={OUTLINE.detailWidth}
			/>
		</>
	);
};

/**
 * Eyes. `eye.smile` picks the variant: 0 = open eye, 1 = smile arc ("^ ^");
 * values in between cross-fade (only during a blink-covered expression change).
 */
export const Eyes = ({
	uid,
	eye,
	lid = PALETTE.eyelid,
	lashes = 0,
}: {
	uid: string;
	eye: EyePose;
	lid?: Tone;
	lashes?: 0 | 1 | 2;
}) => (
	<>
		{EYE_CENTERS_X.map((cx) => {
			const smile = Math.min(1, Math.max(0, eye.smile));
			const open = (
				<>
					<OpenEye uid={uid} cx={cx} eye={eye} lid={lid} />
					{lashes > 0 ? <OpenLashes cx={cx} eye={eye} count={lashes as 1 | 2} /> : null}
				</>
			);
			if (smile <= 0) return <g key={cx}>{open}</g>;
			if (smile >= 1)
				return (
					<g key={cx}>
						<SmileEye cx={cx} eye={eye} lashes={lashes} />
					</g>
				);
			return (
				<g key={cx}>
					<g opacity={n(1 - smile)}>{open}</g>
					<g opacity={n(smile)}>
						<SmileEye cx={cx} eye={eye} lashes={lashes} />
					</g>
				</g>
			);
		})}
	</>
);

/** Wide laugh mouth: dark inside, upper teeth band, tongue, outline (family concept SVGs v1.1). */
const Grin = ({ uid, mouth }: { uid: string; mouth: Extract<MouthPose, { kind: 'grin' }> }) => {
	const { cx, y, w, h } = mouth;
	const x1 = cx - w / 2;
	const x2 = cx + w / 2;
	const k = h / 52;
	const d = `M${n(x1)} ${n(y)} Q${n(cx)} ${n(y + 8 * k)} ${n(x2)} ${n(y)} Q${n(x2 - 0.08 * w)} ${n(y + 50 * k)} ${n(cx)} ${n(y + h)} Q${n(x1 + 0.08 * w)} ${n(y + 50 * k)} ${n(x1)} ${n(y)} Z`;
	const id = `${uid}-grin`;
	return (
		<>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<path d={d} fill={PALETTE.grinInside.base} />
			<g clipPath={`url(#${id})`}>
				<rect x={n(x1)} y={n(y - 4)} width={n(w)} height={n(18 * k)} fill={PALETTE.teeth.base} />
				<ellipse cx={n(cx)} cy={n(y + h - 2 * k)} rx={n(0.275 * w)} ry={n(20 * k)} fill={PALETTE.tongue.base} />
			</g>
			<path d={d} fill="none" stroke={INK} strokeWidth={OUTLINE.detailWidth} strokeLinejoin="round" />
		</>
	);
};

const MouthShape = ({ uid, mouth }: { uid: string; mouth: MouthPose }) => {
	switch (mouth.kind) {
		case 'curve':
			return (
				<path
					d={`M${n(mouth.x1)} ${n(mouth.y1)} Q${n(mouth.cx)} ${n(mouth.cy)} ${n(mouth.x2)} ${n(mouth.y2)}`}
					fill="none"
					stroke={INK}
					strokeWidth={OUTLINE.detailWidth}
					strokeLinecap="round"
				/>
			);
		case 'oval':
			// Open "O" mouth: dark inside, outline.
			return (
				<ellipse
					cx={mouth.cx}
					cy={mouth.cy}
					rx={mouth.rx}
					ry={mouth.ry}
					fill={PALETTE.mouthInside.base}
					stroke={INK}
					strokeWidth={OUTLINE.detailWidth}
				/>
			);
		case 'teeth': {
			// Clenched teeth: white block, cel shadow at the bottom, middle line, outline.
			const id = `${uid}-teeth`;
			const { x, y, w, h } = mouth;
			return (
				<>
					<clipPath id={id}>
						<rect x={x} y={y} width={w} height={h} rx={6} />
					</clipPath>
					<rect x={x} y={y} width={w} height={h} rx={6} fill={PALETTE.teeth.base} />
					<g clipPath={`url(#${id})`}>
						<rect x={x} y={y + h - 7} width={w} height={7} fill={PALETTE.teeth.shade} />
						<line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={INK} strokeWidth={3} />
					</g>
					<rect x={x} y={y} width={w} height={h} rx={6} fill="none" stroke={INK} strokeWidth={OUTLINE.detailWidth} strokeLinejoin="round" />
				</>
			);
		}
		case 'grin':
			return <Grin uid={uid} mouth={mouth} />;
	}
};

/** Mouth; during an expression change two different shapes cross-fade. */
export const Mouth = ({ uid, mouths }: { uid: string; mouths: ResolvedMouth[] }) => (
	<>
		{mouths.map(({ mouth, opacity }, i) =>
			opacity >= 1 ? (
				<MouthShape key={i} uid={`${uid}-m${i}`} mouth={mouth} />
			) : (
				<g key={i} opacity={n(opacity)}>
					<MouthShape uid={`${uid}-m${i}`} mouth={mouth} />
				</g>
			),
		)}
	</>
);

/**
 * Square glasses with rounded corners, nearly clear lenses, temples to the
 * head edges (family concept SVGs v1.1). Fixed to the head, not to the eye pose.
 */
const EYE_REST_CY = 236;
export const Glasses = ({ glasses }: { glasses: GlassesSpec }) => {
	const w = glasses.width ?? 9;
	const lensW = 92;
	const lensH = 74;
	const [c1, c2] = EYE_CENTERS_X;
	const top = EYE_REST_CY + 1 - lensH / 2;
	const bridgeY = EYE_REST_CY - 12;
	const templeY = EYE_REST_CY - 14;
	return (
		<g fill="none" stroke={glasses.frame} strokeWidth={w}>
			{EYE_CENTERS_X.map((cx) => (
				<rect
					key={cx}
					x={cx - lensW / 2}
					y={top}
					width={lensW}
					height={lensH}
					rx={12}
					fill={PALETTE.white.base}
					fillOpacity={glasses.lensOpacity ?? 0.12}
				/>
			))}
			<path d={`M${c1 + lensW / 2} ${bridgeY} Q${(c1 + c2) / 2} ${bridgeY - 8} ${c2 - lensW / 2} ${bridgeY}`} />
			<line x1={205} y1={templeY} x2={c1 - lensW / 2} y2={templeY} />
			<line x1={c2 + lensW / 2} y1={templeY} x2={455} y2={templeY} />
		</g>
	);
};

/** Stubble: small dots on the jaw and chin, mirrored, below the mouth corners (family concept SVGs v1.1). */
const HEAD_CX = 330;
const BEARD_DOTS: readonly (readonly [number, number])[] = (() => {
	const half: [number, number][] = [];
	for (let i = 0; i < 4; i++) {
		const x0 = 240 + 18 * i;
		const y0 = 287 + 3 * i;
		half.push([x0, y0], [x0 + 9, y0 + 12], [x0, y0 + 24]);
	}
	const mirrored = half.map(([x, y]) => [2 * HEAD_CX - x, y] as [number, number]);
	return [...half, [312, 323], [330, 326], [348, 323], ...mirrored];
})();
export const Beard = ({ color, opacity = 0.8 }: { color: string; opacity?: number }) => (
	<g fill={color} opacity={opacity}>
		{BEARD_DOTS.map(([x, y]) => (
			<circle key={`${x},${y}`} cx={x} cy={y} r={2.6} />
		))}
	</g>
);

/** FX: one light-blue tear at the lower outer corner of the character's right eye (Sedih). */
const TEAR = { x: 247, y: 287 } as const;
const Tear = ({ uid }: { uid: string }) => {
	const id = `${uid}-tear`;
	const d = 'M0 -15 C6 -6 11 0 11 6 A11 11 0 0 1 -11 6 C-11 0 -6 -6 0 -15 Z';
	return (
		<g transform={`translate(${TEAR.x} ${TEAR.y})`}>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<path d={d} fill={PALETTE.fxTear.base} />
			<g clipPath={`url(#${id})`}>
				<rect x={3} y={-16} width={12} height={36} fill={PALETTE.fxTear.shade} />
				<rect x={-7} y={0} width={4} height={10} rx={2} fill={PALETTE.fxTear.highlight} />
			</g>
			<path d={d} fill="none" stroke={INK} strokeWidth={OUTLINE.detailWidth} strokeLinejoin="round" />
		</g>
	);
};

/** FX: red anger-vein symbol at the upper corner of the forehead (Marah). */
const VEIN = { x: 446, y: 178 } as const;
const VEIN_PATHS = ([
	[1, 1],
	[1, -1],
	[-1, 1],
	[-1, -1],
] as const).map(([sx, sy]) => `M${sx * 5} ${sy * 16} Q${sx * 5} ${sy * 5} ${sx * 16} ${sy * 5}`);
const Vein = () => (
	<g transform={`translate(${VEIN.x} ${VEIN.y})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
		{VEIN_PATHS.map((d) => (
			<path key={`o${d}`} d={d} stroke={INK} strokeWidth={14} />
		))}
		<g transform="translate(1.5 1.5)">
			{VEIN_PATHS.map((d) => (
				<path key={`s${d}`} d={d} stroke={PALETTE.fxVein.shade} strokeWidth={7} />
			))}
		</g>
		{VEIN_PATHS.map((d) => (
			<path key={`b${d}`} d={d} stroke={PALETTE.fxVein.base} strokeWidth={7} />
		))}
	</g>
);

/** FX: red question mark at the upper right of the head, near Adik's ribbon (Penasaran). Same reds as the vein. */
const QUESTION = { x: 486, y: 92 } as const;
const QUESTION_HOOK = 'M-13 -12 Q-13 -30 1 -30 Q16 -30 16 -15 Q16 -4 2 2 L2 10';
const QUESTION_DOT = { cx: 2, cy: 26 } as const;
const Question = () => (
	<g transform={`translate(${QUESTION.x} ${QUESTION.y})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
		<path d={QUESTION_HOOK} stroke={INK} strokeWidth={17} />
		<circle cx={QUESTION_DOT.cx} cy={QUESTION_DOT.cy} r={9} fill={INK} />
		<g transform="translate(1.5 1.5)">
			<path d={QUESTION_HOOK} stroke={PALETTE.fxVein.shade} strokeWidth={9} />
		</g>
		<path d={QUESTION_HOOK} stroke={PALETTE.fxVein.base} strokeWidth={9} />
		<circle cx={QUESTION_DOT.cx} cy={QUESTION_DOT.cy} r={4.5} fill={PALETTE.fxVein.base} />
	</g>
);

const FX_CENTER = { tear: TEAR, vein: VEIN, question: QUESTION } as const;

/** FX layer (bible §3 official exception): fades and pops in with its amount. */
export const FxLayer = ({ uid, fx }: { uid: string; fx: ResolvedFx[] }) => (
	<>
		{fx.map(({ fx: kind, amount }) => {
			const c = FX_CENTER[kind];
			const s = 0.6 + 0.4 * amount;
			return (
				<g
					key={kind}
					opacity={n(amount)}
					transform={`translate(${c.x} ${c.y}) scale(${n(s)}) translate(${-c.x} ${-c.y})`}
				>
					{kind === 'tear' ? <Tear uid={uid} /> : kind === 'vein' ? <Vein /> : <Question />}
				</g>
			);
		})}
	</>
);

/**
 * The whole face (the FX layer is drawn separately, above hair and accessories).
 * Order: beard, eyes, brows, glasses, mouth.
 */
export const Face = ({ uid, face, spec, lid }: { uid: string; face: ResolvedFace; spec?: FaceSpec; lid?: Tone }) => (
	<>
		{spec?.beard ? <Beard color={spec.beard.color} opacity={spec.beard.opacity} /> : null}
		<Eyes uid={uid} eye={face.eye} lid={lid} lashes={spec?.eyelashes ?? 0} />
		<Brows brow={face.brow} browImageRight={face.browImageRight} color={spec?.brow?.color} width={spec?.brow?.width} />
		{spec?.glasses ? <Glasses glasses={spec.glasses} /> : null}
		<Mouth uid={uid} mouths={face.mouths} />
	</>
);
