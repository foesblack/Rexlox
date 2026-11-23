import { e01 } from '../scenes/common';
import { arenaColliders } from '../three/colliders';
import * as THREE from 'three';
import { AdminPanel3D, panelFocus, panelFrameCollider, panelPoint } from '../three/AdminPanel3D';
import { FOCUS } from '../three/adminUI';
import { makeCamera, project } from '../three/framing';
import type { UIData } from '../three/adminUI';
import { aabb, kinematics } from '../three/kinematics';
import * as M from '../three/motion';
import { evaluateCast, type Member3D, type PathKey } from '../three/performer';
import { Book3D } from '../three/props3d';
import { Arena3D } from '../three/sets3d';
import { ContactShadow } from '../three/Stage3D';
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
const C_HOMEWORK = 126; // before A001 (@140): he sets the rule, THEN turns to Rexlox and states it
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
	// Eyelines: Rexlox turned 36° off Ayah toward the camera, Ayah squared to Rexlox while stating the rule.
	// Cheated eyelines (film staging): each looks at a point just in front of the other, toward the
	// camera, so both faces read in 3/4 from the camera side instead of in profile.
	const AT_REX: V3 = [REX[0] - 0.5, 2.2, REX[2] + 2.0];
	const AT_AYAH: V3 = [AYAH[0] + 0.5, 2.2, AYAH[2] + 2.0];
	const REX_YAW = -0.95; // 52° off Ayah: head + eyes still reach him, the face stays readable from the front
	const TO_REX = 0.85; // body 28° cheated toward the camera; the head turns the rest of the way to Rexlox
	const schoolDoor: V3 = [-6, 1.6, -9.3];
	// (h) the players take the walk to the school door (SchoolGrounds3D): field → gate → door.
	const budiPath: PathKey[] = [
		[0, 5.4, 2.7], // front-right of Rexlox: his glance at Budi's badge plays toward the camera
		// ONE segment per walk: path keys ease in/out, so a corner key would stop the walker (foot slip)
		[A002.s + 40, 5.4, 2.7],
		[A002.s + 90, 4.1, -0.8], // steps back toward Sinta (she shows him her badge), clear of Rexlox's step
		[R003.s + 26, 4.1, -0.8],
		[R003.s + 150, -4.0, -5.2],
	];
	const sintaPath: PathKey[] = [
		[0, 7.0, 0.6],
		[A002.s + 20, 7.0, 0.6],
		[A002.s + 60, 7.2, -0.2],
		[R003.s + 44, 7.2, -0.2],
		[R003.s + 150, -1.7, -3.7], // passes Ayah's hands-on-hips pose with a clear gap
	];
	const daniPath: PathKey[] = [
		[0, -4.2, -3.6],
		[R001.e - 50, -4.2, -3.6],
		[A001.s + 10, 1.0, -4.4],
		// Dani leaves first (late again, now hurrying ahead), Budi follows, Sinta last — spaced walkers
		[R003.s + 40, 1.0, -4.4],
		[R003.s + 150, -5.2, -6.2],
	];
	const daniNotice = A001.s - 14;

	const members: Member3D[] = [
		{
			who: 'AYAH',
			spec: spec('AYAH'),
			path: still(AYAH[0], AYAH[2]),
			/*
			 * Acting (production revision): every look, brow, eye and mouth change is tied to a beat.
			 *  · panel: eyes on the button, head a little down, mouth closed (focus)
			 *  · press works: small satisfied smile, eyes go to the players to see the effect
			 *  · Rexlox shouts: Ayah watches him, amused, silent
			 *  · sets /homework, then squares up to Rexlox: "sebelum main, kerjakan PR" — firm brows,
			 *    flat mouth, ONE downward hand beat on the stressed words, settle
			 *  · Rexlox protests: mouth still, eyes follow him, a reaction pause (tilt, blink) before answering
			 *  · "admin dua puluh empat jam": a little defensive and smug (one brow up), half turned to his
			 *    panel; the one explaining gesture is starting the timer, then settle
			 *  · players bring out their books: he watches them, hands on hips, two slow nods, pleased
			 */
			yaw: [
				[0, YP],
				[OPEN.insEnd, YP], // hold the press stance until the insert has cut away
				[OPEN.insEnd + 14, 0.95],
				[C_HOMEWORK - 36, 0.95],
				[C_HOMEWORK - 22, YP],
				[C_HOMEWORK + 8, YP],
				[C_HOMEWORK + 20, TO_REX],
				[A002.s + 4, TO_REX],
				[C_TIMER - 22, YP],
				[C_TIMER + 16, YP],
				[C_TIMER + 30, 0.95],
				// watching the players: the body stays open to the camera, head + eyes follow them
			],
			look: [
				[-40, panelLook],
				[C_SERAGAM + 4, 'BUDI'],
				[C_SERAGAM + 40, 'SINTA'],
				[R001.s + 58, AT_REX],
				[C_HOMEWORK - 38, panelLook],
				[C_HOMEWORK + 6, AT_REX],
				[C_TIMER - 26, panelLook],
				[C_TIMER + 4, AT_REX],
				[R003.s + 24, 'SINTA'],
				[R003.s + 70, 'BUDI'],
				[R003.e - 26, 'REXLOX'],
			],
			face: [
				[-40, { eyes: 'focus', brows: 'focus', mouth: 'closed' }],
				[C_SERAGAM + 2, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }],
				[R001.s + 58, { eyes: 'listen', brows: 'up', mouth: 'smallSmile' }],
				[C_HOMEWORK - 36, { eyes: 'focus', brows: 'focus', mouth: 'closed' }],
				[C_HOMEWORK + 4, { eyes: 'firm', brows: 'firm', mouth: 'firm' }],
				[A001.e + 6, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }],
				[R002.s + 40, { brows: 'up' }],
				[R002.e - 10, { eyes: 'smug', brows: 'skeptic', mouth: 'smug', blink: true }],
				[C_TIMER - 30, { eyes: 'focus' }],
				[C_TIMER + 4, { eyes: 'smug' }],
				[A002.e + 4, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }],
				[R003.s + 24, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
			],
			acts: [
				{ from: C_SERAGAM - 28, to: C_SERAGAM + 16, clip: M.pressPanel(28, 'R', PRESS.fwd, PRESS.out), blendIn: 1 },
				{ from: OPEN.insEnd + 10, to: C_HOMEWORK - 30, clip: M.weightShift(-1) },
				{ from: C_HOMEWORK - 28, to: C_HOMEWORK + 16, clip: M.pressPanel(28, 'R', PRESS.fwd, PRESS.out) },
				// one firm beat on "kerjakan PR" (≈ 68 % into the line), then the hand settles
				{ from: A001.s + 12, to: A001.e - 2, clip: M.firmBeat(Math.round((A001.e - A001.s) * 0.68) - 12, 'L') },
				{ from: R002.e - 14, to: A002.s + 6, clip: M.reactBeat },
				{ from: C_TIMER - 28, to: C_TIMER + 16, clip: M.pressPanel(28, 'R', PRESS.fwd, PRESS.out) },
				{ from: R003.s + 28, to: R003.e + 8, clip: M.pleasedNod },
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
				[0, REX_YAW],
				[R003.s + 56, -0.9],
				[R003.s + 84, -0.25],
			],
			look: [
				[0, [5.5, 1.45, 3.0]], // Budi's badge
				[R001.s + 40, AT_AYAH],
				[A002.s + 20, AT_AYAH],
				[R003.s + 60, [0.5, 1.6, -5.5]],
				[R003.s + 78, null],
			],
			acts: [
				{ from: bell.s + 6, to: R001.s + 20, clip: M.startle, blendIn: 2 },
				{ from: R002.s - 4, to: R002.e + 6, clip: M.protestUp, blendIn: 2 },
				{ from: A002.s + 10, to: A002.e, clip: M.weightShift(1) },
				{ from: R003.s + 58, to: R003.e - 4, clip: M.pointSide('R') },
			],
			// expressions still follow the script tags, but eyes → brows → mouth change in sequence
			layered: true,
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
				[A001.s + 4, 'AYAH'],
				[A001.e + 8, 'speaker'],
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
	// The panel stands on a slim post at its OUTER half (away from the pressing arm): it is grounded
	// (base plate + contact shadow) instead of floating, and the post never crosses Ayah's arm.
	const standTop = panelPoint(panel, 330, FOCUS.h);
	const stand: V3 = [standTop[0] - panel.n[0] * 0.08, 0, standTop[2] - panel.n[2] * 0.08];
	const standH = standTop[1] - 0.02;
	const props = [
		aabb('panelStand', stand[0], standH / 2, stand[2], 0.06, standH / 2, 0.06),
	];

	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			collide={() => [...arenaColliders({ gateLocked: 0 }), panelFrameCollider(panel, ui), ...props]}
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
				acting: { listeners: ['AYAH', 'REXLOX'] },
				panelTouch: [{ who: 'AYAH', part: 'armR', windows: [C_SERAGAM, C_HOMEWORK, C_TIMER].map((c) => [c - 8, c + 6] as [number, number]) }],
			}}
			light="arenaKey"
			headroom={['AYAH', 'REXLOX']}
			crowd={0.12}
			contactShadows
			background="#8FD0FF"
			world={(cast) => (
				<>
					<Arena3D f={f} st={{ bell: f < bell.e + 40 ? 1 : 0, schoolMode: 1, gateLocked: 0 }} />
					<AdminPanel3D frame={panel} data={ui} show={1} pressed={{ aksi: pressedAll }} />
					<group position={stand}>
						<mesh castShadow position={[0, standH / 2, 0]}>
							<boxGeometry args={[0.1, standH, 0.1]} />
							<meshStandardMaterial color="#2A3A52" roughness={0.5} />
						</mesh>
						<mesh castShadow receiveShadow position={[0, 0.03, 0]}>
							<boxGeometry args={[0.7, 0.06, 0.5]} />
							<meshStandardMaterial color="#2A3A52" roughness={0.5} />
						</mesh>
						<ContactShadow pos={[0, 0.014, 0]} w={1.0} d={0.8} opacity={0.4} />
					</group>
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
