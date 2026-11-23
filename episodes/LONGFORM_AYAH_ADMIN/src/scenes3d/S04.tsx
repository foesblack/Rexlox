import { random } from 'remotion';
import { e01 } from '../scenes/common';
import { arenaColliders, panelCollider } from '../three/colliders';
import * as M from '../three/motion';
import type { Member3D } from '../three/performer';
import { Book3D, HoloPanel, type PanelData } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S04.ts';
import { Scene3D, panelAnchor, spec, useScene3D, sidePanel } from './common3d';

/**
 * S04 — TIDAK BOLEH LOMPAT (3D). Feet try to push off but stay on the floor;
 * the chasm is revealed from Rexlox's eyeline. Ayah walks through the bars
 * (admin), spawns a bridge that is a WALL (everyone is shoved back), presses
 * UNDO, and they notice the house he built — porch, newspaper, blue window.
 */
export const S04 = () => {
	const { L, E, f } = useScene3D();
	const tj = E('S04_tryjump');
	const un = E('S04_undo');
	const R001 = L('S04_R001');
	const A001 = L('S04_A001');
	const R002 = L('S04_R002');
	const R003 = L('S04_R003');
	const A002 = L('S04_A002');
	const R004 = L('S04_R004');
	const A003 = L('S04_A003');
	const R005 = L('S04_R005');
	const A004 = L('S04_A004');
	const R006 = L('S04_R006');
	const A005 = L('S04_A005');
	const R007 = L('S04_R007');
	const A006 = L('S04_A006');

	const slam = R003.s + 2;
	const undoAt = R004.e + 2;
	const grow = e01(f, R002.s + 34, slam + 4) * (1 - e01(f, undoAt + 6, undoAt + 40));
	const houseLook: [number, number, number] = [-22, 2.4, -2.5];

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: [
				[0, 6.4, 0.4],
				[A001.s - 56, 6.4, 0.4],
				[A001.s + 2, 16.0, 0.0], // arrives as his line starts (not still walking into it)
				[slam, 16.0, 0.0], // startles in place (a step back swung his side panel and turned him away)
			],
			gait: 'walk',
			// V staging with Rexlox (S01 standard): bodies opened toward the camera, eyelines cheated
			yaw: [
				[0, 1.5],
				[A001.s + 26, 0.85],
				// after his step back from the bridge slam he turns back to Rexlox (else he keeps the step's facing)
				[slam + 24, 0.85],
			],
			look: [
				[0, 'speaker'],
				[A001.s + 30, [15.2, 1.75, 0.9]], // the side panel (his right, toward the camera side): he types facing the lens
				[R002.s + 10, [19, 3.5, 3.0]], // the bridge, cheated toward the camera (he speaks while looking)
				[R004.s, 'REXLOX'],
				[R004.e - 20, 'REXLOX'], // relieved: to Rexlox, not back to the panel behind him
				[un.s, houseLook],
				[R005.e, 'REXLOX'],
				[A004.s + 30, houseLook],
				[A004.e - 20, 'REXLOX'],
				[A005.s + 10, houseLook],
				[R006.s, 'REXLOX'],
				[A006.s + 40, [17.2, 0.3, 2.0]], // the spot he points at, in front of him (face stays to the camera)
			],
			acts: [
				{ from: A001.s + 30, to: R002.s + 34, clip: M.panicTypingSide },
				{ from: slam, to: slam + 30, clip: M.startle, blendIn: 2 },
				{ from: A002.s, to: A002.e, clip: M.shrug },
				{ from: undoAt - 22, to: undoAt + 10, clip: M.pressAt(22, 'L', 1.35) },
				{ from: A004.s, to: A004.s + 50, clip: M.proudStance },
				{ from: A004.s + 50, to: A004.e, clip: M.explain('L') },
				{ from: A006.s + 40, to: A006.e, clip: M.point('R', -0.4) },
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				[0, 18.2, 0.6],
				[slam, 18.2, 0.6],
				// stays at his spot after the slam: a later step back made him turn his back (turn-before-walk) while Ayah spoke
				[slam + 10, 17.4, 0.85],
			],
			yaw: [
				[0, Math.PI / 2],
				[R001.s + 10, -0.85],
				[un.s + 12, -1.1],
				[R006.s, -0.85],
			],
			look: [
				[0, [21, 0.2, 0.6]],
				[tj.e - 10, [18.2, 0.1, 0.9]],
				[R001.s, [25.5, 1.4, 0]],
				[R001.s + 50, 'AYAH'],
				[R003.s, [22, 4.5, 0]],
				[R004.s, 'AYAH'],
				[un.s, houseLook],
				[R005.e, 'AYAH'],
				[A004.s + 30, houseLook],
				[R006.s, 'AYAH'],
				[A005.s + 10, houseLook],
				[R007.s, 'AYAH'],
			],
			acts: [
				{ from: tj.s, to: tj.e, clip: M.tryJump, blendIn: 3 },
				{ from: tj.e, to: R001.s + 30, clip: M.lookAtFeet },
				{ from: R002.s, to: R003.s, clip: M.explain('R') },
				{ from: slam, to: slam + 40, clip: M.startle, blendIn: 1 },
				{ from: R004.s, to: R004.e, clip: M.point('R', 0.1) },
				{ from: R005.s, to: R005.s + 50, clip: M.point('L', 0.1) },
				{ from: R007.s, to: R007.e, clip: M.slump },
			],
			expr: [
				[R007.s, 'senang'],
				[R007.e, 'auto'],
			],
			seed: 1,
		},
		{
			who: 'BUDI',
			spec: spec('BUDI'),
			path: [
				[0, 18.8, -2.6], // clear of Ayah's side panel
				[slam, 18.3, -2.0],
				[slam + 12, 18.2, -3.2],
			],
			yaw: [[0, Math.PI / 2]],
			look: [
				[0, [21, 0.2, -2.0]],
				[R003.s, [22, 4.5, 0]],
				[un.s, houseLook],
			],
			acts: [
				{ from: tj.s + 6, to: tj.e + 10, clip: M.tryJump },
				{ from: slam, to: slam + 40, clip: M.startle, blendIn: 1 },
			],
			talk: false,
			seed: 7,
		},
		{
			who: 'SINTA',
			spec: spec('SINTA'),
			path: [
				// behind-right of the group (she stood between the camera side and Rexlox)
				[0, 19.6, -1.4],
				[slam, 19.6, -1.4],
				[slam + 12, 20.2, -2.2],
			],
			yaw: [[0, Math.PI / 2 - 0.3]],
			look: [
				[0, [21, 0.2, 2.3]],
				[R003.s, [22, 4.5, 0]],
				[un.s, houseLook],
			],
			acts: [
				{ from: tj.s + 12, to: tj.e + 16, clip: M.tryJump },
				{ from: slam, to: slam + 40, clip: M.handsOnHead, blendIn: 1 },
			],
			talk: false,
			seed: 9,
		},
	];

	const books = Array.from({ length: 7 }, (_, i) => ({ x: 14.5 + random(`s4b${i}`) * 4, z: -2.5 + random(`s4z${i}`) * 3.5, yaw: random(`s4y${i}`) * 3 }));
	const panelData: PanelData = {
			rows: [
				{ cmd: '/jump', state: 'off' },
				{ cmd: '/spawn jembatan', state: f >= R002.s + 34 && f < undoAt ? 'on' : 'off', note: f >= R002.s + 34 ? 'ukuran: 18 × 7 × 9' : undefined },
			],
			buttons: f >= R004.s ? [{ label: '↶ UNDO PERUBAHAN TERAKHIR', tone: 'ok' }] : undefined,
			pick: f >= R004.s + 20 ? 0 : undefined,
			press: 1 - Math.min(1, Math.abs(f - undoAt) / 6),
		};

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			collide={(f, cast) => {
				const g = e01(f, R002.s + 34, slam + 4) * (1 - e01(f, undoAt + 6, undoAt + 40));
				const show = e01(f, A001.s + 24, A001.s + 34) * (1 - e01(f, A003.e, A003.e + 10));
				return [...arenaColliders({ gateLocked: 1, bridge: g }), ...(show > 0.05 && cast.AYAH ? [panelCollider(...sidePanel(cast.AYAH.pose, 'R').pos, sidePanel(cast.AYAH.pose, 'R').yaw, 1.1)] : [])];
			}}
			inserts={{ panel: { type: 'panel', data: panelData } }}
			anchors={(cast) => ({ panel: panelAnchor(sidePanel(cast.AYAH.pose, 'R').pos, sidePanel(cast.AYAH.pose, 'R').yaw) })}
			light="arena"
			background="#8FD0FF"
			world={(cast) => {
				const ay = cast.AYAH.pose;
				return (
					<>
						<Arena3D f={f} st={{ schoolMode: 1, gateLocked: 1, bridge: grow, houseBlueGlow: e01(f, A005.s, A005.s + 30) * (1 - e01(f, A005.e, A005.e + 30)) }} />
						{books.map((b, i) => (
							<Book3D key={i} pos={[b.x, 0, b.z]} yaw={b.yaw} color={i + 2} />
						))}
						<HoloPanel
							pos={sidePanel(ay, 'R').pos}
							yaw={sidePanel(ay, 'R').yaw}
							width={1.1}
							show={e01(f, A001.s + 24, A001.s + 34) * (1 - e01(f, A003.e, A003.e + 10))}
							data={panelData}
						/>
					</>
				);
			}}
		/>
	);
};
