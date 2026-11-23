import { random } from 'remotion';
import { e01 } from '../scenes/common';
import { arenaColliders, broomColliders, panelCollider, tableColliders } from '../three/colliders';
import * as M from '../three/motion';
import { pathAt, type Member3D, type PathKey } from '../three/performer';
import { Book3D, Broom3D, HoloPanel, Table3D, type PanelData } from '../three/props3d';
import { A, Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S05.ts';
import { Pop, Screen } from '../ui';
import { Scene3D, panelAnchor, showFrom, spec, still, useScene3D, onPanel, sidePanel } from './common3d';

/**
 * S05 — PEMBERSIH TERLALU RAJIN (3D). The broom robot first targets moving
 * BOOKS, then turns to the PLAYERS. Clear route: Rexlox runs left, cuts back
 * to the table; Ayah keeps running straight (late turn), then dives under the
 * table too. Budi and Sinta get swept and reappear in the floating waiting
 * room (not hurt, not deleted). Under the table: shoulder contact, space kept.
 */
export const T1 = { x: 14.6, z: 3.4 };
export const UNDER = { rex: { x: 13.95, z: 2.95 }, ayah: { x: 15.25, z: 3.0 } }; // shoulder to shoulder, heads clear of top and legs (TABLE 4.4 × 2.4, underside 2.82)

/** The S04 books (same seeds) lying in the field. */
export const fieldBooks = () => Array.from({ length: 7 }, (_, i) => ({ x: 14.5 + random(`s4b${i}`) * 4, z: -2.5 + random(`s4z${i}`) * 3.5, yaw: random(`s4y${i}`) * 3 }));

export const S05 = () => {
	const { L, E, f } = useScene3D();
	const pn = E('S05_panel');
	const on = E('S05_on');
	const ch = E('S05_chase');
	const sw = E('S05_sweep');
	const A001 = L('S05_A001');
	const R001 = L('S05_R001');
	const A002 = L('S05_A002');
	const R002 = L('S05_R002');
	const A003 = L('S05_A003');
	const R003 = L('S05_R003');
	const A004 = L('S05_A004');
	const R004 = L('S05_R004');
	const R005 = L('S05_R005');
	const A005 = L('S05_A005');

	const pressHit = R001.e - 8;
	const ayahTurn = R004.s + 20;
	const ayahDive = R004.e - 8;
	const rexDive = R004.s + 60;

	const books = fieldBooks();
	const broom: PathKey[] = [
		[on.s, 12.0, -1.5],
		[on.s + 50, books[0].x, books[0].z],
		[on.s + 95, books[1].x, books[1].z],
		[on.s + 140, books[2].x, books[2].z],
		[on.s + 185, books[3].x, books[3].z],
		[R003.s - 10, books[4].x, books[4].z],
		[R003.s + 70, 18.2, -0.6],
		[ch.s + 10, 16.6, 0.3],
		[A004.e, 10.6, 0.4],
		[ayahTurn + 20, 9.6, 0.6],
		[sw.s, 10.8, -1.6],
		[sw.e, 13.6, 0.9],
		[R005.e, 16.6, -0.4],
		[A005.e, 12.4, -1.8],
	];
	const bp = (fr: number) => pathAt(broom, fr);

	const budiPath: PathKey[] = [
		[0, 13.0, -2.3],
		[ch.s, 13.0, -2.3],
		[ch.s + 40, 11.0, -2.6],
		[A004.e, 11.4, -1.5],
		[sw.s + 10, 11.6, -1.7],
	];
	const sintaPath: PathKey[] = [
		[0, 15.4, -2.8],
		[ch.s, 15.4, -2.8],
		// flees behind-left, on the broom's sweep line (she stood 0.45 from Rexlox's spot and hid his face)
		[ch.s + 50, 11.6, -0.4],
		[sw.s + 30, 11.9, -0.7],
	];
	const sweptAt = (path: PathKey[]) => {
		for (let k = sw.s - 20; k < sw.e + 40; k++) {
			const p = pathAt(path, k);
			const b = bp(k);
			if (Math.hypot(p[0] - b[0], p[2] - b[2]) < 1.3) return k;
		}
		return sw.e;
	};
	const budiGone = sweptAt(budiPath);
	const sintaGone = sweptAt(sintaPath);
	const daniGone = on.s + 60;
	const wy = A.waiting.y + 0.15;

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: [
				// right of table T1 (x 12.4–16.8), so the camera side sees him past the table, not through its legs
				[0, 17.6, 0.2],
				[ch.s + 6, 17.6, 0.2],
				[A004.e, 10.4, 0.3],
				[ayahTurn, 9.8, 0.5],
				[ayahTurn + 12, 9.8, 0.5],
				// reaches the table edge standing, ducks there, then crawls under (no head through the top)
				[ayahDive - 10, 13.0, 1.3],
				[ayahDive + 8, UNDER.ayah.x, UNDER.ayah.z],
			],
			gait: (fr) => (fr > ch.s ? 'run' : 'walk'),
			yaw: [
				[0, 0.8], // V staging with Rexlox, opened to the camera
				[ch.s + 6, 0.8],
				[ayahDive + 14, 0.15], // straight out from under the table (a V put his crouched head in front of Rexlox's face)
			],
			look: [
				[0, [16.41, 1.75, 1.14]],
				[R001.s, 'REXLOX'],
				[pressHit - 34, [16.41, 1.75, 1.14]], // the side panel
				[A002.s, 'REXLOX'],
				[on.s, [12.0, 1.2, -1.5]],
				[R002.s, 'REXLOX'],
				[A003.s, [14.8, 1.0, -1.8]],
				[ch.s, null],
				[ayahTurn - 10, 'REXLOX'],
				[ayahDive, 'REXLOX'],
				[A005.s, null],
			],
			acts: [
				{ from: pn.s, to: A001.e, clip: M.proudStance },
				{ from: pressHit - 28, to: pressHit + 16, clip: M.pressPanel(28, 'R', -0.25, 1.3) }, // S01 sideways press on the side panel
				{ from: A003.s, to: A003.e, clip: M.shrug },
				{ from: ch.s + 6, to: ayahTurn, clip: M.flailRun },
				{ from: ayahDive - 16, to: 99999, clip: M.duck, blendIn: 4 },
				{ from: A005.s, to: A005.e, clip: M.duckSlump }, // still under the table: slump without standing up
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				[0, 19.3, 0.6],
				[R003.s + 20, 19.3, 0.6],
				[ch.s, 17.0, 0.4],
				[ch.s + 40, 12.8, -0.9],
				// waits OUTSIDE the table top (edge z 2.4), ducks, then slides under
				[ch.s + 75, 13.4, 1.2],
				[rexDive - 4, 13.4, 1.2],
				[rexDive + 10, UNDER.rex.x, UNDER.rex.z],
			],
			gait: (fr) => (fr > ch.s - 5 ? 'run' : 'walk'),
			yaw: [
				[0, -0.45], // opened to the camera: he reads the panel by Ayah with head + eyes, the face stays readable
				[R001.s + 6, -0.45],
				[R002.s + 40, -0.9],
				[ch.s + 75, -0.9],
				[rexDive + 16, 0.15],
			],
			look: [
				[0, 'speaker'],
				[R001.s, [16.41, 1.75, 1.14]], // reads the side panel
				[R002.s + 50, [13.0, 1.2, 1.5]], // the broom's direction, cheated toward the camera (the spawn point behind him turned his face away)
				[R003.s, [15.5, 1.0, 0.8]], // toward the broom, on the camera side (it was behind him: face turned away)
				[ch.s, null],
				[ch.s + 75, 'AYAH'],
				[R005.s, 'AYAH'],
			],
			acts: [
				{ from: R001.s + 10, to: R001.e - 10, clip: M.reachLow },
				{ from: R002.s, to: R002.s + 50, clip: M.startle, blendIn: 2 },
				{ from: R003.s, to: R003.e, clip: M.handsOnHead },
				{ from: R004.s, to: rexDive - 8, clip: M.callOver },
				{ from: rexDive - 10, to: 99999, clip: M.duck, blendIn: 3 },
				{ from: R005.s, to: R005.e, clip: M.explain('L'), blendIn: 8 },
			],
			seed: 1,
		},
		{
			who: 'BUDI',
			spec: spec('BUDI'),
			path: budiPath,
			gait: 'run',
			visible: (fr) => (fr < budiGone ? 1 : 0),
			look: [[0, [12, 1.2, -1.5]]],
			acts: [{ from: ch.s, to: 99999, clip: M.flailRun }],
			talk: false,
			seed: 7,
		},
		{
			who: 'SINTA',
			spec: spec('SINTA'),
			path: sintaPath,
			gait: 'run',
			visible: (fr) => (fr < sintaGone ? 1 : 0),
			look: [[0, [12, 1.2, -1.5]]],
			acts: [{ from: ch.s, to: 99999, clip: M.handsOnHead }],
			talk: false,
			seed: 9,
		},
		// In the waiting room (floating box): same NPCs, small and safe, pressing on the glass.
		{ who: 'DANI_W', spec: spec('DANI'), path: still(0.4, -6.4, wy), yaw: [[0, 0.3]], visible: showFrom(daniGone + 6), look: [[0, null]], acts: [{ from: 0, to: 99999, clip: M.protest }], talk: false, listenTurn: false, seed: 11 },
		{ who: 'BUDI_W', spec: spec('BUDI'), path: still(2.0, -6.3, wy), yaw: [[0, 0]], visible: showFrom(budiGone + 6), look: [[0, null]], acts: [{ from: 0, to: 99999, clip: M.handsOnHead }], talk: false, listenTurn: false, seed: 7 },
		{ who: 'SINTA_W', spec: spec('SINTA'), path: still(3.6, -6.4, wy), yaw: [[0, -0.3]], visible: showFrom(sintaGone + 6), look: [[0, null]], acts: [{ from: 0, to: 99999, clip: M.shrug }], talk: false, listenTurn: false, seed: 9 },
	];

	const panelData: PanelData = {
			rows: [{ cmd: '/clean otomatis', state: f >= pressHit ? 'on' : 'queue', note: 'catatan kecil: HAPUS SEMUA OBJEK BERGERAK' }],
			big: f >= R002.s ? 'HAPUS SEMUA OBJEK BERGERAK' : undefined,
			bigTone: 'danger',
			mode: f >= R002.s ? 'warning' : 'normal',
			buttons: f < R002.s ? [{ label: 'AKTIFKAN', tone: 'ok' }] : undefined,
			pick: f >= A001.e ? 0 : undefined,
			press: 1 - Math.min(1, Math.abs(f - pressHit) / 6),
		};

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			checks={{
				contacts: [{ id: 'panel-darurat', who: 'AYAH', part: 'armR', frame: pressHit, target: (cast, q) => onPanel(sidePanel(cast.AYAH.pose, 'R', 1.5, 1.2).pos, sidePanel(cast.AYAH.pose, 'R', 1.5, 1.2).yaw, 1.15, 1.15)(cast, q) }],
				ui: [{ frame: pressHit, state: 'tombol panel tertekan', contact: 'panel-darurat' }],
				panelTouch: [{ who: 'AYAH', part: 'armR', windows: [[pressHit - 12, pressHit + 14]] }],
			}}
			collide={(f, cast) => {
				const show = e01(f, pn.s, pn.s + 8) * (1 - e01(f, R002.e, R002.e + 10));
				const q = bp(f);
				return [
					...arenaColliders({ gateLocked: 1, waiting: e01(f, on.s + 20, on.s + 40) }),
					...tableColliders('T1', T1.x, T1.z),
					...(f >= on.s ? broomColliders(q[0], q[2]) : []),
					...(show > 0.05 && cast.AYAH ? [panelCollider(...sidePanel(cast.AYAH.pose, 'R', 1.5, 1.2).pos, sidePanel(cast.AYAH.pose, 'R', 1.5, 1.2).yaw, 1.15)] : []),
				];
			}}
			inserts={{ panel: { type: 'panel', data: panelData } }}
			anchors={(cast) => ({ panel: panelAnchor(sidePanel(cast.AYAH.pose, 'R', 1.5, 1.2).pos, sidePanel(cast.AYAH.pose, 'R', 1.5, 1.2).yaw) })}
			light="arena"
			background="#8FD0FF"
			world={(cast) => {
				const ay = cast.AYAH.pose;
				const b = bp(f);
				const bPrev = bp(f - 2);
				const byaw = Math.hypot(b[0] - bPrev[0], b[2] - bPrev[2]) > 0.005 ? Math.atan2(b[0] - bPrev[0], b[2] - bPrev[2]) : Math.atan2(16 - b[0], 2 - b[2]);
				return (
					<>
						<Arena3D f={f} st={{ schoolMode: 1, gateLocked: 1, waiting: e01(f, on.s + 20, on.s + 40) }} />
						{books.map((bk, i) => {
							let k0 = -1;
							for (let k = on.s; k <= f; k++) {
								const q = bp(k);
								if (Math.hypot(q[0] - bk.x, q[2] - bk.z) < 1.0) {
									k0 = k;
									break;
								}
							}
							const gone = k0 < 0 ? 0 : Math.min(1, (f - k0) / 18);
							if (gone >= 1) return null;
							const fx = k0 < 0 ? bk.x : b[0] + Math.sin(byaw) * 1.1;
							const fz = k0 < 0 ? bk.z : b[2] + Math.cos(byaw) * 1.1;
							return (
								<group key={i} scale={1 - gone}>
									<Book3D pos={[fx, gone * 0.6, fz]} yaw={bk.yaw + gone * 4} color={i + 2} />
								</group>
							);
						})}
						<Table3D pos={[T1.x, 0, T1.z]} />
						{f >= on.s ? <Broom3D pos={b} yaw={byaw} t={f} scale={Math.min(1, (f - on.s) / 8)} /> : null}
						<HoloPanel
							pos={sidePanel(ay, 'R', 1.5, 1.2).pos}
							yaw={sidePanel(ay, 'R', 1.5, 1.2).yaw}
							width={1.15}
							show={e01(f, pn.s, pn.s + 8) * (1 - e01(f, R002.e, R002.e + 10))}
							data={panelData}
						/>
					</>
				);
			}}
			overlay={
				<Screen>
					<Pop text="POOF!" x={1500} y={520} at={budiGone} life={22} size={170} color="#7FDCD6" />
					<Pop text="POOF!" x={2400} y={480} at={sintaGone} life={22} size={170} color="#7FDCD6" />
					<Pop text="BZZT!" x={1900} y={420} at={on.s + 2} life={22} size={170} color="#FFD43B" />
				</Screen>
			}
		/>
	);
};

