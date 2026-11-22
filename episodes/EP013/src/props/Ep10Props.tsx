import type { ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';
import { Overlay } from './Overlay';

/**
 * EP010 props: the blink → Robux mechanic and the point-of-view effects.
 * All flat vector, thick outline, code-drawn.
 */

const LILITA = '"Lilita One", "Fredoka", sans-serif';

/**
 * "+1 R$" popping out at every blink frame (screen layer), rising and
 * fading. (x, y) = spawn point (near the eyes); later ones spread a little.
 */
export const PlusOnes = ({ at, x = 760, y = 620, life = 18, size = 70 }: { at: number[]; x?: number; y?: number; life?: number; size?: number }) => {
	const frame = useCurrentFrame();
	return (
		<Overlay>
			{at.map((t, i) => {
				const f = frame - t;
				if (f < 0 || f > life) return null;
				const p = f / life;
				const dx = ((i * 73) % 160) - 80;
				const o = Math.min(1, f / 3) * (1 - Math.max(0, p - 0.6) / 0.4);
				const s = 0.6 + 0.4 * Math.min(1, f / 4);
				return (
					<g key={`${t}-${i}`} transform={`translate(${x + dx * p} ${y - p * 160}) scale(${s})`} opacity={o}>
						<text textAnchor="middle" fontFamily={LILITA} fontSize={size} fill="#5EEA6A" stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke">
							+1 R$
						</text>
					</g>
				);
			})}
		</Overlay>
	);
};

/**
 * Point-of-view eyelids (screen layer): dark lids close from top and bottom
 * around each blink frame (smooth), like seeing through Rexlox's eyes.
 */
export const EyelidPOV = ({ at, dur = 6 }: { at: number[]; dur?: number }) => {
	const frame = useCurrentFrame();
	let c = 0;
	for (const t of at) {
		const p = (frame - (t - dur / 2)) / dur;
		if (p > 0 && p < 1) c = Math.max(c, Math.sin(Math.PI * p));
	}
	if (c <= 0) return null;
	const h = 960 * c;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<path d={`M0 0 H1080 V${h - 60} Q540 ${h + 60} 0 ${h - 60} Z`} fill="#1E1A26" />
				<path d={`M0 1920 H1080 V${1920 - h + 60} Q540 ${1920 - h - 60} 0 ${1920 - h + 60} Z`} fill="#1E1A26" />
			</svg>
		</AbsoluteFill>
	);
};

/** Blurs whatever is inside (world layer): the point of view of eyes that never stop blinking. */
export const Blurred = ({ px, children }: { px: number; children: ReactNode }) => (
	<div style={{ position: 'absolute', inset: 0, filter: px > 0.05 ? `blur(${px}px)` : undefined }}>{children}</div>
);

/**
 * The mysterious confirmation screen (screen layer, hologram window). Its
 * text is ALWAYS unreadable (blurred bars) — there is no price anywhere on
 * it. Only the YA / TIDAK buttons, and only while `buttons` > 0, are legible.
 * `pressed` 0..1 presses YA; `closing` 0..1 shrinks the window away.
 */
export const ConfirmScreen = ({ at = 0, buttons = 0, pressed = 0, closing = 0, blur = 6, y = 760, scale = 1 }: { at?: number; buttons?: number; pressed?: number; closing?: number; blur?: number; y?: number; scale?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0 || closing >= 1) return null;
	const pop = spring({ frame: f, fps, config: { damping: 12, mass: 0.6 } });
	const s = (0.4 + 0.6 * pop) * (1 - closing) * scale;
	const glow = 0.6 + 0.4 * Math.sin(f / 6);
	// The buttons are only legible while `buttons` is up ("sesaat"); otherwise they are as unreadable as the text.
	const btnBlur = interpolate(buttons, [0, 1], [Math.max(12, blur * 2), 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<defs>
					<filter id="ep10-text-blur" x="-20%" y="-50%" width="140%" height="200%">
						<feGaussianBlur stdDeviation={blur} />
					</filter>
					<filter id="ep10-btn-blur" x="-20%" y="-50%" width="140%" height="200%">
						<feGaussianBlur stdDeviation={btnBlur} />
					</filter>
				</defs>
				<g transform={`translate(540 ${y}) scale(${s})`} opacity={Math.min(1, f / 4)}>
					<rect x={-420} y={-330} width={840} height={660} rx={40} fill="#7FDCD6" opacity={0.18 * glow} />
					<rect x={-390} y={-300} width={780} height={600} rx={34} fill="rgba(15, 18, 28, 0.92)" stroke="#7FDCD6" strokeWidth={8} />
					<rect x={-390} y={-300} width={780} height={100} rx={34} fill="#2865E8" />
					{/* Unreadable text: blurred bars only (never a price) */}
					<g filter="url(#ep10-text-blur)">
						{[[-300, -250, 420], [-300, -120, 600], [-300, -60, 520], [-300, 0, 580], [-300, 60, 300]].map(([x, y, w], i) => (
							<rect key={i} x={x} y={y} width={w} height={i === 0 ? 34 : 26} rx={12} fill={i === 0 ? '#FFFFFF' : '#DCE3EC'} />
						))}
					</g>
					{/* Buttons YA / TIDAK */}
					<g filter="url(#ep10-btn-blur)">
						<g transform={`translate(-170 190) scale(${1 - 0.12 * pressed})`}>
							<rect x={-150} y={-60} width={300} height={120} rx={28} fill={pressed > 0 ? '#3FBF4F' : '#5EEA6A'} stroke={INK} strokeWidth={8} />
							<text x={0} y={26} textAnchor="middle" fontFamily={LILITA} fontSize={78} fill={INK}>
								YA
							</text>
						</g>
						<g transform="translate(170 190)">
							<rect x={-150} y={-60} width={300} height={120} rx={28} fill="#E63946" stroke={INK} strokeWidth={8} />
							<text x={0} y={26} textAnchor="middle" fontFamily={LILITA} fontSize={66} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">
								TIDAK
							</text>
						</g>
					</g>
				</g>
			</svg>
		</AbsoluteFill>
	);
};

/** Eased 0→1 helper for props. */
export const ease01 = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** A big winking-eye badge for the CTA ("1 KEDIPAN GRATIS"). Centered at (x, y). */
export const WinkBadge = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => {
	const f = useCurrentFrame();
	// Smooth wink every second (no snapping, SCENE_STYLE.md §0.13).
	const wink = Math.max(0, (Math.sin((f / 30) * Math.PI * 2) - 0.6) / 0.4);
	return (
		<g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f / 14) * 4})`}>
			<circle r={110} fill="#FFD43B" stroke={INK} strokeWidth={8} />
			<ellipse cx={-40} cy={-20} rx={22} ry={28 - 24 * wink} fill={INK} />
			<path d="M20 -20 Q40 -40 60 -20" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
			<path d="M-50 40 Q0 80 50 40" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
			<text x={0} y={150} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={40} fill="#5EEA6A" stroke={INK} strokeWidth={6} paintOrder="stroke">
				+1 R$
			</text>
		</g>
	);
};
