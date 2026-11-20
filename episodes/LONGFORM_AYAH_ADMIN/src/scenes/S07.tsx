import { useCurrentFrame } from 'remotion';
import { autoShots } from '../acting';
import { Svg4K, useScene } from '../engine';
import { Broom } from '../props/Admin';
import { cryHands, headTurn, shock, sneak, slump } from '../rig/poses';
import { Arena, GROUND, HOUSE } from '../sets/Arena';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen } from '../ui';
import { e01, moving, path, shot, wide, type Key } from './common';

/**
 * S07 — RUMAH DI TEPI ARENA. They crawl away behind cover (time cut); Ayah
 * nearly gives them away with a sneeze (he pinches his nose — the master Ayah
 * has no mustache, so the "hold the mustache" gag is done on the nose). At the
 * simple house: porch, chair + newspaper, the blue window of Rexlox's room.
 */
export const S07 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const cr = sc.ev('S07_crawl');
	const ps = sc.ev('S07_pause');
	const A001 = sc.line('S07_A001');
	const A002 = sc.line('S07_A002');
	const R002 = sc.line('S07_R002');

	const sneezeAt = cr.s + 30;
	const rexKeys: Key[] = [
		[0, 3920],
		[cr.s, 3920],
		[cr.e - 1, 3420],
		[cr.e, -2250],
	];
	const ayahKeys: Key[] = [
		[0, 4330],
		[cr.s + 4, 4330],
		[sneezeAt - 4, 3980],
		[sneezeAt + 18, 3980],
		[cr.e - 1, 3700],
		[cr.e, -2700],
	];
	const pos = { REXLOX: path(rexKeys, GROUND), AYAH: path(ayahKeys, GROUND) };
	const crawlBase = (fr: number) => ({ bodyY: fr < cr.e ? 160 * 0.7 : 0 });
	const cast: CastMember[] = [
		{
			who: 'AYAH',
			pos: pos.AYAH,
			anim: moving(ayahKeys),
			animSpeed: 0.5,
			side: 1,
			basePose: crawlBase,
			actions: [
				{ from: 0, to: sneezeAt - 10, pose: sneak, expr: 'tekad' },
				{ from: sneezeAt - 10, to: sneezeAt + 2, pose: headTurn(1, 0), expr: 'kaget' },
				{ from: sneezeAt + 2, to: sneezeAt + 20, pose: cryHands, expr: 'kaget' },
				{ from: sneezeAt + 20, to: cr.e, pose: sneak, expr: 'tekad' },
				{ from: ps.s, to: ps.e, pose: slump, expr: 'sedih' },
			],
			extra: { eyesClosed: f >= sneezeAt - 8 && f < sneezeAt + 6 ? 0.8 : 0 },
		},
		{
			who: 'REXLOX',
			pos: pos.REXLOX,
			anim: moving(rexKeys),
			animSpeed: 0.5,
			side: -1,
			basePose: crawlBase,
			actions: [
				{ from: 0, to: sneezeAt, pose: sneak, expr: 'tekad' },
				{ from: sneezeAt, to: sneezeAt + 22, pose: shock, expr: 'kaget' },
				{ from: sneezeAt + 22, to: cr.e, pose: sneak, expr: 'tekad' },
			],
		},
	];

	// The broom hears the sneeze, turns toward them, then loses interest (they froze).
	const broomX = f < sneezeAt ? 3000 - (f - cr.s) * 6 : f < sneezeAt + 20 ? 2820 + (f - sneezeAt) * 14 : 3100 - (f - sneezeAt - 20) * 8;
	const broomDir = f >= sneezeAt && f < sneezeAt + 20 ? 1 : -1;

	const houseWide = wide(HOUSE.x - 500, HOUSE.x + HOUSE.w + 1000, 1250);
	const explicit = [
		shot(0, cr.s, { x: 4560, y: 1150, z: 1.45 }),
		shot(cr.s, cr.e, wide(2400, 4800, 1350), wide(2300, 4700, 1350)),
		shot(sneezeAt - 6, sneezeAt + 18, { x: 3980, y: 1240, z: 2.4 }, { x: 3980, y: 1240, z: 2.5 }, 6),
		// Time cut: arrive at the house (establishing wide).
		shot(cr.e, A001.s, houseWide),
		// Porch with the chair and newspaper.
		shot(A001.s + 30, A001.e, { x: HOUSE.porchX + 300, y: GROUND - 330, z: 2.1 }, { x: HOUSE.porchX + 360, y: GROUND - 320, z: 2.25 }),
		// The blue window of Rexlox's room.
		shot(A002.s + 24, A002.e, { x: HOUSE.blueWindow.x, y: HOUSE.blueWindow.y + 120, z: 2.3 }, { x: HOUSE.blueWindow.x, y: HOUSE.blueWindow.y + 110, z: 2.5 }),
		shot(R002.s + 40, R002.e, { x: HOUSE.blueWindow.x - 100, y: 1250, z: 1.5 }),
		// Quiet beat: Ayah looking at the house, the arena far behind.
		shot(ps.s, ps.e, wide(HOUSE.x - 300, HOUSE.x + HOUSE.w + 1800, 1200), wide(HOUSE.x - 200, HOUSE.x + HOUSE.w + 1600, 1200)),
	];
	const shots = autoShots(sc.lines.map((d) => sc.line(d.id)), pos, explicit);

	return (
		<Stage
			world={
				<>
					<Arena gateLocked={1} schoolMode={1} waiting={1} />
					<Svg4K>{f < cr.e + 2 ? <Broom x={broomX} y={GROUND} s={1.3} dir={broomDir} t={f} /> : <Broom x={700 + Math.sin(f / 90) * 400} y={GROUND} s={1.3} dir={Math.cos(f / 90) > 0 ? 1 : -1} t={f} />}</Svg4K>
				</>
			}
			cast={cast}
			shots={shots}
			screen={
				<Screen>
					<Pop text="HA... HATSYI!" x={1500} y={520} at={sneezeAt} life={24} size={180} color="#FFFFFF" />
					<Pop text="?" x={2300} y={420} at={sneezeAt + 4} life={22} size={240} color="#FF4B5C" rot={8} />
					<g opacity={e01(f, cr.e - 10, cr.e) * (1 - e01(f, cr.e + 30, cr.e + 44))}>
						<text x={180} y={260} fontFamily='"Lilita One", sans-serif' fontSize={110} fill="#FFFFFF" stroke="#0F121C" strokeWidth={18} paintOrder="stroke">
							BEBERAPA SAAT KEMUDIAN...
						</text>
					</g>
				</Screen>
			}
		/>
	);
};
