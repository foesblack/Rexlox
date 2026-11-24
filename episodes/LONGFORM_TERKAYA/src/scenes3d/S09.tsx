import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Cyl, glow, Panel3D, panelBox, Teleport, type PanelAt } from '../three/props3d';
import { At, EggArena3D, eggColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S09.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { COURSE as C, hop, mem, pressContact, pressK, pressSpot, ramp, Scene3D, useScene3D, type Spot } from './common3d';

/** S09 — PEMAIN TERAKHIR. Palang: sin(f/15); dihantam saat melintas tengah (f ≈ 47; Rexlox ≈ 989), aman di ujung ayunan. */
const O = X('EGG', 0);
const FALL: Spot = [-1.65, 0, -1.5];
const PRESS = 414;
export const S09 = () => {
	const { sc, f, lines, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const T1 = L('PEMAIN_TERAKHIR_001');
	const R2 = L('REXLOX_002');
	const T2 = L('PEMAIN_TERAKHIR_002');
	const R3 = L('REXLOX_003');
	const T3 = L('PEMAIN_TERAKHIR_003');
	const R4 = L('REXLOX_004');
	const OUT = T3.e + 22;
	const h1 = hop(O, 14, C.start, C.p1);
	const h2 = hop(O, 34, C.p1, C.p2);
	const h3 = hop(O, 88, C.start, C.p1);
	const h4 = hop(O, 106, C.p1, C.p2);
	const h5 = hop(O, 126, C.p2, C.p3);
	const h6 = hop(O, 222, C.p3, C.door, 0.5);
	const near: Spot = [2.7, 0, -3];
	const h7 = hop(O, T1.e + 8, near, C.p4);
	// Rexlox's own attempts
	const TRY = 934;
	const r1 = hop(O, 954, C.start, C.p1);
	const r2 = hop(O, 975, C.p1, C.p2);
	const r3 = hop(O, 1012, C.start, C.p1);
	const r4 = hop(O, 1034, C.p1, C.p2);
	const r5 = hop(O, 1050, C.p2, C.p3);
	const members: Member3D[] = [
		mem('PEMAIN_TERAKHIR', [[0, O + C.start[0], -3], ...h1.keys, ...h2.keys, [49, O + C.p2[0], -3, C.p2[1]], [60, O + FALL[0], FALL[2], 0], [74, O + C.start[0], -3, 0, 'cut'], ...h3.keys, ...h4.keys, ...h5.keys, ...h6.keys, [240, O + C.door[0], -3], [268, O + near[0], -3], ...h7.keys], {
			yaw: [[0, Math.PI / 2], [74, 1.35], [T1.s - 4, 1.0], [T1.e + 2, 1.5], [PRESS + 20, 0.9], [T2.s, 0.6], [T3.s, 0.2]],
			look: [[0, P('EGG', -2.9, 2.2, -3)], [140, P('EGG', 6.9, 1.2, -3)], [R1.s + 20, P('EGG', 4, 1.0, -2.6)], [T1.s, P('EGG', 5.0, 1.4, -1.6)], [PRESS + 14, P('EGG', 5.4, 0.8, -1.4)], [T2.s - 12, P('EGG', 5.2, 1.6, -1.0)], [T2.s + 60, P('EGG', 4.4, 1.6, -1.6)], [R3.s, 'REXLOX'], [T3.s + 40, P('EGG', 4.6, 1.2, -1.2)]],
			acts: [h1.act, h2.act, { from: 46, to: 62, clip: M.knocked, blendIn: 2, blendOut: 6 }, { from: 62, to: 73, clip: M.lookAtFeet }, h3.act, h4.act, h5.act, { from: 152, to: 214, clip: M.reactBeat }, h6.act, h7.act, { from: T1.e + 34, to: PRESS + 16, clip: M.readyCrouch, blendOut: 24 }, { from: T2.s - 10, to: T2.e, clip: M.slump }, { from: T3.s, to: OUT, clip: M.slump }],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [48, { eyes: 'wide', brows: 'up', mouth: 'open' }], [80, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [PRESS + 16, { eyes: 'wide', brows: 'up', mouth: 'closed' }], [T2.s - 16, { eyes: 'listen', brows: 'worried', mouth: 'closed', blink: true }], [T3.s - 6, { eyes: 'listen', brows: 'neutral', mouth: 'firm' }]],
			visible: (fr) => 1 - ramp(fr, OUT + 14, OUT + 24),
		}),
		mem('REXLOX', [[0, O + 3.2, 4.8], [140, O + 3.2, 4.8], [R1.s - 18, O + 0.9, -0.4], [R2.s - 70, O + 0.9, -0.4], [R2.s - 34, O + 1.8, -0.6], [OUT + 6, O + 1.8, -0.6], [OUT + 38, O + 3.2, -1.4], [880, O + 3.2, -1.4], [904, O + 4.6, -1.3], [TRY, O + C.start[0], -3, 0, 'cut'], ...r1.keys, ...r2.keys, [991, O + C.p2[0], -3, C.p2[1]], [999, O + FALL[0], FALL[2], 0], [1004, O + C.start[0], -3, 0, 'cut'], ...r3.keys, ...r4.keys, ...r5.keys], {
			yaw: [[0, -1.0], [R1.s - 8, 0.2], [R2.s - 30, 0.5], [PRESS - 26, 0.15], [R3.s, 0.5], [OUT + 44, 1.2], [910, 1.0], [TRY, 1.4], [1004, 1.4], [R4.s - 14, 0.5]],
			look: [[0, 'PEMAIN_TERAKHIR'], [PRESS - 28, P('EGG', 1.2, 1.4, 0.4)], [PRESS + 10, 'PEMAIN_TERAKHIR'], [838, P('EGG', 4.6, 1.4, -2.8)], [880, P('EGG', 6.9, 1.2, -3)], [TRY, P('EGG', -2.9, 2.2, -3)], [1064, P('EGG', 6.9, 1.2, -3)], [R4.s + 8, P('EGG', 0.4, 1.6, 0.2)]],
			acts: [{ from: R1.s + 4, to: R1.e, clip: M.explain('L') }, { from: R2.s, to: PRESS - 28, clip: M.proudStance }, { from: PRESS - 24, to: PRESS + 14, clip: M.pressAt(24, 'R', 1.55) }, { from: R3.s + 4, to: R3.e, clip: M.shrug }, { from: T3.e + 12, to: OUT + 30, clip: M.callOver }, { from: 908, to: 932, clip: M.slump }, r1.act, r2.act, { from: 988, to: 1003, clip: M.knocked, blendIn: 2, blendOut: 4 }, r3.act, r4.act, r5.act, { from: R4.s - 4, to: 9999, clip: M.slump }],
			face: [[0, { eyes: 'wide', brows: 'up', mouth: 'smallSmile' }], [R2.s, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [T2.s + 10, { eyes: 'open', brows: 'skeptic', mouth: 'closed' }], [OUT, { eyes: 'wide', brows: 'worried', mouth: 'closed' }], [874, { eyes: 'listen', brows: 'worried', mouth: 'firm' }], [TRY, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [990, { eyes: 'wide', brows: 'up', mouth: 'open' }], [1006, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [1066, { eyes: 'listen', brows: 'worried', mouth: 'closed', blink: true }]],
			wear: () => ({ gold: true, crown: true }),
		}),
	];
	const top = pressSpot('S09', members, lines, sc.start, 'REXLOX', PRESS);
	const panAt: PanelAt = { pos: [top[0] - 1.15, 1.75, top[2] + 0.1], yaw: 0.55, w: 1.3 };
	const pan: UIData = { title: 'ADMIN', tone: 'gold', blocks: [{ k: 'btn', text: f >= PRESS ? 'TERKIRIM' : 'BERI SEMUA', on: f >= PRESS, press: pressK(f, PRESS) }] };
	const panOn = (fr: number) => ramp(fr, R2.s + 10, R2.s + 22) * (1 - ramp(fr, 886, 896));
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={f >= T3.e ? 'eggLow' : 'egg'}
			background="#FFE9CC"
			collide={(fr) => [...shiftBoxes('EGG', eggColliders()), ...(panOn(fr) > 0.5 && fr < 880 ? [panelBox(panAt, pan)] : [])]}
			anchors={() => ({ koleksi: { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] }, nol: { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{
				koleksi: { type: 'panel', data: { title: 'KOLEKSI PEMAIN', tone: 'egg', blocks: [{ k: 'grid', total: 16, filled: 3 + 13 * ramp(f, 464, 478), kind: 'egg' }, { k: 'note', text: 'LENGKAP', tone: 'gold' }] } },
				nol: { type: 'panel', data: { title: 'STEAL AN EGG', tone: 'red', blocks: [{ k: 'stat', label: 'PEMAIN PUBLIK', value: f < 852 ? '1' : '0', tone: 'red' }] } },
			}}
			checks={{
				contacts: [pressContact('S09-beri', 'REXLOX', PRESS, top)],
				ui: [{ frame: PRESS, state: 'BERI SEMUA → TERKIRIM', contact: 'S09-beri' }],
			}}
			world={() => (
				<>
					<At place="EGG">
						<EggArena3D f={f} gift={ramp(f, PRESS + 6, PRESS + 26)} />
					</At>
					{panOn(f) > 0.01 ? (
						<>
							<Panel3D at={panAt} data={pan} show={panOn(f)} />
							<Cyl p={[top[0], top[1] - 0.05, top[2]]} rt={0.24 * panOn(f)} h={0.08} m={glow('#FFD25A', 0.8)} />
							<Cyl p={[top[0], top[1] - 0.12, top[2]]} rt={0.3 * panOn(f)} h={0.05} c="#10182A" />
						</>
					) : null}
					<Teleport f={f} at={66} pos={P('EGG', C.start[0], 0, -3)} />
					<Teleport f={f} at={OUT + 6} pos={P('EGG', C.p4[0], C.p4[1], -3)} c="#E3A8FF" />
					<Teleport f={f} at={1000} pos={P('EGG', C.start[0], 0, -3)} />
				</>
			)}
		/>
	);
};
