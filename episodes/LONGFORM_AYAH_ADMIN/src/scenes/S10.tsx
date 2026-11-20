import { useCurrentFrame } from 'remotion';
import { autoShots, type CastPos } from '../acting';
import { Svg4K, useScene } from '../engine';
import { BuildHouse, Newspaper } from '../props/Admin';
import { build, celebrate, headTurn, jump, laugh, slump } from '../rig/poses';
import { Arena, GROUND } from '../sets/Arena';
import { FLOOR, Home4K, SofaFront4K } from '../sets/Home4K';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen } from '../ui';
import { at, e01, moving, path, shot, UN, vis, wide, type Key } from './common';

/**
 * S10 — MAIN BERSAMA. The server is restored: no uniforms, no panel, no broom,
 * no virtual house; the players come back from the waiting room and jumping
 * works. The admin badge is gone with the reset (Ayah ended it himself).
 * Normal build mode: they build a house together. Then the real living room:
 * Ayah's newspaper (callback), Ibu arrives with the homework. No CTA.
 */
const SEATED_Y = 1810;
const BUILD_X = -1620;

export const S10 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const ret = sc.ev('S10_return');
	const bd = sc.ev('S10_build');
	const end = sc.ev('S10_end');
	const R001 = sc.line('S10_R001');
	const A001 = sc.line('S10_A001');
	const R004 = sc.line('S10_R004');
	const A004 = sc.line('S10_A004');
	const I001 = sc.line('S10_I001');
	const I002 = sc.line('S10_I002');
	const R006 = sc.line('S10_R006');

	const home = bd.e; // cut to the real living room
	const inGame = f < home;

	const rexKeys: Key[] = [
		[0, 3300],
		[R004.e, 3300],
		[A004.s + 10, BUILD_X - 260],
	];
	const ayahKeys: Key[] = [
		[0, 2750],
		[R004.e + 10, 2750],
		[A004.s + 20, BUILD_X + 1320],
	];
	const ibuKeys: Key[] = [
		[home, 3700],
		[I001.s - 6, 3700],
		[I001.s + 40, 2950],
	];
	const pos: Record<string, CastPos> = inGame
		? { REXLOX: path(rexKeys, GROUND), AYAH: path(ayahKeys, GROUND) }
		: { REXLOX: at(2150, SEATED_Y), AYAH: at(1350, SEATED_Y), IBU: path(ibuKeys, FLOOR) };

	const returnPop = (i: number) => ret.s + 6 + i * 8;
	const npcs: CastMember[] = [
		{ who: 'BUDI_C', pos: at(3800, GROUND, UN), side: -1, visible: (fr) => (fr < home ? vis(returnPop(0))(fr) : 0), actions: [{ from: returnPop(0), to: R001.e, pose: jump(70, 22), expr: 'senang' }, { from: bd.s, to: home, pose: build, expr: 'senang' }] },
		{ who: 'SINTA_C', pos: at(4100, GROUND, UN), side: -1, visible: (fr) => (fr < home ? vis(returnPop(1))(fr) : 0), actions: [{ from: returnPop(1), to: R001.e, pose: celebrate(50, 20), expr: 'senang' }] },
		{ who: 'DANI_C', pos: at(2300, GROUND, UN), side: 1, visible: (fr) => (fr < home ? vis(returnPop(2))(fr) : 0), actions: [{ from: returnPop(2), to: R001.e + 30, pose: jump(60, 18), expr: 'senang' }] },
	];
	const cast: CastMember[] = inGame
		? [
				...npcs,
				{
					who: 'AYAH',
					pos: pos.AYAH,
					anim: moving(ayahKeys, 'run'),
					side: 1,
					actions: [
						{ from: A001.s, to: A001.s + 40, pose: headTurn(1, 0), expr: 'penasaran' },
						{ from: A004.e, to: home, pose: build, expr: 'senang' },
					],
				},
				{
					who: 'REXLOX',
					pos: pos.REXLOX,
					anim: moving(rexKeys, 'run'),
					side: -1,
					actions: [
						{ from: R001.s, to: R001.s + 60, pose: jump(90, 20), expr: 'senang' },
						{ from: A004.s + 10, to: home, pose: build, expr: 'senang' },
					],
				},
			]
		: [
				{ who: 'IBU', pos: path(ibuKeys, FLOOR), anim: moving(ibuKeys), side: -1, extra: { hold: 'paper' } },
				{ who: 'AYAH', pos: pos.AYAH, side: 1, actions: [{ from: end.s - 50, to: sc.len, pose: laugh, expr: 'senang' }] },
				{ who: 'REXLOX', pos: pos.REXLOX, side: 1, actions: [{ from: R006.s, to: sc.len, pose: slump, expr: 'sedih' }] },
			];

	const explicit = [
		shot(0, ret.e, wide(1700, 4800, 1200), wide(1900, 4700, 1200)),
		// Build montage (normal build mode, together).
		shot(bd.s, bd.s + 30, wide(BUILD_X - 800, BUILD_X + 2000, 1250)),
		shot(bd.s + 30, bd.s + 60, { x: BUILD_X + 1320, y: 1000, z: 1.8 }),
		shot(bd.s + 60, bd.e, { x: BUILD_X + 500, y: 1150, z: 1.4 }, { x: BUILD_X + 500, y: 1120, z: 1.5 }),
		// The real living room.
		shot(home, I001.s, wide(-300, 3900, 1150)),
		shot(I002.s - 2, I002.e, { x: 2950, y: 1180, z: 1.6 }, { x: 2950, y: 1160, z: 1.72 }),
		shot(end.s, end.e, wide(-200, 3800, 1150), wide(0, 3700, 1150)),
	];
	const shots = autoShots(
		sc.lines.map((d) => sc.line(d.id)),
		pos,
		explicit,
	);

	const buildP = e01(f, R004.e + 60, bd.e - 6);
	const paperDown = e01(f, I001.s + 10, I001.s + 30);
	return inGame ? (
		<Stage
			world={
				<>
					<Arena gateLocked={0} schoolMode={0} waiting={0} house={0} postGlow={0} />
					<Svg4K>
						<BuildHouse x={BUILD_X} y={GROUND} progress={buildP} />
					</Svg4K>
				</>
			}
			cast={cast}
			shots={shots}
			screen={
				<Screen>
					<Pop text="POP!" x={2300} y={600} at={returnPop(0)} life={20} size={160} />
					<Pop text="POP!" x={2700} y={520} at={returnPop(1)} life={20} size={160} />
					<Pop text="POP!" x={1500} y={600} at={returnPop(2)} life={20} size={160} />
					<Pop text="MODE BANGUN" x={1920} y={300} at={R004.e + 50} life={50} size={150} color="#5EEA6A" rot={-3} />
				</Screen>
			}
		/>
	) : (
		<Stage
			world={<Home4K evening />}
			cast={cast}
			front={
				<>
					<SofaFront4K />
					<Svg4K>
						<g opacity={1 - paperDown} transform={`translate(0 ${paperDown * 260})`}>
							<Newspaper x={1350} y={1020} s={2.2} />
						</g>
					</Svg4K>
				</>
			}
			shots={shots}
		/>
	);
};

