import { OUTLINE, PALETTE, RADIUS, type Tone } from '../../../style/tokens';
import { Layered, decalElement, geomElement } from '../primitives';
import type { BunSpec, Decal, GogglesSpec, HairBackSpec, HairSpec, PigtailSpec, RibbonSpec } from '../types';

/**
 * Head parts: the yellow head block, hair, and head accessories. Each is a
 * separate component drawn inside the head group, so it follows every head
 * movement of the rig. Coordinates: base viewBox units (head x 205..455).
 */

const n = (v: number) => Number(v.toFixed(3));

/** Fills unset decal colors with a default (usually the tone's shade). */
const withFill = (decals: Decal[] | undefined, fill: string) =>
	(decals ?? []).map((d) => (d.fill === undefined && d.stroke === undefined ? { ...d, fill } : d));

/** Head block: same shape and size for every character (bible §2: 1H wide, no neck). */
export const Head = ({ uid, skin }: { uid: string; skin: Tone }) => (
	<Layered
		id={`${uid}-head`}
		base={skin.base}
		shape={
			<path
				d={`M205 130 H455 V${350 - RADIUS.head} Q455 350 ${455 - RADIUS.head} 350 H${205 + RADIUS.head} Q205 350 205 ${350 - RADIUS.head} Z`}
			/>
		}
	>
		{/* Cel shadow: right side and bottom of the head */}
		<rect x={430} y={120} width={40} height={240} fill={skin.shade} />
		<rect x={195} y={330} width={280} height={30} fill={skin.shade} />
		{/* Shine band on the lit (left) side */}
		<rect x={214} y={178} width={11} height={118} rx={5.5} fill={skin.highlight} />
	</Layered>
);

/** Main hair: one shape, cel shadow shapes, soft shine strokes. */
export const Hair = ({ uid, hair }: { uid: string; hair: HairSpec }) => (
	<Layered id={`${uid}-hair`} base={hair.tone.base} shape={geomElement(hair.shape)}>
		{withFill(hair.shade, hair.tone.shade).map((d, i) => decalElement(d, i))}
		{hair.shine ? (
			<g
				fill="none"
				stroke={hair.shine.color ?? hair.tone.highlight}
				strokeWidth={hair.shine.width}
				strokeLinecap="round"
				opacity={hair.shine.opacity}
			>
				{hair.shine.paths.map((d) => (
					<path key={d} d={d} />
				))}
			</g>
		) : null}
	</Layered>
);

/** Long hair behind the shoulders (drawn behind the whole body). */
export const HairBack = ({ uid, hair }: { uid: string; hair: HairBackSpec }) => (
	<Layered id={`${uid}-hairback`} base={hair.tone.base} shape={geomElement(hair.shape)}>
		{withFill(hair.shade, hair.tone.shade).map((d, i) => decalElement(d, i))}
	</Layered>
);

/** Round bun: cel shadow on the lower right, one shine arc, optional tie band at its base. */
export const Bun = ({ uid, bun }: { uid: string; bun: BunSpec }) => {
	const { cx, cy, r } = bun;
	return (
		<>
			<Layered id={`${uid}-bun`} base={bun.tone.base} shape={<circle cx={cx} cy={cy} r={r} />}>
				<circle cx={n(cx + 0.55 * r)} cy={n(cy + 0.3 * r)} r={n(0.8 * r)} fill={bun.tone.shade} />
				{bun.tone.highlight ? (
					<path
						d={`M${n(cx - 0.6 * r)} ${n(cy - 0.2 * r)} Q${n(cx - 0.2 * r)} ${n(cy - 0.8 * r)} ${n(cx + 0.3 * r)} ${n(cy - 0.7 * r)}`}
						fill="none"
						stroke={bun.tone.highlight}
						strokeWidth={8}
						strokeLinecap="round"
					/>
				) : null}
			</Layered>
			{bun.tie ? (
				<rect
					x={n(cx - 0.7 * r)}
					y={n(bun.tieY ?? cy + 0.7 * r)}
					width={n(1.4 * r)}
					height={14}
					rx={7}
					fill={bun.tie}
					stroke={OUTLINE.color}
					strokeWidth={4}
				/>
			) : null}
		</>
	);
};

/** Image-left pigtail (Adik concept SVG v1.1); the other one is its mirror around the head center. */
const PIGTAIL = 'M198 146 Q128 156 134 256 Q140 318 178 336 Q168 246 204 196 Z';
const PIGTAIL_SHINE = 'M178 176 Q148 216 158 286';
const PIGTAIL_TIE = { cx: 196, cy: 158, rx: 14, ry: 18 } as const;
const HEAD_CX = 330;

/** Two side pigtails, curving down to the chin, with a hair tie at each base. Drawn behind the head. */
export const Pigtails = ({ uid, pigtails }: { uid: string; pigtails: PigtailSpec }) => (
	<>
		{([1, -1] as const).map((side) => {
			const t = side === 1 ? undefined : `matrix(-1 0 0 1 ${2 * HEAD_CX} 0)`;
			return (
				<g key={side} transform={t}>
					<Layered id={`${uid}-pig${side}`} base={pigtails.tone.base} shape={<path d={PIGTAIL} />}>
						{side === 1 ? (
							pigtails.tone.highlight ? (
								<path d={PIGTAIL_SHINE} fill="none" stroke={pigtails.tone.highlight} strokeWidth={9} strokeLinecap="round" />
							) : null
						) : (
							// Mirrored: the image-right pigtail is on the shadow side.
							<rect x={120} y={126} width={78} height={240}fill={pigtails.tone.shade} />
						)}
					</Layered>
					{pigtails.tie ? (
						<ellipse
							cx={PIGTAIL_TIE.cx}
							cy={PIGTAIL_TIE.cy}
							rx={PIGTAIL_TIE.rx}
							ry={PIGTAIL_TIE.ry}
							fill={pigtails.tie}
							stroke={OUTLINE.color}
							strokeWidth={4}
						/>
					) : null}
				</g>
			);
		})}
	</>
);

/** Ribbon bow: near wing (base), far wing (shade), round knot (highlight). */
export const Ribbon = ({ ribbon }: { ribbon: RibbonSpec }) => {
	const s = ribbon.size ?? 1;
	const wing = (dir: 1 | -1) => `M0 0 L${dir * 52} -30 Q${dir * 64} 0 ${dir * 52} 30 Z`;
	const stroke = { stroke: OUTLINE.color, strokeWidth: 5 / s, strokeLinejoin: 'round' as const };
	return (
		<g transform={`translate(${ribbon.x} ${ribbon.y})${s !== 1 ? ` scale(${s})` : ''}`}>
			<path d={wing(-1)} fill={ribbon.tone.base} {...stroke} />
			<path d={wing(1)} fill={ribbon.tone.shade} {...stroke} />
			<circle r={15} fill={ribbon.tone.highlight ?? ribbon.tone.base} {...stroke} />
		</g>
	);
};

/** Goggles worn on the forehead: strap across the head, two round lenses (Rexlox master). */
export const Goggles = ({ uid, goggles }: { uid: string; goggles: GogglesSpec }) => (
	<>
		{/* Strap across the front of the head (master shows no strap shadow) */}
		<Layered
			id={`${uid}-strap`}
			base={goggles.strap.base}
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
				<rect key={x} x={x} y={132} width={w} height={18} rx={3} fill={goggles.strap.highlight} />
			))}
		</Layered>
		{/* Two round lenses: rim, thin dark line, lens */}
		{([272, 385] as const).map((cx) => (
			<g key={cx}>
				<Layered
					id={`${uid}-rim${cx}`}
					base={goggles.rim.base}
					strokeWidth={OUTLINE.width * 0.75}
					shape={<circle cx={cx} cy={140} r={31} />}
				>
					<rect x={cx} y={140} width={40} height={40} fill={goggles.rim.shade} />
				</Layered>
				<Layered
					id={`${uid}-lens${cx}`}
					base={goggles.lens.shade}
					strokeWidth={4}
					shape={<circle cx={cx} cy={140} r={22} />}
				>
					<circle cx={cx - 5} cy={135} r={21} fill={goggles.lens.base} />
					<ellipse cx={cx - 7} cy={132} rx={8} ry={5} fill={goggles.lens.highlight} />
					<circle cx={cx + 9} cy={128} r={3} fill={PALETTE.white.base} />
				</Layered>
			</g>
		))}
	</>
);
