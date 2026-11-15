import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, UI } from '../style/tokens';

/**
 * ComicText (SCENE_STYLE.md §0.7): onomatopoeia such as "BRAK!", "TING!",
 * "KLIK!". Slanted display text with a thick dark outline and a white
 * starburst behind it; pops in, jitters, fades after `life` frames.
 * Draw inside an SVG in frame coordinates (e.g. a full-frame overlay).
 */
export type ComicTextProps = {
	text: string;
	x: number;
	y: number;
	/** Local frame it appears (usually the matching SFX frame). */
	at: number;
	life?: number;
	size?: number;
	color?: string;
	rotate?: number;
	burst?: boolean;
};

const starPath = (r1: number, r2: number, n = 10) =>
	`${Array.from({ length: n * 2 }, (_, i) => {
		const r = i % 2 === 0 ? r1 : r2;
		const a = (i / (n * 2)) * Math.PI * 2;
		return `${i === 0 ? 'M' : 'L'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r * 0.62).toFixed(1)}`;
	}).join(' ')} Z`;

export const ComicText = ({ text, x, y, at, life = 22, size = 110, color = '#FFD43B', rotate = -8, burst = true }: ComicTextProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0 || f >= life) return null;
	const pop = spring({ frame: f, fps, config: { damping: 8, mass: 0.45, stiffness: 220 } });
	const fade = f > life - 5 ? (life - f) / 5 : 1;
	const jitter = f < 8 ? Math.sin(f * 2.3) * 3 : 0;
	const w = text.length * size * 0.62;
	return (
		<g transform={`translate(${x + jitter} ${y}) rotate(${rotate}) scale(${0.4 + 0.6 * pop})`} opacity={fade}>
			{burst ? <path d={starPath(w * 0.66, w * 0.46)} fill="#FFFFFF" stroke={UI.ink} strokeWidth={6} strokeLinejoin="round" /> : null}
			<g transform="skewX(-10)">
				<text
					y={size * 0.35}
					textAnchor="middle"
					fontFamily={UI.fontFamily}
					fontWeight={FONT.bold}
					fontSize={size}
					fill={color}
					stroke={UI.ink}
					strokeWidth={size * 0.15}
					strokeLinejoin="round"
					paintOrder="stroke"
				>
					{text}
				</text>
			</g>
		</g>
	);
};
