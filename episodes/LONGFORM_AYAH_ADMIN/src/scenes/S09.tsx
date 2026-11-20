import { useCurrentFrame } from 'remotion';
import { autoShots } from '../acting';
import { H, lerp, Svg4K, useScene, W } from '../engine';
import { AdminPanel, Book, Broom, Table, TablePlank } from '../props/Admin';
import { give, pointRight, pressOnce, proud, shock, sneak, wave } from '../rig/poses';
import { Arena, CHASM, GROUND, HOUSE, POST } from '../sets/Arena';
import { Stage, type CastMember } from '../stage';
import { Countdown, Pop, ResetWave, Screen } from '../ui';
import { e01, moving, path, shot, sinf, wide, type Key } from './common';
import { S08_TABLE_X } from './S08';

/**
 * S09 — AYAH MENEKAN RESET. Ayah pushes the table to the edge and it drops
 * across the chasm as a plank; Rexlox slides a book to lure the broom away;
 * Ayah crawls over the wobbling table. The book jams, the broom turns back
 * toward Ayah. At the post: confirm → short countdown (from the confirmation)
 * → reset wave before the broom reaches him. Geography shown wide first.
 */
export const S09 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const setup = sc.ev('S09_setup');
	const cross = sc.ev('S09_cross');
	const stuck = sc.ev('S09_stuck');
	const last = sc.ev('S09_lastlook');
	const rs = sc.ev('S09_reset');
	const R001 = sc.line('S09_R001');
	const A001 = sc.line('S09_A001');
	const R003 = sc.line('S09_R003');
	const A003 = sc.line('S09_A003');
	const R004 = sc.line('S09_R004');
	const A004 = sc.line('S09_A004');

	const reset = e01(f, rs.s + 66 + 30, rs.s + 66 + 44); // under the white of the wave
	const plank = { x0: CHASM.l - 30, x1: CHASM.r + 30 };
	const tipT = e01(f, setup.e - 12, setup.e + 4); // table tips over the edge
	const tableX = lerp(S08_TABLE_X, CHASM.l - 300, e01(f, setup.s, setup.e - 12));

	// The lure book slides left (moving → the broom follows), then jams.
	const bookX = lerp(3500, 2600, e01(f, R001.s + 20, stuck.s));
	const pressAt = rs.s + 6;
	const waveAt = rs.s + 66; // after the 3-2-1 countdown (3 × 18 frames)
	const broomKeys: Key[] = [
		[0, 2200],
		[R001.s + 10, 3100],
		[stuck.s, bookX + 260],
		[stuck.e, 2860],
		[R004.s, 3500],
		[rs.s, 4400],
		[waveAt, 5050],
	];
	const broomPos = path(broomKeys, GROUND);
	const bxNow = broomPos(Math.min(f, waveAt)).x;
	const bxPrev = broomPos(Math.min(f, waveAt) - 1).x;

	const ayahKeys: Key[] = [
		[0, 3700],
		[setup.s, 3700],
		[setup.e - 12, 4100],
		[A001.s - 10, 4300],
		[A001.s + 10, plank.x0 + 40],
		[cross.e - 8, plank.x1 - 20],
		[cross.e + 30, 5260],
		[A003.s - 10, POST.x - 190],
	];
	const onPlank = (x: number) => x > CHASM.l - 10 && x < CHASM.r + 10;
	const wob = sinf(f, 26) * (f >= A001.s && f < cross.e ? 3 : 0);
	const ayahPath = path(ayahKeys, GROUND);
	const ayahPos = (fr: number) => {
		const p = ayahPath(fr);
		return onPlank(p.x) ? { ...p, y: GROUND - 52 + Math.sin((fr / 26) * Math.PI * 2) * 6 } : p;
	};
	const rexKeys: Key[] = [
		[0, 3300],
		[R001.s, 3300],
		[stuck.s, 3000],
		[R003.s + 20, 3000],
		[R003.e, 4250],
	];
	const pos = { REXLOX: path(rexKeys, GROUND), AYAH: ayahPos };
	const crawl = (fr: number) => (onPlank(ayahPath(fr).x) ? { bodyY: 160 * 0.6 } : {});
	const cast: CastMember[] = [
		{
			who: 'AYAH',
			pos: pos.AYAH,
			anim: moving(ayahKeys),
			animSpeed: 0.6,
			side: -1,
			basePose: crawl,
			actions: [
				{ from: setup.s, to: setup.e, pose: give, expr: 'tekad' },
				{ from: A001.s, to: cross.e, pose: sneak, expr: 'kaget' },
				{ from: rs.s - 18, to: rs.s + 16, pose: pressOnce(pressAt, 24, 'right', proud), expr: 'tekad' },
				{ from: waveAt - 10, to: waveAt + 30, pose: shock, expr: 'kaget' },
			],
			extra: { eyesClosed: f >= pressAt - 4 && f < waveAt ? 0.85 : 0 },
		},
		{
			who: 'REXLOX',
			pos: pos.REXLOX,
			anim: moving(rexKeys, 'run'),
			side: 1,
			actions: [
				{ from: R001.s, to: R001.e, pose: wave, expr: 'senang' },
				{ from: stuck.s, to: R003.s, pose: shock, expr: 'kaget' },
				{ from: R003.s, to: R003.e, pose: pointRight, expr: 'kaget' },
			],
		},
	];

	const geo = wide(2300, 6300, 1150);
	const explicit = [
		shot(0, setup.e + 6, wide(3200, 6000, 1250), wide(3300, 6000, 1250)),
		shot(R001.s + 30, R001.e, wide(1900, 4300, 1250)),
		shot(cross.s, cross.e, wide(4000, 5900, 1300), wide(4200, 6000, 1300)),
		shot(stuck.s, stuck.e, { x: 2700, y: GROUND - 260, z: 2.3 }),
		// Wide geography before the close-ups of the confirm.
		shot(R003.s + 50, R003.e, geo),
		shot(A004.s + 30, A004.e, wide(HOUSE.x - 400, HOUSE.x + HOUSE.w + 600, 1250), wide(HOUSE.x - 300, HOUSE.x + HOUSE.w + 400, 1250)),
		shot(last.s, last.s + 30, { x: POST.x - 190, y: GROUND - 590 * 1.5 + 160, z: 2.6 }),
		shot(last.s + 30, last.e, wide(HOUSE.x - 300, HOUSE.x + HOUSE.w + 300, 1250)),
		shot(rs.s, waveAt, { x: POST.x - 400, y: 1200, z: 1.35 }, { x: POST.x - 500, y: 1200, z: 1.45 }),
		shot(waveAt, rs.e, geo, { ...geo, z: geo.z * 1.06 }, 18),
	];
	const shots = autoShots(sc.lines.map((d) => sc.line(d.id)), pos, explicit);

	
	const confirmOn = f >= A003.s && f < waveAt + 10;
	return (
		<Stage
			world={
				<>
					<Arena gateLocked={1 - reset} schoolMode={1 - reset} waiting={1 - reset} house={1 - reset} postGlow={1 - reset * 0.7} resetPress={1 - Math.min(1, Math.abs(f - pressAt) / 8)} />
					<Svg4K>
						<g opacity={1 - reset}>
							<Book x={bookX} y={GROUND} s={1} color={2} rot={f >= stuck.s ? -14 : -4} />
						</g>
						{tipT < 1 ? <Table x={tableX} y={GROUND} s={1.4} tilt={tipT * 40} /> : null}
						{tipT > 0 ? (
							<g opacity={Math.min(1, tipT * 3) * (1 - reset)} transform={`rotate(${(1 - tipT) * -70} ${plank.x0} ${GROUND})`}>
								<TablePlank x0={plank.x0} x1={plank.x1} y={GROUND} tilt={wob} />
							</g>
						) : null}
						<g opacity={1 - e01(f, waveAt + 20, waveAt + 40)}>
							<Broom x={bxNow} y={GROUND} s={1.3} dir={bxNow >= bxPrev ? 1 : -1} t={f} frozen={f >= waveAt} alarm={f < waveAt} />
						</g>
					</Svg4K>
				</>
			}
			cast={cast}
			shots={shots}
			screen={
				<>
					<Screen>
						{confirmOn ? (
							<AdminPanel
								at={A003.s}
								s={0.95}
								x={2640}
								y={120}
								mode="confirm"
								title="KONFIRMASI RESET"
								rows={[{ cmd: 'Batalkan seluruh' }, { cmd: 'perubahan admin?' }]}
								buttons={[
									{ label: 'YA', tone: 'danger' },
									{ label: 'TIDAK', tone: 'neutral' },
								]}
								pick={f >= R004.s + 10 ? 0 : undefined}
								press={1 - Math.min(1, Math.abs(f - pressAt) / 6)}
							/>
						) : null}
						<Pop text="GOYANG!" x={1500} y={520} at={A001.s + 20} life={30} size={170} />
						<Pop text="NYANGKUT!" x={1900} y={480} at={stuck.s + 2} life={26} size={190} color="#FF4B5C" />
						<Pop text="KLIK!" x={W / 2 + 500} y={H / 2 - 300} at={pressAt} life={20} size={200} color="#5EEA6A" />
					</Screen>
					<Countdown at={pressAt + 6} step={18} />
					<ResetWave at={waveAt} x={W / 2 + 400} y={H / 2} len={70} />
				</>
			}
		/>
	);
};
