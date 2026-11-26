import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Box, Egg3D, glow, Panel3D, panelAnchor, panelBox, Teleport, type PanelAt } from '../three/props3d';
import { GOLD } from '../three/Rig3D';
import { aabb } from '../three/kinematics';
import { At, EggArena3D, eggColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S05.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { Flash } from '../ui';
import { count, handsOf, mem, ramp, Scene3D, useScene3D } from './common3d';

/** S05 — PEMBERIAN PERTAMA. */
const Y = 0.36;
export const S05 = () => {
	const { f, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const T1 = L('PEMAIN_TELUR_001');
	const R2 = L('REXLOX_002');
	const A1 = L('PEMAIN_A_001');
	const B1 = L('PEMAIN_B_001');
	const A2 = L('PEMAIN_A_002');
	const B2 = L('PEMAIN_B_002');
	const A3 = L('PEMAIN_A_003');
	const GIVE = R2.e - 8;
	const LEAVE = A3.e + 4;
	const crowd: Figure[] = [
		{ x: -5.4, z: 2.6, yaw: 1.9, act: 'cheer', from: GIVE + 22, to: 600 },
		{ x: -4.2, z: 0.4, yaw: 1.5, act: 'cheer', from: GIVE + 30, to: 560 },
		{ x: -6.4, z: 0.8, yaw: 1.6, act: 'cheer', from: GIVE + 18, to: 590 },
		{ x: 6.4, z: 2.8, yaw: -1.9, act: 'cheer', from: GIVE + 26, to: 570 },
		{ x: 8.6, z: 1.2, yaw: -1.5, act: 'cheer', from: GIVE + 34, to: 585 },
		{ x: -3.4, z: 3.9, yaw: 2.4, act: 'cheer', from: GIVE + 20, to: 575 },
		{ x: 1.2, z: -1.2, yaw: 0.2, act: 'cheer', from: GIVE + 40, to: 595 },
		{ x: -2.0, z: -1.0, yaw: 0.6, act: 'cheer', from: GIVE + 28, to: 560 },
		{ x: 10.4, z: -2, act: 'walk', x2: 10.4, z2: 5 },
		{ x: -9.6, z: 6, act: 'run', x2: -9.6, z2: -1 },
	];
	const chatLook = P('EGG', -1.7, 2.6, 0.2);
	const members: Member3D[] = [
		mem('REXLOX', [[0, X('EGG', 0), 0.6, Y]], {
			yaw: [[0, 0.1], [T1.s + 10, -0.45], [R2.s, 0.1], [B1.e - 4, 0.0], [B1.e + 12, -0.75]],
			look: [[0, P('EGG', 1.5, 1.8, 4)], [T1.s, 'PEMAIN_TELUR'], [R2.s + 24, P('EGG', 0.8, 1.8, 4.5)], [A1.s, P('EGG', -1.5, 1.8, 4)], [B1.e, chatLook]],
			acts: [
				{ from: R1.s + 2, to: R1.e - 4, clip: M.callOver },
				{ from: R2.s + 30, to: GIVE + 26, clip: M.command },
				{ from: GIVE + 40, to: B1.e - 6, clip: M.proudStance },
				{ from: B1.e + 14, to: B1.e + 62, clip: M.tapSide(26, 'R', 1.3, 0.3) },
				{ from: B1.e + 74, to: 9999, clip: M.pleasedNod },
			],
			face: [[0, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [B1.e + 10, { eyes: 'focus', brows: 'up', mouth: 'smallSmile' }], [B1.e + 50, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }], [A2.s, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
			wear: () => ({ gold: true, crown: true }),
			listenTurn: false,
		}),
		mem('PEMAIN_TELUR', [[0, X('EGG', -2.4), 1.6]], { yaw: [[0, 0.9]], look: [[0, 'REXLOX']], acts: [{ from: -5, to: GIVE + 10, clip: M.hugEgg }, { from: T1.s + 2, to: T1.s + 44, clip: M.hugAndRaise }, { from: GIVE + 22, to: 560, clip: M.cheer }] }),
		mem('PEMAIN_A', [[0, X('EGG', 2.7), 1.6], [LEAVE, X('EGG', 2.7), 1.6], [LEAVE + 70, X('EGG', 3.6), -1.4]], {
			yaw: [[0, -0.6], [A1.s, 0.3], [A2.s - 6, 0.4]],
			look: [[0, 'REXLOX'], [A1.s, 'PEMAIN_B'], [A2.s - 40, P('EGG', 1.0, 1.0, 3.2)], [A2.s - 4, 'PEMAIN_B']],
			acts: [{ from: GIVE + 26, to: A1.e, clip: M.cheer }, { from: A2.s + 6, to: A2.e, clip: M.shrug }, { from: A3.s, to: A3.e, clip: M.pointSide('L', 0.2) }],
			visible: (fr) => 1 - ramp(fr, LEAVE + 64, LEAVE + 74),
			face: [[A2.s - 40, { eyes: 'listen', brows: 'neutral', mouth: 'closed', blink: true }]],
		}),
		mem('PEMAIN_B', [[0, X('EGG', 4.95), 1.8], [LEAVE + 8, X('EGG', 4.95), 1.8], [LEAVE + 74, X('EGG', 6.4), -1.0]], {
			yaw: [[0, -0.8]],
			look: [[0, 'REXLOX'], [A1.s, 'PEMAIN_A'], [B2.s - 8, P('EGG', 4.2, 1.2, 3.2)], [B2.s + 36, 'PEMAIN_A']],
			acts: [{ from: GIVE + 32, to: B1.e, clip: M.cheer }, { from: B2.s - 6, to: B2.e, clip: M.takeNotes }, { from: A3.s + 10, to: LEAVE, clip: M.nod }],
			visible: (fr) => 1 - ramp(fr, LEAVE + 70, LEAVE + 80),
			face: [[A2.s - 30, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }]],
		}),
	];
	const big = ramp(f, B1.e + 36, B1.e + 54);
	const chatAt: PanelAt = { pos: P('EGG', -1.9, 2.65, -0.2), yaw: 0.65, w: 1.25 + 0.55 * big };
	const chat: UIData = { title: 'CHAT', tone: 'gold', blocks: [{ k: 'chat', msgs: f < B1.e ? ['Wah!', 'Keren banget!', 'Makasih!'] : ['ADMIN TERBAIK', 'Baik banget!', 'ADMIN TERBAIK'] }] };
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="egg"
			background="#FFE9CC"
			collide={(fr) => [...shiftBoxes('EGG', eggColliders()), aabb('panggung', X('EGG', 0), 0.17, 0.6, 1.5, 0.17, 1.1), ...crowdBoxes(crowd, fr, X('EGG', 0)), panelBox(chatAt, chat)]}
			anchors={() => ({ chat: panelAnchor(chatAt), koleksi: { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] }, jumlah: { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{
				koleksi: { type: 'panel', data: { title: 'KOLEKSI TELUR', tone: 'egg', blocks: [{ k: 'grid', total: 16, filled: f < 394 ? 15 : 16, kind: 'egg' }, { k: 'stat', label: 'LENGKAP', value: f < 394 ? '15/16' : '16/16', tone: 'gold' }] } },
				jumlah: { type: 'panel', data: { title: 'STEAL AN EGG', tone: 'egg', blocks: [{ k: 'stat', label: 'PEMAIN PUBLIK', value: count(f, 878, 896, 18420, 18402), tone: f > 880 ? 'red' : 'teal' }] } },
			}}
			checks={{ intended: [{ who: 'REXLOX', part: 'legL', with: 'panggung', from: 0, to: 9999, reason: 'berdiri di panggung' }, { who: 'REXLOX', part: 'legR', with: 'panggung', from: 0, to: 9999, reason: 'berdiri di panggung' }] }}
			world={(cast) => {
				const t = handsOf(cast.PEMAIN_TELUR.pose, 'PEMAIN_TELUR');
				return (
					<>
						<At place="EGG">
							<EggArena3D f={f} />
							<Box p={[0, 0.17, 0.6]} s={[3.0, 0.34, 2.2]} c="#A34E2B" r={0.06} />
							<Box p={[0, 0.33, 0.6]} s={[3.05, 0.06, 2.25]} m={GOLD} />
							<Crowd3D figures={crowd} f={f} />
							{/* one rare egg lands at every player; the shell glows, then opens */}
							{f >= GIVE
								? [[-2.4, 2.5], [2.6, 2.6], [4.6, 2.8], [-5.0, 3.4], [-3.8, 1.2], [6.0, 3.6], [-3.0, 4.6], [6.2, 1.2], [-6.0, 1.6], [1.4, -0.4], [-1.8, -0.2]].map(([x, z], i) => {
										const land = GIVE + 22 + (i % 5) * 4;
										const y = 0.42 + 6 * (1 - ramp(f, GIVE + (i % 5) * 4, land));
										const open = ramp(f, land + 16, land + 30);
										return (
											<group key={i}>
												{open < 1 ? <Egg3D pos={[x, y, z]} s={0.4 * (1 - 0.9 * open)} c="#E3A8FF" spot="#FFF2A8" roll={0.2 * Math.sin(f / 4) * ramp(f, land + 4, land + 16)} /> : null}
												{open > 0 ? <Box p={[x, 0.3 + 0.08 * Math.max(0, Math.sin(f / 7 + i)), z]} s={[0.42, 0.42, 0.42]} c={['#FF8A5C', '#4FB6E8', '#F2C14E', '#8BC34A'][i % 4]} r={0.14} rot={[0, f / 30 + i, 0]} /> : null}
												{open > 0.02 && open < 1 ? <Box p={[x, 0.5 + open, z]} s={[0.5, 0.06, 0.5]} m={glow('#FFF2A8', 1.4)} /> : null}
											</group>
										);
									})
								: null}
						</At>
						{f < GIVE + 22 ? <Egg3D pos={[t.mid[0] + 0.12, t.mid[1] + 0.12, t.mid[2] + 0.1]} s={0.3} c="#F6E9D2" spot="#D8B98A" /> : null}
						<Panel3D at={chatAt} data={chat} show={ramp(f, T1.s, T1.s + 10)} />
						<Teleport f={f} at={LEAVE + 60} pos={P('EGG', 3.6, 0, -1.4)} />
						<Teleport f={f} at={LEAVE + 66} pos={P('EGG', 6.4, 0, -1.0)} />
					</>
				);
			}}
			overlay={<Flash at={GIVE + 50} len={30} color="#FFF2C8" max={0.45} />}
		/>
	);
};
