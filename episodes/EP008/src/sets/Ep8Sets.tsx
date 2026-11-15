import { useCurrentFrame } from 'remotion';
import { Cloud, FONT, INK, OW, PAD, SetSvg, Sky, UI } from '../master';
import { Bunting, Crowd, SwayTree } from './Ambient';

/**
 * EP008 locations (SCENE_STYLE.md §0.3: game world vs real home).
 * - ButtonField: Roblox world, an open green baseplate meadow with a dirt
 *   patch where the mysterious red button lies (Day 1–4, notification).
 * - HomeHallway: the real home, entrance hallway with the front door (the
 *   ending: Ayah sneaks to the "warung", Ibu catches him, Rexlox chases him).
 * Everything is drawn PAD px beyond the frame so camera moves never show an edge.
 */
const W = 1080;

/** Row of small colorful Roblox houses on the horizon (the town around the meadow). */
const TownRow = ({ ground }: { ground: number }) => {
	const houses = ['#FF8A65', '#4C7BE8', '#FFD43B', '#FF8AC4', '#5EEA6A', '#9A8DF0', '#FF4B5C', '#7FDCD6'];
	return (
		<g>
			{houses.map((c, i) => {
				const x = -PAD + 40 + i * 240;
				const h = 120 + (i % 3) * 30;
				const y = ground - 110 - h + 20;
				return (
					<g key={i}>
						<rect x={x} y={y} width={170} height={h} fill={c} stroke={INK} strokeWidth={5} />
						<path d={`M${x - 14} ${y} L${x + 85} ${y - 70} L${x + 184} ${y} Z`} fill="#7A4B2E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
						<rect x={x + 26} y={y + 30} width={40} height={36} fill="#BFE6F7" stroke={INK} strokeWidth={4} />
						<rect x={x + 104} y={y + 30} width={40} height={36} fill="#BFE6F7" stroke={INK} strokeWidth={4} />
					</g>
				);
			})}
		</g>
	);
};

/**
 * Roblox meadow baseplate with a town on the horizon, blocky hills, stud grid
 * and a dirt patch at (patchX, ground + 230). Always alive: clouds drift,
 * trees sway, flowers bob (SCENE_STYLE.md §0.13). Ground line = `ground`.
 * Use <Field /> to also get the NPC crowd and bunting.
 */
export const ButtonField = ({ ground = 1150, patchX = 540, sky = 'day' }: { ground?: number; patchX?: number; sky?: 'day' | 'gloom' }) => {
	const f = useCurrentFrame();
	const drift = (x0: number, speed: number) => ((((x0 + f * speed) % 1900) + 1900) % 1900) - 450;
	return (
	<SetSvg>
		<Sky id={`ep8-field-sky-${sky}`} bottom={ground + 20} />
		{sky === 'gloom' ? <rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={ground + PAD * 3} fill="#3B2A52" opacity={0.45} /> : null}
		<Cloud x={drift(160, 0.5)} y={240} s={0.85} />
		<Cloud x={drift(880, 0.35)} y={130} s={0.7} />
		<Cloud x={drift(1400, 0.6)} y={330} s={0.6} />
		<Cloud x={drift(520, 0.45)} y={-320} s={0.8} />
		<TownRow ground={ground} />
		{/* Blocky hills */}
		<path d={`M${-PAD} ${ground - 110} h240 v-90 h260 v70 h200 v-130 h280 v100 h260 v-70 h240 V${ground} H${-PAD} Z`} fill="#A6DB8E" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
		<SwayTree x={-40} y={ground} s={0.95} />
		<SwayTree x={1110} y={ground - 10} s={1.05} phase={1.2} />
		<SwayTree x={180} y={ground - 60} s={0.55} phase={2.1} />
		{/* Baseplate with studs */}
		<rect x={-PAD} y={ground} width={W + PAD * 2} height={2400} fill="#5FBF4A" />
		{Array.from({ length: 24 }, (_, i) => (
			<line key={`h${i}`} x1={-PAD} y1={ground + 40 + i * 70} x2={W + PAD} y2={ground + 40 + i * 70} stroke="#54AD40" strokeWidth={4} />
		))}
		{Array.from({ length: 28 }, (_, i) => (
			<line key={`v${i}`} x1={-PAD + i * 70} y1={ground} x2={-PAD + i * 70 + (i - 13) * 40} y2={ground + 2400} stroke="#54AD40" strokeWidth={4} />
		))}
		<line x1={-PAD} y1={ground} x2={W + PAD} y2={ground} stroke={INK} strokeWidth={OW} />
		{/* Dirt patch for the button */}
		<ellipse cx={patchX} cy={ground + 230} rx={300} ry={90} fill="#C99A62" stroke={INK} strokeWidth={OW} />
		<ellipse cx={patchX - 60} cy={ground + 215} rx={140} ry={34} fill="#D8AD78" />
		{/* Flowers */}
		{[
			[90, ground + 120],
			[980, ground + 160],
			[250, ground + 420],
			[860, ground + 480],
		].map(([fx, fy], i) => (
			<g key={i} transform={`translate(${fx} ${fy}) rotate(${Math.sin((f / 50) * Math.PI * 2 + i) * 8})`}>
				{[0, 72, 144, 216, 288].map((a) => (
					<circle key={a} cx={Math.cos((a * Math.PI) / 180) * 14} cy={Math.sin((a * Math.PI) / 180) * 14} r={11} fill={i % 2 ? '#FF8AC4' : '#FFFFFF'} stroke={INK} strokeWidth={4} />
				))}
				<circle r={9} fill="#FFD43B" stroke={INK} strokeWidth={4} />
			</g>
		))}
	</SetSvg>
	);
};

/**
 * The full Roblox meadow for a shot: alive set + bunting + NPC players
 * walking around in the background (owner request: "banyak NPC, selalu ada
 * yang bergerak"). Draw before the main characters.
 */
export const Field = ({
	ground = 1150,
	patchX = 540,
	sky = 'day',
	crowd = 7,
	mood = 'walk',
	seed = 1,
	bunting = true,
}: {
	ground?: number;
	patchX?: number;
	sky?: 'day' | 'gloom';
	crowd?: number;
	mood?: 'walk' | 'party' | 'stare';
	seed?: number;
	bunting?: boolean;
}) => (
	<>
		<ButtonField ground={ground} patchX={patchX} sky={sky} />
		{bunting ? <Bunting y={ground - 330} /> : null}
		{crowd > 0 ? <Crowd count={crowd} yMin={ground + 10} yMax={ground + 110} mood={sky === 'gloom' && mood === 'walk' ? 'stare' : mood} seed={seed} /> : null}
	</>
);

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
