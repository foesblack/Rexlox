import { OUTLINE, RADIUS, type Tone } from '../../../style/tokens';
import { referenceToBody, type BodyLayout } from '../layout';
import { Decals, InReference, Layered } from '../primitives';
import type { AnyDecal, ApronSpec, ShoeSpec, SkirtSpec, TopSpec } from '../types';

/**
 * Body parts of the R6 character: arms, legs, torso, apron, skirt.
 * All sizes come from the BodyLayout, so scaled bodies keep the same
 * construction. Shading band widths and corner radii are style constants and
 * are not scaled.
 */

const n = (v: number) => Number(v.toFixed(3));

/**
 * One arm in local coordinates: pivot (0, 0) at the top center (shoulder), hanging down.
 * Right and left arms use the same shape; only the pose angle differs.
 */
export const Arm = ({ uid, L, skin, sleeve }: { uid: string; L: BodyLayout; skin: Tone; sleeve: Tone }) => {
	const { half, w, length, sleeve: sl } = L.arm;
	return (
		<>
			{/* Hand block (skin) */}
			<Layered
				id={`${uid}-hand`}
				base={skin.base}
				shape={<rect x={-half} y={sl - 14} width={w} height={length - sl + 14} rx={RADIUS.hand} />}
			>
				<rect x={half - 24} y={0} width={34} height={length + 10} fill={skin.shade} />
				<rect x={-half} y={length - 16} width={w} height={20} fill={skin.shade} />
				{/* Shine band on the lit side */}
				<rect x={-half + 12} y={sl + 4} width={11} height={36} rx={5.5} fill={skin.highlight} />
			</Layered>
			{/* Sleeve */}
			<Layered
				id={`${uid}-sleeve`}
				base={sleeve.base}
				shape={<rect x={-half} y={0} width={w} height={sl} rx={RADIUS.sleeve} />}
			>
				<rect x={half - 24} y={-10} width={34} height={sl + 20} fill={sleeve.shade} />
				{/* Shine band on the lit side */}
				<rect x={-half + 14} y={14} width={16} height={sl - 28} rx={8} fill={sleeve.highlight} />
			</Layered>
		</>
	);
};

/** One leg: leg block (pants, or skin under a skirt) + shoe. */
export const Leg = ({
	uid,
	L,
	x,
	shoeX,
	tone,
	shoes,
}: {
	uid: string;
	L: BodyLayout;
	x: number;
	shoeX: number;
	tone: Tone;
	shoes: ShoeSpec;
}) => {
	const { w, top } = L.leg;
	const shoe = L.shoe;
	const shine = top + 22;
	return (
		<>
			<Layered
				id={`${uid}-pants`}
				base={tone.base}
				shape={<rect x={x} y={top} width={w} height={shoe.top + 4 - top} rx={RADIUS.leg} />}
			>
				<rect x={x + w - 22} y={top - 10} width={32} height={shoe.top - top + 30} fill={tone.shade} />
				{/* Shine band on the lit side */}
				{tone.highlight ? (
					<rect x={x + 16} y={shine} width={9} height={shoe.top - shine - 14} rx={4} fill={tone.highlight} />
				) : null}
			</Layered>
			<Layered
				id={`${uid}-shoe`}
				base={shoes.tone.base}
				shape={<rect x={shoeX} y={shoe.top} width={shoe.w} height={shoe.h} rx={RADIUS.shoe} />}
			>
				<rect x={shoeX - 6} y={L.leg.bottom - 16} width={shoe.w + 12} height={20} fill={shoes.sole ?? shoes.tone.shade} />
			</Layered>
		</>
	);
};

/** Torso: top color with the standard cel shading, then the top's decals. */
export const Torso = ({ uid, L, top }: { uid: string; L: BodyLayout; top: TopSpec }) => {
	const T = L.torso;
	const ref = referenceToBody(L);
	return (
		<>
			<Layered id={`${uid}-torso`} base={top.tone.base} shape={<rect x={T.x} y={T.y} width={T.w} height={T.h} rx={RADIUS.torso} />}>
				{/* Cel shadow on the right side */}
				<rect x={L.torsoRight - 44} y={T.y - 12} width={56} height={T.h + 24} fill={top.tone.shade} />
				{/* Shadow cast by the head onto the top */}
				<ellipse cx={L.cx} cy={T.y + 2} rx={T.w / 2} ry={40} fill={top.tone.shade} />
				{top.inner && top.inner.length > 0 ? (
					<InReference transform={ref}>
						<Decals uid={`${uid}-ti`} decals={top.inner} keepStroke={!!ref} />
					</InReference>
				) : null}
				{/* Shine band on the lit (left) side, above patterns (bible §3) */}
				<rect x={T.x + 9} y={T.y + 26} width={16} height={136 * L.torsoScale.h} rx={8} fill={top.tone.highlight} />
			</Layered>
			{top.outer && top.outer.length > 0 ? (
				<InReference transform={ref}>
					<Decals uid={`${uid}-to`} decals={top.outer} keepStroke={!!ref} />
				</InReference>
			) : null}
		</>
	);
};

/** Hip decals (belt, buckle), in reference coordinates. */
export const HipDecals = ({ uid, L, decals }: { uid: string; L: BodyLayout; decals: AnyDecal[] }) => {
	const ref = referenceToBody(L);
	return (
		<InReference transform={ref}>
			<Decals uid={uid} decals={decals} keepStroke={!!ref} />
		</InReference>
	);
};

/**
 * Apron bib over the torso: trapezoid widening downward, two shoulder straps,
 * one big pocket (Ibu concept SVG v1.1). Reference coordinates.
 */
const apronBib = (a: ApronSpec): AnyDecal[] => [
	{
		type: 'layered',
		base: a.tone.base,
		shape: { type: 'path', d: 'M261 376 L401 376 L435 584 L227 584 Z' },
		inner: [
			{ type: 'rect', x: 371, y: 342, width: 80, height: 248, fill: a.tone.shade },
			...(a.tone.highlight ? [{ type: 'rect', x: 269, y: 402, width: 12, height: 90, rx: 6, fill: a.tone.highlight } as const] : []),
		],
	},
	{ type: 'path', d: 'M265 378 L239 340', stroke: OUTLINE.color, strokeWidth: 20, strokeLinecap: 'round' },
	{ type: 'path', d: 'M265 378 L239 340', stroke: a.tone.base, strokeWidth: 11, strokeLinecap: 'round' },
	{ type: 'path', d: 'M397 378 L423 340', stroke: OUTLINE.color, strokeWidth: 20, strokeLinecap: 'round' },
	{ type: 'path', d: 'M397 378 L423 340', stroke: a.tone.shade, strokeWidth: 11, strokeLinecap: 'round' },
	{
		type: 'layered',
		base: a.pocket,
		strokeWidth: OUTLINE.detailWidth,
		shape: { type: 'rect', x: 275, y: 510, width: 112, height: 64, rx: 12 },
	},
];

export const ApronBib = ({ uid, L, apron }: { uid: string; L: BodyLayout; apron: ApronSpec }) => {
	const ref = referenceToBody(L);
	return (
		<InReference transform={ref}>
			<Decals uid={uid} decals={apronBib(apron)} keepStroke={!!ref} />
		</InReference>
	);
};

/** A trapezoid hanging from the hips over the top of the legs (skirt or lower apron). */
const hipTrapezoid = (L: BodyLayout, topHalf: number, bottomHalf: number, cover: number) => {
	const top = L.torsoBottom - 10;
	const bottom = L.torsoBottom + cover * L.leg.visible;
	const c = L.cx;
	return {
		top,
		bottom,
		d: `M${n(c - topHalf)} ${n(top)} L${n(c + topHalf)} ${n(top)} L${n(c + bottomHalf)} ${n(bottom)} L${n(c - bottomHalf)} ${n(bottom)} Z`,
	};
};

/** Lower part of the apron, over the top of the legs. */
export const ApronLower = ({ uid, L, apron }: { uid: string; L: BodyLayout; apron: ApronSpec }) => {
	const s = L.torsoScale.w;
	const t = hipTrapezoid(L, 104 * s, 112 * s, apron.legCover ?? 0.45);
	return (
		<Layered id={`${uid}-apronlow`} base={apron.tone.base} shape={<path d={t.d} />}>
			<rect x={n(L.cx + 50 * s)} y={n(t.top - 6)} width={80} height={n(t.bottom - t.top + 12)} fill={apron.tone.shade} />
		</Layered>
	);
};

/** Skirt: trapezoid from the hips, optional pleat lines, cel shadow on the right. */
export const Skirt = ({ uid, L, skirt }: { uid: string; L: BodyLayout; skirt: SkirtSpec }) => {
	const topHalf = L.torso.w / 2 - 6;
	const bottomHalf = topHalf * (skirt.flare ?? 1.1);
	const t = hipTrapezoid(L, topHalf, bottomHalf, skirt.legCover);
	const k = skirt.pleats ?? 0;
	return (
		<Layered id={`${uid}-skirt`} base={skirt.tone.base} shape={<path d={t.d} />}>
			{Array.from({ length: k }, (_, i) => {
				const f = (i + 0.5) / k;
				const xt = L.cx - topHalf + f * 2 * topHalf;
				const xb = L.cx - bottomHalf + f * 2 * bottomHalf;
				const y1 = t.top + 12;
				const xs = xt + ((xb - xt) * 12) / (t.bottom - t.top);
				return <line key={i} x1={n(xs)} y1={n(y1)} x2={n(xb)} y2={n(t.bottom)} stroke={skirt.tone.shade} strokeWidth={5} />;
			})}
			<rect x={n(L.cx + topHalf * 0.7)} y={n(t.top - 6)} width={bottomHalf} height={n(t.bottom - t.top + 12)} fill={skirt.tone.shade} />
		</Layered>
	);
};
