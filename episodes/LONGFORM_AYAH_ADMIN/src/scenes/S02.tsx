import { useCurrentFrame } from 'remotion';
import { autoShots } from '../acting';
import { useScene, W } from '../engine';
import { Tablet, TabletGame } from '../props/Admin';
import { playDevice, pressOnce, shock, wave } from '../rig/poses';
import { FLOOR, Home4K, SofaFront4K } from '../sets/Home4K';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen, TitleCard } from '../ui';
import { at, e01, InsertFrame, moving, path, shot, wide, type Key } from './common';

/**
 * S02 — SALAH PILIH HADIAH (home, a few minutes earlier). One title card,
 * then the sofa: Rexlox shows Ayah the obby on the tablet (inserts), Ayah
 * falls on the red floor, then picks ADMIN 24 JAM instead of the duck hat.
 * Ibu busy in the kitchen doorway in the background.
 */
const SEATED_Y = 1810; // waist on the sofa seat; legs hidden by SofaFront4K

export const S02 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const flash = sc.ev('S02_flashback');
	const fall = sc.ev('S02_fall');
	const prs = sc.ev('S02_press');
	const R001 = sc.line('S02_R001');
	const A002 = sc.line('S02_A002');
	const A004 = sc.line('S02_A004');
	const A006 = sc.line('S02_A006');
	const I001 = sc.line('S02_I001');

	const ibuKeys: Key[] = [
		[0, 3200],
		[240, 3200],
		[330, 3560],
		[700, 3560],
		[790, 3300],
		[1100, 3300],
		[1180, 3380],
	];
	const pos = { REXLOX: at(2150, SEATED_Y), AYAH: at(1350, SEATED_Y), IBU: path(ibuKeys, FLOOR) };

	// Insert windows (screen layer): the tablet game in close-up.
	const obbyIn = { from: A002.e - 4, to: fall.e };
	const prizeIn = { from: A004.s + 50, to: A004.e + 4 };
	const pressIn = { from: prs.s - 10, to: A006.e + 2 };
	const pressAt = prs.s + 12;

	const cast: CastMember[] = [
		{ who: 'IBU', pos: pos.IBU, anim: moving(ibuKeys), animSpeed: 0.8, side: -1 },
		{
			who: 'AYAH',
			pos: pos.AYAH,
			side: 1,
			actions: [
				{ from: obbyIn.from - 10, to: fall.s + 30, pose: playDevice, expr: 'tekad' },
				{ from: fall.s + 30, to: fall.e, pose: shock, expr: 'kaget' },
				{ from: prizeIn.from - 6, to: prizeIn.to, pose: playDevice, expr: 'penasaran' },
				{ from: prs.s - 24, to: prs.e + 4, pose: pressOnce(pressAt, 24, 'right', playDevice), expr: 'senang' },
			],
		},
		{
			who: 'REXLOX',
			pos: pos.REXLOX,
			side: -1,
			actions: [
				{ from: R001.s - 4, to: R001.s + 50, pose: wave, expr: 'senang' },
				{ from: prs.s - 30, to: prs.e + 10, pose: shock, expr: 'kaget' },
			],
		},
	];

	const explicit = [
		shot(0, flash.e, wide(-400, 3800, 1100)),
		// Back from the title: the sofa two-shot (establishing), then cut-ins.
		shot(flash.e, flash.e + 2, wide(200, 3700, 1150)),
	];
	const shots = autoShots(sc.lines.map((d) => sc.line(d.id)), pos, explicit);
	// Ibu's line: a slow push from the doorway.
	shots.push(shot(I001.s - 2, I001.e, { x: 3360, y: 1180, z: 1.55 }, { x: 3360, y: 1160, z: 1.65 }));
	shots.sort((a, b) => a.from - b.from);

	const obbyT = f - obbyIn.from;
	const fallP = e01(f, fall.s + 18, fall.s + 50);
	return (
		<Stage
			world={<Home4K />}
			cast={cast}
			front={<SofaFront4K />}
			shots={shots}
			screen={
				<>
					<Screen>
						<InsertFrame f={f} from={obbyIn.from} to={obbyIn.to}>
							<Tablet x={W / 2} y={1000} s={1.65}>
								<TabletGame mode="obby" t={obbyT} fall={fallP} />
							</Tablet>
						</InsertFrame>
						<InsertFrame f={f} from={prizeIn.from} to={prizeIn.to}>
							<Tablet x={W / 2} y={1000} s={1.65}>
								<TabletGame mode="prize" t={f} pick={-1} />
							</Tablet>
						</InsertFrame>
						<InsertFrame f={f} from={pressIn.from} to={pressIn.to}>
							<Tablet x={W / 2} y={1000} s={1.65}>
								<TabletGame mode="prize" t={f} pick={1} press={1 - Math.min(1, Math.abs(f - pressAt) / 6)} />
							</Tablet>
						</InsertFrame>
						<Pop text="KLIK!" x={2600} y={560} at={pressAt} life={22} size={180} color="#5EEA6A" />
						<Pop text="ADMIN AKTIF!" x={W / 2} y={360} at={A006.s + 6} life={36} size={170} color="#5EEA6A" rot={-4} />
					</Screen>
					<TitleCard text="BEBERAPA MENIT SEBELUMNYA" from={0} to={flash.e} />
				</>
			}
		/>
	);
};

