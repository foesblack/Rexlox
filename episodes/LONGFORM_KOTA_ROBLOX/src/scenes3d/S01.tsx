import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { At, OVER, Overpass3D, overpassColliders, shiftBoxes } from '../three/sets3d';
import { Bus3D, busBoxes, FarCrowd } from '../three/city3d';
import { SHOTS } from '../three/shots/S01.ts';
import type { Member3D } from '../three/performer';
import { FictionLabel, Flash } from '../ui';
import { mem, onRect, Scene3D, useScene3D } from './common3d';
import { busPose, S01_TO_S08, shiftAt, tiltAt, yAt } from './overpass';
import { FarFalls, lastChange, respawnAt, RespawnHud } from './kota';
import { FAR_SPOTS } from './S08';

/**
 * S01 — TINGGAL SATU (cold open, mirror of S08 f651–1057 with the identical MP3s). Danger in the first
 * frame: the tilted bus on the sliding segment, the driver at the door, Rexlox at the front edge. He
 * jumps, the hands catch the balcony edge; at the same moment a distant citizen fails → 2 → 1.
 * Cut before any rescue; the narrator takes us back to the morning before.
 */
const JUMP = 198;
const CATCH = 222;
const SAFE: Figure[] = [
	{ x: -8.4, z: 1.6, y: 5, yaw: 1.4 },
	{ x: -9.4, z: -1.2, y: 5, yaw: 1.2 },
	{ x: -11.2, z: 0.6, y: 5, yaw: 1.5, act: 'stand' },
	{ x: -13.0, z: -1.4, y: 5, yaw: 1.3 },
];
const BELOW: Figure[] = [
	{ x: -2, z: 8.2, yaw: 2.6 },
	{ x: 0.4, z: 9.4, yaw: 2.9 },
	{ x: 2.6, z: 8.6, yaw: 3.1, act: 'stand' },
	{ x: 5.4, z: 9.8, yaw: -2.9 },
	{ x: -5, z: 10.4, yaw: 2.4 },
	{ x: 7.6, z: 11.4, act: 'walk', x2: 3, z2: 11.4 },
];
export const S01 = () => {
	const { f, L } = useScene3D();
	const B1 = L('PENGEMUDI_BUS_001');
	const R1 = L('REXLOX_001');
	const S1 = L('SISTEM_001');
	const R2 = L('REXLOX_002');
	const N1 = L('NARATOR_001');
	const f8 = f + S01_TO_S08;
	const g8 = (fr: number) => fr + S01_TO_S08;
	const bus = busPose(f8);
	const ov = (x: number) => X('OVERPASS', x);
	const doorX = 0.5 + 2.8 + 1.7;
	const drv = (fr: number) => OVER.segX0 + shiftAt(g8(fr)) + doorX;
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, ov(8.2), 0.9, yAt(8.2, g8(0))],
				[148, ov(8.2), 0.9, yAt(8.2, g8(148))],
				[172, ov(7.3), 0.6, yAt(7.3, g8(172))],
				[186, ov(7.6), 0.5, yAt(7.6, g8(186))],
				[JUMP, ov(8.8), 0.3, yAt(8.8, g8(JUMP))],
				[CATCH, ov(OVER.hangX), 0, OVER.hangY],
			],
			{
				gait: (fr) => (fr >= 186 ? 'run' : 'walk'),
				yaw: [
					[0, -1.4],
					[R1.s + 20, -1.2],
					[150, -1.6],
					[178, Math.PI / 2],
				],
				look: [
					[0, 'PENGEMUDI_BUS'],
					[R1.s + 60, P('OVERPASS', 11.6, 6.4, 0)],
					[CATCH, P('OVERPASS', 11.6, 6.1, 0)],
					[S1.s + 6, P('OVERPASS', 12.4, 7.8, 0.8)],
					[R2.s + 26, P('OVERPASS', 13, 0.2, 0.8)],
					[N1.s + 60, P('OVERPASS', 11.6, 6.4, 0)],
				],
				acts: [
					{ from: R1.s + 4, to: 150, clip: M.proudStance },
					{ from: 186, to: CATCH, clip: M.hopArc(JUMP - 186, CATCH - JUMP, 1.4), blendIn: 2, blendOut: 1 },
					{ from: CATCH, to: CATCH + 34, clip: M.catchLedge(), blendIn: 1, blendOut: 6 },
					{ from: CATCH + 30, to: 700, clip: M.hangLedge(), blendIn: 6 },
				],
				face: [
					[0, { eyes: 'smug', brows: 'up', mouth: 'smallSmile' }],
					[JUMP - 4, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
					[CATCH, { eyes: 'wide', brows: 'worried', mouth: 'open' }],
					[S1.s + 12, { eyes: 'wide', brows: 'worried', mouth: 'firm' }],
					[R2.e + 8, { eyes: 'listen', brows: 'worried', mouth: 'closed' }],
				],
			},
		),
		mem('PENGEMUDI_BUS', [[0, ov(drv(0)), 1.5, yAt(drv(0), g8(0))], [680, ov(drv(680)), 1.5, yAt(drv(680), g8(680))]], {
			yaw: [[0, 1.3]],
			look: [[0, 'REXLOX'], [CATCH, P('OVERPASS', 10.7, 5, 0)]],
			acts: [
				{ from: 0, to: 4, clip: M.pushBraced },
				{ from: B1.s - 4, to: B1.e + 6, clip: M.protest },
				{ from: CATCH, to: CATCH + 60, clip: M.handsOnHead },
			],
			face: [[0, { eyes: 'wide', brows: 'worried', mouth: 'firm' }]],
		}),
	];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="tense"
			background="#D8C8BC"
			collide={(fr) => [...shiftBoxes('OVERPASS', overpassColliders(shiftAt(fr + S01_TO_S08))), ...busBoxes(P('OVERPASS', busPose(fr + S01_TO_S08).x, busPose(fr + S01_TO_S08).y, 0)), ...crowdBoxes(SAFE, fr, ov(0))]}
			checks={{ contacts: [{ id: 'tangan-tepi-balkon', who: 'REXLOX', part: 'handL', frame: CATCH + 40, target: onRect(ov(OVER.edgeX), ov(12.8), -1.7, 1.7, OVER.slabTop), tol: 0.2 }], intended: [{ who: 'REXLOX', part: 'armL', with: 'balkon', from: CATCH, to: 685, reason: 'menggantung di tepi balkon' }] }}
			world={() => (
				<At place="OVERPASS">
					<Overpass3D f={f8} shift={shiftAt(f8)} tilt={tiltAt(f8)} gantry={respawnAt('S01', f)} gantryFlash={lastChange('S01', f)} />
					<Bus3D p={[bus.x, bus.y, 0]} pitch={bus.pitch} door={0.9} heads={4} brake={1} f={f8} />
					<Crowd3D figures={SAFE} f={f} />
					<Crowd3D figures={BELOW} f={f} />
					<FarCrowd n={26} x0={-40} x1={40} z0={14} z1={22} f={f} seed={8} />
					<FarFalls f={f} events={[205]} spots={[FAR_SPOTS[2]]} />
				</At>
			)}
			overlay={
				<>
					<RespawnHud scene="S01" to={N1.s + 30} />
					<FictionLabel from={4} to={120} />
					<Flash at={CATCH} color="#FF9C9C" len={10} max={0.25} />
					<Flash at={672} color="#FFF4DC" len={20} />
				</>
			}
		/>
	);
};
