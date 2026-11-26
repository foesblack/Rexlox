import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { At, Routes3D, routesColliders, shiftBoxes } from '../three/sets3d';
import { Block3D, FarCrowd, Hotbar, SPARE_C } from '../three/city3d';
import { SHOTS } from '../three/shots/S10.ts';
import type { Member3D } from '../three/performer';
import { CornerCard } from '../ui';
import { handsOf, mem, ramp, Scene3D, useScene3D } from './common3d';
import { RespawnHud } from './kota';

/**
 * S10 — RENCANA BISA DIIKUTI. At the junction of the real routes. Rexlox explains (three switches open the
 * centre door; someone goes in and presses recovery) — and then listens: the road worker takes lane A (the
 * bridge from the low building), the driver knows the service path behind the block (lane B), the child has
 * read the pattern of the green stairs (two up, one down). "Is this enough?" — Rexlox keeps part of the
 * yellow blocks aside as a spare (planted here, used in S12). Montage under the narrator: the bridge grows
 * block by block, the debris on the service path is cleared, the stairs are watched, everyone takes a lane.
 */
const SPARE_GO = [1342, 1404] as const;
const BRIDGE = [1440, 1880] as const;
const DEBRIS = [1560, 1610, 1660];
const CROWD: Figure[] = [
	{ x: -6.4, z: 6.4, yaw: 2.8, s: 9 },
	{ x: 6.8, z: 6.6, yaw: -2.6, s: 4 },
	{ x: -9.4, z: 4.2, yaw: 1.6, s: 12 },
	{ x: 9.6, z: 4.8, yaw: -1.4, s: 13 },
	{ x: -1.8, z: 7.0, yaw: 3.1, s: 0 },
	{ x: 3.0, z: 7.2, yaw: 3.0, s: 10 },
	// helpers in the montage: hold blocks for the bridge, carry material
	{ x: -10.2, z: 1.6, act: 'enter', from: BRIDGE[0] - 30, x2: -9.2, z2: 0.6, yaw: Math.PI, s: 14 },
	{ x: -11.0, z: 3.0, act: 'enter', from: BRIDGE[0] - 10, x2: -10.4, z2: -1.6, yaw: 1.6, s: 6 },
	{ x: 8.0, z: 3.4, act: 'enter', from: 1500, x2: 8.6, z2: 0.8, yaw: Math.PI, s: 2 },
	{ x: -4.6, z: 5.6, act: 'enter', from: 1520, x2: -4.0, z2: 1.6, yaw: Math.PI, s: 11 },
];
export const S10 = () => {
	const { f, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const T1 = L('PETUGAS_JALAN_001');
	const B1 = L('PENGEMUDI_BUS_001');
	const K1 = L('PEMAIN_KECIL_001');
	const R2 = L('REXLOX_002');
	const K2 = L('PEMAIN_KECIL_002');
	const T2 = L('PETUGAS_JALAN_002');
	const R3 = L('REXLOX_003');
	const rt = (x: number) => X('ROUTES', x);
	const spare = f < SPARE_GO[1] ? 0 : 4;
	const stack = f < SPARE_GO[0] ? 8 : 4;
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, rt(0.4), 3.0],
				[SPARE_GO[0] - 20, rt(0.4), 3.0],
				[SPARE_GO[0], rt(-4.0), 3.0],
				[SPARE_GO[0] + 10, rt(-4.0), 3.0],
				[SPARE_GO[1] - 12, rt(2.7), -1.9],
				[SPARE_GO[1] + 30, rt(2.7), -1.9],
				[1740, rt(2.0), 1.0],
			],
			{
				yaw: [
					[0, 0.2],
					[R1.s + 60, -0.4],
					[R1.s + 130, 0.5],
					[T1.s, -0.8],
					[B1.s, 0.9],
					[K1.s, -0.5],
					[R2.s, -0.6],
					[T2.s, -1.4],
					[R3.s + 40, 0.1],
					[SPARE_GO[1] - 10, 1.5],
					[1760, Math.PI],
				],
				look: [
					[0, P('ROUTES', -8, 1.6, -8)],
					[R1.s + 40, P('ROUTES', 9.4, 1.6, -10)],
					[R1.s + 80, P('ROUTES', -3, 2.8, -8.4)],
					[R1.s + 120, P('ROUTES', 2, 2.5, -11)],
					[R1.e - 20, 'PETUGAS_JALAN'],
					[T1.s + 30, P('ROUTES', -8, 0.4, -4)],
					[T1.e, 'PENGEMUDI_BUS'],
					[B1.s + 60, P('ROUTES', 8, 1.6, -6)],
					[B1.e, 'PEMAIN_KECIL'],
					[K1.s + 40, P('ROUTES', -3, 1.2, -4.4)],
					[R2.s, 'PEMAIN_KECIL'],
					[T2.s, 'PETUGAS_JALAN'],
					[R3.s + 70, P('ROUTES', 3.9, 0.6, -1.9)],
					[R3.e, 'PETUGAS_JALAN'],
					[1760, P('ROUTES', 2, 1.0, -6.5)],
				],
				acts: [
					{ from: R1.s + 20, to: R1.s + 56, clip: M.pointSide('L', 0.9) },
					{ from: R1.s + 56, to: R1.s + 96, clip: M.pointSide('R', 0.9) },
					{ from: R1.s + 120, to: R1.e - 10, clip: M.point('R', 0.25) },
					{ from: T1.s + 10, to: B1.e, clip: M.thinking },
					{ from: R2.s, to: R2.e, clip: M.explain('R') },
					{ from: K2.s + 10, to: K2.e, clip: M.nod },
					{ from: R3.s + 10, to: R3.e - 10, clip: M.explain('L') },
					{ from: SPARE_GO[0] + 2, to: SPARE_GO[0] + 14, clip: M.tapSide(SPARE_GO[0] + 8, 'R', 0.2, 0.35) },
					{ from: SPARE_GO[1] - 18, to: SPARE_GO[1] + 22, clip: M.layBlock(16) },
					{ from: 1780, to: 2000, clip: M.thinking },
				],
				face: [
					[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
					[T1.s, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }],
					[K1.s + 30, { eyes: 'listen', brows: 'up', mouth: 'closed' }],
					[R2.s, { eyes: 'open', brows: 'up', mouth: 'smallSmile' }],
					[K2.e, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }],
					[R3.s, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
					[1780, { eyes: 'focus', brows: 'focus', mouth: 'closed' }],
				],
			},
		),
		mem('PETUGAS_JALAN', [[0, rt(-3.4), 3.6], [BRIDGE[0] - 60, rt(-3.4), 3.6], [BRIDGE[0] - 10, rt(-8.0), 1.0], [BRIDGE[1] + 40, rt(-8.0), 1.0]], {
			yaw: [[0, 0.5], [T1.s, -0.3], [T2.s, 0.9], [BRIDGE[0], Math.PI]],
			look: [[0, 'REXLOX'], [T1.s + 10, P('ROUTES', -11, 1.6, -4.2)], [T1.s + 60, 'REXLOX'], [T2.s, P('ROUTES', -4.8, 0.8, 3.4)], [T2.e, 'REXLOX'], [BRIDGE[0], P('ROUTES', -8, 0, -4)]],
			acts: [
				{ from: T1.s + 6, to: T1.e - 6, clip: M.pointSide('R', 0.8) },
				{ from: T2.s, to: T2.e + 4, clip: M.explain('L') },
				{ from: BRIDGE[0], to: BRIDGE[1], clip: M.buildAim('R', 55, 0.9) },
			],
			face: [[0, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }], [BRIDGE[0], { eyes: 'focus', brows: 'focus', mouth: 'firm' }]],
		}),
		mem('PENGEMUDI_BUS', [[0, rt(4.4), 3.8], [1470, rt(4.4), 3.8], [1520, rt(9.4), 0.4], [DEBRIS[2] + 20, rt(9.4), -6.4], [1900, rt(9.4), -6.4]], {
			yaw: [[0, -0.5], [B1.s, -0.9], [1940, Math.PI]],
			look: [[0, 'REXLOX'], [B1.s + 30, P('ROUTES', 6.5, 2, -5)], [B1.s + 100, 'REXLOX'], [1520, P('ROUTES', 9.4, 0.5, -8)]],
			acts: [{ from: B1.s + 20, to: B1.s + 90, clip: M.pointSide('L', 0.8) }, { from: B1.s + 100, to: B1.e - 6, clip: M.explain('R') }, ...DEBRIS.map((t) => ({ from: t - 14, to: t + 16, clip: M.layBlock(12) }))],
			face: [[0, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }], [B1.s, { eyes: 'focus', brows: 'up', mouth: 'firm' }]],
		}),
		mem('PEMAIN_KECIL', [[0, rt(-1.4), 4.4], [1480, rt(-1.4), 4.4], [1530, rt(-3.0), 0.6]], {
			yaw: [[0, 0.1], [K1.s, -0.4], [R2.s, 0.6], [1540, Math.PI]],
			look: [[0, 'REXLOX'], [K1.s + 10, P('ROUTES', -3, 1.0, -4.4)], [K1.e - 20, 'REXLOX'], [K2.s + 30, P('ROUTES', -3, 1.0, -4.4)], [K2.e, 'REXLOX'], [1540, P('ROUTES', -3, 1.0, -4.4)]],
			acts: [
				{ from: K1.s + 6, to: K1.e - 6, clip: M.pointSide('R', 0.9) },
				{ from: K2.s, to: K2.s + 34, clip: M.point('R', 0.4) },
				{ from: K2.s + 34, to: K2.s + 68, clip: M.point('R', -0.3) },
				{ from: 1560, to: 1900, clip: M.nod },
			],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'closed' }], [K2.e, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }]],
		}),
		mem('PENJAGA', [[0, rt(2.2), 4.8], [1720, rt(2.2), 4.8], [1770, rt(3.4), 1.8]], {
			yaw: [[0, -0.3], [1780, Math.PI - 0.4]],
			look: [[0, 'REXLOX'], [1780, P('ROUTES', 2, 1.4, -11)]],
			face: [[0, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }]],
		}),
	];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="dusk"
			background="#E2C8B0"
			collide={(fr) => [...shiftBoxes('ROUTES', routesColliders()), ...crowdBoxes(CROWD, fr, rt(0))]}
			checks={{ acting: { listeners: ['PETUGAS_JALAN', 'PENGEMUDI_BUS', 'PEMAIN_KECIL'] } }}
			world={(cast) => {
				const hr = handsOf(cast.REXLOX.pose, 'REXLOX').mid;
				return (
					<>
						<At place="ROUTES">
							<Routes3D f={f} bridgeA={ramp(f, BRIDGE[0], BRIDGE[1])} spare={spare} />
							{/* the yellow stack beside the road worker (8 → 4 after the spare is set aside, → 0 into the bridge rails) */}
							{Array.from({ length: 8 }, (_, i) => {
								const left = f < BRIDGE[0] ? stack : Math.max(0, Math.round(4 - 4 * ramp(f, BRIDGE[0], BRIDGE[1])));
								return <Block3D key={i} p={[-4.8 + (i % 2) * 1.05, 0.25 + Math.floor(i / 2) * 0.5, 3.0]} s={[1.0, 0.5, 1.0]} c={SPARE_C} k={i < left ? 1 : 0} />;
							})}
							{/* debris on the service path (lane B), cleared by the driver */}
							{DEBRIS.map((t, i) => (
								<Block3D key={t} p={[9.4 + (i % 2 ? 0.3 : -0.3), 0.3, -1.6 - i * 2.2]} s={[0.9, 0.6, 0.9]} c="#7A6A58" k={f < t ? 1 : Math.max(0, 1 - (f - t) / 8)} studs={false} />
							))}
							<Crowd3D figures={CROWD} f={f} />
							<FarCrowd n={26} x0={-34} x1={34} z0={-26} z1={-18} f={f} seed={31} y={0} />
						</At>
						{f >= SPARE_GO[0] + 6 && f < SPARE_GO[1] + 4 ? <Hotbar p={[hr[0], hr[1] + 1.25, hr[2]]} fill={4} pulse={f < SPARE_GO[0] + 26 ? 1 - (f - SPARE_GO[0] - 6) / 20 : 0} yaw={0.3} /> : null}
					</>
				);
			}}
			overlay={
				<>
					<RespawnHud scene="S10" />
					<CornerCard text="JALUR PUSAT" from={6} to={90} color="#FFD25A" side="L" />
					<CornerCard text="CADANGAN" value="4" from={SPARE_GO[1]} to={SPARE_GO[1] + 70} color="#FFC83D" side="L" />
				</>
			}
		/>
	);
};
