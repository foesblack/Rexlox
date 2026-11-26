import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { At, MARKET, Market3D, marketColliders, shiftBoxes } from '../three/sets3d';
import { Bus3D, busBoxes, FarCrowd, Goods } from '../three/city3d';
import { SHOTS } from '../three/shots/S14.ts';
import type { Member3D } from '../three/performer';
import { mem, ramp, Scene3D, useScene3D } from './common3d';

/**
 * S14 — LEWAT PINTU SAJA. The market works again (no Roblox road works, no floating bits). The trader jokes
 * that the bag feature was actually useful; the child: one was still left — "we didn't use it"; Rexlox nods,
 * relieved. The bus pulls in; the driver: "Coming? This time through the door." The door opens, Rexlox
 * climbs the steps, turns once to the child, sits; the bus drives off through the busy city.
 */
const ARR = [380, 520] as const;
const DOOR = [528, 548] as const;
const BOARD = [700, 744] as const;
const LEAVE = 770;
const BUS_Z = MARKET.busZ + 0.2;
const STOP_X = 7.2;
const busX = (f: number) => (f < ARR[1] ? STOP_X + 24 * (1 - ramp(f, ARR[0], ARR[1])) ** 2 : f < LEAVE ? STOP_X : STOP_X - 50 * ((f - LEAVE) / 160) ** 2);
/** Bus front door (+Z side, near the front) — the bus faces −X here, so its door side looks at the pavement. */
const DOOR_X = STOP_X - 1.7;
const DOOR_Z = BUS_Z - 1.12;
const CROWD: Figure[] = [
	{ x: -9.2, z: -3.2, yaw: 0.2, act: 'trade', s: 7 },
	{ x: -6.0, z: -3.4, yaw: 0, act: 'trade', s: 6 },
	{ x: -1.4, z: -3.3, yaw: -0.3, s: 11 },
	{ x: 1.4, z: -3.6, yaw: 0.4, act: 'bend', s: 8 },
	{ x: -11, z: 1.4, act: 'walk', x2: -1, z2: 1.8, s: 9 },
	{ x: 9.6, z: -1.2, yaw: -0.8, s: 2 },
	{ x: 10.6, z: -0.6, yaw: -1.4, s: 10 },
	{ x: -7.6, z: 2.6, act: 'walk', x2: 4, z2: 2.6, s: 4 },
	{ x: 6.8, z: 0.4, act: 'walk', x2: 6.8, z2: -3.4, s: 3 },
	{ x: -12, z: 10.8, act: 'walk', x2: 10, z2: 10.8, s: 12 },
	{ x: 4, z: 11.2, yaw: Math.PI, s: 13 },
	{ x: -3, z: 11.0, yaw: Math.PI, act: 'trade', s: 0 },
	{ x: 8.8, z: 2.2, yaw: Math.PI, s: 14 },
	{ x: 10.2, z: 2.6, yaw: -2.6, s: 15 },
];
export const S14 = () => {
	const { f, L } = useScene3D();
	const D1 = L('PEDAGANG_001');
	const K1 = L('PEMAIN_KECIL_001');
	const R1 = L('REXLOX_001');
	const K2 = L('PEMAIN_KECIL_002');
	const B1 = L('PENGEMUDI_BUS_001');
	const B2 = L('PENGEMUDI_BUS_002');
	const mk = (x: number) => X('MARKET', x);
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, mk(-6.0), 1.6],
				[140, mk(-1.6), 1.2],
				[D1.e + 20, mk(-1.6), 1.2],
				[340, mk(4.4), 2.2],
				[BOARD[0], mk(4.4), 2.2],
				[BOARD[0] + 18, mk(DOOR_X), DOOR_Z - 0.5],
				[BOARD[0] + 30, mk(DOOR_X), DOOR_Z + 0.3, 0.5],
				[BOARD[1], mk(DOOR_X - 0.2), DOOR_Z + 1.0, 0.5],
			],
			{
				visible: (fr) => (fr < BOARD[1] - 4 ? 1 : Math.max(0, (BOARD[1] + 4 - fr) / 8)),
				yaw: [[150, -1.6], [D1.e + 10, 1.2], [350, 0.9], [K1.s, -0.6], [B1.s - 6, 1.0], [BOARD[0] + 32, -0.9]],
				look: [[0, null], [D1.s, 'PEDAGANG'], [D1.e + 20, null], [K1.s, 'PEMAIN_KECIL'], [ARR[0] + 60, P('MARKET', 12, 1.6, BUS_Z)], [K2.s, 'PEMAIN_KECIL'], [B1.s, 'PENGEMUDI_BUS'], [BOARD[0] + 30, 'PEMAIN_KECIL']],
				acts: [
					{ from: D1.s + 40, to: D1.e + 10, clip: M.laugh },
					{ from: R1.s - 4, to: R1.e + 16, clip: M.pleasedNod },
					{ from: B2.s + 30, to: B2.e + 6, clip: M.laugh },
					{ from: BOARD[0] + 14, to: BOARD[0] + 34, clip: M.hopUp(0.2, 12), blendIn: 2, blendOut: 4 },
					{ from: BOARD[0] + 32, to: BOARD[1], clip: M.callOver },
				],
				face: [
					[0, { eyes: 'pleased', brows: 'neutral', mouth: 'smallSmile' }],
					[K1.s + 20, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }],
					[R1.s, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }],
					[B2.s + 30, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
				],
			},
		),
		mem('PEMAIN_KECIL', [[0, mk(-7.0), 2.4], [140, mk(-2.6), 2.0], [D1.e + 30, mk(-2.6), 2.0], [350, mk(3.2), 2.6]], {
			yaw: [[150, -1.4], [350, 0.8], [K1.s, 1.0], [BOARD[0] + 20, 1.2]],
			look: [[0, null], [D1.s, 'PEDAGANG'], [K1.s, 'REXLOX'], [B1.s, 'PENGEMUDI_BUS'], [BOARD[0], 'REXLOX']],
			acts: [{ from: K1.s, to: K1.e, clip: M.point('R', 0.5) }, { from: BOARD[0] + 30, to: 897, clip: M.callOver }],
			face: [[0, { eyes: 'pleased', brows: 'neutral', mouth: 'smallSmile' }], [K2.s, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
		mem('PEDAGANG', [[0, mk(-2.4), -0.6]], {
			yaw: [[0, 0.3], [D1.s - 10, 0.9]],
			look: [[0, P('MARKET', -3.4, 1.2, -2.4)], [D1.s - 10, 'REXLOX'], [D1.e + 40, P('MARKET', -3.4, 1.2, -2.4)]],
			acts: [{ from: 20, to: D1.s - 10, clip: M.workLow }, { from: D1.s + 10, to: D1.e, clip: M.tapSide(D1.s + 40, 'R', 0.2, 0.35) }, { from: D1.e + 40, to: 897, clip: M.workLow }],
			face: [[0, { eyes: 'pleased', brows: 'up', mouth: 'smile' }]],
		}),
		mem('PENGEMUDI_BUS', [[0, mk(DOOR_X + 0.6), DOOR_Z - 0.35], [BOARD[0] + 36, mk(DOOR_X + 0.6), DOOR_Z - 0.35], [BOARD[1] + 10, mk(DOOR_X + 0.4), DOOR_Z + 0.9, 0.5]], {
			visible: (fr) => (fr < DOOR[0] ? 0 : fr < BOARD[1] + 6 ? Math.min(1, (fr - DOOR[0]) / 8) : Math.max(0, (BOARD[1] + 14 - fr) / 8)),
			yaw: [[0, -1.6]],
			look: [[DOOR[0], 'REXLOX']],
			acts: [{ from: B1.s, to: B1.e + 6, clip: M.callOver }, { from: B2.s + 6, to: B2.e, clip: M.pointSide('L', 0.2) }],
			face: [[0, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }]],
		}),
	];
	const bx = busX(f);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="restore"
			background="#FFF0DC"
			collide={(fr) => [...shiftBoxes('MARKET', marketColliders()), ...crowdBoxes(CROWD, fr, mk(0)), ...busBoxes(P('MARKET', busX(fr), 0, BUS_Z), Math.PI)]}
			world={() => (
				<At place="MARKET">
					<Market3D f={f} normal />
					<Crowd3D figures={CROWD} f={f} />
					<FarCrowd n={30} x0={-30} x1={30} z0={14} z1={19} f={f} seed={5} />
					<Goods p={[-3.6, 0, -0.9]} />
					<Bus3D p={[bx, 0, BUS_Z]} yaw={Math.PI} f={f} door={ramp(f, DOOR[0], DOOR[1]) * (1 - ramp(f, BOARD[1] + 12, BOARD[1] + 26))} heads={f >= BOARD[1] ? 4 : 3} brake={f >= ARR[1] - 30 && f < LEAVE ? 1 : 0} />
				</At>
			)}
		/>
	);
};
