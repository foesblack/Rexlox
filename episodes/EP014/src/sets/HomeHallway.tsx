import { useCurrentFrame } from 'remotion';
import { Cloud, FONT, INK, OW, PAD, SetSvg, UI } from '../master';

/** Real home entrance hallway (from EP008): Rexlox leaves for school in the morning (EP009 Day 2). */
const W = 1080;

const WALL = '#F6E3C0';
const WALL_SHADE = '#E9CF9F';
const FLOOR = '#C98A4B';
const FLOOR_LINE = '#B07438';
const DOOR = '#8A5A3A';
const DOOR_LIGHT = '#A8714A';

/**
 * Real home entrance hallway. Front door at x 640–940 (bottom at floorY);
 * `doorOpen` 0..1 swings it open to a bright street. Floor line = floorY.
 */
export const HomeHallway = ({ floorY = 1500, doorOpen = 0 }: { floorY?: number; doorOpen?: number }) => {
	const dx0 = 640;
	const dx1 = 940;
	const dTop = floorY - 620;
	const open = Math.max(0, Math.min(1, doorOpen));
	const f = useCurrentFrame();
	const cloudX = dx0 - 120 + ((f * 0.8) % 520);
	return (
		<SetSvg>
			<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={floorY + PAD * 3} fill={WALL} />
			{/* Wainscot */}
			<rect x={-PAD} y={floorY - 300} width={W + PAD * 2} height={300} fill={WALL_SHADE} />
			<rect x={-PAD} y={floorY - 316} width={W + PAD * 2} height={22} fill="#F4D49A" stroke={INK} strokeWidth={5} />
			{/* Wall clock */}
			<g transform={`translate(240 ${floorY - 760})`}>
				<circle r={78} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
				<line x1={0} y1={0} x2={0} y2={-48} stroke={INK} strokeWidth={8} strokeLinecap="round" />
				<line x1={0} y1={0} x2={36} y2={10} stroke={INK} strokeWidth={8} strokeLinecap="round" />
				<line x1={0} y1={0} x2={0} y2={-58} stroke="#E63946" strokeWidth={4} strokeLinecap="round" transform={`rotate(${f * 6})`} />
				<circle r={8} fill={INK} />
			</g>
			{/* Family photo */}
			<rect x={-180} y={floorY - 820} width={220} height={170} rx={10} fill="#BFE6F7" stroke={INK} strokeWidth={OW} />
			<rect x={-160} y={floorY - 720} width={180} height={50} fill="#8FD07A" />
			{/* Door frame + street beyond */}
			<rect x={dx0 - 28} y={dTop - 28} width={dx1 - dx0 + 56} height={floorY - dTop + 28} fill="#F4D49A" stroke={INK} strokeWidth={OW} />
			<rect x={dx0} y={dTop} width={dx1 - dx0} height={floorY - dTop} fill="#9ED8FF" />
			<defs>
				<clipPath id="ep8-door-clip">
					<rect x={dx0} y={dTop} width={dx1 - dx0} height={floorY - dTop} />
				</clipPath>
			</defs>
			<g clipPath="url(#ep8-door-clip)">
				<Cloud x={cloudX} y={dTop + 110} s={0.45} />
			</g>
			<rect x={dx0} y={floorY - 180} width={dx1 - dx0} height={180} fill="#8FD07A" />
			<rect x={dx0 + 40} y={floorY - 330} width={120} height={150} fill="#FF8A65" stroke={INK} strokeWidth={5} />
			<text x={dx0 + 100} y={floorY - 290} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={26} fill="#FFFFFF">
				WARUNG
			</text>
			{/* Door leaf (narrows as it swings open toward the wall) */}
			<g transform={`translate(${dx0} 0) scale(${1 - 0.82 * open} 1) translate(${-dx0} 0)`}>
				<rect x={dx0} y={dTop} width={dx1 - dx0} height={floorY - dTop} fill={DOOR} stroke={INK} strokeWidth={OW} />
				<rect x={dx0 + 40} y={dTop + 50} width={dx1 - dx0 - 80} height={220} rx={10} fill={DOOR_LIGHT} stroke={INK} strokeWidth={5} />
				<rect x={dx0 + 40} y={dTop + 320} width={dx1 - dx0 - 80} height={240} rx={10} fill={DOOR_LIGHT} stroke={INK} strokeWidth={5} />
				<circle cx={dx1 - 44} cy={dTop + 320} r={16} fill="#FFD43B" stroke={INK} strokeWidth={5} />
			</g>
			{/* Floor */}
			<rect x={-PAD} y={floorY} width={W + PAD * 2} height={2400} fill={FLOOR} />
			{Array.from({ length: 14 }, (_, i) => (
				<line key={i} x1={-PAD} y1={floorY + 60 + i * 90} x2={W + PAD} y2={floorY + 60 + i * 90} stroke={FLOOR_LINE} strokeWidth={5} />
			))}
			<line x1={-PAD} y1={floorY} x2={W + PAD} y2={floorY} stroke={INK} strokeWidth={OW} />
			{/* Doormat + shoe rack */}
			<rect x={dx0 - 10} y={floorY + 30} width={dx1 - dx0 + 20} height={70} rx={14} fill="#D7343F" stroke={INK} strokeWidth={5} />
			<g transform={`translate(160 ${floorY})`}>
				<rect x={-150} y={-150} width={300} height={150} fill="#B07A50" stroke={INK} strokeWidth={OW} />
				<line x1={-150} y1={-75} x2={150} y2={-75} stroke={INK} strokeWidth={5} />
				<rect x={-120} y={-120} width={90} height={40} rx={16} fill="#4C7BE8" stroke={INK} strokeWidth={4} />
				<rect x={10} y={-120} width={90} height={40} rx={16} fill="#FF8AC4" stroke={INK} strokeWidth={4} />
				<rect x={-110} y={-45} width={100} height={40} rx={16} fill="#2B2238" stroke={INK} strokeWidth={4} />
			</g>
		</SetSvg>
	);
};
