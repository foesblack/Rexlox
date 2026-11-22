import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';
import { CoinIcon } from './Effects';
import { Overlay } from './Overlay';

/** Thousands separator with dots (Indonesian), deterministic. */
export const formatRupiahStyle = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Robux counter (screen layer, game-HUD style): dark pill with a gold coin
 * (own design, not the platform icon), the number counting from `from` to
 * `to` between `at` and `at + countFrames`, and a "ROBUX" label. Bumps when
 * the number changes.
 */
export const RobuxCounter = ({
	from,
	to,
	at = 0,
	countFrames = 30,
	x = 540,
	y = 300,
	scale = 1,
	danger = false,
}: {
	from: number;
	to: number;
	at?: number;
	countFrames?: number;
	x?: number;
	y?: number;
	scale?: number;
	/** Red number (losing Robux, EP008). */
	danger?: boolean;
}) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	const value = interpolate(f, [0, countFrames], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const counting = f >= 0 && f <= countFrames;
	const pop = spring({ frame: Math.max(0, f), fps, config: { damping: 10, mass: 0.5 } });
	const bump = counting ? 1 + 0.05 * Math.sin(f * 1.6) : 1;
	const text = formatRupiahStyle(value);
	const w = 230 + text.length * 44;
	return (
		<Overlay>
			<g transform={`translate(${x} ${y}) scale(${scale * bump * (f < 0 ? 1 : 0.85 + 0.15 * pop)})`}>
				<rect x={-w / 2} y={-62} width={w} height={124} rx={62} fill="rgba(15, 18, 28, 0.82)" stroke={INK} strokeWidth={6} />
				<CoinIcon x={-w / 2 + 66} y={0} r={42} spin={counting ? Math.cos(f / 3) : 1} />
				<text x={-w / 2 + 128} y={26} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={76} fill={danger ? '#FF4B5C' : UI.statNumber} stroke={INK} strokeWidth={10} paintOrder="stroke">
					{text}
				</text>
				<text x={w / 2 - 30} y={-34} textAnchor="end" fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={30} fill="#FFFFFF">
					ROBUX
				</text>
			</g>
		</Overlay>
	);
};

/** "TERJUAL!" rubber stamp that slams onto a building (frame coordinates, inside an SVG). */
export const SoldStamp = ({ x, y, at, text = 'TERJUAL!', rotate = -12 }: { x: number; y: number; at: number; text?: string; rotate?: number }) => {
	const frame = useCurrentFrame();
	const f = frame - at;
	if (f < 0) return null;
	const sc = interpolate(f, [0, 5, 8], [2.6, 0.92, 1], { extrapolateRight: 'clamp' });
	const w = text.length * 52 + 60;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${sc})`} opacity={Math.min(1, f / 3 + 0.3)}>
			<rect x={-w / 2} y={-62} width={w} height={124} rx={18} fill="rgba(255,255,255,0.85)" stroke="#D7343F" strokeWidth={14} />
			<text y={30} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={86} fill="#D7343F">
				{text}
			</text>
		</g>
	);
};

/** Small REXLOX watermark (shown only in a few shots). Screen layer. */
export const Watermark = ({ opacity = 0.85 }: { opacity?: number }) => (
	<AbsoluteFill style={{ pointerEvents: 'none' }}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
			<g transform="translate(860 1846)" opacity={opacity}>
				<rect x={-150} y={-34} width={300} height={68} rx={34} fill="rgba(15, 18, 28, 0.6)" />
				<rect x={-130} y={-22} width={44} height={44} rx={10} fill="#2865E8" stroke="#FFFFFF" strokeWidth={4} />
				<text x={-108} y={13} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={34} fill="#FFFFFF">
					R
				</text>
				<text x={-70} y={14} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={40} fill="#FFFFFF" letterSpacing={3}>
					REXLOX
				</text>
			</g>
		</svg>
	</AbsoluteFill>
);

/** Generic subscribe button gag (no platform logo), frame coordinates inside an SVG. */
export const SubscribeButton = ({ x, y, pressed, scale = 1 }: { x: number; y: number; pressed: number; scale?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${scale})`}>
		<rect x={-300} y={-66} width={600} height={160} rx={80} fill="#9E1F2C" stroke={INK} strokeWidth={8} />
		<g transform={`translate(0 ${pressed * 12})`}>
			<rect x={-300} y={-80} width={600} height={160} rx={80} fill={pressed > 0.5 ? '#6C7480' : '#E5384B'} stroke={INK} strokeWidth={8} />
			<rect x={-250} y={-60} width={200} height={20} rx={10} fill="#FFFFFF" opacity={0.35} />
			<text y={24} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={70} fill="#FFFFFF">
				{pressed > 0.5 ? 'SUBSCRIBED' : 'SUBSCRIBE'}
			</text>
		</g>
	</g>
);

/** Two-panel comparison card for the punchline (screen layer). */
export const CompareCard = ({ at, left, right }: { at: number; left: { title: string; value: string; good: boolean }; right: { title: string; value: string; good: boolean } }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const panel = (p: { title: string; value: string; good: boolean }, i: number) => {
		const s = spring({ frame: f - i * 6, fps, config: { damping: 11 } });
		const base = p.good ? '#1F9E4A' : '#D7343F';
		return (
			<g key={i} transform={`translate(${i === 0 ? 290 : 790} 360) scale(${0.3 + 0.7 * s})`}>
				<rect x={-230} y={-120} width={460} height={240} rx={30} fill={base} stroke={INK} strokeWidth={8} />
				<rect x={-226} y={70} width={452} height={46} fill="rgba(15,18,28,0.18)" />
				<text y={-46} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={44} fill="#FFFFFF">
					{p.title}
				</text>
				<text y={52} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={70} fill={p.good ? '#FFD43B' : '#FFFFFF'} stroke={INK} strokeWidth={10} paintOrder="stroke">
					{p.value}
				</text>
			</g>
		);
	};
	return (
		<Overlay>
			{panel(left, 0)}
			{panel(right, 1)}
			<text x={540} y={384} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={70} fill="#FFFFFF" stroke={INK} strokeWidth={12} paintOrder="stroke">
				VS
			</text>
		</Overlay>
	);
};
