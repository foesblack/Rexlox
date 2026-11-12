import { useId } from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, OUTLINE, UI } from '../style/tokens';

export type StatIcon = 'coin' | 'heart' | 'bolt' | 'player';

export type StatCardProps = {
	icon: StatIcon;
	label: string;
	/** Number at the start of the count. */
	from?: number;
	/** Number at the end of the count. */
	to: number;
	/** Frame at which the card pops in (count starts right after). */
	startFrame: number;
	/** Frames the count takes to go from `from` to `to`. */
	countFrames?: number;
	/** Center of the card in the 1080x1920 frame. */
	x?: number;
	y?: number;
	width?: number;
	/** Optional text after the number, e.g. "+" or "%". */
	suffix?: string;
};

/** Thousands separator with dots (Indonesian), deterministic across machines. */
export const formatNumber = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Simple blocky icons, drawn in the same outline + cel style as the character. */
const Icon = ({ icon }: { icon: StatIcon }) => {
	const ink = UI.ink;
	switch (icon) {
		case 'coin':
			return (
				<>
					<circle r={26} fill="#FFE066" stroke={ink} strokeWidth={6} />
					<rect x={-6} y={-15} width={12} height={30} rx={5} fill="#E0A91E" />
				</>
			);
		case 'heart':
			return (
				<path
					d="M0 22 C-30 2 -26 -24 -10 -24 C-4 -24 0 -18 0 -14 C0 -18 4 -24 10 -24 C26 -24 30 2 0 22 Z"
					fill="#FF4B5C"
					stroke={ink}
					strokeWidth={6}
					strokeLinejoin="round"
				/>
			);
		case 'bolt':
			return <path d="M6 -28 L-16 4 L-2 4 L-8 28 L16 -6 L2 -6 Z" fill="#FFFFFF" stroke={ink} strokeWidth={6} strokeLinejoin="round" />;
		case 'player':
			return (
				<>
					<rect x={-22} y={2} width={44} height={24} rx={6} fill="#2865E8" stroke={ink} strokeWidth={6} />
					<rect x={-15} y={-27} width={30} height={28} rx={6} fill="#F8D038" stroke={ink} strokeWidth={6} />
				</>
			);
	}
};

/**
 * Game-style score board: icon disc, label and a number that counts up.
 * Render style: dark outline, one cel shadow at the bottom, one shine band (bible §3).
 */
export const StatCard = ({
	icon,
	label,
	from = 0,
	to,
	startFrame,
	countFrames = 30,
	x = 540,
	y = 260,
	width = 620,
	suffix = '',
}: StatCardProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
	if (frame < startFrame) return null;

	const local = frame - startFrame;
	const pop = spring({ frame: local, fps, config: { damping: 12, mass: 0.6 } });
	const value = interpolate(local, [6, 6 + countFrames], [from, to], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	// A tiny bump on the number while it is still counting.
	const counting = local >= 6 && local < 6 + countFrames;
	const bump = counting ? 1 + 0.04 * Math.abs(Math.sin(local * 1.3)) : 1;

	const h = 150;
	const w = width;
	const r = 32;
	const clip = `${uid}-card`;

	return (
		<svg
			width={1080}
			height={1920}
			viewBox="0 0 1080 1920"
			style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
		>
			<g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * pop}) translate(${-w / 2} ${-h / 2})`} opacity={Math.min(1, pop * 1.5)}>
				<clipPath id={clip}>
					<rect width={w} height={h} rx={r} />
				</clipPath>
				<rect width={w} height={h} rx={r} fill={UI.panel.base} />
				<g clipPath={`url(#${clip})`}>
					<rect y={h - 30} width={w} height={30} fill={UI.panel.shade} />
					<rect x={28} y={16} width={w * 0.45} height={14} rx={7} fill={UI.panel.highlight} />
				</g>
				<rect width={w} height={h} rx={r} fill="none" stroke={UI.ink} strokeWidth={OUTLINE.width} strokeLinejoin="round" />

				{/* Icon disc */}
				<g transform={`translate(${h / 2 + 4} ${h / 2})`}>
					<circle r={52} fill={UI.iconDisc.base} stroke={UI.ink} strokeWidth={OUTLINE.width} />
					<path d="M-52 0 A52 52 0 0 0 52 0 Z" fill={UI.iconDisc.shade} transform="translate(0 0)" opacity={0.9} />
					<circle r={52} fill="none" stroke={UI.ink} strokeWidth={OUTLINE.width} />
					<Icon icon={icon} />
				</g>

				{/* Label + number */}
				<text
					x={h + 24}
					y={56}
					fontFamily={UI.fontFamily}
					fontWeight={FONT.semibold}
					fontSize={36}
					fill="#FFFFFF"
					stroke={UI.ink}
					strokeWidth={9}
					strokeLinejoin="round"
					paintOrder="stroke"
					letterSpacing={1}
				>
					{label.toUpperCase()}
				</text>
				<g transform={`translate(${h + 24} 118) scale(${bump})`}>
					<text
						fontFamily={UI.fontFamily}
						fontWeight={FONT.bold}
						fontSize={70}
						fill={UI.statNumber}
						stroke={UI.ink}
						strokeWidth={14}
						strokeLinejoin="round"
						paintOrder="stroke"
					>
						{formatNumber(value)}
						{suffix}
					</text>
				</g>
			</g>
		</svg>
	);
};
