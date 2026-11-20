import { useCurrentFrame } from 'remotion';
import { HEAD_UNITS } from '../acting';
import { Svg4K, useScene, type Shot } from '../engine';
import { AdminPanel, Broom, Table } from '../props/Admin';
import { press, sit } from '../rig/poses';
import { Arena, GROUND } from '../sets/Arena';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen } from '../ui';
import { at, e01, p01, shot, sinf, U } from './common';
import { TABLE_X } from './S05';

/**
 * S06 — LIMA PERINTAH SEKALIGUS. Crouched behind the table. Ayah fires
 * commands at once; they queue, the panel goes red and emergency mode locks
 * new changes ("SISA ANTREAN: 23 JAM"). Two options appear: TUNGGU ANTREAN
 * SELESAI or RESET SESI. The broom keeps patrolling behind them.
 */

const crouch = sit(0.55);

export const S06 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const q = sc.ev('S06_queue');
	const op = sc.ev('S06_options');
	const A001 = sc.line('S06_A001');
	const R003 = sc.line('S06_R003');
	const R004 = sc.line('S06_R004');
	const A004 = sc.line('S06_A004');
	const R005 = sc.line('S06_R005');

	const rexX = TABLE_X - 200;
	const ayahX = TABLE_X + 210;
	const pos = { REXLOX: at(rexX, GROUND), AYAH: at(ayahX, GROUND) };
	const cast: CastMember[] = [
		{ who: 'AYAH', pos: pos.AYAH, side: -1, basePose: crouch, actions: [{ from: A001.s + 10, to: q.e, pose: press(12), expr: 'kaget' }] },
		{ who: 'REXLOX', pos: pos.REXLOX, side: 1, basePose: crouch },
	];

	// Framing: characters left of center, the panel owns the right third.
	const head = (x: number, who: string) => ({ x, y: GROUND - (HEAD_UNITS[who] - 88) * U });
	const two = (from: number, to: number): Shot => shot(from, to, { x: TABLE_X + 560, y: 1150, z: 1.45 }, { x: TABLE_X + 540, y: 1150, z: 1.5 });
	const single = (from: number, to: number, who: 'REXLOX' | 'AYAH', z = 2.0): Shot => {
		const h = head(who === 'REXLOX' ? rexX : ayahX, who);
		return shot(from, to, { x: h.x + 620 / z * 1.4, y: h.y + 260, z }, { x: h.x + (620 / z) * 1.4, y: h.y + 250, z: z * 1.04 });
	};
	const shots: Shot[] = [two(0, 0)];
	sc.lines.forEach((d, i) => {
		const l = sc.line(d.id);
		const big = ['S06_R004', 'S06_A004', 'S06_R002'].includes(d.id);
		if (i % 3 === 2 && !big) shots.push(two(l.s - 2, l.e));
		else shots.push(single(l.s - 2, l.e, d.speaker as 'REXLOX' | 'AYAH', big ? 2.5 : 1.9));
	});
	shots.push(shot(q.s, q.e, { x: TABLE_X + 560, y: 1150, z: 1.4 }, { x: TABLE_X + 560, y: 1150, z: 1.45 }, 10));
	shots.push(two(op.s, op.e));
	shots.sort((a, b) => a.from - b.from);

	const queued = 9 * p01(f, A001.s + 20, q.e);
	const mode = f >= q.s ? 'error' : f >= A001.s + 20 ? 'warning' : 'normal';
	const big = f >= R004.s + 30 ? 'SISA ANTREAN: 23 JAM' : f >= R003.s ? 'KONTROL BARU DIKUNCI' : f >= q.s ? 'PERINTAH BERTABRAKAN!' : undefined;
	const showButtons = f >= op.s;
	const broomX = 3800 + sinf(f, 260) * 1300;
	const broomDir = Math.cos((f / 260) * Math.PI * 2) >= 0 ? 1 : -1;
	return (
		<Stage
			world={
				<>
					<Arena gateLocked={1} schoolMode={1} waiting={1} emergency={e01(f, q.s, q.s + 20)} />
					<Svg4K>
						<Broom x={broomX} y={GROUND} s={1.3} dir={broomDir} t={f} />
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
					<AdminPanel
						at={0}
						s={showButtons ? 0.95 : 1}
						x={2560}
						y={showButtons ? 60 : 120}
						mode={mode}
						title={mode === 'error' ? 'MODE DARURAT' : 'PANEL ADMIN — 24 JAM'}
						rows={
							showButtons
								? [{ cmd: 'RESET SESI', state: 'warn', note: 'akun, Robux & aset di luar server ini tetap aman' }]
								: [
										{ cmd: '/clean otomatis', state: 'on' },
										{ cmd: '/freeze', state: f >= A001.s + 20 ? 'queue' : undefined },
									]
						}
						big={big}
						bigTone="danger"
						queue={showButtons ? 0 : queued}
						buttons={showButtons ? [{ label: 'TUNGGU ANTREAN', tone: 'neutral' }, { label: 'RESET SESI', tone: 'danger' }] : undefined}
						pick={f >= R005.s + 40 ? 1 : undefined}
					/>
					<Pop text="TIT! TIT! TIT!" x={1300} y={420} at={A001.s + 24} life={40} size={150} color="#FF4B5C" />
					<Pop text="23 JAM?!" x={1200} y={560} at={R004.e - 20} life={40} size={220} color="#FF4B5C" rot={-8} />
					<Pop text="..." x={1300} y={500} at={A004.s} life={30} size={200} color="#FFFFFF" />
				</Screen>
			}
		/>
	);
};
