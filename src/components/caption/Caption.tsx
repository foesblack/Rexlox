import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, UI } from '../../style/tokens';
import { timeWords, tokenizeCaption, type CaptionWord, type SrtCue } from './srt';

export type CaptionProps = {
	cues: SrtCue[];
	/** 'word' = one word at a time (default); 'cue' = the whole cue (1–3 words). */
	mode?: 'word' | 'cue';
	/** Baseline y of the text in the 1080x1920 frame (default: lower center). */
	y?: number;
	/** Maximum font size in px; long words shrink to fit the frame width. */
	maxFontSize?: number;
	/** Outline thickness in px. */
	strokeWidth?: number;
	/** Font family (default: Fredoka, SCENE_STYLE.md §1). Load the font before use. */
	fontFamily?: string;
	/** Font weight (default: Bold 700). Use 400 for single-weight display fonts. */
	fontWeight?: number;
	/** Rough width of one character in em, used to fit long words (default 0.64). */
	emPerChar?: number;
};

const colorOf = (w: CaptionWord): string => {
	if (!w.color) return UI.caption.fill;
	if (w.color === 'accent') return UI.caption.accent;
	return (UI.caption.colors as Record<string, string>)[w.color] ?? UI.caption.accent;
};

/** Rough width of heavy display text (per character, in em) to fit the 1080 px frame. */
const EM_PER_CHAR = 0.64;
const SAFE_WIDTH = 940;

const fitSize = (text: string, max: number, em = EM_PER_CHAR) => Math.min(max, SAFE_WIDTH / (Math.max(1, text.length) * em));

/**
 * Big caption at the lower center: white text with a thick dark outline and a
 * small "pop" when a word appears. Words can be colored with {warna:kata}.
 */
export const Caption = ({
	cues,
	mode = 'word',
	y = 1700,
	maxFontSize = 150,
	strokeWidth = 22,
	fontFamily = UI.fontFamily,
	fontWeight = FONT.bold,
	emPerChar = EM_PER_CHAR,
}: CaptionProps) => {
	const frame = useCurrentFrame();
	const { fps, width } = useVideoConfig();

	let words: CaptionWord[] = [];
	let startFrame = 0;
	let key = '';
	if (mode === 'word') {
		const w = timeWords(cues, fps).find((t) => frame >= t.startFrame && frame < t.endFrame);
		if (w) {
			words = [w];
			startFrame = w.startFrame;
			key = `${w.cueIndex}-${w.startFrame}`;
		}
	} else {
		const cue = cues.find((c) => frame >= Math.round((c.startMs / 1000) * fps) && frame < Math.round((c.endMs / 1000) * fps));
		if (cue) {
			words = tokenizeCaption(cue.text);
			startFrame = Math.round((cue.startMs / 1000) * fps);
			key = `cue-${cue.index}`;
		}
	}
	if (words.length === 0) return null;

	const pop = spring({ frame: frame - startFrame, fps, config: { damping: 11, mass: 0.55, stiffness: 180 } });
	const scale = 0.55 + 0.45 * pop;
	const lift = (1 - Math.min(1, pop)) * 30;
	const text = words.map((w) => w.text).join(' ');
	const fontSize = fitSize(text, maxFontSize, emPerChar);

	const spans = (fill: boolean) =>
		words.map((w, i) => (
			<tspan key={i} fill={fill ? colorOf(w) : UI.ink}>
				{i > 0 ? ' ' : ''}
				{w.text}
			</tspan>
		));

	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={width} height={1920} viewBox={`0 0 ${width} 1920`} style={{ position: 'absolute', inset: 0 }}>
				<g key={key} transform={`translate(${width / 2} ${y + lift}) scale(${scale})`}>
					{/* Drop shadow (same dark ink), then outlined text with the stroke painted behind the fill */}
					<text
						y={10}
						textAnchor="middle"
						fontFamily={fontFamily}
						fontWeight={fontWeight}
						fontSize={fontSize}
						stroke={UI.ink}
						strokeWidth={strokeWidth}
						strokeLinejoin="round"
						fill={UI.ink}
						opacity={0.35}
					>
						{spans(false)}
					</text>
					<text
						textAnchor="middle"
						fontFamily={fontFamily}
						fontWeight={fontWeight}
						fontSize={fontSize}
						stroke={UI.caption.stroke}
						strokeWidth={strokeWidth}
						strokeLinejoin="round"
						paintOrder="stroke"
					>
						{spans(true)}
					</text>
				</g>
			</svg>
		</AbsoluteFill>
	);
};
