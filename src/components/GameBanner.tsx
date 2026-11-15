import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, UI } from '../style/tokens';
import { ComicFx } from './ComicFx';

/**
 * GameBanner (SCENE_STYLE.md §0.8): game-style achievement / penalty panel,
 * e.g. "PUSH-UP 0/100", "KABUR GAGAL 1", "NILAI AYAH: 45". Rounded panel with
 * a dark outline, one hard cel shadow, an icon disc on the left, a small label
 * and a big value; pops in with a little sparkle. Screen layer.
 */
export type GameBannerTone = 'good' | 'bad' | 'neutral';

export type GameBannerProps = {
	label: string;
	/** Fixed value text, or a number counted from `from` to `to`. */
	value?: string;
	from?: number;
	to?: number;
	countFrames?: number;
	suffix?: string;
	tone?: GameBannerTone;
	icon?: 'star' | 'cross' | 'check' | 'bolt';
	at?: number;
	x?: number;
	y?: number;
	width?: number;
};

const TONES: Record<GameBannerTone, { base: string; shade: string; highlight: string }> = {
	good: { base: '#1F9E4A', shade: '#157A37', highlight: '#4CC774' },
	bad: { base: '#D7343F', shade: '#A82230', highlight: '#EE6670' },
	neutral: UI.panel,
};

const Icon = ({ icon }: { icon: NonNullable<GameBannerProps['icon']> }) => {
	const ink = UI.ink;
	switch (icon) {
		case 'star':
			return <path d="M0 -26 L8 -8 L27 -6 L12 6 L17 25 L0 15 L-17 25 L-12 6 L-27 -6 L-8 -8 Z" fill="#FFD43B" stroke={ink} strokeWidth={5} strokeLinejoin="round" />;
		case 'cross':
			return <path d="M-16 -16 L16 16 M16 -16 L-16 16" stroke="#D7343F" strokeWidth={11} strokeLinecap="round" />;
		case 'check':
			return <path d="M-18 0 L-5 13 L19 -13" fill="none" stroke="#1F9E4A" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />;
		case 'bolt':
			return <path d="M6 -26 L-14 4 L-2 4 L-8 26 L14 -6 L2 -6 Z" fill="#FFD43B" stroke={ink} strokeWidth={5} strokeLinejoin="round" />;
	}
};

export const GameBanner = ({
	label,
	value,
	from = 0,
	to,
	countFrames = 30,
	suffix = '',
	tone = 'neutral',
	icon = 'star',
	at = 0,
	x = 540,
	y = 330,
	width = 640,
}: GameBannerProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 11, mass: 0.6 } });
	const c = TONES[tone];
	const h = 170;
	const num =
		to !== undefined
			? Math.round(interpolate(f, [6, 6 + countFrames], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))
			: undefined;
	const shown = value ?? `${num ?? ''}${suffix}`;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
				<g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * pop})`}>
					<rect x={-width / 2} y={-h / 2} width={width} height={h} rx={34} fill={c.base} />
					<rect x={-width / 2 + 4} y={h / 2 - 40} width={width - 8} height={36} fill={c.shade} />
					<rect x={-width / 2 + 30} y={-h / 2 + 16} width={160} height={14} rx={7} fill={c.highlight} />
					<rect x={-width / 2} y={-h / 2} width={width} height={h} rx={34} fill="none" stroke={UI.ink} strokeWidth={8} />
					<g transform={`translate(${-width / 2 + 95} 0)`}>
						<circle r={58} fill={UI.iconDisc.base} stroke={UI.ink} strokeWidth={8} />
						<path d="M-50 0 A50 50 0 0 0 50 0 Z" fill={UI.iconDisc.shade} />
						<circle r={58} fill="none" stroke={UI.ink} strokeWidth={8} />
						<Icon icon={icon} />
					</g>
					<text x={-width / 2 + 180} y={-14} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={38} fill="#FFFFFF" stroke={UI.ink} strokeWidth={8} strokeLinejoin="round" paintOrder="stroke">
						{label}
					</text>
					<text x={-width / 2 + 180} y={58} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={76} fill={UI.statNumber} stroke={UI.ink} strokeWidth={14} strokeLinejoin="round" paintOrder="stroke">
						{shown}
					</text>
				</g>
				{f < 24 ? <ComicFx kind="sparkle" x={x} y={y} size={300} at={at} seed={7} /> : null}
			</svg>
		</AbsoluteFill>
	);
};
