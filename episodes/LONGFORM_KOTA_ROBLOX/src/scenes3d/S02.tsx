import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { At, ROOM, Room3D, roomColliders, shiftBoxes, STREET, Street3D, streetColliders } from '../three/sets3d';
import { FarCrowd, Hotbar, Newspaper } from '../three/city3d';
import { SHOTS } from '../three/shots/S02.ts';
import type { Member3D } from '../three/performer';
import { BlockWipe, CornerCard } from '../ui';
import { handsOf, mem, ramp, Scene3D, useScene3D } from './common3d';

/**
 * S02 — PAGI PALING MENYENANGKAN. Room: wakes in an R6 body (looks at blocky hands), stands, tests a
 * jump → head bumps the hanging lamp (lamp swings, rubs head), runs to the window, opens the curtains:
 * the city is Roblox. Street: a working mother fights a newspaper that will not fold → Rexlox puts it in
 * the inventory; an elderly neighbour is stopped by a low fence → Rexlox shows: get close first, then
 * jump. Citizens in three depth layers keep going about their morning.
 */
const OUT = 432;
const BUMP = 196;
const CURT = [380, 405] as const;
const INV = 566;
const HOP_R = 940;
const HOP_P = 1040;
const FX = STREET.fence.x;
const CROWD: Figure[] = [
	// foreground (passing close to the camera side, never stopping)
	{ x: -12, z: 2.8, act: 'walk', x2: 6, z2: 2.8, s: 9 },
	{ x: 10, z: 3.0, act: 'walk', x2: -6, z2: 3.0, s: 4 },
	// middle: pavement life
	{ x: -9.6, z: -1.6, yaw: 0.6, act: 'trade', s: 6 },
	{ x: -1.0, z: -2.4, yaw: 0.2, s: 10 },
	{ x: -0.2, z: -2.6, yaw: -0.4, s: 11 },
	{ x: 6.4, z: -1.6, act: 'walk', x2: 12, z2: -1.6, s: 2 },
	{ x: -3.0, z: -2.8, act: 'bend', yaw: 3.0, s: 0 },
	{ x: 8.4, z: 0.2, act: 'walk', x2: 8.4, z2: -3.0, s: 1 },
	// background: across the road
	{ x: -10, z: 10.2, act: 'walk', x2: 8, z2: 10.2, yaw: 0, s: 12 },
	{ x: 2, z: 10.6, yaw: Math.PI, s: 7 },
	{ x: 4, z: 10.2, act: 'walk', x2: -12, z2: 10.2, s: 13 },
	{ x: -5, z: 10.8, yaw: Math.PI, act: 'trade', s: 3 },
];
export const S02 = () => {
	const { f, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const R2 = L('REXLOX_002');
	const R3 = L('REXLOX_003');
	const K1 = L('WARGA_KORAN_001');
	const R4 = L('REXLOX_004');
	const G1 = L('WARGA_PAGAR_001');
	const R5 = L('REXLOX_005');
	const R6 = L('REXLOX_006');
	const inRoom = f < OUT;
	const rm = (x: number) => X('ROOM', x);
	const st = (x: number) => X('STREET', x);
	const lamp = f < BUMP ? 0 : 0.42 * Math.exp(-(f - BUMP) / 46) * Math.sin((f - BUMP) / 5.5);
	const bedZ = ROOM.bed.z + 0.95;
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, rm(ROOM.bed.x + 0.3), bedZ],
				[128, rm(ROOM.bed.x + 0.3), bedZ],
				[150, rm(-1.4), -0.2],
				[168, rm(ROOM.lamp.x - 0.05), ROOM.lamp.z + 0.05],
				[320, rm(ROOM.lamp.x - 0.05), ROOM.lamp.z + 0.05],
				[368, rm(ROOM.win.x), -2.55],
				[OUT - 1, rm(ROOM.win.x), -2.55],
				[OUT, st(STREET.door.x), -3.0, 0, 'cut'],
				[468, st(-6.0), 1.1],
				[600, st(-6.0), 1.1],
				[690, st(1.3), 0.4],
				[900, st(1.3), 0.4],
				[928, st(FX - 0.5), -0.6],
				[HOP_R, st(FX - 0.5), -0.6],
				[HOP_R + 18, st(FX + 0.8), -0.6],
				[1082, st(FX + 0.8), -0.6],
			],
			{
				yaw: [
					[0, 0.15],
					[130, 0.9],
					[150, 0.3],
					[200, 0.2],
					[322, -2.6],
					[352, Math.PI],
					[OUT - 1, Math.PI],
					[OUT, 0.9],
					[462, 1.3],
					[470, 1.9],
					[598, 1.4],
					[700, 1.3],
					[R5.s + 40, 1.0],
					[910, 1.7],
					[HOP_R + 20, 1.6],
					[HOP_R + 34, -0.8],
					[1000, -0.9],
				],
				look: [
					[0, P('ROOM', ROOM.bed.x + 0.3, 1.4, bedZ + 0.6)],
					[R1.s + 4, P('ROOM', ROOM.bed.x + 0.6, 1.5, bedZ + 0.7)],
					[R2.s, null],
					[150, P('ROOM', ROOM.lamp.x, 3.0, ROOM.lamp.z)],
					[BUMP + 30, null],
					[322, P('ROOM', ROOM.win.x, 2.0, -3.6)],
					[CURT[1], P('ROOM', ROOM.win.x, 3.4, -20)],
					[OUT, null],
					[450, 'WARGA_KORAN'],
					[R4.s + 30, P('STREET', -4.4, 1.6, 0.9)],
					[R4.e, 'WARGA_KORAN'],
					[610, null],
					[690, 'WARGA_PAGAR'],
					[R6.s + 10, P('STREET', FX, 0.8, -0.6)],
					[HOP_R + 26, 'WARGA_PAGAR'],
				],
				acts: [
					{ from: -10, to: 132, clip: M.sitOn(ROOM.bed.top), blendOut: 14 },
					{ from: 0, to: R1.e + 30, clip: M.holdDevice, blendIn: 10, blendOut: 10 },
					{ from: R2.s - 4, to: R2.e + 8, clip: M.lookAtFeet },
					{ from: BUMP - 16, to: BUMP + 12, clip: M.jumpOnce(0.62, 28), blendIn: 1, blendOut: 2 },
					{ from: BUMP + 8, to: BUMP + 46, clip: M.rubHead },
					{ from: R3.s, to: R3.e, clip: M.cheer },
					{ from: CURT[0] - 8, to: OUT - 2, clip: M.openCurtain },
					{ from: R4.s + 4, to: R4.e + 16, clip: M.showInventory },
					{ from: R5.s + 4, to: R5.e - 4, clip: M.cheer },
					{ from: R6.s + 2, to: 926, clip: M.explain('L') },
					{ from: HOP_R - 10, to: HOP_R + 30, clip: M.hopArc(10, 18, 1.0), blendIn: 1, blendOut: 4 },
					{ from: 980, to: 1080, clip: M.callOver },
				],
				face: [
					[0, { eyes: 'wide', brows: 'up', mouth: 'closed' }],
					[R2.e + 10, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
					[BUMP, { eyes: 'firm', brows: 'worried', mouth: 'firm' }],
					[BUMP + 40, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
					[CURT[1], { eyes: 'wide', brows: 'up', mouth: 'open' }],
					[OUT, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
					[K1.s + 20, { eyes: 'listen', brows: 'up', mouth: 'smallSmile' }],
					[R4.s, { eyes: 'smug', brows: 'up', mouth: 'smile' }],
					[700, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }],
				],
			},
		),
		mem('WARGA_KORAN', [[0, st(-4.4), 0.5]], {
			visible: (fr) => (fr >= OUT ? 1 : 0),
			yaw: [[0, 0.4], [K1.s + 10, -0.9], [INV + 20, -1.2]],
			look: [[0, P('STREET', -4.0, 1.5, 1.2)], [K1.s + 16, 'REXLOX'], [R4.s + 30, P('STREET', -4.3, 1.6, 1.0)], [INV + 6, 'REXLOX']],
			acts: [
				{ from: OUT, to: K1.e + 4, clip: M.foldTry },
				{ from: K1.e, to: INV, clip: M.holdDevice, blendIn: 8 },
				{ from: INV + 4, to: INV + 50, clip: M.cheer },
			],
			face: [[0, { eyes: 'firm', brows: 'worried', mouth: 'firm' }], [INV + 2, { eyes: 'wide', brows: 'up', mouth: 'smile' }], [INV + 60, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }]],
		}),
		mem('WARGA_PAGAR', [[0, st(FX - 0.8), 0.4], [1006, st(FX - 0.8), 0.4], [1026, st(FX - 0.5), 1.0], [HOP_P, st(FX - 0.5), 1.0], [HOP_P + 18, st(FX + 0.8), 1.0]], {
			visible: (fr) => (fr >= OUT ? 1 : 0),
			yaw: [[0, 1.5], [G1.s - 10, -1.3], [R6.s + 30, 1.0], [1000, 1.5]],
			look: [[0, P('STREET', FX, 0.8, 1.2)], [G1.s - 20, 'REXLOX'], [R6.s + 40, P('STREET', FX, 0.8, -0.6)], [HOP_R + 24, 'REXLOX'], [1000, P('STREET', FX, 0.8, 1.0)], [HOP_P + 24, 'REXLOX']],
			acts: [
				{ from: OUT, to: G1.s - 30, clip: M.tryJump },
				{ from: G1.s, to: G1.e + 6, clip: M.explain('R') },
				{ from: HOP_P - 10, to: HOP_P + 30, clip: M.hopArc(10, 18, 1.0), blendIn: 1, blendOut: 4 },
				{ from: HOP_P + 30, to: 1082, clip: M.laugh },
			],
			face: [[0, { eyes: 'firm', brows: 'worried', mouth: 'firm' }], [G1.s, { eyes: 'wide', brows: 'up', mouth: 'closed' }], [HOP_P + 18, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
	];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={inRoom ? 'room' : 'city'}
			background={inRoom ? '#FFE9CC' : '#E8F3FF'}
			collide={(fr) => (fr < OUT ? shiftBoxes('ROOM', roomColliders()) : [...shiftBoxes('STREET', streetColliders()), ...crowdBoxes(CROWD, fr, st(0))])}
			checks={{ intended: [{ who: 'REXLOX', part: 'head', with: 'lampu', from: BUMP - 4, to: BUMP + 6, reason: 'kepala membentur lampu gantung (komedi)' }] }}
			world={(cast) => {
				if (inRoom)
					return (
						<At place="ROOM">
							<Room3D f={f} curtain={ramp(f, CURT[0], CURT[1])} lamp={lamp} />
						</At>
					);
				const k = cast.WARGA_KORAN;
				const h = handsOf(k.pose, 'WARGA_KORAN').mid;
				const paper = f < INV ? 1 : Math.max(0, 1 - (f - INV) / 6);
				return (
					<>
						<At place="STREET">
							<Street3D f={f} />
							<Crowd3D figures={CROWD} f={f} />
							<FarCrowd n={30} x0={-30} x1={30} z0={13} z1={18} f={f} seed={2} />
						</At>
						{paper > 0 ? (
							<group position={[h[0], h[1] + 0.08, h[2]]} scale={paper}>
								<Newspaper p={[0, 0, 0]} yaw={k.pose.yaw} pitch={-0.2} fold={Math.sin(f / 4)} />
							</group>
						) : null}
						{f >= INV - 10 && f < INV + 70 ? <Hotbar p={[h[0], h[1] + 1.1, h[2]]} fill={f >= INV ? 1 : 0} pulse={f >= INV ? Math.max(0, 1 - (f - INV) / 20) : 0} yaw={k.pose.yaw} /> : null}
					</>
				);
			}}
			overlay={
				<>
					<BlockWipe at={OUT} color="#3B6FE0" />
					<CornerCard text="PAGI INI" from={OUT + 8} to={OUT + 80} color="#5EEAD4" side="L" />
				</>
			}
		/>
	);
};
