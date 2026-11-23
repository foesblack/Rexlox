import { e01, p01 } from '../scenes/common';
import { arenaColliders, broomColliders, flippedTableColliders, panelCollider, tableColliders } from '../three/colliders';
import { H, W } from '../engine';
import * as M from '../three/motion';
import { pathAt, type Member3D, type PathKey } from '../three/performer';
import { Book3D, Broom3D, HoloPanel, Table3D, TABLE, type PanelData } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S09.ts';
import { Countdown, ResetWave } from '../ui';
import { Scene3D, panelAnchor, spec, useScene3D, onDisc, onRect } from './common3d';
import { T1 } from './S05';
import { BOOKPILE } from './S08';

/**
 * S09 — AYAH MENEKAN RESET (3D, climax). Cause → effect, in order:
 *  1. Ayah flips the table (legs up) at the edge and slides it across the chasm;
 *     the front end dips over the gap, then lands on the far edge.
 *  2. Rexlox lures the broom with a sliding book (moving object = target).
 *  3. Ayah crawls over the table; it wobbles; he grips the legs ("pinggir").
 *  4. The book jams → the broom turns toward the only moving thing: Ayah.
 *  5. At the post: confirm → close-up, last look at the house → press →
 *     3-2-1 from the confirmation → the reset wave freezes the broom first.
 */
export const S09 = () => {
	const { L, E, f } = useScene3D();
	const setup = E('S09_setup');
	const cross = E('S09_cross');
	const stuck = E('S09_stuck');
	const last = E('S09_lastlook');
	const rs = E('S09_reset');
	const R001 = L('S09_R001');
	const A001 = L('S09_A001');
	const R002 = L('S09_R002');
	const A002 = L('S09_A002');
	const R003 = L('S09_R003');
	const A003 = L('S09_A003');
	const R004 = L('S09_R004');
	const A004 = L('S09_A004');
	const R005 = L('S09_R005');
	const A005 = L('S09_A005');

	const pressHit = rs.s + 6;
	const waveAt = rs.s + 66;
	const reset = e01(f, waveAt + 30, waveAt + 44);

	// Table: flip (legs up), then slide across the chasm (front dips over the gap, lands).
	const x0 = T1.x + 1.3;
	const flip = e01(f, setup.s + 4, setup.e - 6) * Math.PI;
	const slideStart = setup.e + 6;
	const slideEnd = A001.s - 30;
	const tcx = x0 + (20.5 - x0) * e01(f, slideStart, slideEnd);
	const overGap = tcx > 19.0 && tcx < 20.15;
	const dip = overGap ? -0.22 * Math.sin(((tcx - 19.0) / 1.15) * Math.PI * 0.5) : 0;
	const land = f > slideEnd - 6 && f < slideEnd + 12 ? Math.sin(((f - (slideEnd - 6)) / 18) * Math.PI) * 0.05 : 0;
	const onBoard = f >= A001.s && f < cross.e;
	const wob = onBoard ? Math.sin((f - A001.s) / 5.5) * (0.06 + 0.04 * Math.sin((f - A001.s) / 23)) : 0;
	const boardTop = 0.18;

	// Lure book: slides from the pile toward the obby blocks, jams at stuck.s.
	const bookPath: PathKey[] = [
		[R001.s + 20, BOOKPILE.x, BOOKPILE.z],
		[stuck.s, 10.65, -0.95],
	];
	const bookP = pathAt(bookPath, f);
	const broomKeys: PathKey[] = [
		[0, 8.6, -1.5],
		[R001.s + 50, 10.8, -0.8], // patrols behind, not between the camera and Rexlox's spot
		[stuck.s, 9.6, -0.6],
		[stuck.e + 14, 9.9, -0.4],
		[A003.s, 14.2, 2.6],
		[rs.s, 18.1, 3.4],
		[waveAt, 23.1, 3.3],
	];
	const bp = (fr: number) => pathAt(broomKeys, Math.min(fr, waveAt));

	const post: [number, number, number] = [25.5, 1.05, 0];
	const house: [number, number, number] = [-22, 2.5, -2.5];

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: [
				[0, x0 - TABLE.w / 2 - 0.45, 3.9],
				[setup.s, x0 - TABLE.w / 2 - 0.45, 3.9],
				[setup.s + 10, x0 - 0.2, 4.9],
				[setup.e, x0 - 0.2, 4.9],
				[slideStart, x0 - TABLE.w / 2 - 0.5, 3.4],
				[slideEnd, 20.5 - TABLE.w / 2 - 0.5, 3.4],
				[A001.s - 6, 18.1, 3.4],
				[A001.s + 10, 18.8, 3.4, boardTop],
				[cross.s, 19.4, 3.4, boardTop],
				[cross.e - 10, 22.3, 3.4, boardTop],
				[cross.e, 22.9, 3.2],
				[A002.e, 22.9, 3.2],
				[A003.s - 20, 24.55, -0.75],
			],
			gait: (fr) => (fr >= A001.s && fr < cross.e ? 'crawl' : 'walk'),
			yaw: [
				[0, Math.PI / 2],
				[setup.s + 12, Math.PI],
				[slideStart, Math.PI / 2],
				[A002.s + 10, -0.6],
				[A003.s - 16, Math.PI / 2],
				// remembering the house far off to −X: body only to −1.4 (profile at most), never his back to the camera
				[A004.s - 4, -1.4], // turned from the post before his line, not 30 frames into it
				[R005.s + 20, -1.0],
				[last.s + 20, -1.4],
				[A005.s + 10, Math.PI / 2],
			],
			look: [
				[0, [x0, 1.2, 3.4]],
				[slideStart, [21.5, 0.2, 3.4]],
				[A001.s, [21.5, 0.2, 3.4]],
				[A002.s, 'REXLOX'],
				[stuck.e, [bp(stuck.e)[0], 1.2, bp(stuck.e)[2]]],
				[A003.s - 20, [25.6, 2.1, 0.9]],
				[R004.s, 'REXLOX'],
				[A004.s + 20, house],
				[R005.s, 'REXLOX'],
				[last.s, house],
				[A005.s, post],
				[pressHit + 8, null],
			],
			acts: [
				{ from: setup.s + 10, to: setup.e, clip: M.reachLow, blendIn: 4 },
				{ from: slideStart - 2, to: slideEnd, clip: M.push, blendIn: 6 },
				{ from: A001.s, to: cross.e, clip: M.balanceCrawl((t) => Math.sin(t / 5.5)), blendIn: 6 },
				{ from: A002.s, to: A002.s + 40, clip: M.cheer },
				{ from: A003.s, to: A003.e, clip: M.thinking },
				{ from: last.s, to: last.e, clip: M.slump },
				{ from: rs.s - 18, to: rs.s + 20, clip: M.pressAt(pressHit - (rs.s - 18), 'R', 1.05), blendIn: 4 },
				{ from: waveAt - 12, to: waveAt + 30, clip: M.startle },
			],
			expr: [
				[last.s, 'sedih'],
				[A005.s, 'tekad'],
				[waveAt + 40, 'senang'],
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				[0, x0 + 0.4, 5.0],
				// walks to his spot during the setup (two keys on one frame made him jump 3 units)
				[setup.s + 4, x0 + 0.4, 5.0],
				[setup.e - 14, 13.0, 2.0], // arrives before his line; just left of the tall table (x 13.7–18.1): its legs hid his face from the camera side
				// STAYS on this spot through his first three lines and Ayah's crossing: every small shuffle between
				// lines turned him toward the walk, away from the camera
				[R003.e, 13.0, 2.0], // then runs to help
				[R003.e + 40, 15.0, -1.3],
				[R003.e + 46, 15.0, -1.3], // planted stop at the turn
				[R004.s - 10, 18.0, -0.8],
			],
			gait: (fr) => (fr >= R001.s && fr < R002.e ? 'sneak' : 'run'),
			yaw: [
				[0, Math.PI],
				[setup.e - 10, -0.9], // speaks opened to the camera (was −2.2: back to the lens); turned before his line
				[A001.s - 10, 0.9], // turns to watch Ayah cross the plank (+X), opened to the camera
				[R003.s - 6, 1.0], // toward Ayah (+X), opened to the camera — turned before his line starts
				[R004.s - 6, 1.0],
			],
			look: [
				[0, [x0, 1.2, 3.4]],
				[R001.s, [bookP[0], 0.2, bookP[2]]],
				[R001.s + 30, [11.6, 1.2, 0.9]],
				[A001.s, 'AYAH'],
				[stuck.s, [10.65, 0.2, -0.95]],
				[R003.s + 20, [bp(R003.e)[0], 1.2, bp(R003.e)[2]]],
				[R004.s, 'AYAH'],
				[waveAt, [22, 2, 2]],
			],
			acts: [
				{ from: setup.s, to: setup.e, clip: M.reachLow },
				{ from: R001.s + 14, to: R001.e, clip: M.slideBook, blendIn: 4 },
				{ from: R001.e + 20, to: R002.s, clip: M.slideBook },
				{ from: R002.s, to: R002.e, clip: M.point('R', 0.2) },
				{ from: R003.s, to: R003.s + 20, clip: M.startle },
				{ from: R004.s, to: R004.e, clip: M.callOver },
				{ from: R005.s, to: R005.e, clip: M.explain('L') },
				{ from: waveAt - 20, to: waveAt + 30, clip: M.handsOnHead },
			],
			seed: 1,
		},
	];

	const b = bp(f);
	const bq = bp(f - 2);
	const byaw = Math.hypot(b[0] - bq[0], b[2] - bq[2]) > 0.004 ? Math.atan2(b[0] - bq[0], b[2] - bq[2]) : Math.PI / 2;
	const panelData: PanelData = {
			phase: 'KONFIRMASI RESET · PEMILIK DI POS',
			mode: 'confirm',
			rows: [{ cmd: 'Batalkan seluruh' }, { cmd: 'perubahan admin?' }],
			buttons: [
				{ label: 'YA', tone: 'danger' },
				{ label: 'TIDAK', tone: 'neutral' },
			],
			pick: f >= R004.s + 10 ? 0 : undefined,
			press: 1 - Math.min(1, Math.abs(f - pressHit) / 6),
		};

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			checks={{
				contacts: [
					// Table bridge: a hand is planted on the board while Ayah crawls across (palm centre ≈ 0.2 above the board).
					...[cross.s + 8, Math.round((cross.s + cross.e) / 2), Math.round(cross.s + 0.55 * (cross.e - cross.s))].map((fr, i) => ({ id: `jembatan-tangan-${i + 1}`, who: 'AYAH', part: 'anyHand' as const, frame: fr, target: onRect(20.5 - TABLE.w / 2, 20.5 + TABLE.w / 2, T1.z - TABLE.d / 2, T1.z + TABLE.d / 2, boardTop + 0.2), tol: 0.12 })),
					// Reset: Ayah's right hand on the red button of the post at the press frame.
					{ id: 'reset-tombol', who: 'AYAH', part: 'handR', frame: pressHit, target: onDisc(post[0], post[2], 0.42, post[1] + 0.2), tol: 0.12 },
				],
				ui: [{ frame: pressHit, state: 'tombol RESET tertekan → hitung mundur', contact: 'reset-tombol' }],
			}}
			collide={(f) => {
				const rst = e01(f, waveAt + 30, waveAt + 44);
				const fl = e01(f, setup.s + 4, setup.e - 6);
				const cx = x0 + (20.5 - x0) * e01(f, slideStart, slideEnd);
				const show = e01(f, A003.s - 6, A003.s + 4) * (1 - e01(f, waveAt + 20, waveAt + 34));
				const q = bp(f);
				return [
					...arenaColliders({ gateLocked: 1 - rst, waiting: 1 - rst, house: 1 - rst }),
					...(rst < 1 ? (fl < 0.5 ? tableColliders('T1', cx, T1.z) : flippedTableColliders(cx, T1.z)) : []),
					...(rst < 1 ? broomColliders(q[0], q[2]) : []),
					...(show > 0.05 ? [panelCollider(25.4, 2.35, 1.1, -0.35, 1.7)] : []),
				];
			}}
			inserts={{ panel: { type: 'panel', data: panelData } }}
			anchors={() => ({ panel: panelAnchor([25.4, 2.35, 1.1], -0.35) })}
			light="arena"
			background="#8FD0FF"
			world={() => (
				<>
					<Arena3D
						f={f}
						st={{
							schoolMode: 1 - reset,
							gateLocked: 1 - reset,
							waiting: 1 - reset,
							house: 1 - reset,
							postGlow: 1 - reset * 0.8,
							postPress: 1 - Math.min(1, Math.abs(f - pressHit) / 8),
						}}
					/>
					{reset < 1 ? (
						<group scale={[1, 1 - reset, 1]}>
							{/* table: flip, slide, dip over the gap, land, wobble under load */}
							<group position={[tcx, TABLE.h * (1 - Math.cos(flip)) * 0.5 + land, T1.z]} rotation={[wob * 0.35, 0, dip]}>
								<group rotation={[flip, 0, 0]}>
									<Table3D pos={[0, 0, 0]} />
								</group>
							</group>
							<Book3D pos={[bookP[0], 0, bookP[2]]} yaw={f >= stuck.s ? 0.9 : 0.2 + p01(f, R001.s, stuck.s) * 3} color={2} tilt={f >= stuck.s ? 0.35 : 0} />
							<Broom3D pos={b} yaw={byaw} t={f} frozen={f >= waveAt} alarm={f < waveAt} />
							<HoloPanel
								pos={[25.4, 2.35, 1.1]}
								yaw={-0.35}
								width={1.7}
								show={e01(f, A003.s - 6, A003.s + 4) * (1 - e01(f, waveAt + 20, waveAt + 34))}
								data={panelData}
							/>
						</group>
					) : null}
				</>
			)}
			overlay={
				<>
					<Countdown at={pressHit + 6} step={18} />
					<ResetWave at={waveAt} x={W / 2} y={H / 2} len={70} />
				</>
			}
		/>
	);
};

