import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Panel3D, panelAnchor, panelBox, type PanelAt } from '../three/props3d';
import { At, Desk3D, PLAZA, Plaza3D, plazaColliders, shiftBoxes } from '../three/sets3d';
import { FarCrowd } from '../three/city3d';
import { SHOTS } from '../three/shots/S07.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { mem, Scene3D, useScene3D } from './common3d';
import { FarFalls, fallsIn, lastChange, respawnAt, RespawnHud } from './kota';

/**
 * S07 — KESEMPATAN SEMUA ORANG. Town centre, at the same desk + panel as S04. Penjaga explains on the world
 * panel: one shared supply; when it runs out the fallen wait in the waiting room until the city is restored;
 * restoring needs the three switches spread over the centre lanes (diagram on the panel, he points at each
 * lane, Rexlox's eyes follow). Behind them the tower keeps dropping — far platforms of the city where people
 * keep failing. Rexlox wants to go without a plan; the driver's call comes in on the panel (bus stuck on the
 * moving flyover); Rexlox runs — he is the closest.
 */
const CALL = 896;
const RUN = 1074;
const D = PLAZA.desk;
const CROWD: Figure[] = [
	{ x: -6.8, z: 2.2, yaw: 1.0, s: 9 },
	{ x: -7.8, z: 0.4, yaw: 1.2, s: 4 },
	{ x: 6.2, z: 3.0, yaw: -0.9, s: 6 },
	{ x: 7.2, z: 1.2, yaw: -1.1, s: 2 },
	{ x: -3.6, z: 5.0, yaw: 2.9, s: 0 },
	{ x: 1.6, z: 5.4, yaw: 3.0, s: 1 },
	{ x: 4.8, z: 4.8, yaw: -0.4, s: 10 },
];
const FAR_SPOTS: [number, number, number][] = [
	[-18, 9, -24],
	[16, 10, -26],
	[26, 8, -20],
	[-28, 11, -30],
	[6, 12, -34],
	[-8, 8, -28],
];
export const S07 = () => {
	const { f, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const J1 = L('PENJAGA_001');
	const R2 = L('REXLOX_002');
	const J2 = L('PENJAGA_002');
	const R3 = L('REXLOX_003');
	const J3 = L('PENJAGA_003');
	const R4 = L('REXLOX_004');
	const J4 = L('PENJAGA_004');
	const R5 = L('REXLOX_005');
	const pz = (x: number) => X('PLAZA', x);
	const panelAt: PanelAt = { pos: P('PLAZA', D.x, D.top + 1.35, D.z - 0.6), yaw: 0, w: 2.6 };
	const stage = f < J2.s ? 0 : f < J3.s ? 1 : 2;
	const data: UIData =
		f >= CALL
			? { title: 'PANGGILAN MASUK', tone: 'red', blocks: [{ k: 'stat', label: 'DARI', value: 'BUS KOTA 12', tone: 'gold' }, { k: 'note', text: 'JALAN LAYANG BERGERAK', tone: 'red' }], alert: 'DARURAT' }
			: {
					title: 'RESPAWN BERSAMA',
					tone: 'gold',
					blocks: [
						{ k: 'stat', label: 'PERSEDIAAN KOTA', value: String(respawnAt('S07', f) ?? ''), tone: 'gold' },
						...(stage >= 1 ? [{ k: 'note' as const, text: 'HABIS → TUNGGU DI RUANG TUNGGU', tone: 'red' as const }] : []),
						...(stage >= 2
							? [{ k: 'rows' as const, rows: [['JALUR A', 'SAKELAR', 'red'], ['JALUR B', 'SAKELAR', 'blue'], ['JALUR C', 'SAKELAR', 'green']] as [string, string, 'red' | 'blue' | 'green'][] }, { k: 'note' as const, text: 'PULIHKAN: TAHAN TIGA SAKELAR', tone: 'teal' as const }]
							: []),
					],
				};
	const members: Member3D[] = [
		mem('REXLOX', [[0, pz(1.6), -0.6], [RUN, pz(1.6), -0.6], [RUN + 60, pz(10), 3.4]], {
			gait: (fr) => (fr >= RUN ? 'run' : 'walk'),
			yaw: [
				[0, -1.3],
				[J3.s + 20, -1.0],
				[R4.s, 0.6],
				[CALL + 6, -1.2],
				[R5.s, 0.9],
			],
			look: [
				[0, P('PLAZA', 7.6, 7.1, -6.2)],
				[R1.e, 'PENJAGA'],
				[R2.s, P('PLAZA', 7.6, 7.1, -6.2)],
				[R2.e, 'PENJAGA'],
				[J3.s + 30, P('PLAZA', D.x, D.top + 1.6, D.z - 0.6)],
				[J3.s + 50, P('PLAZA', -8, 1.8, -12)],
				[J3.s + 80, P('PLAZA', 0, 1.8, -14)],
				[J3.s + 110, P('PLAZA', 8, 1.8, -12)],
				[R4.s, P('PLAZA', 10, 1.8, 4)],
				[J4.s, 'PENJAGA'],
				[CALL + 4, P('PLAZA', D.x, D.top + 1.4, D.z - 0.6)],
				[R5.s, P('PLAZA', 10, 1.8, 4)],
			],
			acts: [
				{ from: R1.s - 4, to: R1.e + 10, clip: M.reactBeat },
				{ from: R2.s, to: R2.e, clip: M.pointSide('R', -0.6) },
				{ from: R3.s, to: R3.e, clip: M.protest },
				{ from: R4.s, to: R4.e, clip: M.pointSide('L', -0.2) },
				{ from: R5.s, to: R5.e, clip: M.firmBeat(20, 'R') },
			],
			face: [
				[0, { eyes: 'wide', brows: 'up', mouth: 'closed' }],
				[R2.s, { eyes: 'open', brows: 'worried', mouth: 'firm' }],
				[J2.s + 60, { eyes: 'wide', brows: 'worried', mouth: 'closed' }],
				[R3.s, { eyes: 'firm', brows: 'worried', mouth: 'open' }],
				[J3.e, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
				[CALL + 8, { eyes: 'wide', brows: 'worried', mouth: 'open' }],
				[R5.s, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
			],
		}),
		mem('PENJAGA', [[0, pz(D.x + 1.1), D.z + 1.0]], {
			yaw: [[0, 1.1], [J3.s + 20, 0.3], [J3.e, 1.1], [CALL + 4, -0.4]],
			look: [
				[0, 'REXLOX'],
				[J1.s + 30, P('PLAZA', D.x, D.top + 1.6, D.z - 0.6)],
				[J1.s + 60, 'REXLOX'],
				[J2.s + 40, P('PLAZA', D.x, D.top + 1.2, D.z - 0.6)],
				[J2.s + 90, 'REXLOX'],
				[J3.s + 30, P('PLAZA', -8, 1.8, -12)],
				[J3.s + 60, P('PLAZA', 0, 1.8, -14)],
				[J3.s + 90, P('PLAZA', 8, 1.8, -12)],
				[J3.e, 'REXLOX'],
				[CALL, P('PLAZA', D.x, D.top + 1.4, D.z - 0.6)],
			],
			acts: [
				{ from: J1.s + 20, to: J1.s + 80, clip: M.pointSide('R', 0.4) },
				{ from: J2.s + 30, to: J2.e - 10, clip: M.explain('L') },
				{ from: J3.s + 24, to: J3.s + 54, clip: M.pointSide('R', 0.9) },
				{ from: J3.s + 54, to: J3.s + 84, clip: M.point('R', 0.1) },
				{ from: J3.s + 84, to: J3.e, clip: M.pointSide('L', 0.9) },
				{ from: J4.s, to: J4.e + 10, clip: M.reflexStop },
			],
			face: [[0, { eyes: 'firm', brows: 'firm', mouth: 'firm' }], [CALL, { eyes: 'wide', brows: 'worried', mouth: 'firm' }]],
		}),
		mem('PEMAIN_KECIL', [[0, pz(2.8), 0.9]], {
			yaw: [[0, -0.9]],
			look: [[0, P('PLAZA', D.x, D.top + 1.4, D.z - 0.6)], [R2.s, 'REXLOX'], [J2.s, 'PENJAGA'], [J3.s + 40, P('PLAZA', D.x, D.top + 1.2, D.z - 0.6)], [CALL, P('PLAZA', D.x, D.top + 1.4, D.z - 0.6)], [RUN, 'REXLOX']],
			acts: [{ from: J3.s + 30, to: J3.e + 40, clip: M.readLean }],
			face: [[0, { eyes: 'focus', brows: 'worried', mouth: 'closed' }]],
		}),
		mem('PETUGAS_JALAN', [[0, pz(3.6), -0.8]], {
			yaw: [[0, -1.3]],
			look: [[0, 'PENJAGA'], [R3.s, 'REXLOX'], [CALL, P('PLAZA', D.x, D.top + 1.4, D.z - 0.6)], [RUN, 'REXLOX']],
			acts: [{ from: RUN, to: RUN + 40, clip: M.callOver }],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]],
		}),
	];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="tense"
			background="#D8C8BC"
			collide={(fr) => [...shiftBoxes('PLAZA', plazaColliders()), ...crowdBoxes(CROWD, fr, pz(0)), panelBox(panelAt, data)]}
			anchors={() => ({ panel: panelAnchor(panelAt) })}
			inserts={{ panel: { type: 'panel', data } }}
			checks={{ acting: { listeners: ['REXLOX', 'PEMAIN_KECIL'] } }}
			world={() => (
				<>
					<At place="PLAZA">
						<Plaza3D f={f} tower={respawnAt('S07', f)} towerFlash={lastChange('S07', f)} lift={1} />
						<Crowd3D figures={CROWD} f={f} />
						<FarCrowd n={30} x0={-34} x1={34} z0={9} z1={16} f={f} seed={17} />
						<FarFalls f={f} events={fallsIn('S07')} spots={FAR_SPOTS} />
					</At>
					<Desk3D p={P('PLAZA', D.x, D.top, D.z)} modeOn />
					<Panel3D at={panelAt} data={data} />
				</>
			)}
			overlay={<RespawnHud scene="S07" />}
		/>
	);
};
