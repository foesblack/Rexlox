import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { HUD_FLASH, hudLevel } from './scene';

/** Game-style status panel (top centre), like a level-up HUD. Faces stay below y≈420. */
export const UjiHud = () => {
	const f = useCurrentFrame();
	const { fps } = useVideoConfig();
	const t = f / fps;
	const show = interpolate(t, [HUD_FLASH - 0.05, HUD_FLASH + 0.15, HUD_FLASH + 1.0, HUD_FLASH + 1.2], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	if (show <= 0) return null;
	const lv = hudLevel(t);
	const pop = interpolate(t, [HUD_FLASH, HUD_FLASH + 0.12, HUD_FLASH + 0.35], [1, 1.35, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const glitch = null;
	const gold = lv > 1;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<div style={{ position: 'absolute', left: 540, top: 150, transform: `translate(-50%,0) scale(${(0.9 + 0.1 * show) * pop})`, opacity: show, fontFamily: 'Fredoka', textAlign: 'center' }}>
				<div style={{ background: 'rgba(28,32,40,.92)', borderBottom: `6px solid ${gold ? '#e8b64a' : '#4fc3e8'}`, borderRadius: 6, padding: '10px 44px 14px', boxShadow: '0 8px 16px rgba(0,0,0,.45)' }}>
					<div style={{ fontSize: 34, fontWeight: 600, letterSpacing: 6, color: gold ? '#ffe9a0' : '#9fe6ff' }}>STATUS</div>
					<div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1, color: '#fff' }}>LEVEL {glitch ?? lv}</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};
