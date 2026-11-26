import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Panel3D, panelAnchor, panelBox, type PanelAt } from '../three/props3d';
import { At, Desk3D, PLAZA, Plaza3D, plazaColliders, shiftBoxes } from '../three/sets3d';
import { FarCrowd } from '../three/city3d';
import { SHOTS } from '../three/shots/S04.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { CornerCard, Flash } from '../ui';
import { mem, pressContact, pressK, pressSpot, ramp, Scene3D, useScene3D } from './common3d';
import { lastChange, respawnAt, RespawnHud } from './kota';

/**
 * S04 — JANGAN DIKEMBALIKAN DULU. Town centre. The desk offers PULIHKAN KOTA and MODE PERMAINAN; the
 * panel above it faces the user (and the camera side). Penjaga wants to restore; Rexlox sells the fun;
 * petugas worries about work; the child asks to read the note first. Rexlox presses MODE before anyone
 * reads it (hand → button contact f966 → panel state → tower lights 100 → plaza tiles lift into platforms).
 * The note RESPAWN BERSAMA 100 is readable for the viewer; Rexlox has already turned to celebrate.
 */
export const PRESS = 966;
const CROWD: Figure[] = [
	{ x: -6.4, z: 2.4, yaw: 1.0, s: 9 },
	{ x: -7.6, z: 0.8, yaw: 1.2, s: 4 },
	{ x: -5.2, z: 3.8, yaw: 0.6, s: 11, act: 'cheer', from: 1000, to: 1120 },
	{ x: 5.8, z: 3.2, yaw: -0.9, s: 6 },
	{ x: 7.0, z: 1.6, yaw: -1.1, s: 2, act: 'cheer', from: 1010, to: 1110 },
	{ x: 4.6, z: 4.6, yaw: -0.5, s: 10 },
	{ x: -3.4, z: 5.2, yaw: 2.9, s: 0 },
	{ x: 1.8, z: 5.6, yaw: 3.0, s: 1 },
	{ x: -9.6, z: -3.0, act: 'walk', x2: -9.6, z2: 3, s: 12 },
	{ x: 10.2, z: -1.8, act: 'walk', x2: 10.2, z2: 4, s: 13 },
];
export const S04 = () => {
	const { sc, f, lines, L } = useScene3D();
	const J1 = L('PENJAGA_001');
	const R1 = L('REXLOX_001');
	const R2 = L('REXLOX_002');
	const T1 = L('PETUGAS_JALAN_001');
	const R3 = L('REXLOX_003');
	const K1 = L('PEMAIN_KECIL_001');
	const R4 = L('REXLOX_004');
	const J2 = L('PENJAGA_002');
	const R5 = L('REXLOX_005');
	const pz = (x: number) => X('PLAZA', x);
	const members: Member3D[] = [
		mem(
			'REXLOX',
			[
				[0, pz(0.2), 0.8],
				[R5.e - 2, pz(0.2), 0.8],
				[PRESS - 8, pz(-1.2), -1.4],
				[1040, pz(-1.2), -1.4],
				[1066, pz(-0.4), 0.2],
			],
			{
				gait: (fr) => (fr > R5.e - 4 && fr < PRESS ? 'run' : 'walk'),
				yaw: [
					[0, -0.7],
					[R1.s, -0.9],
					[R2.s + 40, 0.3],
					[T1.s, 0.9],
					[R3.s + 30, 0.0],
					[K1.s, -0.4],
					[R4.s, 0.2],
					[J2.s, -0.9],
					[PRESS - 10, Math.PI],
					[PRESS + 26, Math.PI],
					[PRESS + 44, 0.3],
					[1070, 0.1],
				],
				look: [
					[0, 'PENJAGA'],
					[R2.s + 30, null],
					[T1.s, 'PETUGAS_JALAN'],
					[R3.s + 40, null],
					[K1.s, 'PEMAIN_KECIL'],
					[R4.s + 20, null],
					[J2.s, 'PENJAGA'],
					[R5.e - 4, P('PLAZA', PLAZA.desk.x + 0.5, 1.0, PLAZA.desk.z)],
					[PRESS + 30, P('PLAZA', 0, 1.8, 6)],
				],
				acts: [
					{ from: R1.s - 4, to: R1.e + 4, clip: M.reflexStop },
					{ from: R2.s + 8, to: R2.e - 6, clip: M.explain('R') },
					{ from: R3.s + 4, to: R3.s + 90, clip: M.pointSide('R', -0.2) },
					{ from: R3.s + 96, to: R3.s + 170, clip: M.showInventory },
					{ from: R3.s + 180, to: R3.e, clip: M.shrug },
					{ from: R4.s, to: R4.e, clip: M.waveOff },
					{ from: R5.s, to: R5.e, clip: M.pleasedNod },
					{ from: PRESS - 26, to: PRESS + 18, clip: M.pressAt(26, 'R', 1.2) },
					{ from: PRESS + 46, to: 1130, clip: M.cheer },
				],
				face: [
					[0, { eyes: 'pleased', brows: 'up', mouth: 'smile' }],
					[R1.s, { eyes: 'wide', brows: 'up', mouth: 'open' }],
					[R2.s, { eyes: 'pleased', brows: 'up', mouth: 'smile' }],
					[T1.s + 20, { eyes: 'listen', brows: 'skeptic', mouth: 'closed' }],
					[R3.s, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
					[K1.s + 20, { eyes: 'smug', brows: 'neutral', mouth: 'firm' }],
					[R4.s, { eyes: 'smug', brows: 'up', mouth: 'smallSmile' }],
					[PRESS - 20, { eyes: 'focus', brows: 'up', mouth: 'smallSmile' }],
					[PRESS + 30, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
				],
			},
		),
		mem('PENJAGA', [[0, pz(-2.6), -0.9]], {
			yaw: [[0, 0.6], [PRESS - 20, 0.9], [PRESS + 10, 1.4]],
			look: [[0, 'REXLOX'], [J1.s, 'REXLOX'], [T1.s, 'PETUGAS_JALAN'], [R3.s + 20, 'REXLOX'], [PRESS - 14, P('PLAZA', PLAZA.desk.x, 1.4, PLAZA.desk.z)], [PRESS + 20, P('PLAZA', 7.6, 7.1, -6.2)]],
			acts: [
				{ from: J1.s + 8, to: J1.e, clip: M.pointSide('L', 0.0) },
				{ from: J2.s, to: J2.e, clip: M.firmBeat(30, 'R') },
				{ from: PRESS - 14, to: PRESS + 8, clip: M.reachAndStop },
			],
			face: [[0, { eyes: 'firm', brows: 'firm', mouth: 'firm' }], [PRESS, { eyes: 'wide', brows: 'worried', mouth: 'open' }], [PRESS + 30, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]],
		}),
		mem('PETUGAS_JALAN', [[0, pz(2.6), 0.2]], {
			yaw: [[0, -1.0]],
			look: [[0, 'REXLOX'], [PRESS + 40, P('PLAZA', 5.4, 2.0, 5.6)]],
			acts: [{ from: T1.s + 4, to: T1.e, clip: M.explain('L') }, { from: PRESS + 40, to: 1150, clip: M.lookAtFeet }],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]],
		}),
		mem('PEMAIN_KECIL', [[0, pz(-0.9), 2.2], [K1.s - 30, pz(-0.9), 2.2], [K1.s - 4, pz(-0.4), 0.0], [PRESS + 30, pz(-0.4), 0.0], [PRESS + 60, pz(-0.2), -0.8]], {
			yaw: [[0, -0.2], [K1.s - 4, -1.0], [PRESS + 60, Math.PI - 0.2]],
			look: [[0, 'REXLOX'], [K1.s - 30, P('PLAZA', PLAZA.desk.x, 2.3, PLAZA.desk.z - 0.6)], [K1.s + 30, 'REXLOX'], [PRESS + 50, P('PLAZA', PLAZA.desk.x, 2.0, PLAZA.desk.z - 0.6)]],
			acts: [{ from: K1.s, to: K1.e, clip: M.pointSide('R', 0.1) }, { from: PRESS + 70, to: 1150, clip: M.readLean }],
			face: [[0, { eyes: 'listen', brows: 'up', mouth: 'closed' }], [PRESS + 60, { eyes: 'focus', brows: 'worried', mouth: 'closed' }]],
		}),
		mem('PEDAGANG', [[0, pz(4.0), 1.8]], { yaw: [[0, -1.3]], look: [[0, 'REXLOX']], acts: [{ from: PRESS + 40, to: 1150, clip: M.cheer }] }),
	];
	const spot = pressSpot('S04-mode', members, lines, sc.start, 'REXLOX', PRESS, 'R');
	const desk = { x: spot[0] - 0.5, top: spot[1] - 0.1, z: spot[2] };
	const on = f >= PRESS;
	const panelAt: PanelAt = { pos: P('PLAZA', desk.x - X('PLAZA', 0), desk.top + 1.25, desk.z - 0.6), yaw: 0, w: 2.2 };
	const data: UIData = {
		title: 'PENGATURAN KOTA',
		tone: 'teal',
		blocks: [
			{ k: 'btn', text: 'PULIHKAN KOTA', tone: 'green' },
			{ k: 'btn', text: on ? 'MODE AKTIF' : 'MODE PERMAINAN', on, press: pressK(f, PRESS), tone: 'red' },
			{ k: 'note', text: 'RESPAWN BERSAMA: 100 UNTUK SELURUH KOTA', tone: 'gold' },
		],
		alert: on && f < PRESS + 90 ? 'MODE PERMAINAN AKTIF' : undefined,
	};
	const tower = respawnAt('S04', f);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={on ? 'play' : 'city'}
			background={on ? '#DDEBFF' : '#E8F3FF'}
			collide={(fr) => [...shiftBoxes('PLAZA', plazaColliders()), ...crowdBoxes(CROWD, fr, pz(0)), panelBox(panelAt, data)]}
			anchors={() => ({ panel: panelAnchor(panelAt) })}
			inserts={{ panel: { type: 'panel', data } }}
			checks={{ contacts: [pressContact('tekan-MODE', 'REXLOX', PRESS, spot, 'R')], ui: [{ frame: PRESS, state: 'MODE PERMAINAN AKTIF', contact: 'tekan-MODE' }], acting: { listeners: ['PENJAGA', 'PETUGAS_JALAN'] } }}
			world={() => (
				<>
					<At place="PLAZA">
						<Plaza3D f={f} tower={tower} towerFlash={lastChange('S04', f)} lift={on ? ramp(f, PRESS + 20, PRESS + 140) : 0} />
						<Crowd3D figures={CROWD} f={f} />
						<FarCrowd n={34} x0={-34} x1={34} z0={9} z1={16} f={f} seed={14} />
					</At>
					<Desk3D p={[desk.x, desk.top, desk.z]} pressMode={pressK(f, PRESS)} modeOn={on} />
					<Panel3D at={panelAt} data={data} stand={false} />
				</>
			)}
			overlay={
				<>
					<CornerCard text="PUSAT KOTA" from={6} to={90} color="#5EEAD4" side="L" />
					<Flash at={PRESS + 4} color="#FFE9A8" len={12} max={0.35} />
					<RespawnHud scene="S04" from={PRESS + 6} />
				</>
			}
		/>
	);
};
