import { useId } from 'react';
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
const FONT = { bold: 700 };
const UI = { ink: '#0F121C', fontFamily: 'Fredoka' };

/**
 * DayTitle (SCENE_STYLE.md §0.5): the official day-title format, e.g. "HARI 1",
 * "HARI 2", … Owner-approved reference: references/style/day-title-format.png
 * (local only). Episode-local copy of src/components/DayTitle.tsx (same look).
 *
 * Look: hand-drawn marker lettering — chunky yellow letters with a thick dark
 * outline, each letter a bit tilted, raised or bigger than the next, edges
 * slightly wobbly (seeded SVG displacement, identical on every render), one
 * hard cel shadow at the bottom of the letters (bible §3). Under the word a
 * thin hand-drawn yellow underline with a dark outline sweeps from the left,
 * past the last letter, and ends in a small upward curl.
 *
 * Motion: letters pop in one by one, the underline draws itself left → right,
 * the title holds, then pops out. Screen layer (not moved by the camera).
 */
export type DayTitleProps = {
	/** Title text. Use dayTitleText(n) for "HARI n". */
	text: string;
	/** Local frame the first letter appears. */
	at?: number;
	/** Frames the title stays fully visible before it pops out. */
	hold?: number;
	/** Center of the title in the 1080x1920 frame. */
	x?: number;
	y?: number;
	/** Letter height in px. */
	size?: number;
	/** Seed for the hand-drawn jitter (keep the default for a consistent look). */
	seed?: number;
};

/** Standard day-title text: "HARI 1", "HARI 2", … */
export const dayTitleText = (day: number) => `HARI ${day}`;

const YELLOW = '#FFD43B';
const YELLOW_SHADE = '#F2B705';
const INK = UI.ink;

/** Approximate advance per character (Fredoka Bold), so narrow letters and spaces stay tight. */
const advance = (ch: string, size: number) =>
	size * (ch === ' ' ? 0.32 : /[IJ1!l]/.test(ch) ? 0.46 : /[MW]/.test(ch) ? 0.84 : 0.68);

export const DayTitle = ({ text, at = 0, hold = 30, x = 540, y = 760, size = 250, seed = 6 }: DayTitleProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
	const f = frame - at;
	if (f < 0) return null;

	const letters = [...text];
	const perLetter = 3;
	const lettersIn = letters.length * perLetter;
	const lineStart = lettersIn - 2;
	const lineEnd = lineStart + 10;
	const outStart = lineEnd + hold;
	const out = interpolate(f, [outStart, outStart + 7], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	if (out <= 0) return null;

	const widths = letters.map((ch) => advance(ch, size));
	const total = widths.reduce((a, b) => a + b, 0);
	const centers = widths.map((w, i) => -total / 2 + widths.slice(0, i).reduce((a, b) => a + b, 0) + w / 2);

	// Hand-drawn underline: starts left of the word, sags under it, runs past the
	// last letter and ends in a small upward curl.
	const L = -total / 2 - size * 0.12;
	const R = total / 2 + size * 0.42;
	const base = size * 0.5;
	const underline = [
		`M${L} ${base + size * 0.06}`,
		`C${L + total * 0.3} ${base - size * 0.02} ${R - total * 0.45} ${base + size * 0.04} ${R - size * 0.18} ${base - size * 0.02}`,
		`Q${R} ${base - size * 0.06} ${R - size * 0.06} ${base - size * 0.17}`,
	].join(' ');
	const lineLen = R - L + size * 0.6;
	const line = interpolate(f, [lineStart, lineEnd], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

	const textProps = {
		textAnchor: 'middle' as const,
		fontFamily: UI.fontFamily,
		fontWeight: FONT.bold,
		fontSize: size,
	};

	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
				<defs>
					{/* Seeded wobble for marker-like edges (same result on every render). */}
					<filter id={`${uid}-rough`} x="-20%" y="-20%" width="140%" height="140%">
						<feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves={2} seed={seed} result="noise" />
						<feDisplacementMap in="SourceGraphic" in2="noise" scale={size * 0.045} xChannelSelector="R" yChannelSelector="G" />
					</filter>
					<filter id={`${uid}-rough-line`} x="-10%" y="-60%" width="120%" height="220%">
						<feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={1} seed={seed + 3} result="noise" />
						<feDisplacementMap in="SourceGraphic" in2="noise" scale={size * 0.03} xChannelSelector="R" yChannelSelector="G" />
					</filter>
				</defs>
				<g transform={`translate(${x} ${y}) rotate(-3) scale(${out})`}>
					{/* Underline: dark outline under a thin yellow stroke, drawn left → right */}
					<g filter={`url(#${uid}-rough-line)`}>
						<path d={underline} fill="none" stroke={INK} strokeWidth={size * 0.085} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={lineLen} strokeDashoffset={lineLen * (1 - line)} />
						<path d={underline} fill="none" stroke={YELLOW} strokeWidth={size * 0.038} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={lineLen} strokeDashoffset={lineLen * (1 - line)} />
					</g>
					{letters.map((ch, i) => {
						if (ch === ' ') return null;
						const lf = f - i * perLetter;
						if (lf < 0) return null;
						const p = spring({ frame: lf, fps, config: { damping: 8, mass: 0.5, stiffness: 210 } });
						// Hand-drawn irregularity per letter (seeded): tilt, baseline, size.
						const tilt = (random(`day-r-${seed}-${i}`) - 0.5) * 16;
						const lift = (random(`day-y-${seed}-${i}`) - 0.5) * size * 0.1;
						const grow = 0.94 + random(`day-s-${seed}-${i}`) * 0.14;
						const clipId = `${uid}-clip-${i}`;
						const glyphY = size * 0.35;
						return (
							<g
								key={i}
								transform={`translate(${centers[i]} ${lift + (1 - p) * -size * 0.3}) rotate(${tilt}) scale(${(0.3 + 0.7 * p) * grow})`}
								filter={`url(#${uid}-rough)`}
							>
								<clipPath id={clipId}>
									<text {...textProps} y={glyphY}>
										{ch}
									</text>
								</clipPath>
								{/* Soft drop shadow */}
								<text {...textProps} y={glyphY + size * 0.05} fill={INK} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round" opacity={0.3}>
									{ch}
								</text>
								{/* Thick dark outline */}
								<text {...textProps} y={glyphY} fill={INK} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round">
									{ch}
								</text>
								{/* Yellow fill */}
								<text {...textProps} y={glyphY} fill={YELLOW}>
									{ch}
								</text>
								{/* One hard cel shadow on the lower part of the letter */}
								<rect x={-size} y={glyphY - size * 0.2} width={size * 2} height={size} fill={YELLOW_SHADE} clipPath={`url(#${clipId})`} />
							</g>
						);
					})}
				</g>
			</svg>
		</AbsoluteFill>
	);
};
