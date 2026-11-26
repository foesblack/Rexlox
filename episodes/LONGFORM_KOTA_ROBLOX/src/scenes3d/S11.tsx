import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { At, patternAt, Routes3D, routesColliders, shiftBoxes } from '../three/sets3d';
import { FarCrowd, SWITCH_C } from '../three/city3d';
import { SHOTS } from '../three/shots/S11.ts';
import type { Member3D, PathKey } from '../three/performer';
import { CornerCard } from '../ui';
import { mem, ramp, Scene3D, useScene3D } from './common3d';
import { climbKeys, DOOR, gripW, HOLD, leverOn, PULL } from './routes';
import { RespawnHud } from './kota';

/**
 * S11 — TIGA SAKELAR. Cross-cut of three places with fixed colours: A red (road worker over his bridge),
 * B blue (driver by the service path), C green (the child up the pattern stairs, Rexlox with him for the
 * first risers, both waiting for the rhythm before each step). Every pull: hand → grip, lever down, lamp,
 * the cable lights toward the door. Nobody lets go after the touch — the hands stay on the levers. The door
 * opens, but the last stretch of the centre lane still has its gap.
 */
const KID_T = [604, 626, 648, 670, 692, 706];
const REX_T = [626, 648];
const REX_DOWN = 676;
const hopActs = (ts: number[], h: number) => ts.map((t) => ({ from: t - 10, to: t + 24, clip: M.hopArc(10, 14, h), blendIn: 1, blendOut: 3 }));
const CROWD: Figure[] = [
	{ x: -2.6, z: 6.4, yaw: Math.PI, s: 9, act: 'cheer', from: 772, to: 880 },
	{ x: 2.4, z: 6.8, yaw: Math.PI, s: 4 },
	{ x: -6.2, z: 5.4, yaw: 2.6, s: 12, act: 'cheer', from: 780, to: 870 },
	{ x: 6.4, z: 5.8, yaw: -2.6, s: 13 },
	{ x: -10.2, z: -1.6, yaw: 1.6, s: 14 },
	{ x: -9.6, z: 0.8, yaw: Math.PI, s: 6 },
	{ x: 8.4, z: 1.2, yaw: Math.PI, s: 2 },
];
export const S11 = () => {
	const { f, L } = useScene3D();
	const K1 = L('PEMAIN_KECIL_001');
	const K2 = L('PEMAIN_KECIL_002');
	const K3 = L('PEMAIN_KECIL_003');
	const J1 = L('PENJAGA_001');
	const rt = (x: number) => X('ROUTES', x);
	const kidPath: PathKey[] = [[0, rt(-3.0), 0.6], [110, rt(-3.0), -1.4], ...climbKeys(-3.0, KID_T, [0, 1, 2, 3, 4], { x: HOLD.C[0], z: HOLD.C[1], y: 2.0 })];
	const rexPath: PathKey[] = [[0, rt(2.0), 1.0], [130, rt(-1.9), -0.7], [REX_T[0] - 30, rt(-1.9), -0.7], [REX_T[0] - 6, rt(-3.0), -1.4], ...climbKeys(-3.0, [REX_T[0], REX_T[1], REX_DOWN], [0, 1], null), [REX_DOWN + 14, rt(-2.6), -1.3, 0], [752, rt(2.0), -4.2], [1020, rt(2.0), -4.2]];
	const members: Member3D[] = [
		mem('PETUGAS_JALAN', [[0, rt(-8.0), 1.0], [96, rt(HOLD.A[0]), HOLD.A[1]]], {
			yaw: [[96, Math.PI]],
			look: [[0, P('ROUTES', -8, 0.4, -6)], [96, P('ROUTES', -8, 1.2, -8)], [PULL.A + 20, P('ROUTES', 2, 5.2, -10.7)]],
			acts: [
				{ from: PULL.A - 18, to: PULL.A + 12, clip: M.pullLever(18, 'R', 1.75, 1.39), blendOut: 1 },
				{ from: PULL.A + 12, to: 1100, clip: M.holdLever('R', 1.39), blendIn: 1 },
			],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [PULL.A + 10, { eyes: 'pleased', brows: 'neutral', mouth: 'firm' }]],
		}),
		mem('PENGEMUDI_BUS', [[0, rt(9.4), -6.4], [200, rt(9.4), -6.4], [250, rt(HOLD.B[0]), HOLD.B[1]]], {
			yaw: [[250, Math.PI]],
			look: [[0, P('ROUTES', 9.4, 1.0, -9)], [PULL.B + 20, P('ROUTES', 2, 5.2, -10.7)]],
			acts: [
				{ from: PULL.B - 18, to: PULL.B + 12, clip: M.pullLever(18, 'R', 1.75, 1.39), blendOut: 1 },
				{ from: PULL.B + 12, to: 1100, clip: M.holdLever('R', 1.39), blendIn: 1 },
			],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [PULL.B + 10, { eyes: 'pleased', brows: 'up', mouth: 'firm' }]],
		}),
		mem('PEMAIN_KECIL', kidPath, {
			yaw: [[0, Math.PI], [KID_T[5] + 14, Math.PI]],
			look: [[0, P('ROUTES', -3, 1.0, -4.4)], [K1.s, P('ROUTES', -3, 1.2, -3.5)], [K2.s, 'REXLOX'], [KID_T[0] - 4, P('ROUTES', -3, 1.6, -4.4)], [KID_T[5], P('ROUTES', -3, 2.8, -8.4)], [K3.e, P('ROUTES', 2, 5.2, -10.7)]],
			acts: [
				{ from: K1.s, to: K1.e, clip: M.nod },
				{ from: K2.s - 2, to: K2.e + 2, clip: M.point('R', 0.2) },
				...hopActs(KID_T, 0.5),
				{ from: PULL.C - 18, to: PULL.C + 12, clip: M.pullLever(18, 'R', 2.25, 1.95), blendOut: 1 },
				{ from: PULL.C + 12, to: 1100, clip: M.holdLever('R', 1.95), blendIn: 1 },
			],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [K3.s, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [K3.e + 20, { eyes: 'focus', brows: 'focus', mouth: 'firm' }]],
		}),
		mem('REXLOX', rexPath, {
			gait: (fr) => (fr >= REX_DOWN + 14 && fr < 752 ? 'run' : 'walk'),
			yaw: [[130, Math.PI - 0.3], [K2.s, -2.2], [REX_DOWN + 14, 1.0], [752, Math.PI]],
			look: [[0, P('ROUTES', -3, 1.0, -4.4)], [K1.s, 'PEMAIN_KECIL'], [K1.s + 30, P('ROUTES', -3, 1.2, -3.5)], [K2.s, 'PEMAIN_KECIL'], [REX_T[0] - 4, P('ROUTES', -3, 1.4, -3.5)], [REX_DOWN + 16, P('ROUTES', 2, 0.6, -4.4)], [J1.s, P('ROUTES', 2, 3.0, -11)], [J1.s + 60, 'PENJAGA'], [J1.e - 20, P('ROUTES', 2, 0, -6.5)]],
			acts: [{ from: K1.s + 10, to: K1.e, clip: M.nod }, ...hopActs([REX_T[0], REX_T[1], REX_DOWN], 0.5), { from: J1.e - 30, to: 1020, clip: M.readyCrouch }],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'closed' }], [K3.s, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }], [J1.e - 30, { eyes: 'focus', brows: 'focus', mouth: 'firm' }]],
		}),
		mem('PENJAGA', [[0, rt(0.4), 4.6]], {
			yaw: [[0, Math.PI - 0.2], [J1.s, 0.2]],
			look: [[0, P('ROUTES', 2, 5.2, -10.7)], [J1.s + 40, null], [J1.s + 90, 'REXLOX']],
			acts: [{ from: J1.s + 4, to: J1.e - 4, clip: M.holdPhone }],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }]],
		}),
	];
	const levers = [leverOn('A', f), leverOn('B', f), leverOn('C', f)];
	const lamps = [ramp(f, PULL.A, PULL.A + 30), ramp(f, PULL.B, PULL.B + 30), ramp(f, PULL.C, PULL.C + 30)];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="dusk"
			background="#E2C8B0"
			collide={(fr) => [...shiftBoxes('ROUTES', routesColliders()), ...crowdBoxes(CROWD, fr, rt(0))]}
			checks={{
				contacts: [
					{ id: 'tangan-sakelar-A', who: 'PETUGAS_JALAN', part: 'handR', frame: PULL.A + 14, target: () => gripW('A'), tol: 0.25 },
					{ id: 'tangan-sakelar-B', who: 'PENGEMUDI_BUS', part: 'handR', frame: PULL.B + 14, target: () => gripW('B'), tol: 0.25 },
					{ id: 'tangan-sakelar-C', who: 'PEMAIN_KECIL', part: 'handR', frame: PULL.C + 14, target: () => gripW('C'), tol: 0.25 },
					{ id: 'A-masih-ditahan', who: 'PETUGAS_JALAN', part: 'handR', frame: 1000, target: () => gripW('A'), tol: 0.25 },
					{ id: 'C-masih-ditahan', who: 'PEMAIN_KECIL', part: 'handR', frame: 1000, target: () => gripW('C'), tol: 0.25 },
				],
			}}
			world={() => (
				<At place="ROUTES">
					<Routes3D f={f} bridgeA={1} levers={levers} lamps={lamps} door={ramp(f, DOOR[0], DOOR[1])} spare={4} seatY={patternAt(f, 2)} />
					<Crowd3D figures={CROWD} f={f} />
					<FarCrowd n={26} x0={-34} x1={34} z0={-26} z1={-18} f={f} seed={31} />
				</At>
			)}
			overlay={
				<>
					<RespawnHud scene="S11" />
					<CornerCard text="SAKELAR A" from={PULL.A + 4} to={PULL.A + 70} color={SWITCH_C.A} side="L" />
					<CornerCard text="SAKELAR B" from={PULL.B + 4} to={PULL.B + 70} color={SWITCH_C.B} side="L" />
					<CornerCard text="SAKELAR C" from={PULL.C + 4} to={PULL.C + 60} color={SWITCH_C.C} side="L" />
				</>
			}
		/>
	);
};
