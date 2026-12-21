import { Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { DayTitle } from './DayTitle';
import { HUD_RECT, hudAt } from './episode/world';

/**
 * "HARI n" day titles (the official hand-drawn DayTitle, SCENE_STYLE §0.5) and the
 * red "SERVER DISERANG!" alert, inside HUD_RECT, which visual-check keeps clear
 * of faces. Pops in with a small overshoot, fades out.
 */
export const Hud = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const t = frame / fps;
	const h = hudAt(t);
	if (!h) return null;
	if (h.good && h.start !== undefined && h.end !== undefined) {
		// official hand-drawn "HARI n" (SCENE_STYLE §0.5), sized to sit inside HUD_RECT
		const startF = Math.ceil(h.start * fps);
		const len = Math.floor(h.end * fps) - startF;
		const hold = Math.max(0, len - 35);
		return (
			<Sequence from={startF} layout="none">
				<DayTitle text={h.text} hold={hold} x={530} y={250} size={240} />
			</Sequence>
		);
	}
	let k = 1;
	for (let d = 1; d <= 6; d++) {
		if (!hudAt(t - d / fps)) k = Math.min(k, (d - 0.5) / 6);
		if (!hudAt(t + d / fps)) k = Math.min(k, (d - 0.5) / 6);
	}
	const fade = k * k * (3 - 2 * k);
	const s = (0.85 + 0.15 * fade) * (1 + h.pulse * 0.08);
	const alert = !h.good;
	return (
		<div
			style={{
				position: 'absolute',
				left: HUD_RECT.x0,
				top: HUD_RECT.y0,
				width: HUD_RECT.x1 - HUD_RECT.x0,
				height: HUD_RECT.y1 - HUD_RECT.y0,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				opacity: fade,
				transform: `scale(${s}) rotate(${alert ? 0 : -3}deg)`,
				fontFamily: 'Fredoka',
				fontWeight: 700,
				fontSize: alert ? 84 : 150,
				letterSpacing: alert ? 2 : 6,
				color: alert ? '#ff3b3b' : '#ffd23f',
				WebkitTextStroke: alert ? '12px #1a0505' : '18px #1b1230',
				paintOrder: 'stroke fill',
				textShadow: alert ? '0 0 30px rgba(255,40,40,.8), 0 8px 14px rgba(0,0,0,.6)' : '0 10px 0 #1b1230, 0 14px 22px rgba(0,0,0,.55)',
				whiteSpace: 'nowrap',
			}}
		>
			{h.text}
		</div>
	);
};
