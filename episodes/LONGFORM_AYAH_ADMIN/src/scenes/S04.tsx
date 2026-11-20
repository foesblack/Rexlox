import { useCurrentFrame } from 'remotion';
import { autoShots } from '../acting';
import { useScene } from '../engine';
import { AdminPanel } from '../props/Admin';
import { command, panicHead, pressOnce, proud, shock, type PoseFn } from '../rig/poses';
import { Arena, GROUND, HOUSE } from '../sets/Arena';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen } from '../ui';
import { at, e01, sinf, shot, UN, wide } from './common';

/**
 * S04 — TIDAK BOLEH LOMPAT. At the chasm: the jump is off, so feet never
 * leave the floor. Ayah spawns a way-too-big block bridge, Rexlox makes him
 * press UNDO, then they notice the house Ayah built at the arena's edge
 * (introduced here for the emotional stakes: porch + newspaper, blue window).
 */

/** Trying to jump with jump disabled: wind-up and arm swing, but the body never lifts. */
export const tryJump: PoseFn = (f) => {
	const t = ((f % 20) + 20) % 20;
	const dip = t < 10 ? Math.sin((t / 10) * Math.PI) : 0;
	return { armRight: 40 + (1 - dip) * 90, armLeft: -40 - (1 - dip) * 90, torsoY: dip * 8, bodyY: dip * 22, headY: dip * 4, headRotate: sinf(f, 40) * 3 };
};

export const S04 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const tj = sc.ev('S04_tryjump');
	const br = sc.ev('S04_bridge');
	const un = sc.ev('S04_undo');
	const A001 = sc.line('S04_A001');
	const R002 = sc.line('S04_R002');
	const R003 = sc.line('S04_R003');
	const A002 = sc.line('S04_A002');
	const R004 = sc.line('S04_R004');
	const A003 = sc.line('S04_A003');
	const A004 = sc.line('S04_A004');
	const A005 = sc.line('S04_A005');
	const R007 = sc.line('S04_R007');

	const undoAt = R004.e + 2;
	const grow = e01(f, R002.s + 40, R003.s + 6) * (1 - e01(f, undoAt + 4, undoAt + 36));
	const pos = { REXLOX: at(4250, GROUND), AYAH: at(3500, GROUND) };
	const cast: CastMember[] = [
		{ who: 'BUDI', pos: at(3820, GROUND, UN), side: 1, actions: [{ from: tj.s, to: tj.e + 20, pose: tryJump, expr: 'kaget' }, { from: R003.s, to: A002.s + 20, pose: shock, expr: 'kaget' }] },
		{ who: 'SINTA', pos: at(4020, GROUND, UN), side: 1, actions: [{ from: tj.s + 8, to: tj.e + 30, pose: tryJump, expr: 'penasaran' }, { from: R003.s, to: A002.s + 20, pose: panicHead, expr: 'kaget' }] },
		{
			who: 'AYAH',
			pos: pos.AYAH,
			side: 1,
			actions: [
				{ from: A001.e, to: R003.s, pose: command, expr: 'tekad' },
				{ from: R004.e - 20, to: R004.e + 14, pose: pressOnce(undoAt, 24, 'right', proud), expr: 'penasaran' },
			],
		},
		{
			who: 'REXLOX',
			pos: pos.REXLOX,
			side: -1,
			actions: [
				{ from: tj.s, to: tj.e, pose: tryJump, expr: 'tekad' },
				{ from: R003.s, to: R003.e, pose: shock, expr: 'kaget' },
			],
		},
	];

	const houseWide = wide(HOUSE.x - 500, HOUSE.x + HOUSE.w + 900, 1250);
	const explicit = [
		// Low on the feet: they try to jump, nothing happens.
		shot(tj.s, tj.s + 34, { x: 4000, y: GROUND - 160, z: 2.2 }, { x: 4050, y: GROUND - 200, z: 2.3 }),
		shot(tj.s + 34, tj.e, wide(3100, 5200, 1350)),
		// The bridge grows — wide with a little shake on "BESAR!".
		shot(R003.s - 2, br.e, wide(2600, 6200, 1000), wide(2400, 6400, 900), 14),
		// Undo: the bridge folds away.
		shot(undoAt, A003.s, wide(2800, 5800, 1250)),
		// Whip to the house at the arena's edge.
		shot(un.s, un.e, wide(1800, 5200, 1250), houseWide),
		// Inserts: porch + newspaper, then the blue window.
		shot(A004.s + 46, A004.e, { x: HOUSE.porchX + 300, y: GROUND - 330, z: 2.0 }, { x: HOUSE.porchX + 420, y: GROUND - 300, z: 2.2 }),
		shot(A005.s + 10, A005.e, { x: HOUSE.blueWindow.x, y: HOUSE.blueWindow.y + 120, z: 2.2 }, { x: HOUSE.blueWindow.x, y: HOUSE.blueWindow.y + 120, z: 2.45 }),
		shot(R007.s - 2, R007.e, { x: 4250, y: 1100, z: 2.3 }, { x: 4250, y: 1090, z: 2.45 }),
	];
	const shots = autoShots(sc.lines.map((d) => sc.line(d.id)), pos, explicit);

	const panelOn = f >= A001.s && f < A003.e + 20;
	return (
		<Stage
			world={<Arena bridge={grow} gateLocked={1} schoolMode={1} />}
			cast={cast}
			shots={shots}
			screen={
				<Screen>
					{panelOn ? (
						<AdminPanel
							at={A001.s}
							s={0.85}
							x={2780}
							y={140}
							rows={[
								{ cmd: '/jump', state: 'off' },
								{ cmd: '/spawn jembatan', state: f >= R002.s + 40 && f < undoAt ? 'on' : 'off', note: f >= R002.s + 40 ? 'ukuran: 2600 × 1100' : undefined },
							]}
							buttons={f >= R004.s ? [{ label: '↶ UNDO PERUBAHAN TERAKHIR', tone: 'ok' }] : undefined}
							pick={f >= R004.s + 20 ? 0 : undefined}
							press={1 - Math.min(1, Math.abs(f - undoAt) / 6)}
						/>
					) : null}
					<Pop text="LOMPAT: OFF" x={1920} y={460} at={tj.s + 10} life={40} size={170} color="#FF4B5C" />
					<Pop text="BRUUUM!" x={1500} y={520} at={R003.s} life={40} size={230} />
					<Pop text="UNDO!" x={2300} y={600} at={undoAt} life={26} size={180} color="#5EEA6A" />
				</Screen>
			}
		/>
	);
};

