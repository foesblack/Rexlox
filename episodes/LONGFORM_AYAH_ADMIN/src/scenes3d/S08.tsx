import { e01 } from '../scenes/common';
import { arenaColliders, broomColliders, panelCollider, tableColliders } from '../three/colliders';
import * as M from '../three/motion';
import type { Member3D } from '../three/performer';
import { Book3D, Broom3D, HoloPanel, TABLE, Table3D, type PanelData } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S08.ts';
import { Scene3D, panelAnchor, spec, useScene3D, sidePanel } from './common3d';
import { T1 } from './S05';

/**
 * S08 — TOMBOL YANG TIDAK TERJANGKAU (3D). Wide geography first (chasm, post,
 * table). Ayah tries to jump at the edge — his own rule stops him. Rexlox
 * assesses what exists (the table, the books), tests the table's weight with a
 * push, explains the plan, and they start pushing it together. No new powers.
 */
export const BOOKPILE = { x: 13.2, z: 1.9 };

/** Table x during S08 (test nudge, then the shared push). */
export const tableX8 = (f: number, test: number, push0: number, end: number) => T1.x + 0.25 * e01(f, test, test + 14) + (1.3 - 0.25) * e01(f, push0, end);

export const S08 = () => {
	const { L, f, sc } = useScene3D();
	const A001 = L('S08_A001');
	const R001 = L('S08_R001');
	const A002 = L('S08_A002');
	const R002 = L('S08_R002');
	const A003 = L('S08_A003');
	const R003 = L('S08_R003');
	const A004 = L('S08_A004');
	const R004 = L('S08_R004');
	const A005 = L('S08_A005');
	const R005 = L('S08_R005');

	const test = R003.s + 50;
	const push0 = R005.s + 24;
	const tx = (fr: number) => tableX8(fr, test, push0, sc.len + 20);
	const pushX = (fr: number) => tx(fr) - TABLE.w / 2 - 0.45;
	const postP: [number, number, number] = [25.5, 1.9, 0];

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: [
				[0, 17.6, 1.2],
				[A002.s, 17.6, 1.2],
				[A002.s + 16, 18.4, 0.9],
				[A002.s + 80, 18.4, 0.9],
				[A002.e, 17.6, 1.2],
				[R003.s + 20, 17.6, 1.2],
				[R003.s + 70, 13.4, 2.3],
				[R005.s, 13.4, 2.3],
				[push0, pushX(push0), 2.9], // far side of the table: the speaking Rexlox pushes on the camera side
				[sc.len, pushX(sc.len), 2.9],
			],
			yaw: [
				[0, 1.4],
				[A001.s, 1.4],
				[R001.s + 50, -0.9],
				[A002.s + 16, Math.PI / 2],
				[A002.e, -0.9],
				[R003.s + 75, -0.7], // turned to Rexlox on his left-front, opened to the camera
				[push0, Math.PI / 2],
			],
			look: [
				[0, postP],
				[R001.s, [17.0, 2.15, 1.4]],
				[R001.s + 80, 'REXLOX'],
				[A002.s, postP],
				[A002.s + 80, 'REXLOX'],
				[push0, [tx(push0) + 2, 1.5, 3.4]],
			],
			acts: [
				{ from: A001.s, to: A001.s + 50, clip: M.point('R', 0.15) },
				{ from: A002.s + 16, to: A002.s + 80, clip: M.tryJump },
				{ from: A002.s + 80, to: A002.e, clip: M.shrug },
				{ from: A004.s, to: A004.e, clip: M.laugh },
				{ from: A005.s - 4, to: R005.s + 10, clip: M.handOnShoulder('R') },
				{ from: push0 - 6, to: 99999, clip: M.push, blendIn: 8 },
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				[0, 16.6, 2.0],
				[A003.e + 16, 16.6, 2.0], // listens to Ayah standing (the turn toward the walk starts after her line); walks on his own line
				[R003.s + 30, pushX(test) + 0.05, 3.2],
				[R004.s - 26, pushX(test), 3.2],
				// 1.8 from Ayah (was 0.6: his head covered Rexlox's face), V staging; arrives BEFORE his line
				[R004.s - 4, 11.7, 3.0],
				[R005.s + 10, 11.7, 3.0],
				[push0, pushX(push0), 3.9],
				[sc.len, pushX(sc.len), 3.9],
			],
			yaw: [
				[0, 1.0],
				[R003.s + 34, Math.PI / 2],
				[R004.s, 0.6],
				[push0, Math.PI / 2],
			],
			look: [
				[0, postP],
				[A001.s, 'AYAH'],
				[R001.s, [17.0, 2.15, 1.4]],
				[R001.s + 90, 'AYAH'],
				[R002.s, [T1.x, 1.4, T1.z]],
				[R002.s + 40, [BOOKPILE.x, 0.3, BOOKPILE.z]],
				[A003.s, 'AYAH'],
				[R003.s + 30, [T1.x, 2.2, T1.z]],
				[R004.s + 10, [BOOKPILE.x, 0.3, BOOKPILE.z]],
				[R004.s + 60, [19.0, 0.5, 2.5]],
				[R004.s + 110, 'AYAH'],
				[push0, [tx(push0) + 2, 1.5, 3.4]],
			],
			acts: [
				{ from: R002.s + 10, to: R002.e, clip: M.thinking },
				{ from: test - 8, to: test + 22, clip: M.pushBraced, blendIn: 5 },
				{ from: R004.s + 24, to: R004.s + 60, clip: M.point('R', -0.6) },
				{ from: R004.s + 60, to: R004.e - 10, clip: M.point('L', -0.2) },
				{ from: push0 - 6, to: 99999, clip: M.push, blendIn: 8 },
			],
			seed: 1,
		},
	];

	const panelData: PanelData = {
			mode: 'warning',
			rows: [
				{ cmd: '/jump', state: 'off' },
				{ cmd: 'perintah baru', state: 'locked' },
				{ cmd: 'RESET SESI', state: 'warn', note: 'reset perlu konfirmasi pemilik di pos' },
			],
			big: 'KONFIRMASI PEMILIK DI POS',
		};

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			collide={(f, cast) => {
				const show = e01(f, R001.s, R001.s + 8) * (1 - e01(f, R002.s, R002.s + 10));
				return [
					...arenaColliders({ gateLocked: 1, waiting: 1 }),
					...tableColliders('T1', tx(f), T1.z),
					...broomColliders(8.6 + Math.sin(f / 90) * 2.4, -1.5),
					...(show > 0.05 && cast.AYAH ? [panelCollider(...sidePanel(cast.AYAH.pose, 'L').pos, sidePanel(cast.AYAH.pose, 'L').yaw, 1.1)] : []),
				];
			}}
			inserts={{ panel: { type: 'panel', data: panelData } }}
			anchors={(cast) => ({ panel: panelAnchor(sidePanel(cast.AYAH.pose, 'L').pos, sidePanel(cast.AYAH.pose, 'L').yaw) })}
			light="arena"
			background="#8FD0FF"
			world={(cast) => {
				const ay = cast.AYAH.pose;
				return (
					<>
						<Arena3D f={f} st={{ schoolMode: 1, gateLocked: 1, waiting: 1, postGlow: 1 }} />
						<Table3D pos={[tx(f), 0, T1.z]} roll={0} pitch={0} />
						{[0, 1, 2].map((i) => (
							<Book3D key={i} pos={[BOOKPILE.x + (i === 2 ? 0.5 : 0), i < 2 ? i * 0.14 : 0, BOOKPILE.z + (i === 2 ? 0.4 : 0)]} yaw={i * 0.4} color={i + 1} />
						))}
						<Broom3D pos={[8.6 + Math.sin(f / 90) * 2.4, 0, -1.5]} yaw={Math.cos(f / 90) > 0 ? Math.PI / 2 : -Math.PI / 2} t={f} />
						<HoloPanel
							pos={sidePanel(ay, 'L').pos}
							yaw={sidePanel(ay, 'L').yaw}
							width={1.1}
							show={e01(f, R001.s, R001.s + 8) * (1 - e01(f, R002.s, R002.s + 10))}
							data={panelData}
						/>
					</>
				);
			}}
		/>
	);
};

