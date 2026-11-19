import { interpolate, random, useCurrentFrame } from 'remotion';
import { INK } from '../master';

/**
 * EP007 effects in FRAME coordinates (draw inside an SVG overlay).
 * Flat colors + dark outline, deterministic (seeded) motion.
 */

/** Dust cloud bursting from the ground (building collapse). progress 0..1. */
export const DustCloud = ({ x, y, progress, size = 1 }: { x: number; y: number; progress: number; size?: number }) => {
	if (progress <= 0 || progress >= 1) return null;
	const grow = interpolate(progress, [0, 0.4, 1], [0.3, 1, 1.25]);
	const fade = interpolate(progress, [0, 0.6, 1], [1, 0.9, 0]);
	return (
		<g transform={`translate(${x} ${y}) scale(${grow * size})`} opacity={fade}>
			{Array.from({ length: 9 }, (_, i) => {
				const a = Math.PI + (i / 8) * Math.PI;
				const d = 230 + random(`dust-d-${i}`) * 80;
				const r = 90 + random(`dust-r-${i}`) * 50;
				return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.45} r={r} fill="#E9DCC3" stroke={INK} strokeWidth={6} />;
			})}
			<ellipse cx={0} cy={-40} rx={260} ry={110} fill="#E9DCC3" />
		</g>
	);
};

/** Gold coin icon (own design, not a platform logo). */
export const CoinIcon = ({ x, y, r = 34, spin = 1 }: { x: number; y: number; r?: number; spin?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${Math.max(0.15, Math.abs(spin))} 1)`}>
		<circle r={r} fill="#FFD43B" stroke={INK} strokeWidth={Math.max(4, r * 0.16)} />
		<circle r={r * 0.62} fill="none" stroke="#E0A800" strokeWidth={r * 0.14} />
		<path d={`M0 ${-r * 0.36} L${r * 0.1} ${-r * 0.1} L${r * 0.36} ${-r * 0.08} L${r * 0.15} ${r * 0.1} L${r * 0.22} ${r * 0.36} L0 ${r * 0.22} L${-r * 0.22} ${r * 0.36} L${-r * 0.15} ${r * 0.1} L${-r * 0.36} ${-r * 0.08} L${-r * 0.1} ${-r * 0.1} Z`} fill="#FFF3A6" />
	</g>
);

/** Coins raining down over the frame from local frame `at` (screen or world overlay). */
export const CoinRain = ({ at = 0, count = 26, seed = 1 }: { at?: number; count?: number; seed?: number }) => {
	const frame = useCurrentFrame();
	const f = frame - at;
	if (f < 0) return null;
	return (
		<g>
			{Array.from({ length: count }, (_, i) => {
				const delay = random(`cr-d-${seed}-${i}`) * 30;
				const t = f - delay;
				if (t < 0) return null;
				const x = 60 + random(`cr-x-${seed}-${i}`) * 960;
				const speed = 26 + random(`cr-s-${seed}-${i}`) * 18;
				const y = -80 + t * speed;
				if (y > 2050) return null;
				return <CoinIcon key={i} x={x + Math.sin(t / 6 + i) * 20} y={y} r={30 + random(`cr-r-${seed}-${i}`) * 18} spin={Math.cos(t / 4 + i)} />;
			})}
		</g>
	);
};

/** Floating hearts rising from (x, y). */
export const Hearts = ({ x, y, at = 0, count = 8, spread = 420, seed = 1 }: { x: number; y: number; at?: number; count?: number; spread?: number; seed?: number }) => {
	const frame = useCurrentFrame();
	const f = frame - at;
	if (f < 0) return null;
	return (
		<g>
			{Array.from({ length: count }, (_, i) => {
				const t = ((f + i * 9) % 54) / 54;
				const hx = x + (random(`h-x-${seed}-${i}`) - 0.5) * spread + Math.sin(t * 6 + i) * 20;
				const hy = y - t * 420;
				const sc = 0.8 + random(`h-s-${seed}-${i}`) * 0.7;
				return (
					<path
						key={i}
						transform={`translate(${hx} ${hy}) scale(${sc})`}
						d="M0 22 C-30 2 -26 -24 -10 -24 C-4 -24 0 -18 0 -14 C0 -18 4 -24 10 -24 C26 -24 30 2 0 22 Z"
						fill="#FF4B5C"
						stroke={INK}
						strokeWidth={5}
						strokeLinejoin="round"
						opacity={1 - t}
					/>
				);
			})}
		</g>
	);
};

/**
 * Water dripping from a ceiling leak at (x, yTop) down to the floor (yFloor),
 * one drop every `period` frames, with a splash ring on landing.
 */
export const Drips = ({ x, yTop, yFloor, period = 22, offset = 0, size = 1 }: { x: number; yTop: number; yFloor: number; period?: number; offset?: number; size?: number }) => {
	const frame = useCurrentFrame();
	const fallFrames = 14;
	return (
		<g>
			{[0, 1].map((k) => {
				const t = (((frame + offset + k * Math.floor(period / 2)) % period) + period) % period;
				if (t < fallFrames) {
					const p = t / fallFrames;
					const dy = yTop + (yFloor - yTop) * p * p;
					return (
						<path
							key={k}
							transform={`translate(${x} ${dy}) scale(${size})`}
							d="M0 -26 Q16 0 0 10 Q-16 0 0 -26 Z"
							fill="#7FD3F7"
							stroke={INK}
							strokeWidth={4}
						/>
					);
				}
				const sp = (t - fallFrames) / (period - fallFrames);
				if (sp > 0.6) return null;
				return (
					<g key={k} opacity={1 - sp / 0.6}>
						<ellipse cx={x} cy={yFloor + 6} rx={(20 + sp * 70) * size} ry={(6 + sp * 16) * size} fill="none" stroke="#7FD3F7" strokeWidth={6} />
						<circle cx={x - 26 * size * (1 + sp)} cy={yFloor - 24 * sp * size} r={5 * size} fill="#7FD3F7" stroke={INK} strokeWidth={2} />
						<circle cx={x + 26 * size * (1 + sp)} cy={yFloor - 24 * sp * size} r={5 * size} fill="#7FD3F7" stroke={INK} strokeWidth={2} />
					</g>
				);
			})}
			{/* Hanging drop at the leak */}
			<path transform={`translate(${x} ${yTop}) scale(${size})`} d="M0 -10 Q12 6 0 14 Q-12 6 0 -10 Z" fill="#7FD3F7" stroke={INK} strokeWidth={4} />
		</g>
	);
};

/** Rain streaks inside a rectangle (e.g. the living-room window). */
export const Rain = ({ x, y, w, h, seed = 1 }: { x: number; y: number; w: number; h: number; seed?: number }) => {
	const frame = useCurrentFrame();
	const clipId = `rain-${seed}`;
	return (
		<g>
			<defs>
				<clipPath id={clipId}>
					<rect x={x} y={y} width={w} height={h} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${clipId})`}>
				<rect x={x} y={y} width={w} height={h} fill="#3A4A66" opacity={0.45} />
				{Array.from({ length: 34 }, (_, i) => {
					const rx = x + random(`rn-x-${seed}-${i}`) * (w + 80) - 40;
					const ry = y + ((random(`rn-y-${seed}-${i}`) * h + frame * 38) % (h + 80)) - 40;
					return <line key={i} x1={rx} y1={ry} x2={rx - 12} y2={ry + 46} stroke="#CFE8FF" strokeWidth={5} strokeLinecap="round" />;
				})}
			</g>
		</g>
	);
};

/** Water puddle on the floor that slowly grows. */
export const Puddle = ({ x, y, grow = 1 }: { x: number; y: number; grow?: number }) => (
	<ellipse cx={x} cy={y} rx={60 + 120 * grow} ry={16 + 30 * grow} fill="#9ED8FF" stroke={INK} strokeWidth={5} opacity={0.9} />
);

/** Bucket catching the leak. */
export const Bucket = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-70 -120 L70 -120 L54 0 L-54 0 Z" fill="#9AA6B8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M30 -120 L70 -120 L54 0 L22 0 Z" fill="#7A8494" />
		<ellipse cx={0} cy={-120} rx={70} ry={18} fill="#7FD3F7" stroke={INK} strokeWidth={6} />
		<path d="M-70 -120 Q0 -200 70 -120" fill="none" stroke={INK} strokeWidth={5} />
	</g>
);
