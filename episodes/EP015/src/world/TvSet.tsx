import type { ReactNode } from 'react';
import { FONT, INK, UI } from '../master';
import { B } from '../story/beats';
import { carFaces, carVisible } from '../story/car';
import { cartonAt, channelAt, channelFlash, chickenAt, portalGlow, ripplesAt, trexAt, type Channel } from '../story/props';
import { sin } from '../story/tracks';
import { splitAtPortal, svgPts, type Face } from './poly';
import { project, TV } from './space';
import { CartonSprite, ChickenSprite, TRexHead } from './Sprites';

/**
 * EP015 TV (150 inch) and the portal.
 * - TvInside: everything of the TV world, clipped to the aperture polygon
 *   (nothing inside can cross the bezel). The car's faces behind the portal
 *   plane (z < 0) are drawn here; its faces in front are drawn in the room layer.
 * - TvFrame: the solid bezel ring, drawn after the inside.
 */

const A = () => {
	const tl = project(TV.ax0, TV.ay1, 0);
	const br = project(TV.ax1, TV.ay0, 0);
	return { l: tl.x, t: tl.y, r: br.x, b: br.y, w: br.x - tl.x, h: br.y - tl.y, s: tl.s };
};
export const apertureRect = A;

export const Faces = ({ faces, glowCut = false }: { faces: Face[]; glowCut?: boolean }) => (
	<>
		{faces.map((f) => (
			<polygon key={f.key} points={svgPts(f.pts)} fill={f.fill} stroke={f.ink ? INK : 'none'} strokeWidth={f.ink ? 2.6 : 0} strokeLinejoin="round" />
		))}
		{glowCut
			? faces.flatMap((f) =>
					f.pts.map((p, i) => {
						const q = f.pts[(i + 1) % f.pts.length];
						if (Math.abs(p.z) > 0.01 || Math.abs(q.z) > 0.01) return null;
						const a = project(p.x, p.y, 0);
						const b = project(q.x, q.y, 0);
						return <line key={`${f.key}-g${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#9FF3FF" strokeWidth={7} strokeLinecap="round" opacity={0.85} />;
					}),
				)
			: null}
	</>
);

const Backdrop = ({ ch, g }: { ch: Channel; g: number }) => {
	const a = A();
	const { l, t, w, h } = a;
	const X = (u: number) => l + u * w;
	const Y = (v: number) => t + v * h;
	if (ch === 'cook') {
		return (
			<g>
				<rect x={l} y={t} width={w} height={h} fill="#FBE3C4" />
				<rect x={l} y={Y(0.62)} width={w} height={h * 0.38} fill="#E9B47E" />
				{[0.08, 0.3, 0.52, 0.74].map((u) => (
					<rect key={u} x={X(u)} y={Y(0.12)} width={w * 0.16} height={h * 0.2} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
				))}
				{/* Host (temporary NPC, cooking show) */}
				<g transform={`translate(${X(0.3)} ${Y(0.62)}) scale(${a.s * 0.5})`}>
					<rect x={-40} y={-150} width={80} height={90} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
					<rect x={-34} y={-215} width={68} height={62} fill="#F2C08A" stroke={INK} strokeWidth={4} />
					<rect x={-30} y={-262} width={60} height={46} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
					<circle cx={-12} cy={-190} r={5} fill={INK} />
					<circle cx={12} cy={-190} r={5} fill={INK} />
					<path d="M-12 -172 Q0 -164 12 -172" stroke={INK} strokeWidth={4} fill="none" />
					<rect x={-70} y={-140 + sin(g, 24) * 8} width={30} height={70} fill="#FFFFFF" stroke={INK} strokeWidth={4} transform={`rotate(${20 + sin(g, 24) * 10} -55 -140)`} />
				</g>
				{/* Steam over the pan */}
				{[0, 1, 2].map((i) => (
					<circle key={i} cx={X(0.62 + i * 0.05) + sin(g + i * 9, 40) * 6} cy={Y(0.55) - ((g * 1.4 + i * 30) % 60)} r={10} fill="#FFFFFF" opacity={0.6 - ((g * 1.4 + i * 30) % 60) / 110} />
				))}
				<text x={X(0.05)} y={Y(0.95)} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={h * 0.08} fill="#C0392B">
					MASAK ENAK
				</text>
			</g>
		);
	}
	if (ch === 'phone') {
		return (
			<g>
				<rect x={l} y={t} width={w} height={h} fill="#20263A" />
				<circle cx={X(0.5)} cy={Y(0.45)} r={h * 0.6} fill="#2E3A5E" opacity={0.6 + sin(g, 40) * 0.1} />
				{/* Stock of phone cartons (own design, no brand logo) */}
				{Array.from({ length: 18 }, (_, i) => {
					const c = i % 6;
					const r = Math.floor(i / 6);
					const bw = w * 0.12;
					const bh = h * 0.16;
					return (
						<g key={i}>
							<rect x={X(0.08) + c * bw * 1.12} y={Y(0.72) - r * bh * 1.05} width={bw} height={bh} fill="#F4F4F6" stroke={INK} strokeWidth={2} />
							<rect x={X(0.08) + c * bw * 1.12 + bw * 0.35} y={Y(0.72) - r * bh * 1.05 + bh * 0.15} width={bw * 0.3} height={bh * 0.7} rx={4} fill="#20263A" />
						</g>
					);
				})}
				<text x={X(0.5)} y={Y(0.14)} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={h * 0.1} fill="#FFFFFF">
					HP BARU!
				</text>
			</g>
		);
	}
	if (ch === 'car') {
		return (
			<g>
				<rect x={l} y={t} width={w} height={h} fill="#7EC8FF" />
				<polygon points={`${l},${Y(0.55)} ${X(1)},${Y(0.55)} ${X(1)},${Y(1)} ${l},${Y(1)}`} fill="#4A4F5E" />
				<polygon points={`${X(0.47)},${Y(0.55)} ${X(0.53)},${Y(0.55)} ${X(0.7)},${Y(1)} ${X(0.3)},${Y(1)}`} fill="#5C6272" />
				{[0, 1, 2, 3].map((i) => {
					const k = ((g * 0.06 + i * 0.25) % 1) ** 2;
					return <rect key={i} x={X(0.497 - k * 0.04)} y={Y(0.56 + k * 0.42)} width={w * (0.006 + k * 0.03)} height={h * (0.01 + k * 0.05)} fill="#FFFFFF" />;
				})}
				{[0.1, 0.25, 0.75, 0.9].map((u, i) => (
					<polygon key={u} points={`${X(u)},${Y(0.55)} ${X(u + 0.04)},${Y(0.3 + (i % 2) * 0.08)} ${X(u + 0.08)},${Y(0.55)}`} fill="#3E8E5A" />
				))}
				<text x={X(0.5)} y={Y(0.18)} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={h * 0.1} fill="#FFFFFF" stroke={INK} strokeWidth={4} paintOrder="stroke">
					SUPERCAR
				</text>
			</g>
		);
	}
	return (
		<g>
			<rect x={l} y={t} width={w} height={h} fill="#BFE8C4" />
			<polygon points={`${X(0.55)},${Y(0.5)} ${X(0.72)},${Y(0.12)} ${X(0.9)},${Y(0.5)}`} fill="#7A6A5A" stroke={INK} strokeWidth={2} />
			<circle cx={X(0.72)} cy={Y(0.08) - ((g * 0.8) % 30)} r={10} fill="#9A9A9A" opacity={0.5} />
			<rect x={l} y={Y(0.5)} width={w} height={h * 0.5} fill="#6FBF5A" />
			{[0.05, 0.2, 0.38, 0.62, 0.85].map((u, i) => (
				<g key={u} transform={`rotate(${sin(g, 60, i) * 3} ${X(u)} ${Y(0.62)})`}>
					<rect x={X(u) - 5} y={Y(0.3)} width={10} height={h * 0.32} fill="#8A5A3A" />
					<circle cx={X(u)} cy={Y(0.28)} r={h * 0.1} fill="#2E8B47" stroke={INK} strokeWidth={2} />
				</g>
			))}
			<text x={X(0.04)} y={Y(0.95)} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={h * 0.08} fill="#FFFFFF" stroke={INK} strokeWidth={4} paintOrder="stroke">
				DUNIA DINO
			</text>
		</g>
	);
};

export const TvInside = ({ g, id }: { g: number; id: string }) => {
	const a = A();
	const ch = channelAt(g);
	const glow = portalGlow(g);
	const car = carVisible(g) ? splitAtPortal(carFaces(g)).tv : [];
	const trex = trexAt(g);
	const chicken = chickenAt(g);
	const carton = cartonAt(g);
	const flash = channelFlash(g);
	const clip = `ap-${id}`;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			<defs>
				<clipPath id={clip}>
					<rect x={a.l} y={a.t} width={a.w} height={a.h} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${clip})`} data-layer="tv-inside">
				<Backdrop ch={ch} g={g} />
				{/* Cooking show plate with the chicken (until grabbed) */}
				{ch === 'cook' ? <Plate /> : null}
				{chicken && chicken.state === 'tv' ? <ChickenSprite p={chicken.pos} rot={0} /> : null}
				{carton && carton.state === 'tv' ? <CartonSprite p={carton.pos} /> : null}
				{car.length ? <Faces faces={car} /> : null}
				{trex ? <TRexHead jaw={trex.jaw} open={trex.open} g={g} /> : null}
				{/* After the portal closed: the show runs on, flat, the T-Rex walks away far off */}
				{g >= B.PORTAL_CLOSE ? <FarDino g={g} /> : null}
				{/* Portal surface: soft cyan waves while open */}
				{glow > 0 ? <PortalWaves g={g} glow={glow} /> : null}
				{flash > 0 ? <rect x={a.l} y={a.t} width={a.w} height={a.h} fill="#FFFFFF" opacity={flash * 0.9} /> : null}
				{/* Glass glare */}
				<polygon points={`${a.l + a.w * 0.62},${a.t} ${a.l + a.w * 0.74},${a.t} ${a.l + a.w * 0.5},${a.b} ${a.l + a.w * 0.38},${a.b}`} fill="#FFFFFF" opacity={0.07} />
			</g>
		</svg>
	);
};

const Plate = () => {
	const p = project(125, 86, -6);
	return <ellipse cx={p.x} cy={p.y} rx={22 * p.s} ry={5 * p.s} fill="#FFFFFF" stroke={INK} strokeWidth={2} />;
};

const FarDino = ({ g }: { g: number }) => {
	const t = (g - B.PORTAL_CLOSE) / 30;
	const p = project(120 + t * 60, 12, -1400);
	return (
		<g transform={`translate(${p.x} ${p.y}) scale(${p.s * 0.6})`} opacity={Math.max(0, 1 - t / 8)}>
			<TRexSilhouette />
		</g>
	);
};
const TRexSilhouette = () => <path d="M0 0 L40 -120 L120 -160 L200 -150 L210 -120 L150 -110 L120 -60 L90 0 Z" fill="#4E6B3A" />;

const PortalWaves = ({ g, glow }: { g: number; glow: number }) => {
	const a = A();
	return (
		<g opacity={0.35 * glow}>
			{[0, 1, 2].map((i) => {
				const k = ((g * 0.02 + i / 3) % 1);
				return <rect key={i} x={a.l + (a.w * (1 - k)) / 2} y={a.t + (a.h * (1 - k)) / 2} width={a.w * k} height={a.h * k} rx={30} fill="none" stroke="#B9F6FF" strokeWidth={6} opacity={1 - k} />;
			})}
		</g>
	);
};

/** Solid bezel ring + stand (drawn after the inside, never crossed). */
export const TvFrame = ({ g }: { g: number }) => {
	const fo = project(TV.fx0, TV.fy1, 0);
	const fi = project(TV.fx1, TV.fy0, 0);
	const a = A();
	const glow = portalGlow(g);
	const ring = `M${fo.x},${fo.y} H${fi.x} V${fi.y} H${fo.x} Z M${a.l},${a.t} V${a.b} H${a.r} V${a.t} Z`;
	const back = project(TV.fx0, TV.fy1, TV.z0);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			{/* Frame thickness (8 cm), visible on the top edge */}
			<polygon points={`${back.x},${back.y} ${project(TV.fx1, TV.fy1, TV.z0).x},${back.y} ${fi.x},${fo.y} ${fo.x},${fo.y}`} fill="#2A2E3A" stroke={INK} strokeWidth={2.4} />
			{glow > 0 ? <rect x={a.l - 4} y={a.t - 4} width={a.w + 8} height={a.h + 8} fill="none" stroke="#7FEFFF" strokeWidth={14} opacity={0.55 * glow} /> : null}
			<path d={ring} fill="#1C1F29" fillRule="evenodd" stroke={INK} strokeWidth={3} />
			{/* Feet */}
			{[TV.fx0 + 30, TV.fx1 - 30].map((x) => {
				const p = project(x, TV.fy0, 0);
				const q = project(x, 0, 0);
				return <rect key={x} x={p.x - 14 * p.s} y={p.y} width={28 * p.s} height={q.y - p.y} fill="#1C1F29" stroke={INK} strokeWidth={2} />;
			})}
			<circle cx={(fo.x + fi.x) / 2} cy={fi.y - 4 * a.s} r={2 * a.s} fill={glow > 0 ? '#7FEFFF' : '#E63946'} />
		</svg>
	);
};

/** Portal ramp: a light wedge from the aperture bottom down to the floor (supports the wheels). */
export const Ramp = ({ g }: { g: number }) => {
	const p = (x: number, y: number, z: number) => {
		const q = project(x, y, z);
		return `${q.x},${q.y}`;
	};
	const pulse = 0.55 + sin(g, 30) * 0.1;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			<polygon points={`${p(-140, 12, 0)} ${p(140, 12, 0)} ${p(140, 0, 60)} ${p(-140, 0, 60)}`} fill="#9FF3FF" opacity={pulse} stroke="#E6FDFF" strokeWidth={3} />
		</svg>
	);
};

export const Svg = ({ children }: { children: ReactNode }) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
		{children}
	</svg>
);
export { ripplesAt };
