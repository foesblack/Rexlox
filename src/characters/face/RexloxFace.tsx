import { OUTLINE, PALETTE } from '../../style/tokens';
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
 * Rexlox face components (bible §6). Render style follows bible §3:
 * outline, one hard cel shadow, at most one shine band.
 * All geometry comes from a ResolvedFace (see expressions.ts).
 */

const INK = OUTLINE.color;
const n = (v: number) => Number(v.toFixed(3));

/**
 * Side of the nose for each eye: +1 when the inner end is toward +x
 * (character's right eye, image left), -1 for the other eye.
 */
const innerSign = (cx: number) => (cx === EYE_CENTERS_X[0] ? 1 : -1);

/** Thick dark brows (13 units, round caps), mirrored per eye. */
export const Brows = ({ brow }: { brow: BrowPose }) => (
	<>
		{EYE_CENTERS_X.map((cx) => {
			const left = innerSign(cx) > 0 ? brow.outerY : brow.innerY;
			const right = innerSign(cx) > 0 ? brow.innerY : brow.outerY;
			return (
				<path
					key={cx}
					d={`M${n(cx - BROW_HALF_SPAN)} ${n(left)} Q${n(cx)} ${n(brow.ctrlY)} ${n(cx + BROW_HALF_SPAN)} ${n(right)}`}
					fill="none"
					stroke={INK}
					strokeWidth={13}
					strokeLinecap="round"
				/>
			);
		})}
	</>
);

const LID_SHADE_BAND = 7;

/** Skin-colored eyelid (base + cel shade band at its edge + thin curved edge line). */
const UpperLid = ({ cx, eye }: { cx: number; eye: EyePose }) => {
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
	const lL = yL - lineShift;
	const lR = yR - lineShift;
	const lC = ctrl - lineShift;
	const band = LID_SHADE_BAND;
	return (
		<>
			<path
				d={`M${n(L)} ${n(top - 12)} H${n(R)} V${n(yR)} Q${n(cx)} ${n(ctrl)} ${n(L)} ${n(yL)} Z`}
				fill={PALETTE.eyelid.base}
			/>
			<path
				d={`M${n(L)} ${n(lL - band)} Q${n(cx)} ${n(lC - band)} ${n(R)} ${n(lR - band)} V${n(lR)} Q${n(cx)} ${n(lC)} ${n(L)} ${n(lL)} Z`}
				fill={PALETTE.eyelid.shade}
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
const LowerLid = ({ cx, eye }: { cx: number; eye: EyePose }) => {
	const bottom = eye.cy + eye.ry;
	const base = bottom - eye.lowerLid * eye.ry * 2;
	const L = cx - eye.rx - 12;
	const R = cx + eye.rx + 12;
	const ctrl = base - 0.35 * eye.ry * eye.lowerLid;
	return (
		<>
			<path d={`M${n(L)} ${n(bottom + 12)} H${n(R)} V${n(base)} Q${n(cx)} ${n(ctrl)} ${n(L)} ${n(base)} Z`} fill={PALETTE.eyelid.base} />
			<rect x={n(L)} y={n(bottom - LID_SHADE_BAND)} width={n(R - L)} height={LID_SHADE_BAND + 12} fill={PALETTE.eyelid.shade} />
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

/**
 * Eyes: white oval, big round pupil with one white dot, optional lids
 * (clipped to the eye), outline on top.
 */
export const Eyes = ({ uid, eye }: { uid: string; eye: EyePose }) => (
	<>
		{EYE_CENTERS_X.map((cx) => {
			const id = `${uid}-eye${cx}`;
			const px = cx + innerSign(cx) * eye.pupilDx;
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
					{hasUpper ? <UpperLid cx={cx} eye={eye} /> : null}
					{hasLower ? <LowerLid cx={cx} eye={eye} /> : null}
				</>
			);
			return (
				<g key={cx}>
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
				</g>
			);
		})}
	</>
);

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

const FX_CENTER = { tear: TEAR, vein: VEIN } as const;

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
					{kind === 'tear' ? <Tear uid={uid} /> : <Vein />}
				</g>
			);
		})}
	</>
);

/** Brows, eyes and mouth (the FX layer is drawn separately, above hair and goggles). */
export const RexloxFace = ({ uid, face }: { uid: string; face: ResolvedFace }) => (
	<>
		<Eyes uid={uid} eye={face.eye} />
		<Brows brow={face.brow} />
		<Mouth uid={uid} mouths={face.mouths} />
	</>
);
