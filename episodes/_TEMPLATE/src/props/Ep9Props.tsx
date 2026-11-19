import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';

/**
 * EP009 props, all drawn with code in the REXLOX style (flat colors, thick
 * outline, one-step shade). Use inside an SVG layer (<Overlay>).
 */

const LILITA = '"Lilita One", "Fredoka", sans-serif';

/**
 * Red sports car, side view (the R6 characters are front view only, so the
 * driver is drawn as an Actor sitting "in" the cockpit: draw the car body
 * AFTER the actor so the door hides his legs). (x, y) = ground under the
 * car's center; `t` spins the wheels; `bounce` rocks the body.
 */
export const SportsCar = ({ x, y, s = 1, t = 0, moving = true, tag = false }: { x: number; y: number; s?: number; t?: number; moving?: boolean; tag?: boolean }) => {
	const rock = moving ? Math.sin(t / 3) * 2 : 0;
	const wheel = (cx: number) => (
		<g transform={`translate(${cx} -70) rotate(${moving ? t * 24 : 0})`}>
			<circle r={70} fill="#2B2238" stroke={INK} strokeWidth={8} />
			<circle r={34} fill="#C4CCD8" stroke={INK} strokeWidth={6} />
			{[0, 72, 144, 216, 288].map((a) => (
				<rect key={a} x={-5} y={-32} width={10} height={28} fill="#6E7888" transform={`rotate(${a})`} />
			))}
		</g>
	);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={-4} rx={420} ry={26} fill="#000000" opacity={0.18} />
			<g transform={`translate(0 ${rock})`}>
				{/* Body */}
				<path d="M-420 -90 Q-430 -180 -340 -200 L-150 -220 Q-60 -330 120 -320 L250 -230 Q420 -220 430 -140 L430 -90 Z" fill="#E63946" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
				<path d="M-420 -90 L430 -90 L430 -120 L-420 -120 Z" fill="#B0202C" />
				{/* Windshield (open top: the driver shows above the door) */}
				<path d="M-110 -222 Q-40 -300 100 -300 L190 -232 Z" fill="#BFE6F7" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.7} />
				{/* Door line, stripe, lights */}
				<path d="M-150 -210 L-150 -110 M170 -225 L170 -110" stroke={INK} strokeWidth={5} />
				<rect x={-380} y={-170} width={760} height={18} fill="#FFFFFF" />
				<ellipse cx={405} cy={-160} rx={20} ry={14} fill="#FFF3A6" stroke={INK} strokeWidth={5} />
				<rect x={-430} y={-172} width={26} height={22} rx={6} fill="#FF4B5C" stroke={INK} strokeWidth={5} />
				{/* Spoiler */}
				<path d="M-400 -200 L-420 -250 L-300 -250 L-310 -205" fill="#B0202C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
				{tag ? (
					<g transform="translate(60 -150) rotate(-6)">
						<path d="M-90 -40 L60 -40 L96 0 L60 40 L-90 40 Z" fill="#5EEA6A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						<text x={-10} y={16} textAnchor="middle" fontFamily={LILITA} fontSize={46} fill={INK}>
							1 R$
						</text>
					</g>
				) : null}
			</g>
			{wheel(-260)}
			{wheel(270)}
		</g>
	);
};

/** Exhaust puffs behind a moving car at (x, y) (world coords). */
export const Exhaust = ({ x, y, t }: { x: number; y: number; t: number }) => (
	<g>
		{[0, 1, 2].map((i) => {
			const p = ((t + i * 7) % 21) / 21;
			return <circle key={i} cx={x - p * 160} cy={y - p * 40} r={18 + p * 30} fill="#DCE3EC" stroke={INK} strokeWidth={4} opacity={(1 - p) * 0.9} />;
		})}
	</g>
);

/**
 * ID card "KEPALA SEKOLAH" with a tiny "1 R$" sticker (plot twist: Ibu Guru
 * already bought the job at the same shop). Drawn upright, centered at (0, 0).
 */
export const PrincipalCard = ({ s = 1, glow = 0 }: { s?: number; glow?: number }) => (
	<g transform={`scale(${s})`}>
		{glow > 0 ? <rect x={-200} y={-140} width={400} height={280} rx={40} fill="#FFF3A6" opacity={0.4 * glow} /> : null}
		<rect x={-170} y={-110} width={340} height={220} rx={20} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
		<rect x={-170} y={-110} width={340} height={56} rx={20} fill="#2F4FC0" stroke={INK} strokeWidth={8} />
		<text x={0} y={-72} textAnchor="middle" fontFamily={LILITA} fontSize={28} fill="#FFFFFF">
			KARTU IDENTITAS
		</text>
		{/* Photo: Ibu Guru's bun and glasses, simplified (shapes only) */}
		<rect x={-150} y={-36} width={110} height={126} rx={10} fill="#BFE6F7" stroke={INK} strokeWidth={5} />
		<circle cx={-95} cy={-12} r={16} fill="#6B4026" stroke={INK} strokeWidth={4} />
		<rect x={-130} y={0} width={70} height={60} rx={8} fill="#F2C08A" stroke={INK} strokeWidth={4} />
		<rect x={-122} y={18} width={24} height={16} rx={3} fill="none" stroke="#E0322F" strokeWidth={4} />
		<rect x={-92} y={18} width={24} height={16} rx={3} fill="none" stroke="#E0322F" strokeWidth={4} />
		<rect x={-140} y={62} width={90} height={26} fill="#C7832E" />
		<text x={58} y={4} textAnchor="middle" fontFamily={LILITA} fontSize={40} fill={INK}>
			KEPALA
		</text>
		<text x={58} y={50} textAnchor="middle" fontFamily={LILITA} fontSize={40} fill={INK}>
			SEKOLAH
		</text>
		<rect x={-20} y={70} width={150} height={10} rx={5} fill="#9AA6B8" />
		{/* The tiny price sticker */}
		<g transform="translate(140 -96) rotate(14)">
			<circle r={30} fill="#5EEA6A" stroke={INK} strokeWidth={5} />
			<text x={0} y={9} textAnchor="middle" fontFamily={LILITA} fontSize={24} fill={INK}>
				1 R$
			</text>
		</g>
	</g>
);

/** Purchase receipt / deed: "BUKTI PEMBELIAN — GEDUNG SEKOLAH — 1 R$", stamped LUNAS. Upright, centered. */
export const Deed = ({ s = 1, title = 'GEDUNG SEKOLAH', stamp = 1 }: { s?: number; title?: string; stamp?: number }) => (
	<g transform={`scale(${s})`}>
		<path d="M-150 -200 L150 -200 L150 180 L120 200 L90 180 L60 200 L30 180 L0 200 L-30 180 L-60 200 L-90 180 L-120 200 L-150 180 Z" fill="#FFFDF2" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<text x={0} y={-150} textAnchor="middle" fontFamily={LILITA} fontSize={34} fill="#2F4FC0">
			BUKTI PEMBELIAN
		</text>
		<line x1={-120} y1={-128} x2={120} y2={-128} stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
		<text x={0} y={-80} textAnchor="middle" fontFamily={LILITA} fontSize={32} fill={INK}>
			{title}
		</text>
		{/* Mini school */}
		<g transform="translate(0 -10) scale(0.16)">
			<rect x={-430} y={-300} width={860} height={300} fill="#F6E3C0" stroke={INK} strokeWidth={30} />
			<path d="M-470 -300 L0 -480 L470 -300 Z" fill="#D7343F" stroke={INK} strokeWidth={30} strokeLinejoin="round" />
		</g>
		<text x={-110} y={60} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={30} fill={INK}>
			HARGA
		</text>
		<text x={110} y={60} textAnchor="end" fontFamily={LILITA} fontSize={40} fill="#1F9E4A">
			1 R$
		</text>
		<line x1={-120} y1={84} x2={120} y2={84} stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
		{stamp > 0 ? (
			<g transform={`translate(20 140) rotate(-12) scale(${0.6 + 0.4 * stamp})`} opacity={Math.min(1, stamp * 2)}>
				<rect x={-90} y={-34} width={180} height={68} rx={10} fill="none" stroke="#E63946" strokeWidth={8} />
				<text x={0} y={16} textAnchor="middle" fontFamily={LILITA} fontSize={46} fill="#E63946">
					LUNAS
				</text>
			</g>
		) : null}
	</g>
);

/** Shoe box with the golden sneakers inside (Rexlox holds it up). Upright, centered. */
export const SneakerBox = ({ s = 1, t = 0 }: { s?: number; t?: number }) => (
	<g transform={`scale(${s})`}>
		<ellipse cx={0} cy={-40} rx={150 + Math.sin(t / 6) * 8} ry={90} fill="#FFF3A6" opacity={0.35} />
		<rect x={-130} y={-40} width={260} height={110} rx={10} fill="#E63946" stroke={INK} strokeWidth={7} />
		<rect x={-130} y={-40} width={260} height={24} fill="#B0202C" />
		<path d="M-100 -40 L-100 -80 Q-70 -104 -36 -84 L40 -64 Q90 -56 94 -40 Z" fill="#FFD43B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M-70 -84 L-40 -70 M-58 -96 L-28 -80" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
	</g>
);

/** Car key with a red tag (Rexlox shows it off). Upright, centered. */
export const CarKey = ({ s = 1 }: { s?: number }) => (
	<g transform={`scale(${s})`}>
		<circle cx={0} cy={-40} r={26} fill="none" stroke="#9AA6B8" strokeWidth={10} />
		<rect x={-36} y={-20} width={72} height={90} rx={22} fill="#2B2238" stroke={INK} strokeWidth={6} />
		<circle cx={0} cy={20} r={12} fill="#E63946" stroke={INK} strokeWidth={4} />
	</g>
);

/** "IDE!" light bulb popping above a head at (x, y) from local frame `at`. */
export const IdeaBulb = ({ x, y, at = 0, s = 1 }: { x: number; y: number; at?: number; s?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 8, mass: 0.5 } });
	const glow = 0.6 + 0.4 * Math.sin(f / 4);
	return (
		<g transform={`translate(${x} ${y + Math.sin(f / 10) * 6}) scale(${pop * s})`}>
			{Array.from({ length: 8 }, (_, i) => (
				<line key={i} x1={0} y1={-110} x2={0} y2={-150} stroke="#FFD43B" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 45} 0 -10)`} opacity={glow} />
			))}
			<circle cx={0} cy={-10} r={70} fill="#FFE066" stroke={INK} strokeWidth={8} />
			<path d="M-20 10 Q0 -30 20 10" fill="none" stroke="#FFA500" strokeWidth={6} />
			<rect x={-32} y={56} width={64} height={46} rx={8} fill="#9AA6B8" stroke={INK} strokeWidth={6} />
		</g>
	);
};

/** Exam paper on a desk ("UJIAN MATEMATIKA" + sums). Upright, centered. */
export const ExamPaper = ({ s = 1 }: { s?: number }) => (
	<g transform={`scale(${s})`}>
		<rect x={-120} y={-150} width={240} height={300} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<text x={0} y={-104} textAnchor="middle" fontFamily={LILITA} fontSize={32} fill="#E63946">
			UJIAN
		</text>
		<text x={0} y={-70} textAnchor="middle" fontFamily={LILITA} fontSize={24} fill={INK}>
			MATEMATIKA
		</text>
		{['12 + 7 =', '9 × 4 =', '50 − 18 ='].map((q, i) => (
			<text key={q} x={-96} y={-14 + i * 50} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={28} fill={INK}>
				{q}
			</text>
		))}
	</g>
);

/** Rising confetti burst from local frame `at` (screen layer). */
export const Confetti = ({ at = 0, count = 40, seed = 1 }: { at?: number; count?: number; seed?: number }) => {
	const f = useCurrentFrame() - at;
	if (f < 0) return null;
	const colors = ['#FF4B5C', '#FFD43B', '#2865E8', '#5EEA6A', '#FF8AC4'];
	return (
		<g>
			{Array.from({ length: count }, (_, i) => {
				const r = (k: number) => {
					const v = Math.sin(seed * 9301 + i * 49297 + k * 233) * 10000;
					return v - Math.floor(v);
				};
				const x = 80 + r(1) * 920 + Math.sin(f / 8 + i) * 30;
				const y = -40 + (f - r(2) * 20) * (6 + r(3) * 6);
				if (y > 2000 || f < r(2) * 20) return null;
				return <rect key={i} x={x} y={y} width={18} height={30} rx={4} fill={colors[i % colors.length]} stroke={INK} strokeWidth={3} transform={`rotate(${f * 8 + i * 30} ${x + 9} ${y + 15})`} />;
			})}
		</g>
	);
};
