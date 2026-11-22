import { e01 } from '../scenes/common';
import { arenaColliders } from '../three/colliders';
import { AdminPanel3D, panelFrameCollider, panelThrough } from '../three/AdminPanel3D';
import type { UIData } from '../three/adminUI';
import { kinematics } from '../three/kinematics';
import * as M from '../three/motion';
import { evaluateCast, type Member3D, type PathKey } from '../three/performer';
import { Book3D } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { SHOTS } from '../three/shots/S01.ts';
import type { V3 } from '../three/shotTypes';
import { Watermark4K } from '../ui';
import { handsOf, overShoulderAnchor, Scene3D, spec, still, useScene3D } from './common3d';

/**
 * S01 — AYAH MENGAMBIL ALIH (production direction §3, beats a–h).
 *  (a) Ayah's hand presses the /seragam toggle (contact @12) → state AKTIF + card SERAGAM AKTIF
 *  (b) Rexlox's eyes go to Budi's badge, head follows, then he turns to Ayah and protests
 *  (c) wide: Budi straightens his sleeves, Sinta checks her badge, Dani (late, far left) double-takes
 *  (d) Ayah presses /homework (contact @182) and announces the rule — face readable, Rexlox's shoulder at the edge
 *  (e) Rexlox's hands rise beside the head (anticipation → hold → settle), never over the face
 *  (f) Ayah taps the panel beside his torso (contact @398, timer runs); Rexlox shifts weight, looks at Ayah
 *  (g) Rexlox steps forward (locked feet) and points sideways to the field
 *  (h) wide: Budi, Sinta and Dani carry homework books to the school door
 */
const C_SERAGAM = 12;
const C_HOMEWORK = 182;
const C_TIMER = 398;

export const S01 = () => {
	const { L, E, f, sc, lines } = useScene3D();
	const bell = E('S01_bell');
	const R001 = L('S01_R001');
	const A001 = L('S01_A001');
	const R002 = L('S01_R002');
	const A002 = L('S01_A002');
	const R003 = L('S01_R003');

	const AYAH: V3 = [0.4, 0, 0.8];
	const REX: V3 = [3.0, 0, 1.4];
	const schoolDoor: V3 = [-6, 1.6, -9.3];
	const budiPath: PathKey[] = [
		[0, 4.6, -0.6],
		[R003.s + 20, 4.6, -0.6],
		[R003.s + 150, -3.6, -8.2],
	];
	const sintaPath: PathKey[] = [
		[0, 6.2, 1.9],
		[A002.s + 20, 6.2, 1.9],
		[A002.s + 60, 5.9, 1.1],
		[R003.s + 40, 5.9, 1.1],
		[R003.s + 150, 0.8, -7.0],
	];
	const daniPath: PathKey[] = [
		[0, -4.2, -3.6],
		[R001.e - 50, -4.2, -3.6],
		[A001.s + 10, 1.4, -2.8],
		[R003.s + 92, 1.4, -2.8],
		[R003.s + 150, 0.0, -6.4],
	];
	const daniNotice = A001.s - 14;

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: still(AYAH[0], AYAH[2]),
			yaw: [[0, 0.75]],
			look: [
				[-30, [-0.2, 1.6, 1.3]],
				[C_SERAGAM + 14, 'REXLOX'],
				[C_HOMEWORK - 14, [-0.2, 1.5, 1.3]],
				[C_HOMEWORK + 8, 'speaker'],
				[C_TIMER - 14, [-0.2, 1.4, 1.3]],
				[C_TIMER + 8, 'REXLOX'],
			],
			acts: [
				{ from: -6, to: C_SERAGAM + 14, clip: M.pressAt(C_SERAGAM + 6, 'R', 1.55), blendIn: 1 },
				{ from: C_SERAGAM + 14, to: R001.e, clip: M.proudStance },
				{ from: C_HOMEWORK - 18, to: C_HOMEWORK + 14, clip: M.pressAt(18, 'R', 1.4) },
				{ from: C_TIMER - 14, to: C_TIMER + 22, clip: M.tapSide(14, 'R', 1.25, 0.55) },
			],
			expr: [
				[-30, 'tekad'],
				[C_SERAGAM + 10, 'senang'],
				[A001.s, 'auto'],
			],
			seed: 13,
		},
		{
			who: 'REXLOX',
			spec: spec('REXLOX'),
			path: [
				[0, REX[0], REX[2]],
				[R003.s + 16, REX[0], REX[2]],
				[R003.s + 52, 3.6, 2.3],
			],
			yaw: [
				[0, -0.7],
				[R003.s + 56, -0.9],
				[R003.s + 84, -0.25],
			],
			look: [
				[0, [4.75, 1.45, -0.35]],
				[R001.s + 22, 'AYAH'],
				[A002.s + 20, 'AYAH'],
				[R003.s + 60, [0.5, 1.6, -5.5]],
				[R003.s + 78, null],
			],
			acts: [
				{ from: bell.s + 6, to: R001.s + 20, clip: M.startle, blendIn: 2 },
				{ from: R002.s - 4, to: R002.e + 6, clip: M.protestUp, blendIn: 2 },
				{ from: A002.s + 10, to: A002.e, clip: M.weightShift(1) },
				{ from: R003.s + 58, to: R003.e - 4, clip: M.pointSide('R') },
			],
			seed: 1,
		},
		{
			who: 'BUDI',
			spec: spec('BUDI'),
			path: budiPath,
			yaw: [[0, -0.5]],
			look: [
				[0, null],
				[R001.e, 'speaker'],
				[R003.s + 20, schoolDoor],
			],
			acts: [
				{ from: R001.s + 6, to: R001.e + 20, clip: M.tugSleeves },
				{ from: R003.s + 20, to: 9999, clip: M.carryBook },
			],
			expr: [[0, 'penasaran']],
			talk: false,
			seed: 7,
		},
		{
			who: 'SINTA',
			spec: spec('SINTA'),
			path: sintaPath,
			yaw: [[0, -1.2]],
			look: [
				[0, null],
				[A001.s, 'speaker'],
				[A002.s + 60, 'BUDI'],
				[R003.s + 40, schoolDoor],
			],
			acts: [
				{ from: R001.e - 40, to: A001.s + 30, clip: M.checkBadge },
				{ from: A002.s + 60, to: A002.e, clip: M.proudStance },
				{ from: R003.s + 40, to: 9999, clip: M.carryBook },
			],
			expr: [[0, 'senang']],
			talk: false,
			seed: 9,
		},
		{
			who: 'DANI',
			spec: spec('DANI'),
			path: daniPath,
			yaw: [[0, 1.4]],
			look: [
				[0, null],
				[daniNotice + 30, 'AYAH'],
				[R003.s + 30, schoolDoor],
			],
			acts: [
				{ from: daniNotice - 20, to: daniNotice + 40, clip: M.lateNotice(20) },
				{ from: A001.e, to: R003.s + 30, clip: M.slump },
				{ from: R003.s + 30, to: 9999, clip: M.carryBook },
			],
			expr: [
				[0, 'senang'],
				[daniNotice, 'kaget'],
				[daniNotice + 50, 'sedih'],
			],
			talk: false,
			seed: 11,
		},
	];

	// Contact points = where Ayah's right hand really is at each impact frame (rig FK).
	const handAt = (fr: number): V3 => {
		const c = evaluateCast(members, lines, fr, sc.start).AYAH;
		const h = kinematics(spec('AYAH'), c.pose).handR;
		return [h.x, h.y, h.z];
	};
	const ayahHead: V3 = [AYAH[0], 2.3, AYAH[2]];
	const panel = panelThrough(
		[
			{ id: 'seragam', at: handAt(C_SERAGAM) },
			{ id: 'homework', at: handAt(C_HOMEWORK) },
			{ id: 'timer', at: handAt(C_TIMER) },
		],
		ayahHead,
	);
	const press = (at: number) => Math.max(0, 1 - Math.abs(f - at) / 5);
	const ui: UIData = {
		phase: f >= C_TIMER ? 'TAHAP 1 · TIMER 24 JAM BERJALAN' : 'TAHAP 1 · ATURAN SERVER',
		rows: [
			{ cmd: '/seragam semua', state: f >= C_SERAGAM ? 'on' : 'off', hl: press(C_SERAGAM) },
			{ cmd: '/homework', state: f >= C_HOMEWORK ? 'on' : 'off', note: 'PR dulu, baru main', hl: press(C_HOMEWORK) },
			{ cmd: '/timer 24 jam', state: f >= C_TIMER ? 'on' : 'off', hl: press(C_TIMER) },
		],
		card: f >= C_SERAGAM && f < C_HOMEWORK ? 'SERAGAM AKTIF' : f >= C_HOMEWORK && f < C_TIMER ? 'HOMEWORK AKTIF' : f >= C_TIMER ? 'SISA 23:59:59' : undefined,
	};
	const books: Record<string, number> = { BUDI: R003.s + 20, SINTA: R003.s + 40, DANI: R003.s + 30 };

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			collide={() => [...arenaColliders({ gateLocked: 0 }), panelFrameCollider(panel, ui)]}
			anchors={(cast) => ({ panel: overShoulderAnchor(panel.center, cast.AYAH.pose, 'AYAH', -1) })}
			checks={{
				contacts: [
					{ id: 'seragam', who: 'AYAH', part: 'handR', frame: C_SERAGAM, target: () => panel.buttons[0].at },
					{ id: 'homework', who: 'AYAH', part: 'handR', frame: C_HOMEWORK, target: () => panel.buttons[1].at },
					{ id: 'timer', who: 'AYAH', part: 'handR', frame: C_TIMER, target: () => panel.buttons[2].at },
				],
				ui: [
					{ frame: C_SERAGAM, state: 'seragam AKTIF + kartu SERAGAM AKTIF', contact: 'seragam' },
					{ frame: C_HOMEWORK, state: 'homework AKTIF', contact: 'homework' },
					{ frame: C_TIMER, state: 'timer 24 jam berjalan', contact: 'timer' },
				],
				intended: [{ who: 'AYAH', part: 'armR', with: 'uiPanel', from: 0, to: sc.len, reason: 'tangan menekan panel' }],
			}}
			light="arena"
			background="#8FD0FF"
			world={(cast) => (
				<>
					<Arena3D f={f} st={{ bell: f < bell.e + 40 ? 1 : 0, schoolMode: 1, gateLocked: 0 }} />
					<AdminPanel3D frame={panel} data={ui} show={1} pressed={{ seragam: press(C_SERAGAM), homework: press(C_HOMEWORK), timer: press(C_TIMER) }} />
					{Object.entries(books).map(([who, from]) => {
						const c = cast[who];
						if (!c || f < from) return null;
						const h = handsOf(c.pose, who).mid;
						return (
							<group key={who} position={h} rotation={[0, c.pose.yaw, 0]}>
								<Book3D pos={[0, -0.07, 0.12]} color={who.length} tilt={-0.2} />
							</group>
						);
					})}
				</>
			)}
			overlay={<Watermark4K opacity={0.8 * e01(f, 30, 40)} />}
		/>
	);
};
