import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Console3D, consoleBox, Panel3D, panelBox, Sign, Teleport, type PanelAt } from '../three/props3d';
import { At, EggArena3D, eggColliders, Office3D, officeColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S07.ts';
import type { UIData, UITone } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { BlockWipe } from '../ui';
import { mem, pressContact, pressK, pressSpot, ramp, Scene3D, useScene3D } from './common3d';

/** S07 — KURANG BANYAK? Salah tafsir, hening, lalu pembagian global (kontak @1420). */
const GO = 448;
const PRESS = 1420;
const CE: Figure[] = [
	{ x: -3.6, z: 2.4, yaw: 1.6, s: 2 },
	{ x: 6.8, z: -1.0, act: 'walk', x2: 9.6, z2: 4 },
];
export const S07 = () => {
	const { sc, f, lines, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const T1 = L('PEMAIN_TELUR_001');
	const R2 = L('REXLOX_002');
	const T2 = L('PEMAIN_TELUR_002');
	const R3 = L('REXLOX_003');
	const AT = L('ADMIN_TELUR_001');
	const R4 = L('REXLOX_004');
	const AK = L('ADMIN_KEBUN_001');
	const R5 = L('REXLOX_005');
	const AC = L('ADMIN_ACARA_001');
	const R6 = L('REXLOX_006');
	const egg = f < GO;
	const invAt: PanelAt = { pos: P('EGG', -3.2, 2.5, -0.7), yaw: 0.5, w: 1.3 };
	const inv: UIData = { title: 'INVENTARIS', tone: 'egg', blocks: [{ k: 'grid', total: 8, filled: 8, kind: 'egg' }, { k: 'note', text: 'TELUR EMAS: ADA', tone: 'gold' }] };
	const wall: { at: PanelAt; d: UIData }[] = ([['STEAL AN EGG', 'egg', -3.5, [0.9, 0.8, 0.7, 0.5, 0.35]], ['GROW A GARDEN', 'garden', 0, [0.85, 0.8, 0.6, 0.5, 0.3]], ['STEAL A BRAINROT', 'event', 3.5, [0.95, 0.9, 0.6, 0.4, 0.28]]] as [string, UITone, number, number[]][]).map(([t, , x, pts]) => ({ at: { pos: P('OFFICE', x, 3.7, -5.05), yaw: 0, w: 2.9 }, d: { title: t, tone: 'red', blocks: [{ k: 'graph', pts, t: ramp(f, GO, GO + 240) * 0.4 + 0.6 }] } }));
	const silent = R5.e;
	const members: Member3D[] = [
		mem('REXLOX', [[0, X('EGG', 2.0), 2.6], [2, X('EGG', 2.0), 2.6], [R1.s - 10, X('EGG', 0.6), 1.4], [GO, X('OFFICE', 2.2), 0.6, 0, 'cut']], {
			yaw: [[0, -1.0], [R1.s - 2, -0.4], [T2.e + 10, -0.5], [GO, -0.5], [R3.s + 40, -0.4], [AK.s + 12, -0.6], [R5.s, -0.35], [AC.s + 12, 0.1], [R6.s + 4, 0.1]],
			look: [[0, 'PEMAIN_TELUR'], [GO, 'ADMIN_TELUR'], [R3.s + 66, P('OFFICE', 1.6, 2.4, 4)], [AT.s, 'ADMIN_TELUR'], [AT.s + 100, P('OFFICE', 1.0, 1.6, 3.5)], [R4.s, 'ADMIN_TELUR'], [AK.s, 'ADMIN_KEBUN'], [R5.s + 4, 'ADMIN_KEBUN'], [R5.s + 50, P('OFFICE', 1.6, 2.1, 5)], [AC.s + 2, 'ADMIN_ACARA'], [R6.s + 18, P('OFFICE', 1.6, 2.2, 5)], [PRESS - 26, P('OFFICE', 1.6, 1.4, 1.6)]],
			acts: [
				{ from: R1.s + 14, to: R1.e - 4, clip: M.explain('L') },
				{ from: R2.s, to: R2.e, clip: M.explain('R') },
				{ from: T2.s + 20, to: GO - 4, clip: M.reactBeat },
				{ from: R3.s + 2, to: R3.e - 4, clip: M.protest },
				{ from: AT.s + 90, to: AT.e, clip: M.reactBeat },
				{ from: R4.s, to: R4.e, clip: M.waveOff },
				{ from: R5.s, to: R5.e - 4, clip: M.command },
				{ from: R6.s + 6, to: R6.s + 78, clip: M.command },
				{ from: PRESS - 24, to: PRESS + 16, clip: M.pressAt(24, 'R', 1.55) },
			],
			face: [[0, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }], [T1.s + 20, { eyes: 'listen', brows: 'skeptic', mouth: 'closed' }], [T2.s + 24, { eyes: 'listen', brows: 'worried', mouth: 'closed', blink: true }], [GO, { eyes: 'firm', brows: 'firm', mouth: 'firm' }], [silent, { eyes: 'listen', brows: 'firm', mouth: 'firm' }], [R6.s, { eyes: 'wide', brows: 'firm', mouth: 'firm' }]],
			wear: () => ({ gold: true, crown: true }),
		}),
		mem('PEMAIN_TELUR', [[0, X('EGG', -1.6), 1.5], [T2.e + 6, X('EGG', -1.6), 1.5], [GO - 1, X('EGG', -5.6), 0.4]], {
			yaw: [[0, 0.7]],
			visible: (fr) => (fr < GO ? 1 - ramp(fr, GO - 10, GO - 4) : 0),
			look: [[0, P('EGG', -2.6, 1.4, 2.2)], [R1.s + 20, 'REXLOX'], [T2.s + 10, P('EGG', -3.1, 2.3, -0.4)], [T2.s + 44, 'REXLOX'], [T2.e + 2, P('EGG', -3.6, 1.9, 2.4)]],
			acts: [{ from: T1.s + 4, to: T1.e, clip: M.shrug }, { from: T2.s, to: T2.e - 4, clip: M.pointSide('R', -0.5) }, { from: T2.e - 2, to: T2.e + 22, clip: M.callOver }],
			face: [[T2.e, { eyes: 'listen', brows: 'neutral', mouth: 'smallSmile' }]],
		}),
		mem('ADMIN_TELUR', [[0, X('OFFICE', 0.0), 0.0]], { yaw: [[0, 0.6], [silent + 8, 0.2]], visible: (fr) => (fr >= GO ? 1 : 0), look: [[0, 'REXLOX'], [AK.s, 'ADMIN_KEBUN'], [R5.s, 'REXLOX'], [silent + 4, 'ADMIN_KEBUN'], [silent + 30, P('OFFICE', 0.4, 0.6, 2.4)], [AC.s + 4, 'ADMIN_ACARA'], [R6.s, 'REXLOX']], acts: [{ from: AT.s + 10, to: AT.s + 80, clip: M.explain('R') }, { from: AT.s + 100, to: AT.e - 6, clip: M.explain('L') }, { from: silent + 20, to: AC.s, clip: M.slump }], face: [[silent + 4, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]] }),
		mem('ADMIN_KEBUN', [[0, X('OFFICE', -2.7), 0.7], [AK.s - 20, X('OFFICE', -2.7), 0.7], [AK.s + 2, X('OFFICE', -2.25), 1.0]], { yaw: [[0, 0.8], [AK.s + 6, 0.8]], visible: (fr) => (fr >= GO ? 1 : 0), look: [[0, 'REXLOX'], [AT.s, 'ADMIN_TELUR'], [R4.s, 'REXLOX'], [silent + 4, 'ADMIN_TELUR'], [silent + 34, P('OFFICE', -1.2, 0.6, 2.6)], [AC.s + 4, 'ADMIN_ACARA'], [R6.s, 'REXLOX']], acts: [{ from: AT.s + 60, to: AT.s + 96, clip: M.nod }, { from: AK.s + 6, to: AK.s + 70, clip: M.firmBeat(34, 'R') }, { from: AK.s + 80, to: AK.e, clip: M.protest }, { from: silent + 22, to: AC.s, clip: M.slump }], face: [[silent + 4, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]] }),
		mem('ADMIN_ACARA', [[0, X('OFFICE', 4.7), 0.1]], { yaw: [[0, -0.8]], visible: (fr) => (fr >= GO ? 1 : 0), look: [[0, 'REXLOX'], [AT.s, 'ADMIN_TELUR'], [R4.s, 'REXLOX'], [AK.s, 'ADMIN_KEBUN'], [R5.s, 'REXLOX'], [silent + 10, 'ADMIN_TELUR'], [silent + 34, 'REXLOX']], acts: [{ from: AC.s + 8, to: AC.e - 8, clip: M.explain('R') }, { from: R6.s + 40, to: 9999, clip: M.slump }], face: [[silent + 4, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]] }),
	];
	const top = pressSpot('S07', members, lines, sc.start, 'REXLOX', PRESS);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={egg ? 'egg' : 'office'}
			background={egg ? '#FFE9CC' : '#151C30'}
			collide={(fr) => (fr < GO ? [...shiftBoxes('EGG', eggColliders()), ...crowdBoxes(CE, fr, X('EGG', 0)), ...(fr >= T2.s - 6 && fr < T2.e + 16 ? [panelBox(invAt, inv)] : [])] : [...shiftBoxes('OFFICE', officeColliders(1)), consoleBox(top)])}
			anchors={() => ({ global: { pos: P('OFFICE', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{ global: { type: 'panel', data: { title: 'ACARA GLOBAL', tone: 'gold', blocks: [{ k: 'rows', rows: [['SEMUA HADIAH', f >= R6.e ? 'AKTIF' : '—', 'gold'], ['SEMUA PEMAIN', f >= R6.e + 8 ? 'AKTIF' : '—', 'gold'], ['SEMUA GAME', f >= R6.e + 16 ? 'AKTIF' : '—', 'gold']] }, { k: 'btn', text: 'MULAI', on: f >= R6.e + 22, tone: 'gold' }] } } }}
			checks={{ contacts: [pressContact('S07-global', 'REXLOX', PRESS, top)], ui: [{ frame: PRESS, state: 'acara global', contact: 'S07-global' }] }}
			world={() =>
				egg ? (
					<>
						<At place="EGG">
							<EggArena3D f={f} board={<Sign lines={['EVENT TELUR', 'SELESAI']} w={4.6} h={1.4} pos={[0, 4.4, -6.2]} bg="#A34E2B" fg="#FFF3D6" border="#FFD25A" />} />
							<Crowd3D figures={CE} f={f} />
						</At>
						<Panel3D at={invAt} data={inv} show={ramp(f, T2.s - 6, T2.s + 4) * (1 - ramp(f, T2.e + 6, T2.e + 16))} />
						<Teleport f={f} at={GO - 24} pos={P('EGG', -5.0, 0, 0.5)} />
					</>
				) : (
					<>
						<At place="OFFICE">
							<Office3D f={f} throne={1} />
						</At>
						{wall.map((w, i) => (
							<Panel3D key={i} at={w.at} data={w.d} />
						))}
						<Console3D top={top} press={pressK(f, PRESS)} />
					</>
				)
			}
			overlay={<BlockWipe at={GO} color="#151C30" />}
		/>
	);
};
