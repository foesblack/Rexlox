import { FONT, UI } from '../style/tokens';
import { Cloud, INK, OW, PAD, SetSvg, Sky, Tree, W } from './SetSvg';

/**
 * Roblox world plaza, style v2 "game world" establishing set
 * (SCENE_STYLE.md §0.3): high camera over a tiled plaza with buildings across
 * the back (signs are parameters), a fountain, trees and a round spawn pad in
 * the middle. Add the HUD (RobloxHud) and small NPC crowds in the shot.
 */
export type PlazaBuilding = { label: string; color: string; roof: string };

const DEFAULT_BUILDINGS: PlazaBuilding[] = [
	{ label: 'KANTIN', color: '#FF8A65', roof: '#D7343F' },
	{ label: 'SEKOLAH', color: '#4C7BE8', roof: '#2F4FC0' },
	{ label: 'ARCADE', color: '#FFD43B', roof: '#E0A800' },
];

export const PLAZA_SPAWN = { x: 540, y: 1180 };

export const RobloxPlaza = ({ buildings = DEFAULT_BUILDINGS, horizon = 520 }: { buildings?: PlazaBuilding[]; horizon?: number }) => (
	<SetSvg>
		<Sky id="rx-plaza-sky" bottom={horizon + 40} />
		<Cloud x={150} y={150} s={0.8} />
		<Cloud x={880} y={90} s={0.6} />
		{/* Hills */}
		<path d={`M${-PAD} ${horizon} Q200 ${horizon - 120} 520 ${horizon - 20} Q820 ${horizon - 150} ${W + PAD} ${horizon - 30} V${horizon + 60} H${-PAD} Z`} fill="#8FD07A" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
		{/* Buildings */}
		{buildings.map((b, i) => {
			const bw = 340;
			const x = 540 + (i - (buildings.length - 1) / 2) * 370 - bw / 2;
			const h = i === Math.floor(buildings.length / 2) ? 420 : 300;
			const top = horizon + 120 - h;
			return (
				<g key={b.label}>
					<rect x={x} y={top} width={bw} height={h} fill={b.color} stroke={INK} strokeWidth={OW} />
					<rect x={x + bw - 50} y={top + 4} width={46} height={h - 8} fill="rgba(15,18,28,0.12)" />
					<rect x={x - 12} y={top - 34} width={bw + 24} height={40} rx={10} fill={b.roof} stroke={INK} strokeWidth={OW} />
					{Array.from({ length: Math.floor((h - 150) / 90) }, (_, r) =>
						[0, 1, 2].map((c) => (
							<rect key={`${r}-${c}`} x={x + 34 + c * 98} y={top + 30 + r * 90} width={70} height={60} rx={8} fill="#BFE6FF" stroke={INK} strokeWidth={5} />
						)),
					)}
					<rect x={x + 30} y={horizon + 20} width={bw - 60} height={64} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
					<text x={x + bw / 2} y={horizon + 68} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={44} fill={b.roof}>
						{b.label}
					</text>
				</g>
			);
		})}
		{/* Plaza tiles */}
		<rect x={-PAD} y={horizon + 120} width={W + PAD * 2} height={2400} fill="#F3E7CF" />
		<line x1={-PAD} y1={horizon + 120} x2={W + PAD} y2={horizon + 120} stroke={INK} strokeWidth={OW} />
		{Array.from({ length: 14 }, (_, i) => (
			<line key={`h${i}`} x1={-PAD} y1={horizon + 220 + i * 130} x2={W + PAD} y2={horizon + 220 + i * 130} stroke="#E2D2B1" strokeWidth={5} />
		))}
		{Array.from({ length: 13 }, (_, i) => (
			<line key={`v${i}`} x1={-PAD + i * 160} y1={horizon + 120} x2={-PAD + i * 160 + (i - 6) * 60} y2={horizon + 2400} stroke="#E2D2B1" strokeWidth={5} />
		))}
		{/* Fountain */}
		<g transform={`translate(140 ${horizon + 380})`}>
			<ellipse cx={0} cy={0} rx={130} ry={50} fill="#9ED8FF" stroke={INK} strokeWidth={OW} />
			<ellipse cx={0} cy={-6} rx={96} ry={32} fill="#BFE6FF" />
			<rect x={-16} y={-110} width={32} height={100} fill="#C9D3DE" stroke={INK} strokeWidth={6} />
			<path d="M0 -110 Q-50 -150 -70 -60 M0 -110 Q50 -150 70 -60" fill="none" stroke="#7FD3F7" strokeWidth={10} strokeLinecap="round" />
		</g>
		<Tree x={960} y={horizon + 330} s={0.9} />
		<Tree x={-20} y={horizon + 760} s={1.1} />
		{/* Spawn pad */}
		<g transform={`translate(${PLAZA_SPAWN.x} ${PLAZA_SPAWN.y})`}>
			<ellipse cx={0} cy={18} rx={230} ry={70} fill="#C9D3DE" stroke={INK} strokeWidth={OW} />
			<ellipse cx={0} cy={0} rx={230} ry={70} fill="#EEF2F6" stroke={INK} strokeWidth={OW} />
			<ellipse cx={0} cy={0} rx={150} ry={42} fill="none" stroke="#4CC9FF" strokeWidth={12} />
			<ellipse cx={0} cy={0} rx={70} ry={20} fill="#4CC9FF" />
		</g>
	</SetSvg>
);
