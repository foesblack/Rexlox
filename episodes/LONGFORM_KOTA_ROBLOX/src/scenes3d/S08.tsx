import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { At, Desk3D, OVER, Overpass3D, overpassColliders, PLAZA, Plaza3D, plazaColliders, shiftBoxes, STAIRS } from '../three/sets3d';
import { Bus3D, busBoxes, FarCrowd, Puff } from '../three/city3d';
import { SHOTS } from '../three/shots/S08.ts';
import type { Member3D } from '../three/performer';
import { BlockWipe, Flash } from '../ui';
import { mem, onRect, ramp, Scene3D, useScene3D } from './common3d';
import { busPose, BUS_FALL, BUS_LAND, rearDoor, shiftAt, tiltAt, yAt } from './overpass';
import { FarFalls, fallsIn, lastChange, respawnAt, RespawnHud } from './kota';

/**
 * S08 — JANGAN LOMPAT. Geography held all scene: deck (safe, left) → gap → moving segment with the bus →
 * gap → balcony (right); the closed road below. Penjaga's city-wide order (plaza cut-away) stops the
 * counter at 2. Rexlox jumps; at the same moment one distant citizen fails (cross-cut) → 1. He hangs —
 * never falls — the support column and block stairs grow from below, petugas pulls him up. Then the
 * evacuation over the railed bridge from the bus rear; the empty bus falls only after everyone is safe.
 */
export const PLZ = [124, 330] as const;
export const JUMP = 842;
export const CATCH = 866;
export const SUP = [1190, 1230, 1270, 1310];
export const STEP0 = 1462;
export const STEP_DT = 12;
export const CLIMB = [1604, 1648] as const;
export const PULL = [1652, 1686] as const;
export const EVAC = 1865;
const EXIT = [1990, 2035, 2080, 2125, 2170];
const PEN_EXIT = 2224;
const DRIVER_EXIT = 2282;
const inPlaza = (f: number) => f >= PLZ[0] && f < PLZ[1];

const yy = (x: number, f: number) => yAt(x, f);
/** Far pads (distant city) where the failures happen; spot 2 is the one of the cross-cut at the jump. */
export const FAR_SPOTS: [number, number, number][] = [
	[-34, 10, -26],
	[30, 11, -30],
	[24, 8.5, -16],
	[-22, 12, -34],
];
const SAFE: Figure[] = [
	{ x: -8.4, z: 1.6, y: 5, yaw: 1.4 },
	{ x: -9.4, z: -1.2, y: 5, yaw: 1.2, act: 'stand' },
	{ x: -11.2, z: 0.6, y: 5, yaw: 1.5 },
	{ x: -12.6, z: -1.6, y: 5, yaw: 1.3, act: 'bend' },
	{ x: -14.4, z: 1.2, y: 5, yaw: 1.6 },
	{ x: -10.2, z: 2.0, y: 5, yaw: 1.0, act: 'cheer', from: 2470, to: 2560 },
];
const BELOW: Figure[] = [
	{ x: -2, z: 8.2, yaw: 2.6 },
	{ x: 0.4, z: 9.4, yaw: 2.9 },
	{ x: 2.6, z: 8.6, yaw: 3.1, act: 'stand' },
	{ x: -4.4, z: 10.4, yaw: 2.4 },
	{ x: 4.8, z: 10.2, yaw: -2.9 },
	{ x: -7, z: 9.2, act: 'walk', x2: -7, z2: 13 },
	{ x: 6.6, z: 12, yaw: -2.6, act: 'cheer', from: 1690, to: 1760 },
	{ x: -1, z: 12.6, yaw: 3, act: 'cheer', from: 1694, to: 1770 },
];
/** Bus passengers stepping out of the rear door over the bridge to the safe deck (one at a time). */
const PASS: Figure[] = EXIT.map((t, i) => ({ x: rearDoor(t)[0] - 0.2, z: 0.6, y: 5, act: 'enter', from: t, x2: -8.6 - i * 1.3, z2: [-1.6, 1.2, -0.4, 1.9, -1.9][i], yaw: Math.PI / 2, s: [8, 10, 5, 0, 11][i] }));
const PLZ_CROWD: Figure[] = [
	{ x: 3.2, z: 1.8, yaw: -2.4 },
	{ x: 4.6, z: 0.4, yaw: -1.9 },
	{ x: -4.8, z: 1.4, yaw: 2.2 },
	{ x: -6.2, z: -0.4, yaw: 1.8, act: 'stand' },
	{ x: 6.8, z: 2.6, yaw: -2.6 },
	{ x: -3.2, z: 3.4, yaw: 2.9 },
];

export const S08 = () => {
	const { f, L } = useScene3D();
	const J1 = L('PENJAGA_001');
	const B1 = L('PENGEMUDI_BUS_001');
	const R1 = L('REXLOX_001');
	const B2 = L('PENGEMUDI_BUS_002');
	const R2 = L('REXLOX_002');
	const S1 = L('SISTEM_001');
	const R3 = L('REXLOX_003');
	const T1 = L('PETUGAS_JALAN_001');
	const K1 = L('PEMAIN_KECIL_001');
	const R4 = L('REXLOX_004');
	const T2 = L('PETUGAS_JALAN_002');
	const sh = shiftAt(f);
	const tl = tiltAt(f);
	const bus = busPose(f);
	const support = f >= EVAC ? 0 : SUP.reduce((a, t) => a + Math.max(0, Math.min(1, (f - t + 8) / 8)), 0);
	const stairs = f >= EVAC ? 0 : Math.max(0, Math.min(12, (f - STEP0) / STEP_DT + 1));
	const bridge = f < EVAC ? 0 : ramp(f, 1884, 1960);
	const exited = EXIT.filter((t) => f >= t).length + (f >= PEN_EXIT ? 1 : 0);
	const ov = (x: number) => X('OVERPASS', x);
	const dz = OVER.deckY;
	const value = respawnAt('S08', f);
	const doorX = 1.2 + 0.5 + 2.8 + 1.7; // segment-local x of the front door
	const drvX = (fr: number) => 1.2 + shiftAt(fr) + doorX - 1.2;
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, ov(-15), 1.2, dz],
				[44, ov(-1.2), 1.2, dz],
				[58, ov(2.8), 1.8, yy(2.8, 58)],
				[112, ov(8.2), 0.9, yy(8.2, 112)],
				[800, ov(8.2), 0.9, yy(8.2, 800)],
				[822, ov(7.3), 0.6, yy(7.3, 822)],
				[834, ov(7.6), 0.5, yy(7.6, 834)],
				[JUMP, ov(8.8), 0.3, yy(8.8, JUMP)],
				[CATCH, ov(OVER.hangX), 0, OVER.hangY],
				[PULL[0], ov(OVER.hangX), 0, OVER.hangY],
				[PULL[1], ov(11.7), 0.3, OVER.slabTop],
				[EVAC - 1, ov(11.7), 0.3, OVER.slabTop],
				[EVAC, ov(-1.5), 2.15, dz, 'cut'],
				[2240, ov(-1.5), 2.15, dz],
				[2268, ov(-2.6), 1.9, dz],
			],
			{
				gait: (fr) => (fr < 120 || (fr >= 834 && fr < CATCH) ? 'run' : 'walk'),
				yaw: [
					[0, Math.PI / 2],
					[120, 1.9],
					[B1.s, -1.4],
					[R1.s + 30, 1.5],
					[B2.s + 6, -1.5],
					[R2.s + 20, -1.2],
					[805, -1.6],
					[826, Math.PI / 2],
					[PULL[1] + 4, Math.PI / 2],
					[PULL[1] + 14, -0.6],
					[R4.s + 50, -1.6],
					[EVAC, 1.9],
					[2300, 1.7],
					[2390, 2.2],
				],
				look: [
					[0, null],
					[120, 'PENGEMUDI_BUS'],
					[R1.s + 20, P('OVERPASS', 11.6, 6.6, 0)],
					[R1.s + 80, 'PENGEMUDI_BUS'],
					[R2.s + 60, P('OVERPASS', 11.6, 6.4, 0)],
					[CATCH, P('OVERPASS', 11.6, 6.1, 0)],
					[S1.s + 4, P('OVERPASS', 12.4, 7.8, 0.8)],
					[R3.s + 30, P('OVERPASS', 13, 0.2, 0.8)],
					[T1.s, 'PETUGAS_JALAN'],
					[1250, P('OVERPASS', 12.4, 2.0, 0.6)],
					[K1.s, 'PEMAIN_KECIL'],
					[1480, P('OVERPASS', 12.4, 3.0, 1.6)],
					[CLIMB[0] + 10, 'PETUGAS_JALAN'],
					[R4.s + 50, P('OVERPASS', 4.2, 6.4, 0.2)],
					[T2.s, 'PETUGAS_JALAN'],
					[EVAC, P('OVERPASS', 1.6, 5.8, 0.6)],
					[2200, 'WARGA_PENUMPANG'],
					[2300, 'PENGEMUDI_BUS'],
					[BUS_FALL, P('OVERPASS', 7, 3, 0)],
					[BUS_LAND + 20, P('OVERPASS', -8, 6.2, 0.5)],
				],
				acts: [
					{ from: R1.s + 14, to: R1.e - 10, clip: M.pointSide('L', -0.5) },
					{ from: R2.s + 6, to: R2.e - 2, clip: M.proudStance },
					{ from: 834, to: CATCH, clip: M.hopArc(JUMP - 834, CATCH - JUMP, 1.4), blendIn: 2, blendOut: 1 },
					{ from: CATCH, to: CATCH + 34, clip: M.catchLedge(), blendIn: 1, blendOut: 6 },
					{ from: CATCH + 30, to: SUP[3] + 6, clip: M.hangLedge(), blendIn: 6, blendOut: 8 },
					{ from: SUP[3] + 2, to: PULL[0] + 4, clip: M.hangRest(), blendIn: 8, blendOut: 4 },
					{ from: PULL[0], to: PULL[1] + 8, clip: M.pulledUp, blendIn: 4, blendOut: 10 },
					{ from: R4.s - 6, to: R4.e + 10, clip: M.nod },
					{ from: EVAC + 4, to: 2000, clip: M.callOver },
					{ from: 2000, to: 2190, clip: M.explain('L') },
					{ from: 2236, to: 2280, clip: M.explain('L') },
					{ from: BUS_FALL + 6, to: BUS_FALL + 60, clip: M.startle },
				],
				face: [
					[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
					[R1.s, { eyes: 'firm', brows: 'focus', mouth: 'closed' }],
					[R2.s, { eyes: 'smug', brows: 'up', mouth: 'smallSmile' }],
					[JUMP - 2, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
					[CATCH, { eyes: 'wide', brows: 'worried', mouth: 'open' }],
					[S1.s + 10, { eyes: 'wide', brows: 'worried', mouth: 'firm' }],
					[R3.e + 6, { eyes: 'listen', brows: 'worried', mouth: 'closed' }],
					[K1.e, { eyes: 'listen', brows: 'worried', mouth: 'firm' }],
					[SUP[3] + 6, { eyes: 'open', brows: 'worried', mouth: 'closed' }],
					[PULL[1], { eyes: 'listen', brows: 'neutral', mouth: 'smallSmile' }],
					[EVAC, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
					[BUS_FALL + 4, { eyes: 'wide', brows: 'up', mouth: 'open' }],
					[BUS_LAND + 24, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }],
				],
			},
		),
		mem('PENGEMUDI_BUS', [[0, ov(drvX(0)), 1.5, yy(drvX(0), 0)], [EVAC - 1, ov(drvX(EVAC)), 1.5, yy(drvX(EVAC), EVAC)], [DRIVER_EXIT - 40, ov(rearDoor(DRIVER_EXIT)[0] + 0.6), 1.8, dz, 'cut'], [DRIVER_EXIT, ov(rearDoor(DRIVER_EXIT)[0] - 0.4), 0.6, dz], [DRIVER_EXIT + 50, ov(-3.4), 0.5, dz], [DRIVER_EXIT + 80, ov(-6.2), -0.4, dz]], {
			visible: (fr) => (inPlaza(fr) ? 0 : 1),
			yaw: [[0, 1.3], [EVAC, 1.6], [DRIVER_EXIT - 4, -Math.PI / 2], [DRIVER_EXIT + 84, 1.2]],
			look: [[0, 'REXLOX'], [CATCH, P('OVERPASS', 10.7, 5, 0)], [EVAC, P('OVERPASS', -1, 5.6, 0.8)], [DRIVER_EXIT + 80, P('OVERPASS', 6.4, 5.4, 0)]],
			acts: [
				{ from: 0, to: B1.s, clip: M.pushBraced },
				{ from: B1.s + 4, to: B1.e - 6, clip: M.explain('R') },
				{ from: B2.s - 4, to: B2.e, clip: M.protest },
				{ from: BUS_FALL + 4, to: BUS_LAND + 30, clip: M.handsOnHead },
			],
			face: [[0, { eyes: 'wide', brows: 'worried', mouth: 'firm' }], [BUS_LAND + 30, { eyes: 'listen', brows: 'worried', mouth: 'closed' }]],
		}),
		mem(
			'PETUGAS_JALAN',
			[
				[0, ov(9.6), 4.0, 0],
				[STEP0 - 20, ov(9.6), 4.0, 0],
				[STEP0, ov(9.2), 7.8, 0],
				[CLIMB[0], ov(OVER.hangX), 7.7, 0],
				[CLIMB[1], ov(OVER.hangX), STAIRS[11][2], 6.0],
				[EVAC - 1, ov(OVER.hangX), STAIRS[11][2], 6.0],
				[EVAC, ov(-1.4), -1.15, dz, 'cut'],
			],
			{
				visible: (fr) => (fr >= 980 ? 1 : 0),
				gait: (fr) => (fr >= CLIMB[0] && fr < CLIMB[1] ? 'run' : 'walk'),
				yaw: [[980, 2.87], [STEP0, 2.71], [CLIMB[0], Math.PI], [CLIMB[1] + 2, Math.PI], [EVAC, 1.8], [2000, 1.2]],
				look: [[980, 'REXLOX'], [SUP[0] - 10, P('OVERPASS', 10.7, 1.5, 0)], [STEP0, P('OVERPASS', 10.7, 2, 5)], [CLIMB[1], 'REXLOX'], [EVAC, P('OVERPASS', 1.0, 4.8, 0.6)], [2000, P('OVERPASS', 1.8, 6, 0.6)], [BUS_FALL, P('OVERPASS', 7, 3, 0)]],
				acts: [
					{ from: T1.s - 4, to: T1.e, clip: M.command },
					{ from: SUP[0] - 22, to: SUP[3] + 8, clip: M.buildAim('R', 40, 1.9) },
					{ from: STEP0 - 6, to: STEP0 + 12 * STEP_DT, clip: M.buildAim('R', STEP_DT, 1.4) },
					{ from: PULL[0] - 6, to: PULL[1] + 4, clip: M.reachDown },
					{ from: T2.s + 4, to: T2.e, clip: M.pointSide('R', 0.2) },
					{ from: 1878, to: 1966, clip: M.buildAim('R', 9, 1.0) },
					{ from: 1990, to: 2320, clip: M.explain('R') },
				],
				face: [[980, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [PULL[1], { eyes: 'pleased', brows: 'neutral', mouth: 'smallSmile' }], [EVAC, { eyes: 'focus', brows: 'focus', mouth: 'firm' }]],
			},
		),
		mem('PEMAIN_KECIL', [[0, ov(8.4), 3.4, 0], [EVAC, ov(-4.6), 1.6, dz, 'cut']], {
			visible: (fr) => (fr >= 980 ? 1 : 0),
			yaw: [[980, 2.55], [EVAC, 1.4], [2000, -1.4]],
			look: [[980, 'REXLOX'], [SUP[0], P('OVERPASS', 10.7, 2, 0)], [K1.s, 'REXLOX'], [STEP0, P('OVERPASS', 10.7, 3, 4)], [EVAC, P('OVERPASS', 1, 5.6, 0.6)], [2000, P('OVERPASS', -10, 5.6, 0)]],
			acts: [
				{ from: K1.s - 2, to: K1.e - 6, clip: M.protestUp },
				{ from: STEP0, to: STEP0 + 140, clip: M.buildAim('L', STEP_DT, 1.2) },
				{ from: 2000, to: 2330, clip: M.pointSide('L', 0.2) },
				{ from: BUS_LAND + 10, to: BUS_LAND + 70, clip: M.cheer },
			],
			face: [[980, { eyes: 'wide', brows: 'worried', mouth: 'firm' }], [PULL[1], { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }], [EVAC, { eyes: 'focus', brows: 'focus', mouth: 'closed' }]],
		}),
		mem('WARGA_PENUMPANG', [[0, ov(rearDoor(PEN_EXIT)[0] - 0.1), 0.6, dz], [PEN_EXIT, ov(rearDoor(PEN_EXIT)[0] - 0.2), 0.6, dz], [PEN_EXIT + 40, ov(-2.2), 0.6, dz], [PEN_EXIT + 96, ov(-7.4), 1.0, dz]], {
			visible: (fr) => (fr >= PEN_EXIT - 4 ? 1 : 0),
			yaw: [[0, -Math.PI / 2], [PEN_EXIT + 100, 1.2]],
			look: [[0, 'REXLOX'], [PEN_EXIT + 50, P('OVERPASS', -8, 6, 0)], [BUS_FALL, P('OVERPASS', 7, 3, 0)]],
			acts: [{ from: BUS_FALL + 10, to: BUS_LAND + 40, clip: M.handsOnHead }],
			face: [[0, { eyes: 'wide', brows: 'worried', mouth: 'firm' }]],
		}),
		mem('PENJAGA', [[0, X('PLAZA', PLAZA.desk.x + 0.3), PLAZA.desk.z + 1.0]], {
			visible: (fr) => (inPlaza(fr) ? 1 : 0),
			yaw: [[0, 0.15]],
			look: [[0, null]],
			acts: [{ from: J1.s + 30, to: J1.e - 10, clip: M.firmBeat(60, 'L') }],
			face: [[0, { eyes: 'firm', brows: 'firm', mouth: 'firm' }]],
		}),
	];
	const towerVal = value;
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={inPlaza(f) ? 'dusk' : 'tense'}
			background={inPlaza(f) ? '#E2C8B0' : '#D8C8BC'}
			collide={(fr) => (inPlaza(fr) ? [...shiftBoxes('PLAZA', plazaColliders()), ...crowdBoxes(PLZ_CROWD, fr, X('PLAZA', 0))] : [...shiftBoxes('OVERPASS', overpassColliders(shiftAt(fr))), ...busBoxes(P('OVERPASS', busPose(fr).x, busPose(fr).y, 0)), ...crowdBoxes(SAFE, fr, ov(0)), ...crowdBoxes(PASS, fr, ov(0))])}
			checks={{
				contacts: [
					{ id: 'tangan-kiri-tepi-balkon', who: 'REXLOX', part: 'handL', frame: CATCH + 40, target: onRect(ov(OVER.edgeX), ov(12.8), -1.7, 1.7, OVER.slabTop), tol: 0.2 },
					{ id: 'tangan-kanan-tepi-balkon', who: 'REXLOX', part: 'handR', frame: 1200, target: onRect(ov(OVER.edgeX), ov(12.8), -1.7, 1.7, OVER.slabTop), tol: 0.2 },
					{ id: 'kaki-di-penyangga', who: 'REXLOX', part: 'anyFoot', frame: SUP[3] + 10, target: onRect(ov(OVER.hangX - 0.47), ov(OVER.hangX + 0.47), -0.5, 0.5, OVER.hangY), tol: 0.15 },
				],
				intended: [{ who: 'REXLOX', part: 'armL', with: 'balkon', from: CATCH, to: PULL[1], reason: 'tangan memegang tepi pelat balkon (menggantung)' }],
			}}
			world={() =>
				inPlaza(f) ? (
					<>
						<At place="PLAZA">
							<Plaza3D f={f} tower={towerVal} towerFlash={lastChange('S08', f)} />
							<Crowd3D figures={PLZ_CROWD} f={f} />
						</At>
						<Desk3D p={P('PLAZA', PLAZA.desk.x, PLAZA.desk.top, PLAZA.desk.z)} modeOn />
					</>
				) : (
					<>
						<At place="OVERPASS">
							<Overpass3D f={f} shift={sh} tilt={tl} gantry={towerVal} gantryFlash={lastChange('S08', f)} support={support} stairs={stairs} bridge={bridge} />
							<Bus3D p={[bus.x, bus.y, 0]} pitch={bus.pitch} door={f < EVAC ? 0.9 : 0} rear={f >= 1962 ? ramp(f, 1962, 1980) : 0} heads={Math.max(0, 4 - Math.max(0, exited - 2))} brake={f < BUS_FALL ? 1 : 0} f={f} />
							<Puff p={[bus.x, 0, 0]} f={f} at={BUS_LAND} n={12} r={2.4} />
							<Crowd3D figures={SAFE} f={f} />
							<Crowd3D figures={BELOW} f={f} />
							{f >= EVAC ? <Crowd3D figures={PASS} f={f} /> : null}
							<FarCrowd n={26} x0={-40} x1={40} z0={14} z1={22} f={f} seed={8} />
							<FarFalls f={f} events={fallsIn('S08')} spots={FAR_SPOTS} />
						</At>
					</>
				)
			}
			overlay={
				<>
					<RespawnHud scene="S08" />
					<BlockWipe at={PLZ[0]} color="#14304F" len={8} />
					<BlockWipe at={PLZ[1]} color="#14304F" len={8} />
					<Flash at={CATCH} color="#FF9C9C" len={10} max={0.25} />
					<BlockWipe at={EVAC} color="#0B1626" len={10} />
				</>
			}
		/>
	);
};
