import { useCurrentFrame, useVideoConfig } from 'remotion';
import { HUD_RECT, hudAt } from './episode/world';

/**
 * Game-style counter at the top ("DITEMUKAN 0/5", later "1/1"), inside HUD_RECT,
 * which visual-check keeps clear of faces. Fades in/out, pulses on the beat.
 */
export const Hud = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const t = frame / fps;
	const h = hudAt(t);
	if (!h) return null;
	let k = 1;
	for (let d = 1; d <= 8; d++) {
		if (!hudAt(t - d / fps)) k = Math.min(k, (d - 0.5) / 8);
		if (!hudAt(t + d / fps)) k = Math.min(k, (d - 0.5) / 8);
	}
	const fade = k * k * (3 - 2 * k);
	const s = 1 + h.pulse * 0.12;
	const w = HUD_RECT.x1 - HUD_RECT.x0;
	const col = h.good ? '#2bd46b' : '#ff3b3b';
	return (
		<div
			style={{
				position: 'absolute',
				left: HUD_RECT.x0,
				top: HUD_RECT.y0 + 30,
				width: w,
				height: 120,
				opacity: fade,
				transform: `scale(${s * (0.9 + 0.1 * fade)})`,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				borderRadius: 60,
				background: 'rgba(12,14,24,.78)',
				border: `6px solid ${col}`,
				boxShadow: `0 0 ${18 + h.pulse * 40}px ${col}, 0 8px 18px rgba(0,0,0,.5)`,
				fontFamily: 'Fredoka',
				fontWeight: 700,
				fontSize: 58,
				color: '#fff',
				letterSpacing: 2,
				WebkitTextStroke: '6px #000',
				paintOrder: 'stroke fill',
			}}
		>
			<span>{h.text.replace(/\d+\/\d+$/, '')}</span>
			<span style={{ color: col, marginLeft: 14 }}>{h.text.match(/\d+\/\d+$/)?.[0]}</span>
		</div>
	);
};
