import { useCurrentFrame } from 'remotion';
import { autoShots } from '../acting';
import { Svg4K, useScene } from '../engine';
import { AdminPanel, Book, Broom, Table } from '../props/Admin';
import { pointRight, shrug } from '../rig/poses';
import { Arena, GROUND, POST } from '../sets/Arena';
import { Stage, type CastMember } from '../stage';
import { Pop, Screen } from '../ui';
import { at, shot, wide } from './common';
import { tryJump } from './S04';

/**
 * S08 — TOMBOL YANG TIDAK TERJANGKAU. The physical RESET button glows on the
 * admin post across the chasm; the panel says it needs the owner's
 * confirmation AT the post. /jump is still off (Ayah's own rule) and new
 * commands are locked, so the plan uses what is already there: books + table.
 */
export const S08_TABLE_X = 3900;

export const S08 = () => {
	const f = useCurrentFrame();
	const sc = useScene();
	const post = sc.ev('S08_post');
	const R001 = sc.line('S08_R001');
	const A002 = sc.line('S08_A002');
	const R003 = sc.line('S08_R003');
	const R004 = sc.line('S08_R004');

	const pos = { REXLOX: at(3760, GROUND), AYAH: at(4380, GROUND) };
	const cast: CastMember[] = [
		{
			who: 'AYAH',
			pos: pos.AYAH,
			side: -1,
			actions: [
				{ from: A002.s + 6, to: A002.s + 56, pose: tryJump, expr: 'tekad' },
				{ from: A002.s + 56, to: A002.e, pose: shrug, expr: 'sedih' },
			],
		},
		{ who: 'REXLOX', pos: pos.REXLOX, side: 1, actions: [{ from: R003.s + 30, to: R003.e, pose: pointRight, expr: 'tekad' }] },
	];

	const explicit = [
		// Geography first: the two of them, the chasm, the glowing post.
		shot(0, post.e, wide(3500, 6300, 1250), wide(3700, 6200, 1250)),
		shot(R001.s + 40, R001.e, { x: POST.x, y: GROUND - 480, z: 1.9 }, { x: POST.x, y: GROUND - 470, z: 2.1 }),
		// The failed jump: low and wide enough to see the edge.
		shot(A002.s + 4, A002.s + 60, { x: 4450, y: GROUND - 420, z: 1.6 }),
		// The plan: books and the table, then the chasm.
		shot(R004.s + 40, R004.e, wide(3200, 5300, 1300), wide(3300, 5200, 1300)),
	];
	const shots = autoShots(sc.lines.map((d) => sc.line(d.id)), pos, explicit);

	const books = [3420, 3560, 3700];
	return (
		<Stage
			world={
				<>
					<Arena gateLocked={1} schoolMode={1} waiting={1} postGlow={1} />
					<Svg4K>
						{books.map((x, i) => (
							<Book key={x} x={x} y={GROUND} s={0.95} color={i + 1} rot={i % 2 ? 4 : -3} />
						))}
						<Table x={S08_TABLE_X} y={GROUND} s={1.4} />
						<Broom x={2100 + Math.sin(f / 80) * 600} y={GROUND} s={1.3} dir={Math.cos(f / 80) > 0 ? 1 : -1} t={f} />
					</Svg4K>
				</>
			}
			cast={cast}
			shots={shots}
			screen={
				<Screen>
					{f >= R001.s ? (
						<AdminPanel
							at={R001.s}
							s={0.9}
							x={2660}
							y={140}
							mode="warning"
							rows={[
								{ cmd: '/jump', state: 'off' },
								{ cmd: 'perintah baru', state: 'locked' },
								{ cmd: 'RESET SESI', state: 'warn', note: 'reset perlu konfirmasi pemilik di pos' },
							]}
							big="KONFIRMASI PEMILIK DI POS"
							bigTone="info"
						/>
					) : null}
					<Pop text="DUK... DUK..." x={2900} y={1000} at={A002.s + 10} life={46} size={170} color="#FFFFFF" />
				</Screen>
			}
		/>
	);
};

