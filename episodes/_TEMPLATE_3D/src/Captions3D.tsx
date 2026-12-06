import { useCurrentFrame, useVideoConfig } from 'remotion';
import captions from './generated/captions.json';

/**
 * Captions of the 3D style (STYLE_3D.md §6, owner decision 2026-12-06): at the
 * bottom like film subtitles, just above the YouTube Shorts overlay
 * (top of text y 1500), one word at a time, white with a thick black outline.
 */
export const Captions3D = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const t = frame / fps;
	const c = (captions as { from: number; to: number; text: string }[]).find((x) => t >= x.from && t < x.to);
	if (!c) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 1500,
				textAlign: 'center',
				fontFamily: 'Fredoka',
				fontWeight: 700,
				fontSize: 90,
				WebkitTextStroke: '12px #000',
				paintOrder: 'stroke fill',
				color: '#fff',
				textShadow: '0 6px 10px rgba(0,0,0,.6)',
			}}
		>
			{c.text}
		</div>
	);
};
