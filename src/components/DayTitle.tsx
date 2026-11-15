import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, UI } from '../style/tokens';

/**
 * DayTitle (scene style v2): big yellow display title such as "HARI 1",
 * popping in letter by letter, with a hand-drawn swoosh underline that draws
 * itself, then popping out. Screen layer (not moved by the camera).
 */
export type DayTitleProps = {
	text: string;
	/** Local frame the first letter appears. */
	at?: number;
	/** Frames the title stays fully visible before it pops out. */
	hold?: number;
	/** Center of the title in the 1080x1920 frame. */
	x?: number;
	y?: number;
	size?: number;
};

const YELLOW = '#FFD43B';

export const DayTitle = ({ text, at = 0, hold = 30, x = 540, y = 760, size = 230 }: DayTitleProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const letters = [...text];
	const perLetter = 2;
	const inEnd = letters.length * perLetter + 8;
	const outT = interpolate(f, [inEnd + hold, inEnd + hold + 7], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	if (outT <= 0) return null;
	// Approximate advance per character (Fredoka Bold), so narrow letters and spaces stay tight.
	const adv = (ch: string) => size * (ch === ' ' ? 0.3 : /[IJ1!l]/.test(ch) ? 0.42 : /[MW]/.test(ch) ? 0.8 : 0.64);
	const widths = letters.map(adv);
	const total = widths.reduce((a, b) => a + b, 0);
	const centers = widths.map((w, i) => -total / 2 + widths.slice(0, i).reduce((a, b) => a + b, 0) + w / 2);
	const line = interpolate(f, [letters.length * perLetter, inEnd + 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const swoosh = `M${-total / 2 - size * 0.1} ${size * 0.42} Q0 ${size * 0.28} ${total / 2 + size * 0.2} ${size * 0.36}`;
	const pathLen = total + size * 0.6;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
				<g transform={`translate(${x} ${y}) rotate(-4) scale(${outT})`}>
					{/* Swoosh underline: dark outline under a yellow stroke */}
					<path d={swoosh} fill="none" stroke={UI.ink} strokeWidth={size * 0.12} strokeLinecap="round" strokeDasharray={pathLen} strokeDashoffset={pathLen * (1 - line)} />
					<path d={swoosh} fill="none" stroke={YELLOW} strokeWidth={size * 0.06} strokeLinecap="round" strokeDasharray={pathLen} strokeDashoffset={pathLen * (1 - line)} />
					{letters.map((ch, i) => {
						const p = spring({ frame: f - i * perLetter, fps, config: { damping: 9, mass: 0.5, stiffness: 200 } });
						if (f - i * perLetter < 0) return null;
						const wobble = i % 2 === 0 ? -5 : 4;
						return (
							<g key={i} transform={`translate(${centers[i]} ${(1 - p) * -60}) rotate(${wobble}) scale(${0.3 + 0.7 * p})`}>
								<text
									y={size * 0.34 + 10}
									textAnchor="middle"
									fontFamily={UI.fontFamily}
									fontWeight={FONT.bold}
									fontSize={size}
									fill={UI.ink}
									stroke={UI.ink}
									strokeWidth={size * 0.16}
									strokeLinejoin="round"
									opacity={0.35}
								>
									{ch}
								</text>
								<text
									y={size * 0.34}
									textAnchor="middle"
									fontFamily={UI.fontFamily}
									fontWeight={FONT.bold}
									fontSize={size}
									fill={YELLOW}
									stroke={UI.ink}
									strokeWidth={size * 0.16}
									strokeLinejoin="round"
									paintOrder="stroke"
								>
									{ch}
								</text>
							</g>
						);
					})}
				</g>
			</svg>
		</AbsoluteFill>
	);
};
