import { e01 } from '../scenes/common';
import { arenaColliders } from '../three/colliders';
import * as THREE from 'three';
import { AdminPanel3D, panelFocus, panelFrameCollider, panelPoint } from '../three/AdminPanel3D';
import { FOCUS } from '../three/adminUI';
import { makeCamera, project } from '../three/framing';
import type { UIData } from '../three/adminUI';
import { kinematics } from '../three/kinematics';
import * as M from '../three/motion';
import { evaluateCast, type Member3D, type PathKey } from '../three/performer';
import { Book3D } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { OPEN, SHOTS } from '../three/shots/S01.ts';
import type { V3 } from '../three/shotTypes';
import { Watermark4K } from '../ui';
import { handsOf, Scene3D, spec, still, useScene3D } from './common3d';

/**
 * S01 — AYAH MENGAMBIL ALIH (production direction §3, beats a–h).
 *  (a) Ayah looks at the panel → hand approaches → presses AKTIFKAN (contact @22) → STATUS: AKTIF;
 *      medium 3/4 (face + hand + panel) then a near-perpendicular insert of the panel (status readable)
 *  (b) Rexlox's eyes go to Budi's badge, head follows, then he turns to Ayah and protests
 *  (c) wide: Budi straightens his sleeves, Sinta checks her badge, Dani (late, far left) double-takes
 *  (d) Ayah presses /homework (contact @182) and announces the rule — face readable, Rexlox's shoulder at the edge
 *  (e) Rexlox's hands rise beside the head (anticipation → hold → settle), never over the face
 *  (f) Ayah taps the panel beside his torso (contact @398, timer runs); Rexlox shifts weight, looks at Ayah
 *  (g) Rexlox steps forward (locked feet) and points sideways to the field
 *  (h) wide: Budi, Sinta and Dani carry homework books to the school door
 */
const C_SERAGAM = OPEN.press;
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
	/*
	 * Panel staging (production fix): Ayah stands like a presenter — body toward the camera side
	 * (yaw YP while pressing), the panel upright at his RIGHT side, slightly behind the shoulder
	 * line, its face turned GAMMA from his left axis toward the front. So the panel faces the
	 * camera AND the arm reaches into its face (shoulder on the front side of the plane), with a
	 * gap to the torso; the arm presses the END of the AKTIFKAN button, clear of its label.
	 */
	const YP = 0.3;
	const PRESS = { fwd: -0.25, out: 1.3 };
	const GAMMA = 0.7;
	const lx: V3 = [Math.cos(YP), 0, -Math.sin(YP)];
	const lz: V3 = [Math.sin(YP), 0, Math.cos(YP)];
	const loc = (x: number, y: number, z: number): V3 => [AYAH[0] + x * lx[0] + z * lz[0], y, AYAH[2] + x * lx[2] + z * lz[2]];
	const panelN: V3 = [Math.cos(GAMMA) * lx[0] + Math.sin(GAMMA) * lz[0], 0, Math.cos(GAMMA) * lx[2] + Math.sin(GAMMA) * lz[2]];
	const panelLook = loc(-1.75, 1.45, -0.1);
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
			// Body turns to the panel before each press (gaze leads: eyes go first), back to Rexlox after.
			yaw: [
				[0, YP],
				[OPEN.insEnd, YP], // hold the press stance until the insert has cut away
				[OPEN.insEnd + 14, 0.75],
				[C_HOMEWORK - 36, 0.75],
				[C_HOMEWORK - 22, YP],
				[C_HOMEWORK + 16, YP],
				[C_HOMEWORK + 30, 0.75],
				[C_TIMER - 36, 0.75],
				[C_TIMER - 22, YP],
				[C_TIMER + 16, YP],
				[C_TIMER + 30, 0.75],
			],
			look: [
				[-40, panelLook],
				[C_SERAGAM + 6, 'REXLOX'],
				[C_HOMEWORK - 38, panelLook],
				[C_HOMEWORK + 6, 'speaker'],
				[C_TIMER - 38, panelLook],
				[C_TIMER + 6, 'REXLOX'],
			],
			acts: [
				{ from: C_SERAGAM - 28, to: C_SERAGAM + 16, clip: M.pressPanel(28, 'R', PRESS.fwd, PRESS.out), blendIn: 1 },
				{ from: OPEN.insEnd + 10, to: R001.e, clip: M.proudStance },
				{ from: C_HOMEWORK - 28, to: C_HOMEWORK + 16, clip: M.pressPanel(28, 'R', PRESS.fwd, PRESS.out) },
				{ from: C_TIMER - 28, to: C_TIMER + 16, clip: M.pressPanel(28, 'R', PRESS.fwd, PRESS.out) },
			],
			expr: [
				[-30, 'tekad'],
				[C_SERAGAM + 10, 'senang'],
				[A001.s, 'auto'],
			],
			seed: 13,
			// His turns toward Rexlox are keyed above; the automatic listener turn would rotate him
			// during the insert and swing the resting arm in front of the panel.
			listenTurn: false,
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
				[R001.s + 40, 'AYAH'],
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

	// The panel is built from the arm's REAL pose at the first contact (rig FK): the plane passes
	// through the arm-end corner that leads into it, so the arm touches the button and never cuts
	// through the panel; the same pose repeats at every press (same yaw, same clip).
	const contactArm = kinematics(spec('AYAH'), evaluateCast(members, lines, C_SERAGAM, sc.start).AYAH.pose).parts.find((b) => b.name === 'armR')!;
	const touch: V3 = (() => {
		const n = new THREE.Vector3(...panelN);
		let best: THREE.Vector3 | null = null;
		for (const sx of [-1, 1])
			for (const sz of [-1, 1]) {
				const p = contactArm.c.clone().addScaledVector(contactArm.ax[0], sx * contactArm.h[0]).addScaledVector(contactArm.ax[1], -contactArm.h[1]).addScaledVector(contactArm.ax[2], sz * contactArm.h[2]);
				if (!best || p.dot(n) < best.dot(n)) best = p;
			}
		return [best!.x, best!.y, best!.z];
	})();
	const panel = panelFocus(touch, panelN, 1.3, 1, 'aksi');
	const press = (at: number) => Math.max(0, 1 - Math.abs(f - at) / 5);
	const step = f < C_HOMEWORK - 40 ? 0 : f < C_TIMER - 40 ? 1 : 2;
	const stepAt = [C_SERAGAM, C_HOMEWORK, C_TIMER][step];
	const on = f >= stepAt;
	const ui: UIData = {
		title: 'ADMIN · 24 JAM',
		rows: [],
		focus: {
			cmd: ['/seragam semua', '/homework', '/timer 24 jam'][step],
			action: step === 2 ? 'MULAI' : 'AKTIFKAN',
			on,
			status: step === 2 && on ? 'BERJALAN' : undefined,
			press: press(stepAt),
		},
	};
	const pressedAll = Math.max(press(C_SERAGAM), press(C_HOMEWORK), press(C_TIMER));

	/*
	 * Cameras of the opening (anchors: the director leaves them alone, the clearance pass still runs):
	 *  · S01-01 medium 3/4 — between the panel normal and Ayah's front; distance fitted so his whole
	 *    head and all four panel corners sit inside the frame margins;
	 *  · S01-02 insert — on the panel normal (perpendicular), slow push 2.0 → 1.9, the panel a little
	 *    high in frame so the caption band stays free.
	 */
	const medCam = (() => {
		const k = kinematics(spec('AYAH'), evaluateCast(members, lines, C_SERAGAM, sc.start).AYAH.pose);
		const pts: THREE.Vector3[] = [...k.headCorners, k.headTop];
		for (const [x, y] of [
			[0, 0],
			[1280, 0],
			[0, FOCUS.h],
			[1280, FOCUS.h],
		])
			pts.push(new THREE.Vector3(...panelPoint(panel, x, y)));
		const lo = pts.reduce((a, p) => a.min(p), pts[0].clone());
		const hi = pts.reduce((a, p) => a.max(p), pts[0].clone());
		const look: V3 = [(lo.x + hi.x) / 2, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2];
		const a = 0.5 * (GAMMA + Math.PI / 2) + OPEN.medTurn; // between the panel normal and Ayah's front
		const dir: V3 = [Math.cos(a) * lx[0] + Math.sin(a) * lz[0], 0, Math.cos(a) * lx[2] + Math.sin(a) * lz[2]];
		for (let d = 2.4; d < 8; d += 0.05) {
			const pos: V3 = [look[0] + dir[0] * d, look[1] + OPEN.medLift, look[2] + dir[2] * d];
			const cam = makeCamera({ pos, look, fov: OPEN.medFov });
			const fits = pts.every((p) => {
				const q = project(cam, p);
				return q.inFront && q.x > 0.08 && q.x < 0.92 && q.y > 0.1 && q.y < 0.88;
			});
			if (fits) return { look, normal: [dir[0] * d, OPEN.medLift, dir[2] * d] as V3, dist: Math.hypot(d, OPEN.medLift) };
		}
		return { look, normal: [dir[0] * 4, OPEN.medLift, dir[2] * 4] as V3, dist: 4 };
	})();
	const insT = Math.min(1, Math.max(0, (f - OPEN.medEnd) / (OPEN.insEnd - OPEN.medEnd)));
	const insLook = panelPoint(panel, 640, FOCUS.h / 2 + 30);
	const books: Record<string, number> = { BUDI: R003.s + 20, SINTA: R003.s + 40, DANI: R003.s + 30 };

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			collide={() => [...arenaColliders({ gateLocked: 0 }), panelFrameCollider(panel, ui)]}
			anchors={() => ({
				ayahPanel: { pos: medCam.look, normal: medCam.normal, dist: medCam.dist },
				panelFace: { pos: insLook, normal: panel.n, dist: 2.0 - 0.1 * insT },
			})}
			checks={{
				contacts: [
					{ id: 'seragam', who: 'AYAH', part: 'armR', frame: C_SERAGAM, target: () => panel.buttons[0].at },
					{ id: 'homework', who: 'AYAH', part: 'armR', frame: C_HOMEWORK, target: () => panel.buttons[0].at },
					{ id: 'timer', who: 'AYAH', part: 'armR', frame: C_TIMER, target: () => panel.buttons[0].at },
				],
				ui: [
					{ frame: C_SERAGAM, state: '/seragam semua: STATUS NONAKTIF → AKTIF', contact: 'seragam' },
					{ frame: C_HOMEWORK, state: '/homework: STATUS NONAKTIF → AKTIF', contact: 'homework' },
					{ frame: C_TIMER, state: '/timer 24 jam: STATUS BERJALAN', contact: 'timer' },
				],
				intended: [{ who: 'AYAH', part: 'armR', with: 'uiPanel', from: 0, to: sc.len, reason: 'tangan menekan panel' }],
				panels: [
					{ shot: 'S01-01', maxAngle: 40, minPx: 24, face: 'AYAH' },
					{ shot: 'S01-02', maxAngle: 12, minPx: 48, clearFrom: C_SERAGAM + 15 },
				],
				panelTouch: [{ who: 'AYAH', part: 'armR', windows: [C_SERAGAM, C_HOMEWORK, C_TIMER].map((c) => [c - 8, c + 6] as [number, number]) }],
			}}
			light="arena"
			background="#8FD0FF"
			world={(cast) => (
				<>
					<Arena3D f={f} st={{ bell: f < bell.e + 40 ? 1 : 0, schoolMode: 1, gateLocked: 0 }} />
					<AdminPanel3D frame={panel} data={ui} show={1} pressed={{ aksi: pressedAll }} />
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
