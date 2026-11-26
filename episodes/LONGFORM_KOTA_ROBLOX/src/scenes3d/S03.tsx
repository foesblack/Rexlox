import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Panel3D, panelBox, type PanelAt } from '../three/props3d';
import { At, MARKET, Market3D, marketColliders, shiftBoxes } from '../three/sets3d';
import { Block3D, FarCrowd, Goods, Hotbar } from '../three/city3d';
import { SHOTS } from '../three/shots/S03.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { CornerCard } from '../ui';
import { handsOf, mem, ramp, Scene3D, useScene3D } from './common3d';

/**
 * S03 — ORANG YANG PALING TAHU. Market. Every mechanic is shown working physically:
 *  inventory — the trader strains under sacks → taps the hip → the pile shrinks into slot 1 → he lifts
 *  his arms, weightless ("Ringan!") → pulls in an oversized load that swings past a passer-by → it fits;
 *  blocks — Rexlox places / moves / removes one block at the road works, then the road worker fills the
 *  hole himself. The child asks how to turn the city back; the sky panel points to the town centre; a
 *  teenager asks Rexlox to lead; the group follows him down the road (narrator).
 */
const PILE_IN = 204;
const BIG_MOVE = [340, 378] as const;
const BIG_IN = 398;
const DEMO = { put: 724, move: 752, gone: 786 };
const FIX = [850, 870, 890];
const SKY = 1100;
const GO = 1414;
const T = MARKET.works;
const CROWD: Figure[] = [
	{ x: -9.2, z: -3.2, yaw: 0.2, act: 'trade', s: 7 },
	{ x: -6.0, z: -3.4, yaw: 0, act: 'trade', s: 6 },
	{ x: -1.4, z: -3.3, yaw: -0.3, s: 11 },
	{ x: 1.4, z: -3.6, yaw: 0.4, act: 'bend', s: 8 },
	{ x: -11, z: 1.4, act: 'walk', x2: -1, z2: 1.8, s: 9 },
	{ x: 9.6, z: -1.2, yaw: -0.8, s: 2 },
	{ x: 8.2, z: -1.0, yaw: 0.5, s: 10 },
	{ x: -7.6, z: 2.6, act: 'walk', x2: 6, z2: 2.6, s: 4 },
	{ x: 6.8, z: 0.4, act: 'walk', x2: 6.8, z2: -3.4, s: 3 },
	// the passer-by the oversized load nearly hits (ducks aside, keeps walking)
	{ x: -9, z: 1.0, act: 'enter', from: 300, x2: -1.4, z2: 1.9, yaw: 0.8, s: 9 },
	// background across the road
	{ x: -12, z: 10.8, act: 'walk', x2: 10, z2: 10.8, s: 12 },
	{ x: 4, z: 11.2, yaw: Math.PI, s: 13 },
	{ x: -3, z: 11.0, yaw: Math.PI, act: 'trade', s: 0 },
	// the ones who gather around Rexlox for the sky message, then follow him
	{ x: -4.2, z: 3.2, yaw: 2.6, act: 'enter', from: 1150, x2: 1.6, z2: 3.8, s: 5 },
	{ x: 9.6, z: 3.4, yaw: -2.6, act: 'enter', from: 1170, x2: 5.6, z2: 3.6, s: 1 },
	{ x: 1.2, z: 4.0, act: 'leave', from: GO + 40, x2: 18, z2: 3.8, s: 14 },
	{ x: 2.6, z: 4.4, act: 'leave', from: GO + 60, x2: 18, z2: 4.4, s: 15 },
];
export const S03 = () => {
	const { f, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const D1 = L('PEDAGANG_001');
	const D2 = L('PEDAGANG_002');
	const R2 = L('REXLOX_002');
	const D3 = L('PEDAGANG_003');
	const R3 = L('REXLOX_003');
	const T1 = L('PETUGAS_JALAN_001');
	const R4 = L('REXLOX_004');
	const T2 = L('PETUGAS_JALAN_002');
	const K1 = L('PEMAIN_KECIL_001');
	const S1 = L('SISTEM_001');
	const W1 = L('WARGA_PEMANGGIL_001');
	const R5 = L('REXLOX_005');
	const mk = (x: number) => X('MARKET', x);
	const skyAt: PanelAt = { pos: P('MARKET', 0.6, 7.2, -5.4), yaw: 0, w: 5.2 };
	const sky: UIData = { title: 'KOTA', tone: 'teal', blocks: [{ k: 'big', text: 'TRANSFORMASI SELESAI', px: 110 }, { k: 'note', text: 'PENGATURAN → PUSAT KOTA', tone: 'gold' }] };
	const follow = (x: number, z: number, d: number): Member3D['path'] => [
		[0, mk(x), z],
		[GO + d, mk(x), z],
		[GO + d + 260, mk(x + 15), z + 0.4],
	];
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, mk(-0.6), 0.7],
				[470, mk(-0.6), 0.7],
				[532, mk(3.0), 1.8],
				[960, mk(3.0), 1.8],
				[990, mk(2.9), 2.2],
				[GO, mk(2.9), 2.2],
				[GO + 260, mk(17.6), 2.8],
			],
			{
				yaw: [
					[0, -1.1],
					[R2.s, -1.3],
					[470, 1.3],
					[540, 0.95],
					[K1.s - 20, -0.8],
					[S1.s + 10, -0.2],
					[W1.s, 0.9],
					[R5.s, 0.4],
				],
				look: [
					[0, 'PEDAGANG'],
					[PILE_IN - 12, P('MARKET', -3.6, 0.6, -0.9)],
					[PILE_IN + 14, 'PEDAGANG'],
					[R2.s + 10, P('MARKET', -4.4, 1.2, -1.2)],
					[D3.e, 'PEDAGANG'],
					[480, 'PETUGAS_JALAN'],
					[DEMO.put - 20, P('MARKET', T.x - 0.1, 0.4, T.z + 0.3)],
					[R4.e - 10, 'PETUGAS_JALAN'],
					[FIX[0] - 10, P('MARKET', T.x, 0.3, T.z - 0.8)],
					[K1.s, 'PEMAIN_KECIL'],
					[S1.s + 6, P('MARKET', 0.6, 7.2, -5.4)],
					[W1.s, 'WARGA_PEMANGGIL'],
					[GO, P('MARKET', 18, 1.8, 3)],
				],
				acts: [
					{ from: R1.s + 2, to: R1.e + 10, clip: M.showInventory },
					{ from: R2.s, to: R2.e, clip: M.reachAndStop },
					{ from: R3.s + 6, to: R3.e, clip: M.explain('R') },
					{ from: DEMO.put - 24, to: DEMO.gone + 8, clip: M.buildAim('R', 30, 1.0) },
					{ from: K1.e - 8, to: K1.e + 40, clip: M.thinking },
					{ from: R5.s - 6, to: R5.e + 20, clip: M.callOver },
				],
				face: [
					[0, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
					[R2.s, { eyes: 'wide', brows: 'worried', mouth: 'open' }],
					[D3.s + 20, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
					[R3.s, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
					[K1.s + 20, { eyes: 'listen', brows: 'skeptic', mouth: 'closed' }],
					[S1.s + 10, { eyes: 'wide', brows: 'up', mouth: 'closed' }],
					[W1.s + 40, { eyes: 'smug', brows: 'up', mouth: 'smile' }],
				],
			},
		),
		mem('PEDAGANG', [[0, mk(-2.4), -0.4], [GO + 70, mk(-2.4), -0.4], [GO + 330, mk(12.4), 1.4]], {
			yaw: [[0, 0.6], [D1.s + 10, 1.0], [BIG_MOVE[0] - 14, -1.9], [BIG_IN + 8, 0.9], [GO, 1.2]],
			look: [[0, P('MARKET', -3.6, 0.6, -0.9)], [R1.s + 20, 'REXLOX'], [PILE_IN - 8, P('MARKET', -2.0, 2.2, 0.2)], [D2.e, 'REXLOX'], [BIG_MOVE[0], P('MARKET', -5.0, 1.2, -1.6)], [D3.s, 'REXLOX'], [480, 'REXLOX']],
			acts: [
				{ from: 0, to: R1.s + 30, clip: M.liftHeavy },
				{ from: PILE_IN - 22, to: PILE_IN + 4, clip: M.tapSide(PILE_IN - 6, 'R', 0.2, 0.35) },
				{ from: D2.s - 6, to: D2.e + 10, clip: M.liftLight },
				{ from: BIG_MOVE[0] - 10, to: BIG_IN + 6, clip: M.buildAim('R', 40, 1.2) },
				{ from: D3.s, to: D3.e, clip: M.cheer },
			],
			face: [[0, { eyes: 'firm', brows: 'worried', mouth: 'firm' }], [D2.s - 2, { eyes: 'wide', brows: 'up', mouth: 'open' }], [D2.e, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
		mem('PETUGAS_JALAN', follow(5.6, 1.2, 30), {
			yaw: [[0, -0.4], [R3.s - 30, -1.3], [FIX[0] - 30, -2.4], [T2.s - 6, -1.2], [S1.s + 10, -0.3]],
			look: [[0, P('MARKET', T.x, 0.3, T.z - 0.8)], [R3.s, 'REXLOX'], [DEMO.put - 6, P('MARKET', T.x - 0.1, 0.4, T.z + 0.3)], [R4.e, 'REXLOX'], [FIX[0] - 20, P('MARKET', T.x + 0.3, 0.3, T.z - 0.5)], [T2.s, 'REXLOX'], [S1.s + 4, P('MARKET', 0.6, 7.2, -5.4)], [W1.s, 'WARGA_PEMANGGIL']],
			acts: [
				{ from: 0, to: R3.s - 20, clip: M.workLow },
				{ from: T1.s, to: T1.e, clip: M.explain('L') },
				{ from: FIX[0] - 20, to: FIX[2] + 10, clip: M.buildAim('L', 20, 0.9) },
				{ from: T2.s, to: T2.e + 6, clip: M.pleasedNod },
			],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [DEMO.gone, { eyes: 'wide', brows: 'up', mouth: 'closed' }], [T2.s, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }]],
		}),
		mem('PEMAIN_KECIL', [[0, mk(-0.6), 4.6], [940, mk(-0.6), 4.6], [985, mk(1.7), 3.2], [GO + 20, mk(1.7), 3.2], [GO + 280, mk(16.4), 3.4]], {
			visible: (fr) => (fr >= 900 ? 1 : 0),
			yaw: [[900, 1.2], [990, 2.6]],
			look: [[900, 'REXLOX'], [S1.s + 4, P('MARKET', 0.6, 7.2, -5.4)], [W1.s, 'REXLOX']],
			acts: [{ from: K1.s + 4, to: K1.e, clip: M.explain('R') }],
			face: [[900, { eyes: 'listen', brows: 'up', mouth: 'closed' }]],
		}),
		mem('WARGA_PEMANGGIL', [[0, mk(6.6), 3.6], [1236, mk(6.6), 3.6], [1258, mk(4.6), 3.2], [GO + 40, mk(4.6), 3.2], [GO + 300, mk(19.0), 3.6]], {
			visible: (fr) => (fr >= 1200 ? 1 : 0),
			yaw: [[1200, -1.6], [1260, -1.9]],
			look: [[1200, 'REXLOX']],
			acts: [{ from: W1.s + 6, to: W1.e, clip: M.callOver }],
			face: [[1200, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }]],
		}),
	];
	const big = f < BIG_MOVE[0] ? 0 : ramp(f, BIG_MOVE[0], BIG_MOVE[1]);
	const blockP = (fr: number): [number, number, number] => (fr < DEMO.move ? [T.x - 0.2, 0.25, T.z + 0.6] : [T.x - 0.2 + 0.9 * ramp(fr, DEMO.move - 6, DEMO.move + 6), 0.25, T.z + 0.6]);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="city"
			background="#E8F3FF"
			collide={(fr) => [...shiftBoxes('MARKET', marketColliders()), ...crowdBoxes(CROWD, fr, mk(0)), ...(fr >= SKY ? [panelBox(skyAt, sky)] : [])]}
			checks={{ acting: { listeners: ['PEDAGANG', 'PETUGAS_JALAN'] } }}
			world={(cast) => {
				const hd = handsOf(cast.PEDAGANG.pose, 'PEDAGANG').mid;
				return (
					<>
						<At place="MARKET">
							<Market3D f={f} />
							<Crowd3D figures={CROWD} f={f} />
							<FarCrowd n={28} x0={-30} x1={30} z0={14} z1={19} f={f} seed={5} />
							<Goods p={[-3.6, 0, -0.9]} k={f < PILE_IN ? 1 : Math.max(0, 1 - (f - PILE_IN) / 8)} />
							<Goods p={[-5.0 + 1.0 * big, 0, -1.6 + 1.0 * big + 0.6 * Math.sin(Math.PI * big)]} big k={f < BIG_IN ? 1 : Math.max(0, 1 - (f - BIG_IN) / 10)} />
							{f >= DEMO.put - 4 && f < DEMO.gone + 8 ? <Block3D p={blockP(f)} s={[0.9, 0.5, 0.9]} c="#FFC83D" k={f < DEMO.put ? Math.max(0, (f - DEMO.put + 4) / 4) : f < DEMO.gone ? 1 : Math.max(0, 1 - (f - DEMO.gone) / 8)} /> : null}
							{FIX.map((t, i) => (
								<Block3D key={t} p={[T.x - 0.6 + i * 0.6, 0.12, T.z - 0.35]} s={[0.6, 0.24, 0.6]} c="#A8B0BE" k={Math.max(0, Math.min(1, (f - t + 6) / 6))} studs={false} />
							))}
						</At>
						{(f >= PILE_IN - 10 && f < 300) || (f >= BIG_IN - 10 && f < 470) ? <Hotbar p={[hd[0], hd[1] + 1.25, hd[2]]} fill={f >= BIG_IN ? 2 : f >= PILE_IN ? 1 : 0} pulse={f >= BIG_IN ? Math.max(0, 1 - (f - BIG_IN) / 20) : f >= PILE_IN ? Math.max(0, 1 - (f - PILE_IN) / 20) : 0} yaw={0.3} /> : null}
						<Panel3D at={skyAt} data={sky} show={f < SKY ? 0 : ramp(f, SKY, SKY + 14) * (1 - ramp(f, 1390, 1410))} />
					</>
				);
			}}
			overlay={<CornerCard text="PASAR KOTA" from={6} to={90} color="#FFD25A" side="L" />}
		/>
	);
};
