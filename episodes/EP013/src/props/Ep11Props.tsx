import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';

/**
 * EP011 props (code-drawn, REXLOX style). The "sad movie" is an original
 * little scene drawn here — not a clip of any existing film.
 */

const LILITA = '"Lilita One", "Fredoka", sans-serif';
const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);

/**
 * Original sad movie, frame content only (draw inside a clip at x,y,w,h):
 * a rainy night, a small blocky puppy alone under a lamp post, waving at a
 * paper boat that floats away. Fully code-drawn.
 */
export const SadMovie = ({ x, y, w, h, t }: { x: number; y: number; w: number; h: number; t: number }) => {
	const cx = x + w / 2;
	const ground = y + h * 0.78;
	const boatX = x + w * 0.62 + t * 1.2 * (h / 278);
	// Designed at TV size (278 px high): scale the characters with the screen.
	const k = h / 278;
	return (
		<g>
			<rect x={x} y={y} width={w} height={h} fill="#2B3A67" />
			<circle cx={x + w * 0.8} cy={y + h * 0.2} r={h * 0.09} fill="#DCE3EC" />
			{Array.from({ length: 26 }, (_, i) => {
				const rx = x + ((i * 53 + t * 9) % w);
				const ry = y + ((i * 37 + t * 22) % h);
				return <line key={i} x1={rx} y1={ry} x2={rx - 6} y2={ry + 26} stroke="#9ED8FF" strokeWidth={4} opacity={0.7} />;
			})}
			<rect x={x} y={ground} width={w} height={h - (ground - y)} fill="#3F5287" />
			<rect x={x + w * 0.45} y={ground + 10} width={w * 0.6} height={h * 0.12} fill="#4C7BE8" opacity={0.8} />
			{/* Lamp post with light cone */}
			<rect x={x + w * 0.2} y={y + h * 0.25} width={10} height={ground - y - h * 0.25} fill="#1E1A26" />
			<path d={`M${x + w * 0.2 + 5} ${y + h * 0.27} L${x + w * 0.08} ${ground} L${x + w * 0.36} ${ground} Z`} fill="#FFE066" opacity={0.25} />
			{/* Puppy (blocky, own design) waving */}
			<g transform={`translate(${x + w * 0.26} ${ground}) scale(${k})`}>
				<rect x={-30} y={-60} width={60} height={46} rx={10} fill="#C98A4B" stroke={INK} strokeWidth={4} />
				<rect x={-26} y={-104} width={52} height={46} rx={10} fill="#D9A066" stroke={INK} strokeWidth={4} />
				<rect x={-34} y={-104} width={14} height={30} rx={6} fill="#8A5A3A" stroke={INK} strokeWidth={3} />
				<rect x={20} y={-104} width={14} height={30} rx={6} fill="#8A5A3A" stroke={INK} strokeWidth={3} />
				<circle cx={-10} cy={-84} r={4} fill={INK} />
				<circle cx={10} cy={-84} r={4} fill={INK} />
				<path d="M-12 -70 Q0 -76 12 -70" fill="none" stroke={INK} strokeWidth={3} />
				<path d={`M-8 -80 L-8 ${-74 + Math.abs(sin(t, 20)) * 10}`} stroke="#7FD3F7" strokeWidth={4} strokeLinecap="round" />
				<rect x={24} y={-56} width={12} height={34} rx={5} fill="#C98A4B" stroke={INK} strokeWidth={3} transform={`rotate(${-140 + sin(t, 16) * 20} 30 -52)`} />
			</g>
			{/* Paper boat drifting away */}
			<g transform={`translate(${boatX} ${ground + 16 * k + sin(t, 24) * 4 * k}) scale(${k})`}>
				<path d="M-40 0 L40 0 L28 18 L-28 18 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
				<path d="M0 -40 L0 0 L-26 0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
			</g>
			{/* Subtitles of the movie */}
			<text x={cx} y={y + h - 16} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={Math.max(14, Math.min(h * 0.06, w / 20))} fill="#FFFFFF">
				Selamat tinggal, kapal kecilku...
			</text>
		</g>
	);
};

/** A TV on a low stand showing the sad movie. (x, y) = bottom center of the stand. */
export const SadTV = ({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-170} y={-60} width={340} height={60} rx={8} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
		<rect x={-20} y={-90} width={40} height={30} fill="#4C5566" stroke={INK} strokeWidth={5} />
		<rect x={-240} y={-400} width={480} height={310} rx={18} fill="#2B2238" stroke={INK} strokeWidth={8} />
		<defs>
			<clipPath id="ep11-tv-clip">
				<rect x={-224} y={-384} width={448} height={278} rx={8} />
			</clipPath>
		</defs>
		<g clipPath="url(#ep11-tv-clip)">
			<SadMovie x={-224} y={-384} w={448} h={278} t={t} />
		</g>
	</g>
);

/** Laptop screen content: "KALAH!" game-over (Day 1). Centered at (0,0) on a 228×142 screen. */
export const GameOverScreen = ({ t }: { t: number }) => (
	<g>
		<rect x={-114} y={-71} width={228} height={142} fill="#2B2238" />
		<text x={0} y={10} textAnchor="middle" fontFamily={LILITA} fontSize={46} fill="#E63946" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={0.6 + 0.4 * Math.abs(sin(t, 20))}>
			KALAH!
		</text>
		<text x={0} y={44} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={18} fill="#DCE3EC">
			GAME OVER
		</text>
	</g>
);

/** Exam result paper "MATEMATIKA: 0" (upright, centered). */
export const ScorePaper = ({ s = 1 }: { s?: number }) => (
	<g transform={`scale(${s})`}>
		<rect x={-130} y={-170} width={260} height={340} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<text x={0} y={-118} textAnchor="middle" fontFamily={LILITA} fontSize={30} fill="#2F4FC0">
			NILAI UJIAN
		</text>
		<line x1={-100} y1={-96} x2={100} y2={-96} stroke={INK} strokeWidth={3} />
		<text x={0} y={-40} textAnchor="middle" fontFamily={LILITA} fontSize={34} fill={INK}>
			MATEMATIKA:
		</text>
		<circle cx={0} cy={60} r={70} fill="none" stroke="#E63946" strokeWidth={8} />
		<text x={0} y={92} textAnchor="middle" fontFamily={LILITA} fontSize={110} fill="#E63946">
			0
		</text>
	</g>
);

/** Big paper reveal for the screen (pops in): "MATEMATIKA: 0". */
export const ScoreReveal = ({ at = 0, x = 540, y = 720 }: { at?: number; x?: number; y?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 11, mass: 0.6 } });
	return (
		<g transform={`translate(${x} ${y}) rotate(${-4 + sin(f, 40) * 1.5}) scale(${0.3 + 1.2 * pop})`}>
			<ScorePaper />
		</g>
	);
};

/** Tissue box with a tissue sticking out, waving (CTA "satu tisu gratis"). */
export const TissueBox = ({ x, y, s = 1, t }: { x: number; y: number; s?: number; t: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d={`M-20 -70 Q${-40 + sin(t, 20) * 10} -150 ${10 + sin(t, 20) * 14} -190 Q${30 + sin(t, 20, 1) * 12} -130 20 -70 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<rect x={-110} y={-80} width={220} height={130} rx={14} fill="#9ED8FF" stroke={INK} strokeWidth={7} />
		<rect x={-50} y={-86} width={100} height={20} rx={10} fill="#5E79B8" stroke={INK} strokeWidth={5} />
		<circle cx={-60} cy={-10} r={16} fill="#FF8AC4" />
		<circle cx={50} cy={10} r={12} fill="#FFD43B" />
	</g>
);
