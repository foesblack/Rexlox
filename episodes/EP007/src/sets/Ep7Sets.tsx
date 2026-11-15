import { Cloud, FONT, HomeLivingRoom, INK, OW, PAD, SetSvg, Sky, Tree, UI } from '../master';
import { Drips, Puddle, Rain } from '../props/Effects';
import { Overlay } from '../props/Overlay';

/**
 * EP007 locations (SCENE_STYLE.md §0.3): every Roblox location looks different.
 * - BuildPlot: Ayah's build plot on a green baseplate (Day 1–2).
 * - TownStreet: shopping street with colorful facades (Day 3).
 * - CitySite: city skyline with a construction site (Day 4).
 * - (Day 5 uses the master RobloxPlaza.)
 * - LeakyLivingRoom: the real world — the master living room, with a leaking
 *   ceiling, rain outside the window, drips and a puddle (ending).
 * Drawn PAD px beyond the frame so camera moves never show an edge.
 */
const W = 1080;

/** Green baseplate with stud grid, plot border and a sign. Ground line y = 1150. */
export const BuildPlot = ({ ground = 1150, sign = 'PLOT AYAH' }: { ground?: number; sign?: string }) => (
	<SetSvg>
		<Sky id="ep7-plot-sky" bottom={ground + 20} />
		<Cloud x={170} y={220} s={0.9} />
		<Cloud x={860} y={120} s={0.7} />
		<Cloud x={560} y={-300} s={0.8} />
		{/* Blocky hills far away */}
		<path d={`M${-PAD} ${ground - 120} h260 v-80 h220 v60 h240 v-120 h260 v90 h300 v-60 h260 V${ground} H${-PAD} Z`} fill="#A6DB8E" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
		<Tree x={-60} y={ground} s={0.9} />
		<Tree x={1120} y={ground - 10} s={1} />
		{/* Baseplate */}
		<rect x={-PAD} y={ground} width={W + PAD * 2} height={2400} fill="#5FBF4A" />
		{Array.from({ length: 24 }, (_, i) => (
			<line key={`h${i}`} x1={-PAD} y1={ground + 40 + i * 70} x2={W + PAD} y2={ground + 40 + i * 70} stroke="#54AD40" strokeWidth={4} />
		))}
		{Array.from({ length: 28 }, (_, i) => (
			<line key={`v${i}`} x1={-PAD + i * 70} y1={ground} x2={-PAD + i * 70 + (i - 13) * 40} y2={ground + 2400} stroke="#54AD40" strokeWidth={4} />
		))}
		<line x1={-PAD} y1={ground} x2={W + PAD} y2={ground} stroke={INK} strokeWidth={OW} />
		{/* Plot border */}
		<path d={`M${40} ${ground + 70} L${1040} ${ground + 70} L${1180} ${ground + 760} L${-100} ${ground + 760} Z`} fill="none" stroke="#FFFFFF" strokeWidth={10} strokeDasharray="40 26" />
		{/* Sign */}
		<g transform={`translate(880 ${ground + 40})`}>
			<rect x={-8} y={-150} width={16} height={150} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
			<rect x={-130} y={-250} width={260} height={110} rx={14} fill="#FFF6C9" stroke={INK} strokeWidth={OW} />
			<text x={0} y={-180} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={44} fill="#2F4FC0">
				{sign}
			</text>
		</g>
	</SetSvg>
);

/** Shopping street: facades, sidewalk and road. Sidewalk front edge y = 1360. */
export const TownStreet = () => {
	const shops = [
		{ x: -260, w: 360, c: '#FF8A65', t: 'ROTI' },
		{ x: 110, w: 300, c: '#7B6CD9', t: 'MAINAN' },
		{ x: 420, w: 300, c: '#4CC9FF', t: 'GAME' },
		{ x: 730, w: 360, c: '#FFD43B', t: 'PIZZA' },
	];
	return (
		<SetSvg>
			<Sky id="ep7-street-sky" bottom={900} />
			<Cloud x={300} y={160} s={0.8} />
			<Cloud x={900} y={260} s={0.6} />
			{shops.map((s, i) => (
				<g key={s.t}>
					<rect x={s.x} y={420 - (i % 2) * 120} width={s.w} height={720 + (i % 2) * 120} fill={s.c} stroke={INK} strokeWidth={OW} />
					<rect x={s.x + s.w - 44} y={424 - (i % 2) * 120} width={40} height={712 + (i % 2) * 120} fill="rgba(15,18,28,0.12)" />
					{[0, 1].map((r) => (
						<g key={r}>
							<rect x={s.x + 40} y={500 - (i % 2) * 120 + r * 170} width={s.w / 2 - 60} height={120} rx={8} fill="#BFE6FF" stroke={INK} strokeWidth={5} />
							<rect x={s.x + s.w / 2 + 20} y={500 - (i % 2) * 120 + r * 170} width={s.w / 2 - 60} height={120} rx={8} fill="#BFE6FF" stroke={INK} strokeWidth={5} />
						</g>
					))}
					<rect x={s.x + 30} y={880} width={s.w - 60} height={70} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
					<text x={s.x + s.w / 2} y={930} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={44} fill={INK}>
						{s.t}
					</text>
					<rect x={s.x + s.w / 2 - 60} y={980} width={120} height={160} rx={6} fill="#9C5B34" stroke={INK} strokeWidth={6} />
				</g>
			))}
			{/* Sidewalk + road */}
			<rect x={-PAD} y={1140} width={W + PAD * 2} height={220} fill="#E2D7C3" stroke={INK} strokeWidth={OW} />
			{Array.from({ length: 12 }, (_, i) => (
				<line key={i} x1={-PAD + i * 160} y1={1140} x2={-PAD + i * 160 - 40} y2={1360} stroke="#CDBFA6" strokeWidth={5} />
			))}
			<rect x={-PAD} y={1360} width={W + PAD * 2} height={2400} fill="#5A6170" />
			<line x1={-PAD} y1={1360} x2={W + PAD} y2={1360} stroke={INK} strokeWidth={OW} />
			{Array.from({ length: 8 }, (_, i) => (
				<rect key={i} x={-PAD + 60 + i * 260} y={1640} width={150} height={22} rx={8} fill="#FFFFFF" />
			))}
			{/* Lamp posts */}
			{[60, 1000].map((lx) => (
				<g key={lx}>
					<rect x={lx - 9} y={880} width={18} height={270} fill="#3F4656" stroke={INK} strokeWidth={4} />
					<circle cx={lx} cy={870} r={26} fill="#FFF3A6" stroke={INK} strokeWidth={5} />
				</g>
			))}
		</SetSvg>
	);
};

/** City skyline and a construction site. Ground line y = 1300. */
export const CitySite = ({ ground = 1300 }: { ground?: number }) => (
	<SetSvg>
		<Sky id="ep7-city-sky" bottom={ground + 20} />
		<Cloud x={200} y={-200} s={0.9} />
		<Cloud x={820} y={-700} s={0.8} />
		<Cloud x={300} y={-1100} s={0.7} />
		{/* Skyline */}
		{[
			[-380, 520, '#9DB4D8'],
			[-180, 760, '#8AA2C9'],
			[60, 440, '#A9BEDF'],
			[880, 680, '#8AA2C9'],
			[1080, 480, '#9DB4D8'],
			[1260, 820, '#A9BEDF'],
		].map(([bx, bh, c]) => (
			<g key={String(bx)}>
				<rect x={Number(bx)} y={ground - Number(bh)} width={200} height={Number(bh)} fill={String(c)} stroke={INK} strokeWidth={5} />
				{Array.from({ length: Math.floor(Number(bh) / 90) }, (_, r) => (
					<rect key={r} x={Number(bx) + 30} y={ground - Number(bh) + 30 + r * 90} width={140} height={40} fill="#D6E4F5" />
				))}
			</g>
		))}
		{/* Dirt ground + site fence */}
		<rect x={-PAD} y={ground} width={W + PAD * 2} height={2400} fill="#C99A62" />
		<line x1={-PAD} y1={ground} x2={W + PAD} y2={ground} stroke={INK} strokeWidth={OW} />
		{Array.from({ length: 9 }, (_, i) => (
			<circle key={i} cx={-200 + i * 190 + (i % 2) * 60} cy={ground + 160 + (i % 3) * 90} r={14} fill="#B0844F" />
		))}
		<g transform={`translate(0 ${ground + 560})`}>
			{Array.from({ length: 16 }, (_, i) => (
				<rect key={i} x={-PAD + i * 120} y={-150} width={110} height={150} fill={i % 2 ? '#FF8A1E' : '#FFFFFF'} stroke={INK} strokeWidth={5} />
			))}
		</g>
		{/* Traffic cones */}
		{[150, 940].map((cx) => (
			<g key={cx} transform={`translate(${cx} ${ground + 360})`}>
				<path d="M-40 0 L-12 -110 L12 -110 L40 0 Z" fill="#FF8A1E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				<rect x={-26} y={-60} width={52} height={16} fill="#FFFFFF" />
				<rect x={-54} y={-4} width={108} height={18} rx={4} fill="#FF8A1E" stroke={INK} strokeWidth={5} />
			</g>
		))}
	</SetSvg>
);

/** The ceiling band with a water stain and a crack, drawn over the living room. */
const LeakCeiling = ({ leakX }: { leakX: number }) => (
	<g>
		<rect x={-PAD} y={-PAD} width={W + PAD * 2} height={PAD + 70} fill="#F4E9D2" />
		<line x1={-PAD} y1={70} x2={W + PAD} y2={70} stroke={INK} strokeWidth={OW} />
		<rect x={-PAD} y={70} width={W + PAD * 2} height={22} fill="#E6D3AE" stroke={INK} strokeWidth={5} />
		<ellipse cx={leakX} cy={40} rx={170} ry={46} fill="#C9B184" opacity={0.75} />
		<path d={`M${leakX - 90} 30 L${leakX - 40} 52 L${leakX - 10} 24 L${leakX + 30} 60 L${leakX + 80} 34`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
	</g>
);

/**
 * Real-world living room for the ending (master HomeLivingRoom + leak).
 * Leak drips at leakX, landing on the floor at floorY.
 */
export const LeakyLivingRoom = ({ leakX = 700, floorY = 1500, puddle = 1 }: { leakX?: number; floorY?: number; puddle?: number }) => (
	<>
		<HomeLivingRoom />
		<Overlay>
			{/* Rain outside the window (master window: x 642..998, y 152..568) */}
			<Rain x={642} y={152} w={356} h={416} seed={7} />
			<LeakCeiling leakX={leakX} />
			{/* Puddle and the second, smaller leak only when the drips reach the real floor */}
			{puddle > 0 && floorY >= 1200 ? <Puddle x={leakX} y={floorY + 10} grow={puddle} /> : null}
			<Drips x={leakX} yTop={96} yFloor={floorY} period={20} />
			{floorY >= 1200 ? <Drips x={leakX > 540 ? leakX - 260 : leakX + 260} yTop={96} yFloor={Math.min(1900, floorY + 60)} period={27} offset={9} size={0.8} /> : null}
		</Overlay>
	</>
);

/**
 * Front of the sofa seat, drawn AFTER a character to make them look seated
 * (legs hidden inside the seat). Same colors as the master living-room sofa.
 */
export const SofaSeatFront = ({ x0 = -60, x1 = 1140, y = 1360 }: { x0?: number; x1?: number; y?: number }) => (
	<Overlay>
		<rect x={x0} y={y} width={x1 - x0} height={240} rx={34} fill="#7B6CD9" stroke={INK} strokeWidth={OW} />
		<rect x={x0 + 4} y={y + 150} width={x1 - x0 - 8} height={86} fill="#5E50B8" />
		<rect x={x0 + 30} y={y + 18} width={x1 - x0 - 60} height={18} rx={9} fill="#9A8DF0" />
		<rect x={x0} y={y} width={x1 - x0} height={240} rx={34} fill="none" stroke={INK} strokeWidth={OW} />
	</Overlay>
);
