import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';
import { Overlay } from './Overlay';

/**
 * EP008 props, all drawn with code (flat vector, thick outline, one-step shade).
 * Use inside an SVG layer (world <Overlay> or screen <Overlay>).
 */

/** Rotating light rays behind something special (the button, a big win). `t` = frame. */
export const LightRays = ({ x, y, r = 520, t, color = '#FFF3A6', opacity = 0.55, count = 12 }: { x: number; y: number; r?: number; t: number; color?: string; opacity?: number; count?: number }) => (
	<g transform={`translate(${x} ${y}) rotate(${t * 0.8})`} opacity={opacity}>
		{Array.from({ length: count }, (_, i) => {
			const a = (i / count) * Math.PI * 2;
			const w = Math.PI / count / 1.6;
			return (
				<path
					key={i}
					d={`M0 0 L${Math.cos(a - w) * r} ${Math.sin(a - w) * r} L${Math.cos(a + w) * r} ${Math.sin(a + w) * r} Z`}
					fill={color}
				/>
			);
		})}
	</g>
);

/**
 * The mysterious red button: grey metal base with bolts, a big glossy red cap.
 * `pressed` 0..1 pushes the cap down; `glow` 0..1 adds a pulsing halo. (x, y) = bottom center of the base.
 */
export const RedButton = ({ x, y, s = 1, pressed = 0, glow = 0, t = 0 }: { x: number; y: number; s?: number; pressed?: number; glow?: number; t?: number }) => {
	const p = Math.max(0, Math.min(1, pressed));
	const pulse = 0.75 + 0.25 * Math.sin(t / 7);
	// Cap sits on the top plate (y −136); pressing squashes it down.
	const yb = -128;
	const hCap = 120 * (1 - 0.45 * p);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{glow > 0 ? (
				<>
					<ellipse cx={0} cy={-120} rx={330 * pulse} ry={250 * pulse} fill="#FF4B5C" opacity={0.16 * glow} />
					<ellipse cx={0} cy={-120} rx={240 * pulse} ry={180 * pulse} fill="#FFD43B" opacity={0.22 * glow} />
				</>
			) : null}
			{/* Shadow */}
			<ellipse cx={0} cy={6} rx={250} ry={40} fill="#000000" opacity={0.18} />
			{/* Base */}
			<path d="M-230 0 L-190 -110 L190 -110 L230 0 Z" fill="#9AA6B8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<path d="M-230 0 L-215 -40 L215 -40 L230 0 Z" fill="#6E7888" />
			<rect x={-200} y={-136} width={400} height={34} rx={14} fill="#C4CCD8" stroke={INK} strokeWidth={8} />
			{[-150, -50, 50, 150].map((bx) => (
				<circle key={bx} cx={bx} cy={-68} r={11} fill="#DCE3EC" stroke={INK} strokeWidth={5} />
			))}
			{/* Cap */}
			<path d={`M-150 ${yb} Q-150 ${yb - hCap * 0.92} 0 ${yb - hCap} Q150 ${yb - hCap * 0.92} 150 ${yb} Z`} fill="#E63946" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<path d={`M-146 ${yb - 4} Q0 ${yb + 22} 146 ${yb - 4} L146 ${yb - 26} Q0 ${yb} -146 ${yb - 26} Z`} fill="#B0202C" />
			<ellipse cx={-60} cy={yb - hCap * 0.62} rx={46} ry={18 * (1 - 0.3 * p)} fill="#FFFFFF" opacity={0.7} transform={`rotate(-14 -60 ${yb - hCap * 0.62})`} />
		</g>
	);
};

/** Pressed amount for a button hit at local frame `hit` (fast down, eased release). */
export const buttonPress = (frame: number, hits: number[]) => {
	let v = 0;
	for (const h of hits) {
		const d = frame - h;
		if (d >= -2 && d < 0) v = Math.max(v, (d + 2) / 2);
		else if (d >= 0 && d < 10) v = Math.max(v, 1 - (d / 10) ** 2);
	}
	return v;
};

/**
 * Mysterious system notification (screen layer): dark game-UI window with a
 * red header + bell, title and lines popping in. `lines` appear one by one at their `at`.
 */
export const NotificationPopup = ({
	at = 0,
	title = 'NOTIFIKASI',
	lines,
	y = 640,
	width = 900,
	shake = 0,
}: {
	at?: number;
	title?: string;
	lines: { text: string; at: number; color?: string; size?: number }[];
	y?: number;
	width?: number;
	shake?: number;
}) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 12, mass: 0.6, stiffness: 160 } });
	const h = 150 + lines.reduce((sum, l) => sum + (l.size ?? 64) * 1.25, 0) + 60;
	const sx = shake ? Math.sin(frame * 1.9) * shake : 0;
	const bell = Math.sin(f / 2.5) * 14 * Math.max(0, 1 - f / 30);
	return (
		<Overlay>
			<g transform={`translate(${540 + sx} ${y}) scale(${0.4 + 0.6 * pop})`} opacity={Math.min(1, f / 4)}>
				<rect x={-width / 2 + 10} y={14} width={width} height={h} rx={34} fill="#000000" opacity={0.25} />
				<rect x={-width / 2} y={0} width={width} height={h} rx={34} fill="rgba(15, 18, 28, 0.94)" stroke={INK} strokeWidth={8} />
				<path d={`M${-width / 2} 34 Q${-width / 2} 0 ${-width / 2 + 34} 0 H${width / 2 - 34} Q${width / 2} 0 ${width / 2} 34 V120 H${-width / 2} Z`} fill="#E63946" stroke={INK} strokeWidth={8} />
				<g transform={`translate(${-width / 2 + 80} 60) rotate(${bell})`}>
					<path d="M-26 18 Q-26 -30 0 -32 Q26 -30 26 18 L34 26 H-34 Z" fill="#FFD43B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					<circle cx={0} cy={34} r={9} fill="#FFD43B" stroke={INK} strokeWidth={5} />
				</g>
				<text x={-width / 2 + 140} y={80} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={52} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">
					{title}
				</text>
				{(() => {
					let cy = 120 + 30;
					return lines.map((l, i) => {
						const size = l.size ?? 64;
						cy += size * 1.25;
						const lf = frame - at - l.at;
						if (lf < 0) return null;
						const lp = spring({ frame: lf, fps, config: { damping: 11, mass: 0.5 } });
						return (
							<text
								key={i}
								x={0}
								y={cy - size * 0.25}
								textAnchor="middle"
								fontFamily={UI.fontFamily}
								fontWeight={FONT.bold}
								fontSize={size}
								fill={l.color ?? '#FFFFFF'}
								stroke={INK}
								strokeWidth={size * 0.14}
								paintOrder="stroke"
								transform={`translate(0 ${(1 - lp) * 30})`}
								opacity={Math.min(1, lf / 4)}
							>
								{l.text}
							</text>
						);
					});
				})()}
			</g>
		</Overlay>
	);
};

/** Sticker tag (e.g. "1x PENCET GRATIS") that pops in at `at`, wobbling softly. */
export const StickerTag = ({ x, y, at = 0, text, sub, color = '#5EEA6A', rotate = -8 }: { x: number; y: number; at?: number; text: string; sub?: string; color?: string; rotate?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 9, mass: 0.5 } });
	const wob = Math.sin(f / 10) * 2;
	const w = 90 + text.length * 34;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rotate + wob}) scale(${pop})`}>
			<rect x={-w / 2} y={-70} width={w} height={sub ? 160 : 120} rx={28} fill={color} stroke={INK} strokeWidth={8} />
			<text x={0} y={10} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={62} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke">
				{text}
			</text>
			{sub ? (
				<text x={0} y={66} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={38} fill={INK}>
					{sub}
				</text>
			) : null}
		</g>
	);
};

/** An empty shopping cart with a "0" price tag (bought nothing). */
export const EmptyCart = ({ x, y, s = 1, t = 0 }: { x: number; y: number; s?: number; t?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t / 14) * 2})`}>
		<path d="M-170 -230 L-130 -230 L-90 -40 L130 -40 L160 -170 L-110 -170" fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
		<path d="M-110 -170 L160 -170 L130 -40 L-90 -40 Z" fill="#DCE3EC" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		{[-60, 0, 60].map((gx) => (
			<line key={gx} x1={gx} y1={-165} x2={gx - 6} y2={-45} stroke="#9AA6B8" strokeWidth={6} />
		))}
		<circle cx={-60} cy={0} r={26} fill="#2B2238" stroke={INK} strokeWidth={7} />
		<circle cx={100} cy={0} r={26} fill="#2B2238" stroke={INK} strokeWidth={7} />
		<g transform="translate(150 -230) rotate(12)">
			<rect x={-50} y={-34} width={110} height={68} rx={12} fill="#FFF6C9" stroke={INK} strokeWidth={6} />
			<text x={5} y={20} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={50} fill="#E63946">
				0
			</text>
		</g>
	</g>
);

/** Eased screen flash (white) at local frame `at`. */
export const Flash = ({ at, life = 10, color = '#FFFFFF' }: { at: number; life?: number; color?: string }) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame - at, [0, 2, life], [0, 0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	if (o <= 0) return null;
	return (
		<Overlay>
			<rect x={0} y={0} width={1080} height={1920} fill={color} opacity={o} />
		</Overlay>
	);
};
