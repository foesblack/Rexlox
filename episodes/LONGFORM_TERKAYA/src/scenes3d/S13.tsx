import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Egg3D, Teleport } from '../three/props3d';
import { At, EggArena3D, eggColliders, shiftBoxes } from '../three/sets3d';
import { aabb } from '../three/kinematics';
import { SHOTS } from '../three/shots/S13.ts';
import type { Member3D } from '../three/performer';
import { CornerCard } from '../ui';
import { COURSE as C, handsOf, hop, mem, ramp, Scene3D, useScene3D, type Spot } from './common3d';
import { Board3D, boardBox } from './S12';

/**
 * S13 — SATU PEMAIN KEMBALI. Jam palang = f + 21: palang 1 menghantam @450, aman @521; palang 2 menghantam @598, aman @669.
 * Percobaan 1 jatuh di balok 2, percobaan 2 jatuh di balok 4, percobaan 3 sampai hadiah (@700).
 */
const O = X('EGG', 0);
const FALL: Spot = [-2.5, 0, -1.5];
const FALL2: Spot = [4.2, 0, -1.5];
const NEAR: Spot = [2.7, 0, -3];
const GOAL: Spot = [5.2, 0, -2.4];
export const S13 = () => {
	const { f, L } = useScene3D();
	const T1 = L('PEMAIN_TERAKHIR_001');
	const R1 = L('REXLOX_001');
	const T2 = L('PEMAIN_TERAKHIR_002');
	const R2 = L('REXLOX_002');
	const T3 = L('PEMAIN_TERAKHIR_003');
	const T4 = L('PEMAIN_TERAKHIR_004');
	const a1 = hop(O, 418, C.start, C.p1);
	const a2 = hop(O, 434, C.p1, C.p2);
	const b1 = hop(O, 490, C.start, C.p1);
	const b2 = hop(O, 507, C.p1, C.p2);
	const b3 = hop(O, 526, C.p2, C.p3);
	const b4 = hop(O, 546, C.p3, C.door, 0.5);
	const b5 = hop(O, 582, NEAR, C.p4);
	const c1 = hop(O, 655, NEAR, C.p4);
	const c2 = hop(O, 674, C.p4, GOAL);
	const GRAB = 702;
	const crowd: Figure[] = [
		{ x: -9, z: 5.6, act: 'enter', from: T4.e + 6, x2: -2.6, z2: 3.4, yaw: 2.0, s: 0 },
		{ x: -9.5, z: 3.4, act: 'enter', from: T4.e + 34, x2: -4.0, z2: 2.6, yaw: 1.8, s: 4 },
	];
	const members: Member3D[] = [
		mem('PEMAIN_TERAKHIR', [[0, O - 4.6, 4.4], [16, O - 4.6, 4.4], [62, O - 2.4, 2.4], [R2.e + 2, O - 2.4, 2.4], [416, O + C.start[0], -3], ...a1.keys.slice(0, 1).map((k): typeof k => [418, k[1], k[2], k[3]]), a1.keys[1], ...a2.keys, [452, O + C.p2[0], -3, C.p2[1]], [464, O + FALL[0], FALL[2], 0], [476, O + C.start[0], -3, 0, 'cut'], ...b1.keys, ...b2.keys, ...b3.keys, ...b4.keys, [562, O + C.door[0], -3], [579, O + NEAR[0], -3], ...b5.keys, [600, O + C.p4[0], -3, C.p4[1]], [610, O + FALL2[0], FALL2[2], 0], [618, O + FALL2[0], FALL2[2], 0], [640, O + NEAR[0], -3], ...c1.keys, ...c2.keys], {
			gait: (fr) => (fr > 370 && fr < 418 ? 'run' : 'walk'),
			yaw: [[0, 0.9], [66, 0.35], [T1.s - 4, 0.75], [416, 1.4], [476, 1.4], [612, 1.0], [644, 1.2], [696, 0.6], [T3.e + 2, 0.5], [T3.e + 16, 2.1], [T3.e + 30, 3.7], [T3.e + 44, 5.3], [T3.e + 58, 6.78], [T4.s, 6.78]],
			look: [[0, P('EGG', -4.2, 1.7, 1.0)], [T1.s - 6, 'REXLOX'], [R1.s + 40, P('EGG', -3, 1.4, -2.6)], [R1.s + 76, 'REXLOX'], [R2.e, P('EGG', -7.3, 1.6, -3)], [418, P('EGG', -2.9, 2.2, -3)], [520, P('EGG', 1.9, 1.6, -3)], [576, P('EGG', 4.0, 2.4, -3)], [612, P('EGG', 4.0, 2.4, -2.4)], [676, P('EGG', 6.6, 1.2, -2.8)], [T3.s, P('EGG', 5.6, 1.7, -0.4)], [T4.s, P('EGG', 5.5, 1.3, -1.2)], [T4.s + 60, P('EGG', 2.6, 2.0, 2.0)]],
			acts: [a1.act, a2.act, { from: 449, to: 465, clip: M.knocked, blendIn: 2, blendOut: 6 }, b1.act, b2.act, b3.act, b4.act, b5.act, { from: 597, to: 611, clip: M.knocked, blendIn: 2, blendOut: 6 }, { from: 638, to: 648, clip: M.readyCrouch }, c1.act, c2.act, { from: GRAB - 8, to: T3.e + 4, clip: M.raiseEgg }, { from: T3.e + 4, to: T4.s - 6, clip: M.raiseEgg, blendIn: 2 }, { from: T4.s, to: T4.e, clip: M.takeNotes }, { from: T4.e + 10, to: 9999, clip: M.callOver }],
			face: [[0, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }], [T1.s - 4, { eyes: 'listen', brows: 'skeptic', mouth: 'firm' }], [T2.s - 4, { eyes: 'open', brows: 'up', mouth: 'smallSmile' }], [410, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [451, { eyes: 'wide', brows: 'up', mouth: 'open' }], [480, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [599, { eyes: 'wide', brows: 'up', mouth: 'open' }], [618, { eyes: 'focus', brows: 'skeptic', mouth: 'firm' }], [694, { eyes: 'wide', brows: 'up', mouth: 'smile' }], [T4.e, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
			visible: (fr) => ramp(fr, 8, 18),
		}),
		mem('REXLOX', [[0, O + 0.0, 2.2], [R2.e + 2, O + 0.0, 2.2], [R2.e + 28, O + 0.6, 1.8], [500, O + 0.6, 1.8], [530, O + 0.4, 2.6]], {
			yaw: [[0, -0.6], [R2.e + 36, -0.2], [536, 0.0], [T4.e + 20, 0.0], [980, 0.6]],
			look: [[0, 'PEMAIN_TERAKHIR'], [470, 'PEMAIN_TERAKHIR'], [482, P('EGG', 0.3, 1.3, 2.8)], [504, 'PEMAIN_TERAKHIR'], [760, P('EGG', 3.4, 2.0, 2.2)], [T4.s, 'PEMAIN_TERAKHIR'], [T4.e + 8, P('EGG', -4, 1.8, 4)], [980, 'ADMIN_TELUR']],
			acts: [{ from: 14, to: 46, clip: M.tapSide(18, 'L', 1.0, 0.4) }, { from: R1.s + 20, to: R1.e - 4, clip: M.pointSide('R', -0.3) }, { from: 464, to: 512, clip: M.reflexStop }, { from: 540, to: 690, clip: M.weightShift(1) }, { from: GRAB, to: GRAB + 24, clip: M.startle }, { from: T3.e, to: 776, clip: M.pleasedNod }],
			face: [[0, { eyes: 'wide', brows: 'up', mouth: 'closed' }], [T1.s, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [R2.e, { eyes: 'listen', brows: 'up', mouth: 'closed' }], [452, { eyes: 'wide', brows: 'worried', mouth: 'closed' }], [484, { eyes: 'listen', brows: 'worried', mouth: 'firm', blink: true }], [530, { eyes: 'listen', brows: 'up', mouth: 'closed' }], [GRAB + 4, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [990, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }]],
		}),
		mem('ADMIN_TELUR', [[0, O + 2.6, 1.4]], { yaw: [[0, -0.5]], look: [[0, 'PEMAIN_TERAKHIR'], [980, 'REXLOX']], acts: [{ from: 400, to: 690, clip: M.weightShift(-1) }, { from: 1002, to: 1030, clip: M.nod }], face: [[GRAB, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }]] }),
	];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="egg"
			background="#FFE9CC"
			collide={(fr) => [...shiftBoxes('EGG', eggColliders()), boardBox(), aabb('palang2A', O + 4.0, 1.7, -4.15, 0.1, 1.7, 0.1), aabb('palang2B', O + 4.0, 1.7, -1.85, 0.1, 1.7, 0.1), ...crowdBoxes(crowd, fr, O)]}
			world={(cast) => {
				const h = handsOf(cast.PEMAIN_TERAKHIR.pose, 'PEMAIN_TERAKHIR');
				return (
					<>
						<At place="EGG">
							<EggArena3D f={f} barF={f + 21} bar2 egg={f < GRAB ? 1 : 0} board={<Board3D lines={['PEMBARUAN 1', 'TANTANGAN BARU']} />} />
							<Crowd3D figures={crowd} f={f} />
						</At>
						{f >= GRAB ? <Egg3D pos={f < T4.s - 4 ? [h.mid[0], h.mid[1] + 0.3, h.mid[2]] : [O + 5.9, 0.42, -1.9]} s={0.4} c="#E3A8FF" spot="#FFF2A8" /> : null}
						<Teleport f={f} at={2} pos={P('EGG', -4.6, 0, 4.4)} />
						<Teleport f={f} at={468} pos={P('EGG', C.start[0], 0, -3)} />
						<Teleport f={f} at={T4.e + 4} pos={P('EGG', -9, 0, 5.6)} />
						<Teleport f={f} at={T4.e + 32} pos={P('EGG', -9.5, 0, 3.4)} />
					</>
				);
			}}
			overlay={<CornerCard text="PEMAIN PUBLIK" value={f < T4.e + 8 ? '1' : f < T4.e + 36 ? '2' : '3'} from={T4.e - 10} to={1010} color="#A6E57A" />}
		/>
	);
};
