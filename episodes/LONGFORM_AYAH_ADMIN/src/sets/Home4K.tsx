import { useCurrentFrame } from 'remotion';
import { Cloud, INK } from '../master';
import { Svg4K } from '../engine';

/**
 * The real living room in 4K (16:9), same palette as the master
 * HomeLivingRoom (wall, wainscot, purple sofa, teal rug): window with drifting
 * clouds and swaying curtains, a ticking clock, family portraits, a kitchen
 * doorway on the right where Ibu works. Floor line FLOOR; sofa seat ≈ SEAT_Y.
 */
export const FLOOR = 1880;
export const SEAT_Y = 1560;

const sin = (f: number, p: number, ph = 0) => Math.sin((f / p) * Math.PI * 2 + ph);

const Portrait = ({ x, y, w, h, frame }: { x: number; y: number; w: number; h: number; frame: string }) => (
	<g transform={`translate(${x} ${y})`}>
		<rect width={w} height={h} rx={12} fill={frame} stroke={INK} strokeWidth={12} />
		<rect x={24} y={24} width={w - 48} height={h - 48} fill="#9ED8FF" stroke={INK} strokeWidth={8} />
		{[0.32, 0.66].map((t, i) => (
			<g key={t} transform={`translate(${w * t} ${h * 0.6})`}>
				<rect x={-34} y={-58} width={68} height={60} rx={10} fill="#F8D038" stroke={INK} strokeWidth={6} />
				<rect x={-40} y={4} width={80} height={56} rx={10} fill={i ? '#18A04E' : '#2865E8'} stroke={INK} strokeWidth={6} />
			</g>
		))}
	</g>
);

export const Home4K = ({ evening = false }: { evening?: boolean }) => {
	const f = useCurrentFrame();
	const sw = 16 + sin(f, 80) * 14;
	return (
		<Svg4K>
			<rect x={-2000} y={-1500} width={7840} height={FLOOR + 1500} fill="#FBE7C1" />
			<rect x={-2000} y={FLOOR - 640} width={7840} height={640} fill="#7CC7B8" />
			{Array.from({ length: 30 }, (_, i) => (
				<rect key={i} x={-1960 + i * 260} y={FLOOR - 600} width={180} height={560} rx={16} fill="none" stroke="#5EAE9F" strokeWidth={10} />
			))}
			<rect x={-2000} y={FLOOR - 664} width={7840} height={36} fill="#F4D49A" stroke={INK} strokeWidth={8} />
			{/* Window */}
			<defs>
				<clipPath id="lf-home-window">
					<rect x={1500} y={260} width={900} height={760} />
				</clipPath>
			</defs>
			<rect x={1480} y={240} width={940} height={800} rx={16} fill="#9ED8FF" stroke={INK} strokeWidth={14} />
			<g clipPath="url(#lf-home-window)">
				<rect x={1500} y={260} width={900} height={760} fill={evening ? '#FFB36B' : '#9ED8FF'} />
				<g transform={`translate(${1400 + ((f * 1.2) % 1300)} 480) scale(1.4)`}>
					<Cloud x={0} y={0} s={1} />
				</g>
				<rect x={1500} y={860} width={900} height={160} fill="#7CCB5B" />
			</g>
			<line x1={1950} y1={260} x2={1950} y2={1020} stroke={INK} strokeWidth={12} />
			<line x1={1500} y1={640} x2={2400} y2={640} stroke={INK} strokeWidth={12} />
			<path d={`M1380 210 L1600 210 Q${1580 + sw} 640 ${1640 + sw * 1.4} 1080 L1380 1080 Z`} fill="#F07B6A" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
			<path d={`M2300 210 L2520 210 L2520 1080 L${2260 - sw * 1.4} 1080 Q${2320 - sw} 640 2300 210 Z`} fill="#F07B6A" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
			<rect x={1340} y={180} width={1220} height={40} rx={16} fill="#8A5A3A" stroke={INK} strokeWidth={8} />
			{/* Portraits + clock */}
			<Portrait x={280} y={300} w={520} h={380} frame="#C98A4B" />
			<Portrait x={880} y={260} w={300} h={340} frame="#E06A55" />
			<g transform="translate(1040 820)">
				<circle r={110} fill="#FFFFFF" stroke={INK} strokeWidth={14} />
				<line x1={0} y1={0} x2={0} y2={-64} stroke={INK} strokeWidth={14} strokeLinecap="round" transform="rotate(-40)" />
				<line x1={0} y1={0} x2={0} y2={-88} stroke="#E63946" strokeWidth={7} strokeLinecap="round" transform={`rotate(${f * 6})`} />
			</g>
			{/* Kitchen doorway (Ibu's area) */}
			<rect x={2980} y={420} width={760} height={FLOOR - 420} fill="#FFF3D6" stroke={INK} strokeWidth={14} />
			<rect x={3060} y={760} width={600} height={70} fill="#B07A50" stroke={INK} strokeWidth={10} />
			<rect x={3100} y={620} width={110} height={140} rx={12} fill="#D7343F" stroke={INK} strokeWidth={8} />
			<rect x={3300} y={660} width={170} height={100} rx={14} fill="#7FDCD6" stroke={INK} strokeWidth={8} />
			{/* Sofa */}
			<rect x={-200} y={SEAT_Y - 400} width={2900} height={420} rx={70} fill="#7B6CD9" stroke={INK} strokeWidth={14} />
			<rect x={-200} y={SEAT_Y - 400} width={2900} height={50} rx={25} fill="#9A8DF0" />
			{/* Floor + rug */}
			<rect x={-2000} y={FLOOR} width={7840} height={1200} fill="#D9A066" />
			<line x1={-2000} y1={FLOOR} x2={5840} y2={FLOOR} stroke={INK} strokeWidth={14} />
		</Svg4K>
	);
};

/** Sofa seat front, drawn AFTER seated characters (hides legs). */
export const SofaFront4K = () => (
	<Svg4K>
		<rect x={-220} y={SEAT_Y} width={2940} height={330} rx={60} fill="#7B6CD9" stroke={INK} strokeWidth={14} />
		<rect x={-212} y={SEAT_Y + 220} width={2924} height={104} fill="#5E50B8" />
		<rect x={-180} y={SEAT_Y + 28} width={2860} height={34} rx={16} fill="#9A8DF0" />
	</Svg4K>
);
