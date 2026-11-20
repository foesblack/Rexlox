import { useCurrentFrame } from 'remotion';
import { autoShots, type CastPos } from '../acting';
import { Svg4K, useScene } from '../engine';
import { AdminPanel, Book, BookStairs, stairTop } from '../props/Admin';
import { build, cheer, command, jump, playDevice, pointRight, shock } from '../rig/poses';
import { Arena, GATE, GROUND } from '../sets/Arena';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen } from '../ui';
import { at, e01, moving, path, shot, U, UN, wide, type Key } from './common';

/**
 * S03 — PR SEBELUM MAIN. Back at the cold-open spot (no S01 lines repeated).
 * /homework locks the obby gate ("JAWAB 50 SOAL"); the homework books rain
 * down; Rexlox has everyone stack them into a staircase and they walk OVER
 * the gate. Ayah blames jumping and turns it off.
 */

export const STAIRS = { x: 1180, steps: 7, stepW: 100, stepH: 125 };
const GATE_TOP = 820;
const BEAM = { l: GATE.x - 400, r: GATE.x + 400 };

/** Walkable surface height at world x: book stairs → gate beam → drop-off on the far side. */
export const surface = (x: number, stairs = 1) => {
	if (x >= BEAM.l && x <= BEAM.r) return GATE_TOP;
	if (x > BEAM.r && x < BEAM.r + 160) return GATE_TOP * (1 - (x - BEAM.r) / 160);
	return stairs * stairTop(x, STAIRS.x, STAIRS.steps, STAIRS.stepW, STAIRS.stepH);
};

/** A path whose feet follow the stairs / beam (eased x, y from the surface, softened). */
const climber = (keys: Key[], u: number, built: (f: number) => number): CastPos => {
	const px = path(keys, GROUND, u);
	return (f) => {
		// Average the surface over a few frames so steps are climbed, not snapped.
		let h = 0;
		for (let k = -3; k <= 3; k++) h += surface(px(f + k).x, built(f + k));
		return { x: px(f).x, y: GROUND - h / 7, u };
	};
};

export const S03 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const hw = sc.ev('S03_homework');
	const st = sc.ev('S03_stairs');
	const jo = sc.ev('S03_jumpoff');
	const R001 = sc.line('S03_R001');
	const R004 = sc.line('S03_R004');
	const A003 = sc.line('S03_A003');
	const A004 = sc.line('S03_A004');

	// Stairs only exist once the books are stacked (feet stay on the ground before that).
	const built = (fr: number) => (e01(fr, R004.e - 20, st.s + 14) >= 0.999 ? 1 : 0);
	const stairsP = e01(f, R004.e - 20, st.s + 14);
	const rexKeys: Key[] = [
		[0, 1700],
		[R004.s, 1700],
		[R004.e, 1060],
		[st.s, 1060],
		[st.s + 40, 1840],
		[st.s + 70, 2700],
		[st.s + 90, 2900],
	];
	const budiKeys: Key[] = [
		[0, 900],
		[st.s + 10, 1000],
		[st.s + 52, 1840],
		[st.s + 84, 2700],
		[A003.s + 30, 3150],
	];
	const sintaKeys: Key[] = [
		[0, 1020],
		[st.s + 30, 1000],
		[st.s + 72, 1840],
		[A003.s + 16, 2700],
		[A003.s + 50, 3400],
	];
	const ayahKeys: Key[] = [
		[0, 700],
		[A003.e, 700],
		[A003.e + 50, 1250],
	];
	const pos = { REXLOX: climber(rexKeys, U, built), AYAH: path(ayahKeys, GROUND) };

	const cast: CastMember[] = [
		{ who: 'DANI', pos: at(560, GROUND, UN), side: 1, actions: [{ from: hw.e, to: 9999, pose: playDevice, expr: 'penasaran' }] },
		{ who: 'BUDI', pos: climber(budiKeys, UN, built), anim: moving(budiKeys), side: -1, actions: [{ from: R004.e, to: st.s, pose: build, expr: 'senang' }] },
		{ who: 'SINTA', pos: climber(sintaKeys, UN, built), anim: moving(sintaKeys), side: -1, actions: [{ from: R004.e + 10, to: st.s + 20, pose: build, expr: 'senang' }] },
		{
			who: 'AYAH',
			pos: pos.AYAH,
			anim: moving(ayahKeys),
			side: 1,
			actions: [
				{ from: hw.s, to: hw.e, pose: command, expr: 'tekad' },
				{ from: st.s + 30, to: A003.s, pose: shock, expr: 'kaget' },
			],
		},
		{
			who: 'REXLOX',
			pos: pos.REXLOX,
			anim: moving(rexKeys),
			side: -1,
			actions: [
				{ from: hw.s + 10, to: R001.s, pose: shock, expr: 'kaget' },
				{ from: R004.s, to: R004.s + 30, pose: pointRight, expr: 'senang' },
				{ from: R004.e, to: st.s, pose: build, expr: 'tekad' },
				{ from: st.s + 70, to: st.s + 92, pose: jump(40, 22), expr: 'senang' },
				{ from: st.s + 92, to: A003.s + 30, pose: cheer, expr: 'senang' },
			],
		},
	];

	const explicit = [
		shot(hw.s, hw.e, wide(200, 3000, 1250), wide(500, 2900, 1200)),
		shot(R004.e, st.s, wide(700, 2500, 1300)),
		shot(st.s, st.e, wide(600, 3400, 1150), wide(1000, 3600, 1150)),
		shot(jo.s, jo.e, { x: 1250, y: 980, z: 1.8 }, { x: 1250, y: 960, z: 2.1 }, 10),
	];
	const shots = autoShots(sc.lines.map((d) => sc.line(d.id)), pos, explicit);

	// Homework books rain onto the field, then get stacked into the stairs.
	const rain = e01(f, hw.s + 6, hw.e);
	const pile = rain * (1 - stairsP);
	const piles = [1120, 1240, 1380, 1520, 1610, 1760, 900, 1020];

	const panelRows = f >= jo.s ? [{ cmd: '/homework', state: 'on' as const }, { cmd: '/jump', state: 'off' as const, note: 'semua pemain tidak bisa lompat' }] : [{ cmd: '/seragam semua', state: 'on' as const }, { cmd: '/homework', state: 'on' as const, note: 'gerbang obby: jawab 50 soal' }];
	const showPanel = (f >= hw.s && f < R001.e + 40) || f >= A004.s + 40;
	return (
		<Stage
			world={
				<>
					<Arena gateLocked={e01(f, hw.s + 10, hw.s + 34)} schoolMode={1} />
					<Svg4K>
						{piles.map((px, i) => (
							<g key={i} opacity={pile} transform={`translate(0 ${(1 - rain) * -900 * (1 + (i % 3) * 0.3)})`}>
								<Book x={px} y={GROUND} s={0.9} color={i} rot={(i % 2 ? 4 : -5)} />
								<Book x={px + 20} y={GROUND - 50} s={0.85} color={i + 2} rot={(i % 2 ? -3 : 3)} />
							</g>
						))}
						<BookStairs x={STAIRS.x} y={GROUND} progress={stairsP} steps={STAIRS.steps} stepW={STAIRS.stepW} stepH={STAIRS.stepH} />
					</Svg4K>
				</>
			}
			cast={cast}
			shots={shots}
			screen={
				<Screen>
					{showPanel ? <AdminPanel at={f >= jo.s ? A004.s + 40 : hw.s} s={0.85} x={2780} y={140} rows={panelRows} /> : null}
					<Pop text="TERKUNCI!" x={1900} y={560} at={hw.s + 30} life={30} size={180} color="#FF4B5C" />
					<Pop text="LEWAT ATAS!" x={1900} y={480} at={st.s + 46} life={34} size={170} />
					<Pop text="/jump OFF" x={1500} y={600} at={jo.s} life={jo.e - jo.s + 10} size={190} color="#FF4B5C" rot={4} />
				</Screen>
			}
		/>
	);
};
