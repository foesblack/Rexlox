import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Panel3D, panelAnchor, panelBox, type PanelAt } from '../three/props3d';
import { At, GAME, Game3D, gameColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S15.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { BlockWipe, CornerCard } from '../ui';
import { mem, Scene3D, useScene3D } from './common3d';

/**
 * S15 — JATAH SIAPA. In a real Roblox game. The friend found a new obby and runs to the edge: "if you fall,
 * just respawn." Rexlox stops and walks to the rules board instead: is the respawn your own — or the whole
 * server's? The friend steps back from the edge: "read it first." Both lean in to read. End on that beat —
 * no lecture, no family, no title card, no new call to action.
 */
const BOARD: PanelAt = { pos: P('GAME', GAME.board[0], GAME.board[1], GAME.board[2]), yaw: 0.45, w: 1.8 };
const CROWD: Figure[] = [
	{ x: 6.4, z: -0.4, y: 0.6, yaw: 1.6, s: 15, act: 'cheer', from: 0, to: 760 },
	{ x: 12.8, z: -0.6, y: 1.6, yaw: 1.4, s: 3 },
	{ x: -13.0, z: -2.0, act: 'walk', x2: -15.8, z2: -4.2, s: 2 },
	{ x: -12.2, z: -4.6, yaw: 0.8, s: 1, act: 'cheer', from: 200, to: 420 },
];
export const S15 = () => {
	const { f, L } = useScene3D();
	const T1 = L('TEMAN_001');
	const T2 = L('TEMAN_002');
	const T3 = L('TEMAN_003');
	const R1 = L('REXLOX_001');
	const R2 = L('REXLOX_002');
	const T4 = L('TEMAN_004');
	const gm = (x: number) => X('GAME', x);
	const data: UIData = { title: 'ATURAN OBBY', tone: 'teal', blocks: [{ k: 'rows', rows: [['MODE', 'OBBY', 'teal'], ['RESPAWN', 'BACA DI BAWAH', 'gold']] }, { k: 'doc', lines: 3 }] };
	const members: Member3D[] = [
		mem('TEMAN', [[0, gm(-3.6), 1.2], [18, gm(-3.6), 1.2], [58, gm(2.7), 0.6], [548, gm(2.7), 0.6], [572, gm(2.1), 0.6], [604, gm(2.1), 0.6], [636, gm(1.9), -0.6]], {
			gait: (fr) => (fr < 60 ? 'run' : 'walk'),
			yaw: [[60, -1.5], [T3.s, -1.9], [580, -1.7], [640, Math.PI + 0.45]],
			look: [[0, null], [60, 'REXLOX'], [T2.s + 60, P('GAME', 6.4, 0.6, -0.4)], [T2.e, 'REXLOX'], [R2.e, P('GAME', 4.0, -0.2, 0.6)], [T4.s, 'REXLOX'], [640, P('GAME', GAME.board[0], GAME.board[1] - 0.2, GAME.board[2])]],
			acts: [
				{ from: T1.s, to: T1.e, clip: M.callOver },
				{ from: T2.s + 10, to: T2.e, clip: M.readyCrouch },
				{ from: T3.s, to: T3.e, clip: M.shrug },
				{ from: R2.e + 4, to: R2.e + 30, clip: M.backOff },
				{ from: T4.s, to: T4.e, clip: M.pointSide('L', 0.3) },
				{ from: 646, to: 760, clip: M.readLean },
			],
			face: [[0, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [R2.s + 30, { eyes: 'wide', brows: 'up', mouth: 'closed' }], [T4.s, { eyes: 'listen', brows: 'skeptic', mouth: 'firm' }]],
		}),
		mem('REXLOX', [[0, gm(-4.6), 0.4], [180, gm(-1.6), 0.6], [236, gm(-1.6), 0.6], [290, gm(0.5), -0.9]], {
			yaw: [[180, 1.4], [236, 1.0], [300, Math.PI + 0.45], [T3.s, -2.0], [R2.s + 20, Math.PI + 0.45], [T4.s, 2.2], [T4.e + 6, Math.PI + 0.45]],
			look: [[0, 'TEMAN'], [228, P('GAME', GAME.board[0], GAME.board[1], GAME.board[2])], [T3.s, 'TEMAN'], [R1.s + 20, P('GAME', GAME.board[0], GAME.board[1] - 0.3, GAME.board[2])], [R2.s, 'TEMAN'], [T4.s, 'TEMAN'], [T4.e, P('GAME', GAME.board[0], GAME.board[1] - 0.2, GAME.board[2])]],
			acts: [{ from: 230, to: 270, clip: M.reflexStop }, { from: R1.s + 10, to: R1.e, clip: M.thinking }, { from: R2.s, to: R2.e, clip: M.pointSide('R', -0.3) }, { from: T4.e + 10, to: 760, clip: M.readLean }],
			face: [
				[0, { eyes: 'pleased', brows: 'neutral', mouth: 'smallSmile' }],
				[228, { eyes: 'focus', brows: 'skeptic', mouth: 'closed' }],
				[R1.s, { eyes: 'focus', brows: 'skeptic', mouth: 'firm' }],
				[R2.e, { eyes: 'listen', brows: 'up', mouth: 'smallSmile' }],
				[T4.e + 10, { eyes: 'focus', brows: 'focus', mouth: 'closed' }],
			],
		}),
	];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="game"
			background="#DDF0FF"
			collide={(fr) => [...shiftBoxes('GAME', gameColliders()), ...crowdBoxes(CROWD, fr, gm(0)), panelBox(BOARD, data)]}
			anchors={() => ({ board: panelAnchor(BOARD) })}
			inserts={{ board: { type: 'panel', data } }}
			world={() => (
				<>
					<At place="GAME">
						<Game3D f={f} />
						<Crowd3D figures={CROWD} f={f} />
					</At>
					<Panel3D at={BOARD} data={data} />
				</>
			)}
			overlay={
				<>
					<BlockWipe at={0} color="#3B6FE0" len={10} />
					<CornerCard text="OBBY BARU" from={8} to={90} color="#5EEAD4" side="L" />
				</>
			}
		/>
	);
};
