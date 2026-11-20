import { useCurrentFrame } from 'remotion';
import { autoShots, type CastPos } from '../acting';
import { Svg4K, useScene } from '../engine';
import { AdminPanel, Book, Broom, Table } from '../props/Admin';
import { panicRun, playDevice, pressOnce, proud, shock } from '../rig/poses';
import { Arena, GROUND, WAIT } from '../sets/Arena';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen } from '../ui';
import { e01, moving, path, shot, UN, vis, wide, type Key } from './common';

/**
 * S05 — PEMBERSIH TERLALU RAJIN. Ayah turns on the automatic cleaner before
 * Rexlox reads the fine print ("HAPUS SEMUA OBJEK BERGERAK"). The broom robot
 * sweeps the books, then chases anything that moves. Swept players are moved
 * to the waiting room (not hurt, not deleted). Rexlox and Ayah freeze behind a table.
 */

export const TABLE_X = 4120;

/** The broom's route (world x) through the scene. */
export const broomKeys = (k: Record<string, number>): Key[] => [
	[k.on, 1500],
	[k.A003, 1150],
	[k.R003, 1300],
	[k.chase, 1900],
	[k.A004e, 3000],
	[k.sweep, 3250],
	[k.sweepE, 4700],
	[k.R005e, 5000],
	[k.end, 4300],
];

export const S05 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const pn = sc.ev('S05_panel');
	const on = sc.ev('S05_on');
	const ch = sc.ev('S05_chase');
	const sw = sc.ev('S05_sweep');
	const R001 = sc.line('S05_R001');
	const R002 = sc.line('S05_R002');
	const A003 = sc.line('S05_A003');
	const R003 = sc.line('S05_R003');
	const A004 = sc.line('S05_A004');
	const R004 = sc.line('S05_R004');
	const R005 = sc.line('S05_R005');

	const bk = broomKeys({ on: on.s, A003: A003.s, R003: R003.s, chase: ch.s, A004e: A004.e, sweep: sw.s, sweepE: sw.e, R005e: R005.e, end: sc.len });
	const broomX = path(bk, GROUND);
	const bx = broomX(f).x;
	const bxPrev = broomX(f - 1).x;

	const rexKeys: Key[] = [
		[0, 3500],
		[ch.s, 3500],
		[A004.s + 30, 3900],
		[R004.e - 10, 3900],
		[R004.e + 24, TABLE_X - 200],
	];
	const ayahKeys: Key[] = [
		[0, 3000],
		[ch.s + 6, 3000],
		[A004.e, 3700],
		[R004.e, 3700],
		[R004.e + 34, TABLE_X + 210],
	];
	const budiKeys: Key[] = [
		[0, 2600],
		[ch.s + 10, 2600],
		[A004.e + 20, 3600],
		[sw.s, 3800],
	];
	const sintaKeys: Key[] = [
		[0, 3950],
		[R004.s, 3950],
		[sw.s + 30, 4500],
	];
	// Swept at the moment the broom reaches them (the broom's x passes theirs).
	const sweptAt = (keys: Key[]) => {
		const p = path(keys, GROUND, UN);
		for (let k = sw.s - 20; k < sw.e + 60; k++) if (broomX(k).x >= p(k).x - 60) return k;
		return sw.e;
	};
	const budiGone = sweptAt(budiKeys);
	const sintaGone = sweptAt(sintaKeys);
	const daniGone = on.s + 60; // Dani was still "moving" (writing) by the school: swept first, off screen.
	const inWait = (x: number): CastPos => () => ({ x, y: WAIT.y + WAIT.h - 20, u: 0.55 });

	const pos = { REXLOX: path(rexKeys, GROUND), AYAH: path(ayahKeys, GROUND) };
	const hideAt = R004.e + 10;
	const crouch = (fr: number) => ({ bodyY: 160 * 0.55 * e01(fr, hideAt, hideAt + 12) });
	const pressAt = R001.e - 8;

	const cast: CastMember[] = [
		{ who: 'BUDI', pos: path(budiKeys, GROUND, UN), anim: moving(budiKeys, 'run'), side: -1, visible: vis(0, budiGone, 4), actions: [{ from: ch.s + 10, to: 9999, pose: panicRun, expr: 'kaget' }] },
		{ who: 'SINTA', pos: path(sintaKeys, GROUND, UN), anim: moving(sintaKeys, 'run'), side: -1, visible: vis(0, sintaGone, 4), actions: [{ from: R004.s, to: 9999, pose: panicRun, expr: 'kaget' }] },
		{ who: 'DANI', pos: inWait(WAIT.x + 220), side: 1, visible: vis(daniGone + 6), actions: [{ from: 0, to: 9999, pose: playDevice, expr: 'penasaran' }] },
		{ who: 'BUDI', pos: inWait(WAIT.x + 450), side: 1, visible: vis(budiGone + 8), actions: [{ from: 0, to: 9999, pose: shock, expr: 'kaget' }] },
		{ who: 'SINTA', pos: inWait(WAIT.x + 680), side: -1, visible: vis(sintaGone + 8), actions: [{ from: 0, to: 9999, pose: shock, expr: 'kaget' }] },
		{
			who: 'AYAH',
			pos: pos.AYAH,
			anim: moving(ayahKeys, 'run'),
			side: -1,
			basePose: crouch,
			actions: [
				{ from: R001.e - 34, to: R001.e + 4, pose: pressOnce(pressAt, 24, 'right', proud), expr: 'senang' },
				{ from: ch.s + 6, to: R004.e + 10, pose: panicRun, expr: 'kaget' },
			],
		},
		{
			who: 'REXLOX',
			pos: pos.REXLOX,
			anim: moving(rexKeys, 'run'),
			side: 1,
			basePose: crouch,
			actions: [
				{ from: on.s, to: R002.s, pose: shock, expr: 'kaget' },
				{ from: ch.s, to: R004.s, pose: panicRun, expr: 'kaget' },
			],
		},
	];

	const explicit = [
		shot(pn.s, pn.e, { x: 3000, y: 980, z: 1.6 }),
		shot(on.s, on.e, wide(400, 3400, 1200), wide(600, 3300, 1250), 8),
		shot(ch.s, ch.e, wide(1300, 4700, 1150), wide(1700, 4900, 1150)),
		shot(sw.s, sw.e, wide(2900, 5300, 1250), wide(3100, 5400, 1250)),
		shot(R005.s + 70, R005.e, { x: WAIT.x + WAIT.w / 2, y: WAIT.y + 330, z: 2.4 }, { x: WAIT.x + WAIT.w / 2, y: WAIT.y + 320, z: 2.6 }),
	];
	const shots = autoShots(sc.lines.map((d) => sc.line(d.id)), pos, explicit);

	const books = [1250, 1420, 1600, 1760, 1900];
	return (
		<Stage
			world={
				<>
					<Arena gateLocked={1} schoolMode={1} waiting={e01(f, on.s + 20, on.s + 50)} />
					<Svg4K>
						{books.map((x, i) => {
							// Books move with the broom once it reaches them (moving objects get cleaned), then fade.
							let k0 = -1;
							for (let k = on.s; k <= f; k++) if (Math.abs(broomX(k).x - x) < 160) { k0 = k; break; }
							const gone = k0 < 0 ? 1 : 1 - Math.min(1, (f - k0) / 20);
							if (gone <= 0) return null;
							return (
								<g key={x} opacity={gone}>
									<Book x={k0 < 0 ? x : bx - 200 - i * 30} y={GROUND} s={0.95} color={i} rot={k0 < 0 ? (i % 2 ? 3 : -4) : -10 + i * 4} />
								</g>
							);
						})}
						{f >= on.s ? (
							<g opacity={Math.min(1, (f - on.s) / 8)}>
								<Broom x={bx} y={GROUND} s={1.3} dir={bx >= bxPrev ? 1 : -1} t={f} />
							</g>
						) : null}
					</Svg4K>
				</>
			}
			cast={cast}
			front={
				<Svg4K>
					<Table x={TABLE_X} y={GROUND} s={1.6} />
				</Svg4K>
			}
			shots={shots}
			screen={
				<Screen>
					{f >= pn.s && f < R002.e + 10 ? (
						<AdminPanel
							at={pn.s}
							s={0.9}
							x={2700}
							y={140}
							rows={[{ cmd: '/clean otomatis', state: f >= pressAt ? 'on' : 'queue', note: 'catatan kecil: HAPUS SEMUA OBJEK BERGERAK' }]}
							big={f >= R002.s ? 'HAPUS SEMUA OBJEK BERGERAK' : undefined}
							bigTone="danger"
							buttons={f < R002.s ? [{ label: 'AKTIFKAN', tone: 'ok' }] : undefined}
							pick={f >= R001.s + 30 ? 0 : undefined}
							press={1 - Math.min(1, Math.abs(f - pressAt) / 6)}
						/>
					) : null}
					<Pop text="BZZZT!" x={1500} y={520} at={on.s + 4} life={26} size={200} color="#7FDCD6" />
					<Pop text="SWOOSH!" x={1900} y={600} at={budiGone} life={24} size={190} />
					<Pop text="SWOOSH!" x={2400} y={520} at={sintaGone} life={24} size={190} />
				</Screen>
			}
		/>
	);
};
