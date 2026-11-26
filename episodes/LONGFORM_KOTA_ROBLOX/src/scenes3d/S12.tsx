import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { At, patternAt, ROUTES, Routes3D, routesColliders, shiftBoxes } from '../three/sets3d';
import { Block3D, FarCrowd, SPARE_C } from '../three/city3d';
import { SHOTS } from '../three/shots/S12.ts';
import type { Member3D } from '../three/performer';
import { handsOf, mem, onRect, ramp, Scene3D, useScene3D } from './common3d';
import { HOLD } from './routes';
import { RespawnHud } from './kota';

/**
 * S12 — KALI INI TUNGGU. Rexlox at the edge of the last gap in the jump-ready crouch of the cold open; the
 * counter says 1, three people are holding the switches. He lowers his foot. "Don't jump — we bridge it."
 * He brings the yellow spare blocks planted in S10, lays the first one, sees the seat in the middle move,
 * the child recognises the stairs' pattern and counts; on "now" the second block is anchored on the seat at
 * its top; he tests the footing, waits for the safe moment, crosses on the blocks — no jump, no respawn.
 */
const M_ = ROUTES.mid;
const TAKE1 = 290;
const LAY1 = 362;
const TAKE2 = 612;
const LAY2 = 812;
const CROSS = [900, 914, 930] as const;
const CROWD: Figure[] = [
	{ x: -2.4, z: 6.4, yaw: Math.PI, s: 9 },
	{ x: 2.6, z: 6.8, yaw: Math.PI, s: 4, act: 'cheer', from: 940, to: 1040 },
	{ x: -6.0, z: 5.4, yaw: 2.6, s: 12 },
	{ x: 6.2, z: 5.6, yaw: -2.6, s: 13, act: 'cheer', from: 950, to: 1030 },
	{ x: -0.6, z: 7.4, yaw: Math.PI, s: 0 },
];
export const S12 = () => {
	const { f, L } = useScene3D();
	const K1 = L('PEMAIN_KECIL_001');
	const R1 = L('REXLOX_001');
	const R2 = L('REXLOX_002');
	const K2 = L('PEMAIN_KECIL_002');
	const K3 = L('PEMAIN_KECIL_003');
	const K4 = L('PEMAIN_KECIL_004');
	const B1 = L('PENGEMUDI_BUS_001');
	const R3 = L('REXLOX_003');
	const rt = (x: number) => X('ROUTES', x);
	const seat = patternAt(f, 2);
	const seatTop = (fr: number) => -0.6 + 0.6 * patternAt(fr, 2);
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, rt(2.0), -4.2],
				[250, rt(2.0), -4.2],
				[280, rt(2.8), -2.0],
				[TAKE1 + 14, rt(2.8), -2.0],
				[340, rt(2.0), -4.6],
				[LAY1 + 20, rt(2.0), -4.6],
				[404, rt(2.0), -5.4],
				[560, rt(2.0), -5.4],
				[598, rt(2.8), -2.0],
				[TAKE2 + 14, rt(2.8), -2.0],
				[676, rt(2.0), -5.7],
				[CROSS[0] - 14, rt(2.0), -5.7],
				[CROSS[0], rt(2.0), -6.5, seatTop(CROSS[0])],
				[CROSS[1], rt(2.0), -7.5],
				[CROSS[2], rt(2.0), -8.6],
				[990, rt(2.0), -10.2],
				[1086, rt(2.0), -10.2],
				[1150, rt(2.0), -12.6],
			],
			{
				yaw: [
					[0, Math.PI],
					[K1.s + 6, Math.PI - 0.4],
					[R1.s, -2.6],
					[TAKE1 - 8, Math.PI / 2],
					[LAY1 - 20, Math.PI],
					[K2.s, -2.4],
					[TAKE2 - 8, Math.PI / 2],
					[690, Math.PI],
					[1000, 0.2],
					[R3.e + 10, Math.PI],
				],
				look: [
					[0, P('ROUTES', 2, 0, -6.5)],
					[60, P('ROUTES', -8.7, 1.6, -6.7)],
					[80, P('ROUTES', 8.7, 1.6, -8.7)],
					[100, P('ROUTES', -3.7, 3.4, -7.3)],
					[K1.s, 'PEMAIN_KECIL'],
					[R1.e, P('ROUTES', 3.9, 0.6, -1.9)],
					[LAY1 - 20, P('ROUTES', 2, 0, -5.5)],
					[R2.s - 10, P('ROUTES', 2, -0.3, -6.5)],
					[K2.s, 'PEMAIN_KECIL'],
					[TAKE2 - 20, P('ROUTES', 3.9, 0.6, -1.9)],
					[K3.s, P('ROUTES', 2, -0.3, -6.5)],
					[K4.s, 'PEMAIN_KECIL'],
					[LAY2 - 10, P('ROUTES', 2, 0, -7.5)],
					[CROSS[0] - 20, P('ROUTES', 2, 0, -6.5)],
					[990, P('ROUTES', 2, 1.8, -11)],
					[B1.s, P('ROUTES', 8.7, 1.8, -8.7)],
					[R3.s, P('ROUTES', 0, 1.8, 4)],
				],
				acts: [
					{ from: -10, to: K1.s + 30, clip: M.readyCrouch },
					{ from: K1.s + 20, to: K1.s + 60, clip: M.backOff },
					{ from: R1.s, to: R1.e, clip: M.firmBeat(36, 'R') },
					{ from: TAKE1 - 12, to: TAKE1 + 6, clip: M.tapSide(TAKE1 - 2, 'R', 0.2, 0.35) },
					{ from: TAKE1 + 6, to: LAY1 + 24, clip: M.layBlock(LAY1 - TAKE1 - 6) },
					{ from: 404, to: 440, clip: M.testStep },
					{ from: R2.s, to: R2.e, clip: M.point('R', -0.4) },
					{ from: TAKE2 - 12, to: TAKE2 + 6, clip: M.tapSide(TAKE2 - 2, 'R', 0.2, 0.35) },
					{ from: TAKE2 + 6, to: LAY2 - 8, clip: M.carryBlock, blendOut: 6 },
					// the anchor block is set across onto the seat with the build tool (the placement shown in S03)
					{ from: LAY2 - 14, to: LAY2 + 22, clip: M.buildAim('R', 36, 1.1) },
					{ from: LAY2 + 30, to: LAY2 + 64, clip: M.testStep },
					...CROSS.map((t) => ({ from: t - 10, to: t + 16, clip: M.hopUp(0.18, 10), blendIn: 2, blendOut: 3 })),
					{ from: R3.s, to: R3.e + 10, clip: M.pleasedNod },
				],
				face: [
					[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
					[K1.s + 10, { eyes: 'open', brows: 'worried', mouth: 'closed' }],
					[R1.s, { eyes: 'firm', brows: 'focus', mouth: 'firm' }],
					[R2.s, { eyes: 'focus', brows: 'skeptic', mouth: 'firm' }],
					[K2.s + 20, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
					[K3.s, { eyes: 'focus', brows: 'focus', mouth: 'closed' }],
					[CROSS[2] + 10, { eyes: 'pleased', brows: 'neutral', mouth: 'smallSmile' }],
				],
			},
		),
		mem('PEMAIN_KECIL', [[0, rt(HOLD.C[0]), HOLD.C[1], 2.0]], {
			yaw: [[0, Math.PI]],
			look: [[0, P('ROUTES', 2, 1.6, -4.4)], [K3.s, P('ROUTES', -3, 2.4, -6.2)], [K4.s - 10, P('ROUTES', 2, 0, -6.5)], [CROSS[2], 'REXLOX']],
			acts: [{ from: -10, to: 1200, clip: M.holdLever('R', 1.95) }],
			face: [[0, { eyes: 'focus', brows: 'worried', mouth: 'firm' }], [K2.s, { eyes: 'wide', brows: 'up', mouth: 'smile' }], [K3.s, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [CROSS[2] + 10, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
		mem('PETUGAS_JALAN', [[0, rt(HOLD.A[0]), HOLD.A[1]]], {
			yaw: [[0, Math.PI]],
			look: [[0, P('ROUTES', 2, 1.6, -5)], [CROSS[0], P('ROUTES', 2, 1.0, -7)]],
			acts: [{ from: -10, to: 1200, clip: M.holdLever('R', 1.39) }],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }]],
		}),
		mem('PENGEMUDI_BUS', [[0, rt(HOLD.B[0]), HOLD.B[1]]], {
			yaw: [[0, Math.PI]],
			look: [[0, P('ROUTES', 2, 1.6, -9)], [B1.s, P('ROUTES', 2, 1.8, -10.2)]],
			acts: [{ from: -10, to: 1200, clip: M.holdLever('R', 1.39) }],
			face: [[0, { eyes: 'focus', brows: 'worried', mouth: 'firm' }], [R3.e, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }]],
		}),
		mem('PENJAGA', [[0, rt(0.4), 4.6]], { yaw: [[0, Math.PI - 0.2]], look: [[0, 'REXLOX']], acts: [{ from: 0, to: 1200, clip: M.holdPhone }] }),
	];
	const spare = f < TAKE1 ? 4 : f < TAKE2 ? 3 : 2;
	const gapFill = (f < LAY1 ? 0 : ramp(f, LAY1, LAY1 + 6)) + (f < LAY2 ? 0 : ramp(f, LAY2, LAY2 + 6));
	const carrying = (f >= TAKE1 && f < LAY1) || (f >= TAKE2 && f < LAY2 - 2);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="tense"
			background="#D8C8BC"
			collide={(fr) => [...shiftBoxes('ROUTES', routesColliders()), ...crowdBoxes(CROWD, fr, rt(0))]}
			checks={{
				contacts: [{ id: 'kaki-di-dudukan', who: 'REXLOX', part: 'anyFoot', frame: CROSS[0] + 2, target: onRect(rt(M_.x - 0.8), rt(M_.x + 0.8), M_.seatZ - 0.45, M_.seatZ + 0.45, seatTop(CROSS[0] + 2)), tol: 0.12 }],
			}}
			world={(cast) => {
				const h = handsOf(cast.REXLOX.pose, 'REXLOX').mid;
				return (
					<>
						<At place="ROUTES">
							<Routes3D f={f} bridgeA={1} levers={[1, 1, 1]} lamps={[1, 1, 1]} door={1} spare={spare} gapFill={gapFill} seatY={seat} />
							<Crowd3D figures={CROWD} f={f} />
							<FarCrowd n={26} x0={-34} x1={34} z0={-26} z1={-18} f={f} seed={31} />
						</At>
						{carrying ? <Block3D p={[h[0], h[1] + 0.05, h[2]]} s={[1.0, 0.5, 1.0]} c={SPARE_C} /> : null}
					</>
				);
			}}
			overlay={<RespawnHud scene="S12" />}
		/>
	);
};
