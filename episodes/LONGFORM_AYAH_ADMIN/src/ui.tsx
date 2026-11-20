import type { ReactNode } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { INK } from './master';
import { H, Svg4K, W } from './engine';

/** Screen-layer helpers for the 4K longform (not moved by the camera). */

const LILITA = '"Lilita One", "Fredoka", sans-serif';

export const Screen = ({ children }: { children: ReactNode }) => <Svg4K>{children}</Svg4K>;

/** Title card for the flashback ("BEBERAPA MENIT SEBELUMNYA"), wipes in and out. */
export const TitleCard = ({ text, from, to }: { text: string; from: number; to: number }) => {
	const f = useCurrentFrame();
	if (f < from || f >= to) return null;
	const inT = interpolate(f, [from, from + 8], [0, 1], { extrapolateRight: 'clamp' });
	const outT = interpolate(f, [to - 8, to], [1, 0], { extrapolateLeft: 'clamp' });
	const o = Math.min(inT, outT);
	return (
		<Svg4K>
			<rect x={0} y={0} width={W} height={H} fill="#1E1A26" opacity={0.92 * o} />
			<g transform={`translate(${W / 2} ${H / 2}) scale(${0.85 + 0.15 * inT})`} opacity={o}>
				<rect x={-1300} y={-170} width={2600} height={340} rx={60} fill="#FFD43B" stroke={INK} strokeWidth={16} />
				<text x={0} y={60} textAnchor="middle" fontFamily={LILITA} fontSize={170} fill={INK}>
					{text}
				</text>
			</g>
		</Svg4K>
	);
};

/** Small REXLOX watermark (corner), only on a few shots. */
export const Watermark4K = ({ opacity = 0.85 }: { opacity?: number }) => (
	<Svg4K>
		<g transform={`translate(${W - 520} ${H - 170})`} opacity={opacity}>
			<rect x={0} y={0} width={440} height={110} rx={55} fill="rgba(15,18,28,0.75)" />
			<rect x={22} y={18} width={74} height={74} rx={16} fill="#2865E8" stroke="#FFFFFF" strokeWidth={6} />
			<text x={59} y={74} textAnchor="middle" fontFamily={LILITA} fontSize={58} fill="#FFFFFF">
				R
			</text>
			<text x={118} y={76} fontFamily={LILITA} fontSize={64} fill="#FFFFFF">
				REXLOX
			</text>
		</g>
	</Svg4K>
);

/** Big comic word in screen space (4K), pops and fades. */
export const Pop = ({ text, x, y, at, life = 26, size = 200, color = '#FFD43B', rot = -6 }: { text: string; x: number; y: number; at: number; life?: number; size?: number; color?: string; rot?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0 || f > life) return null;
	const s = spring({ frame: f, fps, config: { damping: 9, mass: 0.5 } });
	const o = interpolate(f, [life - 6, life], [1, 0], { extrapolateLeft: 'clamp' });
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.4 + 0.6 * s})`} opacity={o}>
			<text textAnchor="middle" fontFamily={LILITA} fontSize={size} fill={color} stroke={INK} strokeWidth={size * 0.14} strokeLinejoin="round" paintOrder="stroke">
				{text}
			</text>
		</g>
	);
};

/** Countdown digits from the reset confirmation (3-2-1), screen space. */
export const Countdown = ({ at, step = 18 }: { at: number; step?: number }) => {
	const f = useCurrentFrame() - at;
	if (f < 0 || f >= step * 3) return null;
	const n = 3 - Math.floor(f / step);
	const k = (f % step) / step;
	return (
		<Svg4K>
			<g transform={`translate(${W / 2} ${H / 2 - 120}) scale(${1.3 - 0.3 * k})`} opacity={1 - k * 0.6}>
				<circle r={240} fill="rgba(15,18,28,0.8)" stroke="#FFD43B" strokeWidth={18} />
				<text y={110} textAnchor="middle" fontFamily={LILITA} fontSize={320} fill="#FFD43B">
					{n}
				</text>
			</g>
		</Svg4K>
	);
};

/** The reset wave: a bright ring expanding from a screen point and washing to white, then back. */
export const ResetWave = ({ at, x, y, len = 40 }: { at: number; x: number; y: number; len?: number }) => {
	const f = useCurrentFrame() - at;
	if (f < 0 || f > len) return null;
	const p = f / len;
	const r = p * 5200;
	const white = interpolate(p, [0.35, 0.6, 1], [0, 0.95, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	return (
		<Svg4K>
			<circle cx={x} cy={y} r={r} fill="none" stroke="#7FDCD6" strokeWidth={160 * (1 - p) + 20} opacity={1 - p * 0.5} />
			<circle cx={x} cy={y} r={r * 0.7} fill="none" stroke="#FFFFFF" strokeWidth={60} opacity={1 - p} />
			<rect x={0} y={0} width={W} height={H} fill="#FFFFFF" opacity={white} />
		</Svg4K>
	);
};
