import { random } from 'remotion';
import { e01 } from '../scenes/common';
import { arenaColliders, panelCollider } from '../three/colliders';
import { aabb } from '../three/kinematics';
import * as M from '../three/motion';
import type { Act, Member3D, PathKey } from '../three/performer';
import { mat, rbox } from '../three/Rig3D';
import { Book3D, BOOK, HoloPanel, type PanelData } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S03.ts';
import { Scene3D, handsOf, onRect, panelAnchor, spec, still, useScene3D, sidePanel } from './common3d';

/**
 * S03 — PR SEBELUM MAIN (3D). /homework drops bars on the obby gate and rains
 * homework books on the field. Rexlox reads the sign, argues, looks UP, gets
 * the idea, calls Budi and Sinta; they pick the books up and stack them into
 * a staircase (steps 0.7 high — jumping still works), he tests the first
 * step, hops up, crosses the gate beam and drops onto the obby side.
 * Ayah reacts and switches /jump OFF.
 */

const STEP = 0.7;
export const COLS = Array.from({ length: 8 }, (_, i) => ({ x: 3.6 + 0.6 * i, h: STEP * (i + 1) }));
const BEAM_TOP = 5.55;
const COLORS = ['#E63946', '#2865E8', '#3FBF4F', '#FFD43B', '#9A8DF0', '#FF8A1E'];

/** Climb path: hop up every column, cross the beam, drop on the obby side. */
const climb = (t0: number, z: number, endX: number, endZ: number, endT: number): { path: PathKey[]; acts: Act[] } => {
	const path: PathKey[] = [[t0, 3.0, z, 0]];
	const acts: Act[] = [];
	COLS.forEach((c, i) => {
		const t = t0 + 8 + 9 * i;
		path.push([t, c.x, z, c.h]);
		acts.push({ from: t - 9, to: t, clip: M.hopUp(0.28, 9), blendIn: 1, blendOut: 2 });
	});
	const tb = t0 + 8 + 9 * COLS.length;
	path.push([tb + 6, 8.0, z, BEAM_TOP]);
	path.push([tb + 16, 8.4, z, BEAM_TOP]);
	path.push([tb + 30, 9.4, z, 0]);
	acts.push({ from: tb + 16, to: tb + 34, clip: M.jumpOnce(0.6, 18), blendIn: 1, blendOut: 4 });
	path.push([endT, endX, endZ, 0]);
	return { path, acts };
};

export const S03 = () => {
	const { L, E, f } = useScene3D();
	const hw = E('S03_homework');
	const st = E('S03_stairs');
	const jo = E('S03_jumpoff');
	const R001 = L('S03_R001');
	const R002 = L('S03_R002');
	const A002 = L('S03_A002');
	const R003 = L('S03_R003');
	const R004 = L('S03_R004');
	const A003 = L('S03_A003');
	const R005 = L('S03_R005');
	const A004 = L('S03_A004');
	const R006 = L('S03_R006');

	const stackFrom = R004.e - 4;
	const stackTo = st.s - 18;
	const rex = climb(st.s, 0, 9.8, 0.8, st.s + 8 + 9 * 8 + 44); // stops sooner so he can turn to Ayah's shout
	const budi = climb(st.s + 34, 0, 10.6, -1.2, st.s + 34 + 8 + 72 + 70);
	const sinta = climb(st.s + 66, 0, 11.2, 1.6, st.s + 66 + 8 + 72 + 70);

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: still(0.5, 0.4),
			yaw: [[0, 0.8]], // opened toward the camera (V with Rexlox); the eyeline cheat carries the look
			look: [
				[0, [8, 2.6, 0]],
				[R001.s, 'speaker'],
				[st.s, 'REXLOX'],
				[A004.s + 20, [-0.83, 1.75, 1.48]], // the side panel
				[R006.s, 'REXLOX'],
			],
			acts: [
				{ from: hw.s - 10, to: hw.e, clip: M.command },
				{ from: A002.s, to: A002.e, clip: M.point('L', 0.1) },
				{ from: A003.s, to: A003.e, clip: M.handsOnHead },
				{ from: A004.s + 20, to: jo.e, clip: M.panicTypingSide },
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				// already at the book pile: no step away from the camera while he calls his friends
				[0, 4.6, 0.9],
				[stackFrom, 4.6, 0.9],
				[st.s - 20, 3.0, 0.4],
				[st.s - 1, 3.0, 0],
				...rex.path.slice(1),
			],
			yaw: [
				[0, -0.85],
				[R004.s + 30, 0.3],
				[stackFrom + 10, 0.95], // stacks facing the books but open to the camera
				[st.s - 20, 1.57],
				[rex.path[rex.path.length - 1][0] + 4, -0.4], // behind the bars: body to the camera, head + eyes to Ayah
			],
			look: [
				[0, [8, 2.6, 0]],
				[R001.s + 30, 'AYAH'],
				[R003.s, [8, 5.4, 0]],
				[R003.s + 70, [5.2, 0.4, 0]],
				[R004.s, 'BUDI'],
				[stackFrom, [5.2, 0.6, 0]],
				[st.s - 20, [3.6, 0.7, 0]],
				[st.s, null],
				[A003.s + 24, 'AYAH'], // lands first (he is mid-jump at her shout), then turns to her
			],
			acts: [
				{ from: hw.s + 6, to: R001.s, clip: M.startle },
				{ from: R002.s, to: R002.e, clip: M.protest },
				{ from: R003.s, to: R003.e, clip: M.thinking },
				{ from: R004.s, to: R004.s + 40, clip: M.callOver },
				{ from: stackFrom, to: st.s - 22, clip: M.stackBooks(26) },
				{ from: st.s - 20, to: st.s - 1, clip: M.testStepUp(1.6), blendIn: 3 },
				...rex.acts,
				{ from: R005.s, to: R005.e, clip: M.explain('L') },
				{ from: R006.s, to: R006.e, clip: M.point('L') },
			],
			seed: 1,
		},
		{
			who: 'BUDI',
			spec: spec('BUDI'),
			path: [[0, 3.2, -1.8], [stackFrom, 3.2, -1.8], [stackFrom + 20, 4.0, -1.1], [st.s + 26, 4.0, -1.1], [st.s + 33, 3.0, 0], ...budi.path.slice(1)],
			yaw: [
				[0, -0.6],
				[R004.s, 0.4],
				[stackFrom + 20, 1.0],
			],
			look: [
				[0, 'speaker'],
				[stackFrom, [5.0, 0.5, 0]],
			],
			acts: [{ from: stackFrom + 20, to: st.s + 20, clip: M.stackBooks(24) }, ...budi.acts],
			talk: false,
			seed: 7,
		},
		{
			who: 'SINTA',
			spec: spec('SINTA'),
			path: [[0, 6.4, 2.4], [stackFrom, 6.4, 2.4], [stackFrom + 26, 5.6, 1.1], [st.s + 56, 5.6, 1.1], [st.s + 65, 3.0, 0], ...sinta.path.slice(1)],
			yaw: [
				[0, -1.2],
				[stackFrom + 26, -2.6],
			],
			look: [
				[0, 'speaker'],
				[stackFrom, [5.0, 0.5, 0]],
			],
			acts: [{ from: stackFrom + 26, to: st.s + 50, clip: M.stackBooks(28) }, ...sinta.acts],
			talk: false,
			seed: 9,
		},
		{
			who: 'DANI',
			spec: spec('DANI'),
			path: still(1.4, -2.6),
			yaw: [[0, 0.5]],
			look: [[0, null]],
			acts: [
				{ from: -10, to: 99999, clip: M.sitOn(0.05), blendIn: 1 },
				{ from: hw.e, to: 99999, clip: M.holdDevice },
			],
			expr: [[0, 'tekad']],
			talk: false,
			seed: 11,
		},
	];

	// Books: rained during /homework, then moved into the staircase (stack progress).
	const stackP = e01(f, stackFrom, stackTo);
	const rain = Array.from({ length: 36 }, (_, i) => ({
		x: 1.6 + random(`bx${i}`) * 5,
		z: -2.6 + random(`bz${i}`) * 4.6,
		yaw: random(`by${i}`) * 3,
		c: i,
		t: hw.s + 4 + Math.floor(random(`bt${i}`) * 30),
	}));
	const total = COLS.reduce((a, c) => a + Math.round(c.h / BOOK.h) * 2, 0);
	const placed = stackP * total;

	const panelData: PanelData = {
			rows:
				f >= jo.s
					? [
							{ cmd: '/homework', state: 'on' },
							{ cmd: '/jump', state: 'off', note: 'semua pemain tidak bisa lompat' },
						]
					: [
							{ cmd: '/seragam semua', state: 'on' },
							{ cmd: '/homework', state: 'on', note: 'gerbang obby: jawab 50 soal' },
						],
		};

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			checks={{
				contacts: [
					// Test step: right foot weighs on the first book column before the climb.
					{ id: 'uji-anak-tangga', who: 'REXLOX', part: 'footR', frame: st.s - 20 + 13, target: onRect(COLS[0].x - 0.31, COLS[0].x + 0.31, -0.48, 0.48, COLS[0].h) },
					// Every hop lands with the feet on the top of the next column.
					...COLS.map((c, i) => ({ id: `mendarat-${i + 1}`, who: 'REXLOX', part: 'anyFoot' as const, frame: st.s + 8 + 9 * i, target: onRect(c.x - 0.31, c.x + 0.31, -0.48, 0.48, c.h) })),
				],
			}}
			collide={(f, cast) => {
				const sp = e01(f, stackFrom, stackTo);
				const show = f < R001.e + 30 ? Math.min(1, (f + 1) / 6) : e01(f, A004.s + 10, A004.s + 20);
				return [
					...arenaColliders({ gateLocked: e01(f, hw.s + 8, hw.s + 30) }),
					...COLS.map((c, i) => {
						const h = Math.max(0.01, c.h * Math.min(1, Math.max(0, sp * COLS.length - i)));
						return aabb(`stairs${i}`, c.x, h / 2, 0, 0.31, h / 2, 0.48);
					}),
					...(show > 0.05 && cast.AYAH ? [panelCollider(...sidePanel(cast.AYAH.pose).pos, sidePanel(cast.AYAH.pose).yaw, 1.1)] : []),
				];
			}}
			inserts={{ panel: { type: 'panel', data: panelData } }}
			anchors={(cast) => ({ panel: panelAnchor(sidePanel(cast.AYAH.pose).pos, sidePanel(cast.AYAH.pose).yaw) })}
			light="arena"
			background="#8FD0FF"
			world={(cast) => {
				const ay = cast.AYAH.pose;
				let k = 0;
				const stairs = COLS.flatMap((c, ci) =>
					Array.from({ length: Math.round(c.h / BOOK.h) }, (_, r) =>
						[-0.24, 0.24].map((z) => {
							const t = Math.max(0, Math.min(1, placed - k));
							k++;
							if (t <= 0) return null;
							return <mesh key={`${ci}-${r}-${z}`} castShadow receiveShadow geometry={rbox(BOOK.w * 0.98, BOOK.h * 0.96, BOOK.d, 0.015)} material={mat(COLORS[(ci + r * 2 + (z > 0 ? 1 : 0)) % 6], 0.8)} position={[c.x, r * BOOK.h + BOOK.h / 2 + (1 - t) * 0.5, z]} />;
						}),
					),
				);
				const danH = handsOf(cast.DANI.pose, 'DANI').mid;
				return (
					<>
						<Arena3D f={f} st={{ schoolMode: 1, gateLocked: e01(f, hw.s + 8, hw.s + 30) }} />
						{rain.map((b, i) => {
							if (f < b.t) return null;
							const fallT = Math.min(1, (f - b.t) / 14);
							const y = 12 * (1 - fallT * fallT);
							const gone = i / rain.length < stackP;
							return gone ? null : <Book3D key={i} pos={[b.x, y, b.z]} yaw={b.yaw} color={b.c} tilt={fallT < 1 ? 0.6 * (1 - fallT) : 0} />;
						})}
						{stairs}
						<group position={danH} rotation={[0, cast.DANI.pose.yaw, 0]}>
							<Book3D pos={[0, -0.05, 0.05]} color={3} tilt={-1.1} />
						</group>
						<HoloPanel
							pos={sidePanel(ay).pos}
							yaw={sidePanel(ay).yaw}
							width={1.1}
							show={f < R001.e + 30 ? Math.min(1, (f + 1) / 6) : e01(f, A004.s + 10, A004.s + 20)}
							data={panelData}
						/>
					</>
				);
			}}
		/>
	);
};
