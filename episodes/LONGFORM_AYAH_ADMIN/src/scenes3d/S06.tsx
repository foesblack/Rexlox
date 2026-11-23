import { e01 } from '../scenes/common';
import { arenaColliders, broomColliders, panelCollider, tableColliders } from '../three/colliders';
import * as M from '../three/motion';
import type { Clip } from '../three/motion';
import type { Member3D } from '../three/performer';
import { Broom3D, HoloPanel, Table3D, type PanelData } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S06.ts';
import { Scene3D, inFront, panelAnchor, spec, still, useScene3D } from './common3d';
import { T1, UNDER } from './S05';

/**
 * S06 — LIMA PERINTAH SEKALIGUS (3D). Under the table. Ayah taps several
 * commands with a rhythm that speeds up; each tap adds a queued row. The panel
 * locks (red, emergency) — a short hold — then the realization ("23 JAM").
 * Two options appear. The broom keeps patrolling just outside.
 */

/** Keep only arm/head channels of a clip (body stays ducked under the table). */
const armsOnly =
	(c: Clip): Clip =>
	(t, l, B) => {
		const p = c(t, l, B);
		return { armLFwd: p.armLFwd, armRFwd: p.armRFwd, armLOut: p.armLOut, armROut: p.armROut, headYaw: p.headYaw };
	};

export const S06 = () => {
	const { L, E, f } = useScene3D();
	const q = E('S06_queue');
	const op = E('S06_options');
	const A001 = L('S06_A001');
	const R002 = L('S06_R002');
	const R003 = L('S06_R003');
	const A003 = L('S06_A003');
	const R004 = L('S06_R004');
	const A004 = L('S06_A004');
	const R005 = L('S06_R005');
	const A005 = L('S06_A005');
	const R006 = L('S06_R006');

	// Accelerating taps → one queued command each.
	const taps = [20, 46, 66, 82, 95, 105, 113, 120, 126].map((d) => A001.s + d);
	const queued = taps.filter((t) => f >= t).length;
	const houseDir: [number, number, number] = [-22, 2.4, -2.5];

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: still(UNDER.ayah.x, UNDER.ayah.z),
			yaw: [[0, 0.15]], // straight out from under the table: a V turned his crouched head into Rexlox's face line
			look: [
				[0, 'speaker'],
				[A001.s, [15.35, 1.25, 4.3]],
				[R002.s, 'REXLOX'],
				[q.s, [15.35, 1.25, 4.3]],
				[A003.s, 'REXLOX'],
				[R004.s + 50, [15.35, 1.25, 4.3]],
				[A004.e, 'REXLOX'],
				[op.s, [15.35, 1.25, 4.3]],
				[R006.s + 40, houseDir],
			],
			acts: [
				{ from: -10, to: 99999, clip: M.duck, blendIn: 1 },
				{ from: A001.s + 10, to: q.s, clip: armsOnly(M.panicTyping), blendIn: 4 },
				{ from: A004.s, to: op.s, clip: armsOnly(M.slump) },
				{ from: A005.s + 20, to: A005.e, clip: armsOnly(M.point('L', -0.3)) },
			],
			listenTurn: false,
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: still(UNDER.rex.x, UNDER.rex.z),
			yaw: [[0, 0.15]],
			look: [
				[0, 'speaker'],
				[R003.s, [15.35, 1.25, 4.3]],
				[A003.s, 'AYAH'],
				[R004.s + 30, [15.35, 1.25, 4.3]],
				[A004.s, 'AYAH'],
				[R005.s + 30, [15.35, 1.25, 4.3]],
				[A005.s, 'AYAH'],
				[R006.s + 30, houseDir],
			],
			acts: [
				{ from: -10, to: 99999, clip: M.duck, blendIn: 1 },
				{ from: R002.s, to: R002.e, clip: armsOnly(M.handOnShoulder('L')) },
				{ from: R005.s + 20, to: R005.e, clip: armsOnly(M.point('L', -0.4)) },
				{ from: R006.s, to: R006.e, clip: armsOnly(M.handOnShoulder('L')) },
			],
			listenTurn: false,
			seed: 1,
		},
	];

	const emergency = e01(f, q.s, q.s + 12);
	const big = f >= R004.s + 50 ? 'SISA ANTREAN: 23 JAM' : f >= R003.s ? 'KONTROL BARU DIKUNCI' : f >= q.s ? 'PERINTAH BERTABRAKAN!' : undefined;
	const showButtons = f >= op.s;
	// The broom patrols outside the table (passes close on the tense beats).
	const bx = 14.6 + Math.sin((f - 40) / 110) * 6.5;
	const bz = 7.2 + Math.cos((f - 40) / 70) * 1.2;
	const byaw = Math.cos((f - 40) / 110) >= 0 ? Math.PI / 2 : -Math.PI / 2;
	const panelData: PanelData = {
			phase: emergency > 0.5 ? 'MODE DARURAT · KONTROL DIKUNCI' : undefined,
			mode: emergency > 0.5 ? 'error' : f >= A001.s + 20 ? 'warning' : 'normal',
			flash: Math.abs(Math.sin(f / 8)),
			rows: showButtons
				? [{ cmd: 'RESET SESI', state: 'warn', note: 'akun, Robux & aset di luar server ini tetap aman' }]
				: [
						{ cmd: '/clean otomatis', state: 'on' },
						{ cmd: '/freeze', state: queued > 0 ? 'queue' : undefined },
					],
			big,
			bigTone: 'danger',
			queue: showButtons ? 0 : queued,
			buttons: showButtons
				? [
						{ label: 'TUNGGU ANTREAN', tone: 'neutral' },
						{ label: 'RESET SESI', tone: 'danger' },
					]
				: undefined,
			pick: f >= R005.s + 40 ? 1 : undefined,
		};

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			collide={(f, cast) => [
				...arenaColliders({ gateLocked: 1, waiting: 1 }),
				...tableColliders('T1', T1.x, T1.z),
				...broomColliders(14.6 + Math.sin((f - 40) / 110) * 6.5, 7.2 + Math.cos((f - 40) / 70) * 1.2),
				...(cast.AYAH ? [panelCollider(...inFront(cast.AYAH.pose, 0.5, 1.35, 1.6), cast.AYAH.pose.yaw - 0.35, 0.8)] : []),
			]}
			inserts={{ panel: { type: 'panel', data: panelData } }}
			anchors={(cast) => ({ panel: panelAnchor(inFront(cast.AYAH.pose, 0.5, 1.35, 1.6), cast.AYAH.pose.yaw - 0.35) })}
			light={emergency > 0.5 ? 'emergency' : 'arena'}
			background="#8FD0FF"
			world={(cast) => {
				const ay = cast.AYAH.pose;
				return (
					<>
						<Arena3D f={f} st={{ schoolMode: 1, gateLocked: 1, waiting: 1 }} />
						<Table3D pos={[T1.x, 0, T1.z]} />
						<Broom3D pos={[bx, 0, bz]} yaw={byaw} t={f} />
						<HoloPanel
							pos={inFront(ay, 0.5, 1.35, 1.6)}
							yaw={ay.yaw - 0.35}
							width={0.8}
							show={1}
							data={panelData}
						/>
					</>
				);
			}}
		/>
	);
};

