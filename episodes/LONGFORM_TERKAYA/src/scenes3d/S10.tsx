import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Box, Console3D, consoleBox, Cyl, glow, Panel3D, panelBox, Sign, Teleport, type PanelAt } from '../three/props3d';
import { Crown3D } from '../three/Rig3D';
import { aabb } from '../three/kinematics';
import { At, Office3D, officeColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S10.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { handAt, handsOf, mem, pressContact, pressK, pressSpot, ramp, Scene3D, useScene3D } from './common3d';

/** S10 — KEMBALIKAN GAMENYA. Uang refleks dihentikan sendiri → mahkota → tiga konfirmasi (1452, 1474, 1496). */
const OFF0 = 544; // crown: hands go up
const LIFT = OFF0 + 18;
const REL = OFF0 + 42;
const PR = [1452, 1474, 1496];
const PADS: [string, number, number, number][] = [
	['ADMIN_TELUR', 0.3, 0.0, 60],
	['ADMIN_ACARA', 2.7, 0.5, 936],
	['ADMIN_KEBUN', 5.1, 0.0, 946],
];
const TYPED = 'Maaf, aku salah';
export const S10 = () => {
	const { sc, f, lines, L } = useScene3D();
	const T1 = L('ADMIN_TELUR_001');
	const R1 = L('REXLOX_001');
	const R2 = L('REXLOX_002');
	const R3 = L('REXLOX_003');
	const R4 = L('REXLOX_004');
	const T3 = L('ADMIN_TELUR_003');
	const R5 = L('REXLOX_005');
	const AC = L('ADMIN_ACARA_001');
	const R6 = L('REXLOX_006');
	const AK = L('ADMIN_KEBUN_001');
	const R7 = L('REXLOX_007');
	const R8 = L('REXLOX_008');
	const T4 = L('ADMIN_TELUR_004');
	const R9 = L('REXLOX_009');
	const alihLook = P('OFFICE', -1.6, 1.6, 2.2);
	const admin = (who: string, x: number, z: number, at: number, o: Partial<Member3D>): Member3D => mem(who, [[0, X('OFFICE', x), z]], { yaw: [[0, -0.75]], visible: (fr) => ramp(fr, at, at + 12), ...o });
	const members: Member3D[] = [
		mem('REXLOX', [[0, X('OFFICE', -2.4), 0.4]], {
			yaw: [[0, 0.1], [T1.s + 4, 0.4], [R3.e, 0.35], [OFF0 - 4, 0.1], [REL + 24, 0.1], [REL + 40, 0.4], [PR[0] - 28, 0.4], [PR[0] - 20, 0.15], [PR[2] + 14, 0.15], [PR[2] + 28, 0.4]],
			look: [[0, P('OFFICE', -2.2, 1.2, 1.6)], [T1.s - 2, 'ADMIN_TELUR'], [R1.s, P('OFFICE', -1.4, 1.3, 2.0)], [R1.s + 26, 'ADMIN_TELUR'], [R2.e - 8, alihLook], [R3.s + 30, alihLook], [OFF0, P('OFFICE', -2.4, 1.6, 2.0)], [REL + 20, P('OFFICE', -2.4, 1.0, 1.6)], [R4.s - 6, 'ADMIN_TELUR'], [R4.s + 60, P('OFFICE', -1.4, 1.4, 2.2)], [R4.s + 100, 'ADMIN_TELUR'], [R5.s + 30, P('OFFICE', -1.4, 1.2, 2.0)], [R5.s + 70, 'ADMIN_TELUR'], [AC.s - 10, 'ADMIN_ACARA'], [AK.s, 'ADMIN_KEBUN'], [PR[0] - 30, P('OFFICE', -1.8, 1.2, 1.6)], [R8.s - 8, 'ADMIN_TELUR']],
			acts: [
				{ from: -5, to: T1.s - 14, clip: M.holdPhone },
				{ from: R1.s + 10, to: R1.e - 10, clip: M.neckRub },
				{ from: R2.s + 10, to: R2.e - 8, clip: M.explain('L'), blendOut: 18 },
				{ from: R3.s, to: R3.s + 30, clip: M.firmBeat(16, 'L') },
				{ from: OFF0, to: REL + 24, clip: M.takeCrown(42), blendIn: 4 },
				{ from: R4.s + 50, to: R4.e, clip: M.slump, blendIn: 14 },
				{ from: R5.s + 6, to: R5.e, clip: M.slump, blendIn: 14 },
				{ from: AC.s + 150, to: AC.s + 190, clip: M.nod },
				{ from: R6.s + 4, to: R6.e, clip: M.nod },
				{ from: R7.s + 10, to: R7.e - 4, clip: M.explain('L') },
				...PR.map((p) => ({ from: p - 18, to: p + 3, clip: M.pressAt(18, 'L' as const, 1.55), blendIn: 4, blendOut: 5 })),
				{ from: R8.s + 6, to: R8.e - 6, clip: M.explain('R') },
				{ from: T4.s + 70, to: T4.s + 100, clip: M.nod },
				{ from: R9.s, to: R9.e, clip: M.nod },
			],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [T1.s, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [R2.e - 6, { eyes: 'listen', brows: 'worried', mouth: 'firm', blink: true }], [OFF0, { eyes: 'listen', brows: 'neutral', mouth: 'firm' }], [REL + 14, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [R6.s - 4, { eyes: 'firm', brows: 'neutral', mouth: 'firm' }], [R7.s - 4, { eyes: 'listen', brows: 'pleased', mouth: 'smallSmile' }], [PR[0] - 20, { eyes: 'focus', brows: 'neutral', mouth: 'firm' }], [PR[2] + 12, { eyes: 'listen', brows: 'pleased', mouth: 'smallSmile' }], [R9.s - 4, { eyes: 'firm', brows: 'neutral', mouth: 'smallSmile' }]],
			listenTurn: false,
			wear: (fr) => ({ gold: true, crown: fr < LIFT }),
		}),
		admin(...PADS[0], { acts: [{ from: T3.s + 4, to: T3.e, clip: M.explain('R') }, { from: T4.s + 10, to: T4.s + 70, clip: M.explain('L') }], look: [[0, 'REXLOX'], [AC.s, 'ADMIN_ACARA'], [AC.s + 120, 'REXLOX']], face: [[0, { eyes: 'listen', brows: 'firm', mouth: 'firm' }], [OFF0 + 30, { eyes: 'listen', brows: 'up', mouth: 'closed' }], [PR[2], { eyes: 'listen', brows: 'up', mouth: 'smallSmile' }]] }),
		admin(...PADS[1], { acts: [{ from: AC.s + 20, to: AC.s + 90, clip: M.firmBeat(36, 'R') }, { from: AC.s + 110, to: AC.e - 10, clip: M.protest }], look: [[0, 'REXLOX']], face: [[900, { eyes: 'firm', brows: 'firm', mouth: 'firm' }], [R6.e, { eyes: 'listen', brows: 'up', mouth: 'closed' }]] }),
		admin(...PADS[2], { acts: [{ from: AK.s - 2, to: AK.s + 30, clip: M.startle }], look: [[0, 'REXLOX'], [AC.s, 'ADMIN_ACARA'], [AC.e - 40, 'REXLOX'], [R6.e + 6, P('OFFICE', 5.0, 3.3, 1.6)], [AK.s + 4, 'REXLOX']] }),
	];
	const tops = pressSpot('S10', members, lines, sc.start, 'REXLOX', PR[0], 'L');
	const hl = handAt(members, lines, sc.start, 'REXLOX', REL, 'L');
	const hr = handAt(members, lines, sc.start, 'REXLOX', REL, 'R');
	const spot: [number, number, number] = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2, (hl[2] + hr[2]) / 2 + 0.32];
	const tableTop = spot[1] - 0.14;
	const done = PR.filter((p) => f >= p).length;
	const GAME = ['STEAL AN EGG', 'GROW A GARDEN', 'STEAL A BRAINROT'];
	const wall: { at: PanelAt; d: UIData }[] = GAME.map((t, i) => ({ at: { pos: P('OFFICE', -3.5 + i * 3.5, 3.6, -5.05), yaw: 0, w: 2.9 }, d: { title: t, tone: done > i ? 'teal' : 'gold', blocks: [{ k: 'stat', label: 'PEMILIK', value: done > i ? 'TIM' : 'REXLOX', tone: done > i ? 'teal' : 'gold' }] } }));
	const small: { at: PanelAt; d: UIData }[] = PADS.map(([, x, z], i) => ({ at: { pos: P('OFFICE', x, 3.45, z - 0.1), yaw: -0.25, w: 1.25 }, d: { title: GAME[i], tone: 'teal', blocks: [{ k: 'note', text: done > i ? 'DITERIMA' : 'PENGALIHAN' }] } }));
	const n = f < 20 ? Math.floor((f / 20) * TYPED.length) : f < 26 ? TYPED.length : Math.max(0, TYPED.length - Math.floor((f - 26) * 2.2));
	const label = 1 - ramp(f, PR[2] + 4, PR[2] + 20);
	const inHand = f >= LIFT && f < REL;
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="officeLow"
			background="#151C30"
			collide={(fr) => [...shiftBoxes('OFFICE', officeColliders(1)), aabb('mejaKecil', spot[0], tableTop / 2, spot[2], 0.4, tableTop / 2, 0.3), consoleBox(tops), ...(fr >= R6.e && fr < PR[2] + 30 ? small.map((s) => panelBox(s.at, s.d)) : [])]}
			anchors={() => Object.fromEntries(['pesan', 'alih', 'tiga'].map((k) => [k, { pos: P('OFFICE', 0, 2, 0), normal: [0, 0, 1] as [number, number, number] }]))}
			inserts={{
				pesan: { type: 'panel', data: { title: 'KE: ADMIN TELUR', tone: 'teal', blocks: [{ k: 'big', text: `${TYPED.slice(0, n)}|`, tone: 'plain', px: 120 }, { k: 'btn', text: 'TELEPON', on: f >= 40 }] } },
				alih: { type: 'panel', data: { title: 'PENGATURAN', tone: 'gold', blocks: [{ k: 'btn', text: 'ALIHKAN KEPEMILIKAN', tone: 'teal' }] } },
				tiga: { type: 'panel', data: { title: 'KEPEMILIKAN', tone: 'teal', blocks: [{ k: 'rows', rows: GAME.map((g, i): [string, string, 'teal' | 'gold'] => [g, done > i ? 'TIM ADMIN' : 'REXLOX', done > i ? 'teal' : 'gold']) }] } },
			}}
			checks={{
				contacts: [...PR.map((p, i) => ({ ...pressContact(`S10-alih-${i + 1}`, 'REXLOX', p, tops, 'L'), tol: 0.1 })), { id: 'S10-mahkota', who: 'REXLOX', part: 'anyHand' as const, frame: REL, target: (_c: unknown, q: [number, number, number]): [number, number, number] => [q[0], spot[1], q[2]], tol: 0.1 }],
				ui: PR.map((p, i) => ({ frame: p, state: `${GAME[i]} → TIM ADMIN`, contact: `S10-alih-${i + 1}` })),
			}}
			world={(cast) => {
				const h = handsOf(cast.REXLOX.pose, 'REXLOX');
				return (
					<>
						<At place="OFFICE">
							<Office3D f={f} throne={1} night={1} />
							{PADS.map(([k, x, z, at]) => (
								<group key={k} position={[x, 0, z]}>
									<Cyl p={[0, 0.03, 0]} rt={0.95} h={0.06} c="#202A40" n={28} />
									<Cyl p={[0, 0.07, 0]} rt={0.82} h={0.02} m={glow('#5EEAD4', 0.3 + 0.6 * ramp(f, at - 6, at + 6))} n={28} />
								</group>
							))}
						</At>
						{/* small table: the crown stays here */}
						<Box p={[spot[0], tableTop - 0.05, spot[2]]} s={[0.86, 0.1, 0.62]} c="#C9D3E8" />
						<Box p={[spot[0], (tableTop - 0.1) / 2, spot[2]]} s={[0.22, tableTop - 0.1, 0.22]} c="#39456A" />
						<Box p={[spot[0], 0.04, spot[2]]} s={[0.8, 0.08, 0.5]} c="#39456A" />
						{inHand ? <Crown3D pos={[h.mid[0], h.mid[1] + 0.05, h.mid[2] + 0.05]} yaw={cast.REXLOX.pose.yaw} /> : null}
						{f >= REL ? <Crown3D pos={[spot[0], tableTop + 0.09, spot[2]]} yaw={0.1} /> : null}
						{f < T1.s - 14 ? <Box p={[h.mid[0], h.mid[1] + 0.16, h.mid[2] + 0.12]} s={[0.36, 0.6, 0.06]} c="#1B1E2A" rot={[-0.5, cast.REXLOX.pose.yaw, 0]} /> : null}
						{wall.map((w, i) => (
							<Panel3D key={i} at={w.at} data={w.d} />
						))}
						{f >= R6.e ? small.map((s, i) => <Panel3D key={`s${i}`} at={s.at} data={s.d} show={ramp(f, R6.e + i * 5, R6.e + 12 + i * 5) * (1 - ramp(f, PR[2] + 20, PR[2] + 32))} />) : null}
						<Console3D top={tops} press={Math.max(...PR.map((p) => (f >= p - 3 && f < p + 8 ? pressK(f, p) : 0)))} c="#5EEAD4" />
						{/* owner label over his head */}
						{label > 0.02 ? (
							<group position={[X('OFFICE', -2.4), 3.5 + 0.3 * (1 - label), 0.4]} scale={label}>
								<Sign lines={['PEMILIK']} w={1.1} h={0.28} pos={[0, 0, 0]} rot={[0, 0.2, 0]} bg="#5A1F33" fg="#FFD25A" border="#FFD25A" />
							</group>
						) : null}
						{PADS.map(([k, x, z, at]) => (
							<Teleport key={k} f={f} at={at - 4} pos={P('OFFICE', x, 0, z)} />
						))}
					</>
				);
			}}
		/>
	);
};
