import type { ReactNode } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { H, Svg4K, W } from './engine';

/** Screen-layer helpers for the 4K longform (not moved by the camera). */
const LILITA = '"Lilita One", "Fredoka", sans-serif';
const EASE = Easing.inOut(Easing.cubic);
export const Screen = ({ children }: { children: ReactNode }) => <Svg4K>{children}</Svg4K>;

/** Small corner card (player count, owner label, place name): slides in, holds, slides out. */
export const CornerCard = ({ text, value, from, to, color = '#FFD25A', side = 'R' }: { text: string; value?: string; from: number; to: number; color?: string; side?: 'L' | 'R' }) => {
	const f = useCurrentFrame();
	if (f < from || f >= to) return null;
	const e = EASE(Math.max(0, Math.min(1, (f - from + 1) / 9, (to - f) / 7)));
	const w = 150 + text.length * 49 + (value ? 60 + value.length * 72 : 0);
	const x = side === 'R' ? W - 140 - w + (1 - e) * 160 : 140 - (1 - e) * 160;
	return (
		<Svg4K>
			<g transform={`translate(${x} 130)`} opacity={e}>
				<rect x={0} y={0} width={w} height={180} rx={50} fill="rgba(11,22,38,0.88)" stroke={color} strokeWidth={10} />
				<text x={70} y={120} fontFamily={LILITA} fontSize={86} fill="#FFFFFF">
					{text}
				</text>
				{value ? (
					<text x={w - 70} y={128} textAnchor="end" fontFamily={LILITA} fontSize={112} fill={color}>
						{value}
					</text>
				) : null}
			</g>
		</Svg4K>
	);
};

/** Soft full-frame glow (transition), peak at `at`. */
export const Flash = ({ at, color = '#FFE9A8', len = 14, max = 1 }: { at: number; color?: string; len?: number; max?: number }) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [at - len / 2, at, at + len], [0, max, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	return o <= 0 ? null : (
		<Svg4K>
			<rect x={0} y={0} width={W} height={H} fill={color} opacity={o} />
		</Svg4K>
	);
};

/** Block wipe between places: a row of blocks crosses the frame, closed at `at`. */
export const BlockWipe = ({ at, color = '#0B1626', len = 12 }: { at: number; color?: string; len?: number }) => {
	const f = useCurrentFrame() - at;
	if (f <= -len || f >= len) return null;
	const n = 8;
	const bw = W / n;
	return (
		<Svg4K>
			{Array.from({ length: n }, (_, i) => {
				const lag = (i / n) * 5;
				const k = f < 0 ? EASE(Math.max(0, Math.min(1, (f + len - lag) / (len - 5)))) : 1 - EASE(Math.max(0, Math.min(1, (f - lag) / (len - 5))));
				return k <= 0 ? null : <rect key={i} x={i * bw - 2} y={f < 0 ? H * (1 - k) : 0} width={bw + 4} height={H * k} fill={color} />;
			})}
		</Svg4K>
	);
};

/** Small fiction label (start / end of the film). */
export const FictionLabel = ({ from, to }: { from: number; to: number }) => {
	const f = useCurrentFrame();
	const o = Math.max(0, Math.min(1, (f - from) / 12, (to - f) / 12));
	return o <= 0 ? null : (
		<Svg4K>
			<text x={90} y={110} opacity={0.85 * o} fontFamily={LILITA} fontSize={62} fill="#FFFFFF" stroke="#0F121C" strokeWidth={10} paintOrder="stroke">
				Cerita fiksi. Bukan update resmi game.
			</text>
		</Svg4K>
	);
};

/** Countdown digits in the upper centre (n … 1). */
export const CountDigit = ({ at, step = 24, n = 3, color = '#FFD25A' }: { at: number; step?: number; n?: number; color?: string }) => {
	const f = useCurrentFrame() - at;
	if (f < 0 || f >= step * n) return null;
	const d = n - Math.floor(f / step);
	const k = (f % step) / step;
	return (
		<Svg4K>
			<g transform={`translate(${W / 2} 400) scale(${1.2 - 0.2 * Math.min(1, k * 4)})`} opacity={Math.min(1, k * 8, (1 - k) * 5)}>
				<circle r={180} fill="rgba(11,22,38,0.8)" stroke={color} strokeWidth={16} />
				<text y={84} textAnchor="middle" fontFamily={LILITA} fontSize={240} fill={color}>
					{d}
				</text>
			</g>
		</Svg4K>
	);
};
