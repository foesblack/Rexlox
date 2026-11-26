import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Panel3D, panelBox, type PanelAt } from '../three/props3d';
import { At, PLAY, Play3D, playColliders, shiftBoxes } from '../three/sets3d';
import { FarCrowd, Goods, Hotbar } from '../three/city3d';
import { SHOTS } from '../three/shots/S05.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D, PathKey } from '../three/performer';
import { CornerCard } from '../ui';
import { handsOf, mem, ramp, Scene3D, useScene3D } from './common3d';
import { lastChange, respawnAt, RespawnHud } from './kota';

/**
 * S05 — KOTA TEMPAT BERMAIN. Montage with readable cause → effect → reaction, every citizen with a goal:
 * the office worker takes the speed lane (20 minutes → 20 seconds); the trader moves goods by inventory;
 * the driver studies the bus settings; the road worker builds a continuous bridge while Rexlox removes
 * blocks from his own lane to leave gaps ("too easy is boring"); the child hesitates; Rexlox shows the
 * hops; the teenager behind him misses, drops out of sight and reappears on the spawn pad → 100 → 99.
 */
const R = PLAY.laneR;
const HOPS_R = [948, 970, 992, 1014];
const PEL = { t1: 976, t2: 998, gone: 1024, back: 1040 };
/** Hop chain along lane R: [x0, pads…, x end], take-offs at ts. */
const hopPath = (xs: number[], ts: number[], z: number): PathKey[] => xs.slice(1).flatMap((x, i) => [[ts[i], X('PLAY', xs[i]), z] as PathKey, [ts[i] + 14, X('PLAY', x), z] as PathKey]);
const CROWD: Figure[] = [
	{ x: -10.4, z: -2.4, yaw: 0.8, s: 0 },
	{ x: -11.6, z: 3.0, yaw: 1.2, s: 9, act: 'cheer', from: 0, to: 120 },
	{ x: -8.2, z: 4.6, act: 'walk', x2: -12, z2: 4.6, s: 4 },
	{ x: 9.0, z: 3.6, act: 'run', x2: 15, z2: 3.6, s: 3 },
	{ x: 13.6, z: 1.2, yaw: -1.6, s: 6, act: 'trade' },
	{ x: 15.0, z: -1.6, yaw: -2.0, s: 10 },
	{ x: 8.4, z: -6.6, act: 'walk', x2: 15, z2: -6.6, s: 2 },
	{ x: -12.4, z: -4.6, yaw: 0.6, s: 11 },
	{ x: -7.4, z: 2.6, yaw: 1.0, s: 1, act: 'cheer', from: 1000, to: 1060 },
	{ x: 12.0, z: 4.8, yaw: -2.6, s: 5, act: 'cheer', from: 1036, to: 1120 },
	{ x: -13, z: 0.6, act: 'dash', from: 300, x2: -6.2, z2: 0.6, s: 13 },
	{ x: 14.4, z: -3.8, yaw: -1.2, s: 15 },
];
export const S05 = () => {
	const { f, L } = useScene3D();
	const G1 = L('PEGAWAI_001');
	const R1 = L('REXLOX_001');
	const B1 = L('PENGEMUDI_BUS_001');
	const R2 = L('REXLOX_002');
	const T1 = L('PETUGAS_JALAN_001');
	const R3 = L('REXLOX_003');
	const K1 = L('PEMAIN_KECIL_001');
	const R4 = L('REXLOX_004');
	const W1 = L('WARGA_PELONCAT_001');
	const R5 = L('REXLOX_005');
	const pl = (x: number) => X('PLAY', x);
	const busAt: PanelAt = { pos: P('PLAY', 8.6, 1.9, -3.2), yaw: 0.25, w: 1.5 };
	const busUI: UIData = { title: 'PENGATURAN BUS', tone: 'gold', blocks: [{ k: 'rows', rows: [['BENSIN', f >= R2.s + 20 ? 'TAK TERBATAS' : '???', f >= R2.s + 20 ? 'green' : 'plain'], ['KECEPATAN', 'x2', 'gold']] }] };
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, pl(7.4), 1.6],
				[262, pl(7.4), 1.6],
				[330, pl(8.0), -1.6],
				[520, pl(8.0), -1.6],
				[600, pl(-6.0), 1.9],
				[930, pl(-6.0), 1.9],
				[942, pl(-5.6), R],
				...hopPath([-5.6, ...PLAY.pads], HOPS_R, R),
				[1040, pl(6.8), R],
				[1300, pl(6.8), R],
			],
			{
				gait: (fr) => (fr >= 520 && fr < 600 ? 'run' : 'walk'),
				yaw: [
					[0, 1.2],
					[R1.s, 1.0],
					[340, 0.5],
					[R2.s, 0.9],
					[606, 1.4],
					[T1.s, -1.9],
					[R3.s + 20, -0.6],
					[K1.s, -1.6],
					[1044, -1.4],
				],
				look: [
					[0, 'PEGAWAI'],
					[262, 'PENGEMUDI_BUS'],
					[R2.s + 6, P('PLAY', 8.6, 1.9, -3.2)],
					[R2.e, 'PENGEMUDI_BUS'],
					[600, P('PLAY', -3.0, 0, R)],
					[T1.s, 'PETUGAS_JALAN'],
					[K1.s, 'PEMAIN_KECIL'],
					[942, P('PLAY', -2, 0.2, R)],
					[1040, 'WARGA_PELONCAT'],
					[R5.s, 'PEMAIN_KECIL'],
				],
				acts: [
					{ from: R1.s, to: R1.e, clip: M.proudStance },
					{ from: R2.s + 6, to: R2.e + 10, clip: M.pointSide('L', 0.1) },
					{ from: 610, to: 700, clip: M.buildAim('R', 22, 0.7) },
					{ from: R3.s, to: R3.e, clip: M.shrug },
					{ from: R4.s, to: R4.e, clip: M.point('R', 0) },
					...HOPS_R.map((t) => ({ from: t - 10, to: t + 22, clip: M.hopArc(10, 14, 0.8), blendIn: 1, blendOut: 3 })),
					{ from: R5.s + 4, to: R5.e, clip: M.cheer },
				],
				face: [
					[0, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
					[T1.s + 20, { eyes: 'smug', brows: 'up', mouth: 'smallSmile' }],
					[R4.s, { eyes: 'pleased', brows: 'up', mouth: 'smile' }],
					[PEL.gone, { eyes: 'wide', brows: 'up', mouth: 'open' }],
					[PEL.back + 6, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
				],
			},
		),
		mem('PEGAWAI', [[0, pl(-9.4), PLAY.laneFast], [8, pl(-9.4), PLAY.laneFast], [96, pl(8.8), 2.4], [GLINE(G1.s), pl(8.8), 2.4], [400, pl(15), PLAY.laneFast]], {
			gait: (fr) => (fr < 100 ? 'run' : 'walk'),
			yaw: [[100, -1.2]],
			look: [[100, 'REXLOX'], [R1.e + 20, null]],
			acts: [{ from: G1.s, to: G1.e, clip: M.explain('R') }, { from: R1.s + 10, to: R1.e + 10, clip: M.laugh }],
			face: [[0, { eyes: 'wide', brows: 'up', mouth: 'open' }], [100, { eyes: 'pleased', brows: 'up', mouth: 'smile' }]],
		}),
		mem('PEDAGANG', [[0, pl(12.6), 2.4], [200, pl(12.6), 2.4], [250, pl(14.2), 0.4]], {
			yaw: [[0, -2.4]],
			look: [[0, P('PLAY', 11.4, 0.5, 1.4)], [G1.s, 'PEGAWAI']],
			acts: [{ from: 20, to: 70, clip: M.tapSide(40, 'R', 0.2, 0.35) }, { from: 120, to: 190, clip: M.showInventory }],
		}),
		mem('PENGEMUDI_BUS', [[0, pl(9.2), -2.2]], {
			yaw: [[0, -0.6], [B1.s - 10, -1.6], [R2.e + 10, -0.4]],
			look: [[0, P('PLAY', 8.6, 1.9, -3.2)], [B1.s - 6, 'REXLOX'], [R2.s + 10, P('PLAY', 8.6, 1.9, -3.2)]],
			acts: [{ from: 40, to: B1.s - 10, clip: M.thinking }, { from: B1.s, to: B1.e, clip: M.shrug }, { from: R2.e + 12, to: R2.e + 60, clip: M.pleasedNod }],
			face: [[0, { eyes: 'focus', brows: 'skeptic', mouth: 'firm' }], [R2.e + 14, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }]],
		}),
		mem('PETUGAS_JALAN', [[0, pl(-6.2), PLAY.laneP + 0.6]], {
			yaw: [[0, 1.4], [T1.s - 6, 0.1], [R3.e + 10, 1.4]],
			look: [[0, P('PLAY', -2, 0, PLAY.laneP)], [T1.s - 10, 'REXLOX'], [R3.e + 10, P('PLAY', 2, 0, PLAY.laneP)]],
			acts: [{ from: 480, to: T1.s - 10, clip: M.buildAim('R', 12, 0.8) }, { from: T1.s, to: T1.e, clip: M.explain('L') }, { from: R3.e + 10, to: 880, clip: M.buildAim('R', 14, 0.8) }],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [R3.s + 20, { eyes: 'listen', brows: 'skeptic', mouth: 'firm' }]],
		}),
		mem('PEMAIN_KECIL', [[0, pl(-7.4), 0.4]], {
			yaw: [[0, 1.4], [K1.s - 8, 0.6], [940, 1.5]],
			look: [[0, P('PLAY', -3.4, 0.2, R)], [K1.s, 'REXLOX'], [942, 'REXLOX'], [PEL.t2, 'WARGA_PELONCAT'], [PEL.back, P('PLAY', -9, 1.2, 1.2)], [R5.s + 40, P('PLAY', 12.6, 7.0, -9.5)]],
			acts: [{ from: K1.s, to: K1.e, clip: M.lookAtFeet }, { from: PEL.gone - 4, to: PEL.gone + 40, clip: M.startle }],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [PEL.back + 30, { eyes: 'focus', brows: 'worried', mouth: 'closed' }]],
		}),
		mem(
			'WARGA_PELONCAT',
			[
				[0, pl(-8.6), 2.6],
				[940, pl(-8.6), 2.6],
				[968, pl(-5.8), R + 0.2],
				[PEL.t1, pl(-5.8), R + 0.2],
				[PEL.t1 + 14, pl(-3.4), R + 0.2],
				[PEL.t2, pl(-3.4), R + 0.2],
				[PEL.t2 + 12, pl(-2.05), R + 0.2],
				[PEL.gone, pl(-2.0), R + 0.2, -5.5],
				[PEL.back, pl(PLAY.spawn[0]), PLAY.spawn[2], 0, 'cut'],
			],
			{
				gait: (fr) => (fr >= 940 && fr < 970 ? 'run' : 'walk'),
				visible: (fr) => (fr >= PEL.gone - 6 && fr < PEL.back ? Math.max(0, (PEL.gone - fr) / 6) : fr >= PEL.back ? Math.min(1, (fr - PEL.back) / 8) : 1),
				yaw: [[0, 1.0], [PEL.back, 0.4], [W1.s, 0.8]],
				look: [[0, 'REXLOX'], [PEL.t1 - 4, P('PLAY', -2, 0, R)], [PEL.back + 4, null], [W1.s, P('PLAY', -2, 0.5, R)]],
				acts: [
					{ from: PEL.t1 - 10, to: PEL.t1 + 22, clip: M.hopArc(10, 14, 0.8), blendIn: 1, blendOut: 3 },
					{ from: PEL.t2 - 10, to: PEL.t2 + 12, clip: M.hopArc(10, 30, 0.5), blendIn: 1, blendOut: 1 },
					{ from: PEL.t2 + 10, to: PEL.gone, clip: M.fallFlail, blendIn: 3 },
					{ from: W1.s, to: W1.e + 20, clip: M.handsOnHead },
				],
				face: [[0, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [PEL.t2 + 8, { eyes: 'wide', brows: 'worried', mouth: 'open' }], [PEL.back + 4, { eyes: 'wide', brows: 'up', mouth: 'open' }], [W1.e + 10, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }]],
			},
		),
	];
	const tower = respawnAt('S05', f);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="play"
			background="#DDEBFF"
			collide={(fr) => [...shiftBoxes('PLAY', playColliders()), ...crowdBoxes(CROWD, fr, pl(0)), panelBox(busAt, busUI)]}
			checks={{ intended: [{ who: 'WARGA_PELONCAT', part: 'body', with: 'celah', from: PEL.t2 + 12, to: PEL.back, reason: 'jatuh ke celah (bukan kematian): hilang lalu muncul di titik aman' }] }}
			world={(cast) => {
				const hd = handsOf(cast.PEDAGANG.pose, 'PEDAGANG').mid;
				return (
					<>
						<At place="PLAY">
							<Play3D f={f} tower={tower} towerFlash={lastChange('S05', f)} bridge={ramp(f, 480, 640)} gaps={ramp(f, 610, 700)} spawnFlash={[PEL.back]} />
							<Crowd3D figures={CROWD} f={f} />
							<FarCrowd n={30} x0={-30} x1={30} z0={-22} z1={-14} f={f} seed={21} y={0} />
							<Goods p={[11.4, 0, 1.4]} k={f < 40 ? 1 : Math.max(0, 1 - (f - 40) / 8)} />
							<Goods p={[14.6, 0, -0.8]} k={f < 236 ? 0 : Math.min(1, (f - 236) / 8)} />
						</At>
						{f >= 30 && f < 120 ? <Hotbar p={[hd[0], hd[1] + 1.2, hd[2]]} fill={1} pulse={Math.max(0, 1 - (f - 40) / 20)} yaw={-0.4} /> : null}
						<Panel3D at={busAt} data={busUI} stand />
					</>
				);
			}}
			overlay={
				<>
					<RespawnHud scene="S05" />
					<CornerCard text="MODE PERMAINAN" from={6} to={90} color="#FF9C9C" side="L" />
				</>
			}
		/>
	);
};
/** Pegawai holds his spot from the end of the dash until he walks off after his line. */
const GLINE = (s: number) => s + 120;
