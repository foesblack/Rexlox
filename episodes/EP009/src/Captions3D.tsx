import { useCurrentFrame, useVideoConfig } from 'remotion';
import captions from './generated/captions.json';

/**
 * Captions of the 3D style (STYLE_3D.md §6): one word (max 2) at a time,
 * plain white Fredoka with a soft dark shadow, centred, top of text at y 1400.
 * Built from public/narasi.srt by scripts/validate.mjs.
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
				top: 1400,
				textAlign: 'center',
				fontFamily: 'Fredoka',
				fontWeight: 600,
				fontSize: 93,
				color: '#fff',
				textShadow: '0 4px 10px rgba(0,0,0,.75), 0 0 3px rgba(0,0,0,.9)',
			}}
		>
			{c.text}
		</div>
	);
};
