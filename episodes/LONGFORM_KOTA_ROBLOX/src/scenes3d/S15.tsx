import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Box } from '../three/props3d';
import { At, EggArena3D, eggColliders, shiftBoxes } from '../three/sets3d';
import { aabb } from '../three/kinematics';
import { SHOTS } from '../three/shots/S15.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { CountDigit, FictionLabel } from '../ui';
import { mem, Scene3D, useScene3D } from './common3d';

/** S15 — SEKARANG KAMU PUNYA APA? Inventaris kosong, panggilan teman, garis mulai (aba-aba @774), rintangan pertama. */
const O = X('EGG', 0);
const COUNT = 702;
const START = 774;
const LX = -6.4;
const HX = -2.6;
export const S15 = () => {
	const { f, L } = useScene3D();
	const B1 = L('PEMAIN_BARU_001');
	const R1 = L('REXLOX_001');
	const B2 = L('PEMAIN_BARU_002');
	const T = L('PEMAIN_TERAKHIR_001');
	const R2 = L('REXLOX_002');
	const RUN = R2.e - 4;
	const ARR = 676;
	const dash = (z: number, s: number, from = START): Figure => ({ x: LX, z, yaw: Math.PI / 2, s, act: 'dash', from, x2: 2.6, z2: z, hopX: HX });
	const crowd: Figure[] = [
		dash(6.3, 0, START + 2),
		dash(8.3, 2, START + 1),
		{ x: 6.2, z: -0.6, yaw: 0.9, act: 'trade', s: 1 },
		{ x: 8.0, z: 0.1, yaw: -1.6, act: 'trade', s: 3 },
		{ x: 11.4, z: 3.4, act: 'run', x2: 11.4, z2: 9.6, s: 4 },
		{ x: -10.4, z: 10.4, act: 'run', x2: 2.0, z2: 10.4, s: 2 },
		{ x: -3.4, z: -1.65, yaw: 0.2, act: 'cheer', from: 40, to: 2000, s: 5 },
		{ x: -1.6, z: -1.65, yaw: -0.2, s: 1 },
		{ x: 4.0, z: -1.5, yaw: -0.4, act: 'cheer', from: 200, to: 2000, s: 0 },
		{ x: 9.6, z: -4, act: 'walk', x2: 10.2, z2: 4, s: 3 },
		{ x: -11.6, z: 1, act: 'walk', x2: -11.6, z2: -6, s: 4 },
		{ x: 10.6, z: 1.6, yaw: -1.4, act: 'bend', s: 2 },
		{ x: 7.6, z: 5.4, yaw: -2.2, s: 5 },
		{ x: 5.6, z: 6.8, yaw: 2.6, act: 'cheer', from: START - 80, to: 2000, s: 1 },
		{ x: 7.4, z: 7.4, yaw: 2.8, act: 'cheer', from: START - 60, to: 2000, s: 3 },
		{ x: -9.4, z: -1.2, yaw: 1.3, act: 'cheer', from: COUNT, to: 2000, s: 0 },
	];
	// hurdle hop of the named runners (hopArc take-off so that they are over HX in mid-air)
	const runner = (z: number, t0: number) => {
		const tTake = t0 + 26;
		return { keys: [[t0, O + LX, z], [tTake, O + HX - 1.1, z], [tTake + 14, O + HX + 1.1, z], [t0 + 98, O + 2.0, z]] as [number, number, number][], act: { from: tTake - 10, to: tTake + 26, clip: M.hopArc(10, 14, 0.7), blendIn: 1, blendOut: 4 } };
	};
	const rr = runner(2.1, START + 2);
	const tr = runner(-0.05, START);
	const br = runner(4.25, START + 1);
	const members: Member3D[] = [
		mem('REXLOX', [[0, O + 5.2, 4.6], [4, O + 5.2, 4.6], [112, O + 0.0, 2.4], [RUN, O + 0.0, 2.4], [632, O + HX + 1.1, 2.3], [646, O + HX - 1.1, 2.2], [ARR, O + LX, 2.1], ...rr.keys], {
			gait: (fr) => (fr > RUN - 20 ? 'run' : 'walk'),
			yaw: [[0, -1.1], [120, 0.4], [B1.s, 0.45], [T.s + 10, 0.4], [T.s + 26, -0.5], [R2.s, -0.45], [ARR + 6, 1.1], [START - 20, 1.35]],
			look: [[0, P('EGG', 0, 1.6, 3)], [40, P('EGG', 3, 1.8, 0)], [84, P('EGG', -4, 1.8, 2)], [B1.s - 6, 'PEMAIN_BARU'], [R1.s + 4, P('EGG', 0.9, 1.4, 4.0)], [R1.s + 24, 'PEMAIN_BARU'], [B2.e + 2, P('EGG', 0.1, 1.3, 3.6)], [416, P('EGG', 0.2, 0.2, 3.2)], [T.s + 4, 'PEMAIN_TERAKHIR'], [ARR, 'PEMAIN_TERAKHIR'], [COUNT + 20, P('EGG', -2, 1.4, 2.4)]],
			acts: [{ from: R1.s - 4, to: R1.e + 4, clip: M.neckRub }, { from: B2.e + 2, to: 408, clip: M.holdDevice }, { from: 412, to: T.s - 4, clip: M.lookAtFeet }, { from: T.e - 4, to: R2.s - 4, clip: M.waveOff }, { from: R2.s - 2, to: R2.e - 8, clip: M.callOver }, { from: 622, to: 658, clip: M.hopArc(10, 14, 0.7), blendIn: 1, blendOut: 4 }, { from: COUNT, to: START, clip: M.readyCrouch, blendIn: 14 }, rr.act],
			face: [[0, { eyes: 'open', brows: 'up', mouth: 'smallSmile' }], [R1.s - 4, { eyes: 'listen', brows: 'worried', mouth: 'smallSmile' }], [B2.s + 20, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }], [416, { eyes: 'listen', brows: 'worried', mouth: 'closed', blink: true }], [T.s + 10, { eyes: 'wide', brows: 'up', mouth: 'closed' }], [R2.s - 8, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [ARR, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
		mem('PEMAIN_BARU', [[0, O + 9.0, 2.2], [66, O + 9.0, 2.2], [B1.s - 14, O + 2.3, 2.6], [R2.e + 10, O + 2.3, 2.6], [R2.e + 36, O + 4.4, 3.4]], { gait: 'run', yaw: [[0, -1.2], [B1.s - 8, -0.7]], look: [[0, 'REXLOX'], [B2.s - 20, P('EGG', 0.2, 1.2, 3.0)], [B2.s + 4, 'REXLOX'], [T.s, 'PEMAIN_TERAKHIR'], [R2.s, 'REXLOX']], acts: [{ from: B1.s, to: B1.e - 10, clip: M.point('R') }, { from: B2.s + 6, to: B2.e, clip: M.shrug }, { from: R2.e + 40, to: 9999, clip: M.cheer }] }),
		mem('PEMAIN_TERAKHIR', [[0, O - 5.8, 1.6], [R2.e + 10, O - 5.8, 1.6], [R2.e + 34, O + LX, -0.05], ...tr.keys], { yaw: [[0, 0.8], [R2.e + 40, 1.0], [START - 20, 1.35]], visible: () => 1, look: [[0, P('EGG', -5, 1.8, 4)], [T.s - 10, 'REXLOX'], [COUNT + 20, P('EGG', -2, 1.4, 1.4)]], acts: [{ from: 60, to: 130, clip: M.explain('L') }, { from: T.s, to: T.e + 30, clip: M.callOver }, { from: COUNT, to: START, clip: M.readyCrouch, blendIn: 14 }, tr.act], gait: (fr) => (fr > START - 20 ? 'run' : 'walk'), face: [[T.s - 4, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [ARR, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]] }),
		mem('PEMAIN_A', [[0, O - 5.6, 3.7], [R2.e + 6, O - 5.6, 3.7], [R2.e + 30, O + LX, 4.25], ...br.keys], { yaw: [[0, 0.6], [R2.e + 40, 1.0], [START - 20, 1.35]], look: [[0, 'PEMAIN_TERAKHIR'], [T.s + 20, 'REXLOX'], [COUNT + 20, P('EGG', -2, 1.4, 3.4)]], acts: [{ from: T.s + 10, to: T.e + 20, clip: M.callOver }, { from: COUNT, to: START, clip: M.readyCrouch, blendIn: 14 }, br.act], gait: (fr) => (fr > START - 20 ? 'run' : 'walk') }),
	];
	const inv: UIData = { title: 'INVENTARIS REXLOX', tone: 'plain', blocks: [{ k: 'grid', total: 8, filled: 1, kind: 'item' }, { k: 'rows', rows: [['Sepatu emas', '—', 'gold']] }] };
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="egg"
			background="#FFE9CC"
			collide={(fr) => [...shiftBoxes('EGG', eggColliders()), ...crowdBoxes(crowd, fr, O), aabb('rintangan', O + HX, 0.2, 3.8, 0.15, 0.2, 5.2)]}
			anchors={() => ({ inv: { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] }, tutup: { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{ inv: { type: 'panel', data: inv }, tutup: { type: 'panel', data: f < T.e + 6 ? inv : { title: 'INVENTARIS REXLOX', tone: 'plain', blocks: [{ k: 'note', text: 'DITUTUP' }] } } }}
			checks={{ intended: ['legL', 'legR'].map((part) => ({ who: 'REXLOX', part, with: 'rintangan', from: START, to: 9999, reason: 'melompati rintangan' })) }}
			world={() => (
				<At place="EGG">
					<EggArena3D f={f} bar2 />
					{/* start line + first hurdle of the group game */}
					<Box p={[LX - 0.6, 0.02, 3.6]} s={[0.4, 0.04, 11]} c="#FFFFFF" />
					{[-1.7, 9.4].map((z) => (
						<Box key={z} p={[LX - 0.5, 1.3, z]} s={[0.22, 2.6, 0.22]} c="#E5484D" />
					))}
					<Box p={[HX, 0.2, 3.8]} s={[0.3, 0.4, 10.4]} c="#2FB6E8" />
					{[-1.0, 0.8, 2.6, 4.4, 6.2, 8.0].map((z) => (
						<Box key={z} p={[HX + 0.01, 0.2, z]} s={[0.32, 0.4, 0.5]} c="#FFFFFF" />
					))}
					<Crowd3D figures={crowd} f={f} />
				</At>
			)}
			overlay={
				<>
					<CountDigit at={COUNT} step={24} n={3} color="#A6E57A" />
					<FictionLabel from={START + 20} to={872} />
				</>
			}
		/>
	);
};
