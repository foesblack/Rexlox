import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Panel3D, panelAnchor, panelBox, type PanelAt } from '../three/props3d';
import { At, Overpass3D, overpassColliders, shiftBoxes } from '../three/sets3d';
import { Bus3D, FarCrowd } from '../three/city3d';
import { SHOTS } from '../three/shots/S09.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { mem, ramp, Scene3D, useScene3D } from './common3d';
import { busPose, shiftAt, tiltAt } from './overpass';
import { respawnAt, RespawnHud } from './kota';

/**
 * S09 — KAMU BILANG BISA DIULANG. The safe deck after the rescue (the empty bus lies on the closed road
 * below, the segment hangs tilted). The passenger who believed him; Rexlox avoids her eyes, then lifts his
 * head to admit it. Penjaga arrives with the route map: three paths, all broken. Rexlox still wants to go
 * alone; the child: the switches must be held at the same time. "I can't do it alone." The road worker:
 * explain what you know, we split the work. The camera holds still more than anywhere else.
 */
const F8 = 2555;
const ARRIVE = 396;
const CROWD: Figure[] = [
	{ x: -11.4, z: 1.8, y: 5, yaw: 1.3, s: 8 },
	{ x: -12.6, z: -0.6, y: 5, yaw: 1.4, s: 10 },
	{ x: -10.8, z: -1.9, y: 5, yaw: 1.1, s: 5, act: 'bend' },
	{ x: -13.8, z: 1.0, y: 5, yaw: 1.5, s: 11 },
	{ x: -14.6, z: -1.4, y: 5, yaw: 1.2, s: 0 },
	{ x: -12.0, z: 2.2, y: 5, yaw: 1.0, s: 7 },
	{ x: -16.2, z: 0.4, y: 5, yaw: 1.4, s: 3 },
];
export const S09 = () => {
	const { f, L } = useScene3D();
	const W1 = L('WARGA_PENUMPANG_001');
	const R1 = L('REXLOX_001');
	const W2 = L('WARGA_PENUMPANG_002');
	const J1 = L('PENJAGA_001');
	const R2 = L('REXLOX_002');
	const K1 = L('PEMAIN_KECIL_001');
	const R3 = L('REXLOX_003');
	const T1 = L('PETUGAS_JALAN_001');
	const ov = (x: number) => X('OVERPASS', x);
	const dz = 5;
	const bus = busPose(F8);
	const mapAt: PanelAt = { pos: P('OVERPASS', -8.4, dz + 2.1, -0.6), yaw: 0.35, w: 2.0 };
	const map: UIData = { title: 'JALUR KE SAKELAR', tone: 'gold', blocks: [{ k: 'rows', rows: [['JALUR A', 'PUTUS', 'red'], ['JALUR B', 'PUTUS', 'blue'], ['JALUR C', 'PUTUS', 'green']] }, { k: 'note', text: 'TIGA SAKELAR DITAHAN BERSAMAAN', tone: 'teal' }] };
	const members: Member3D[] = [
		mem('REXLOX', [[0, ov(-7.2), 0.8, dz], [R2.s + 20, ov(-7.2), 0.8, dz], [R2.s + 44, ov(-6.2), 0.6, dz], [K1.s + 20, ov(-6.2), 0.6, dz], [K1.s + 44, ov(-7.0), 0.8, dz]], {
			yaw: [
				[0, -1.2],
				[W1.s + 20, -0.6],
				[R1.s + 30, -1.3],
				[J1.s, -2.0],
				[R2.s + 30, 1.3],
				[K1.s + 10, -0.8],
				[R3.s, -1.0],
				[T1.s, 0.3],
			],
			look: [
				[0, 'WARGA_PENUMPANG'],
				[W1.s + 30, P('OVERPASS', -7.6, 4.8, 2.4)],
				[R1.s + 40, 'WARGA_PENUMPANG'],
				[W2.e + 10, P('OVERPASS', 6, 0.4, 0)],
				[J1.s, 'PENJAGA'],
				[J1.s + 60, P('OVERPASS', -8.4, dz + 2.1, -0.6)],
				[R2.s + 30, P('OVERPASS', 2, 6, 0)],
				[K1.s, 'PEMAIN_KECIL'],
				[R3.s + 20, 'WARGA_PENUMPANG'],
				[T1.s, 'PETUGAS_JALAN'],
			],
			acts: [
				{ from: W1.s + 20, to: R1.s + 10, clip: M.shame },
				{ from: R1.s + 20, to: R1.e, clip: M.neckRub },
				{ from: W2.s, to: W2.e + 40, clip: M.shame },
				{ from: R2.s, to: R2.e, clip: M.firmBeat(30, 'R') },
				{ from: K1.e, to: R3.s, clip: M.thinking },
				{ from: R3.s, to: R3.e + 10, clip: M.slump },
			],
			face: [
				[0, { eyes: 'listen', brows: 'worried', mouth: 'closed' }],
				[W1.s + 30, { eyes: 'listen', brows: 'worried', mouth: 'firm' }],
				[R1.s, { eyes: 'open', brows: 'worried', mouth: 'closed' }],
				[R2.s, { eyes: 'firm', brows: 'focus', mouth: 'firm' }],
				[K1.s + 30, { eyes: 'open', brows: 'worried', mouth: 'closed' }],
				[R3.s, { eyes: 'listen', brows: 'worried', mouth: 'closed' }],
				[T1.s + 40, { eyes: 'open', brows: 'neutral', mouth: 'smallSmile' }],
			],
		}),
		mem('WARGA_PENUMPANG', [[0, ov(-9.4), 0.9, dz]], {
			yaw: [[0, 1.3]],
			look: [[0, 'REXLOX'], [W2.e + 30, P('OVERPASS', 6, 0.4, 0)], [J1.s, 'PENJAGA'], [R3.s, 'REXLOX']],
			acts: [{ from: W1.s + 6, to: W1.e, clip: M.explain('L') }, { from: W2.s, to: W2.e + 10, clip: M.slump }],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'firm' }], [W2.s, { eyes: 'listen', brows: 'worried', mouth: 'closed' }]],
		}),
		mem('PENGEMUDI_BUS', [[0, ov(-10.6), -0.8, dz]], { yaw: [[0, 1.2]], look: [[0, 'REXLOX'], [W2.e, P('OVERPASS', 6, 0.4, 0)], [J1.s, 'PENJAGA']], face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'closed' }]] }),
		mem('PENJAGA', [[0, ov(-22), -0.6, dz], [ARRIVE - 120, ov(-22), -0.6, dz], [ARRIVE, ov(-9.2), -1.4, dz]], {
			yaw: [[ARRIVE, 0.8]],
			look: [[ARRIVE - 100, 'REXLOX'], [J1.s + 40, P('OVERPASS', -8.4, dz + 2.1, -0.6)], [J1.s + 100, 'REXLOX']],
			acts: [{ from: J1.s + 30, to: J1.e - 10, clip: M.pointSide('L', -0.3) }],
			face: [[0, { eyes: 'firm', brows: 'firm', mouth: 'firm' }]],
		}),
		mem('PEMAIN_KECIL', [[0, ov(-5.6), 2.0, dz]], {
			yaw: [[0, -1.6], [K1.s - 10, -1.0]],
			look: [[0, 'REXLOX'], [J1.s + 40, P('OVERPASS', -8.4, dz + 2.1, -0.6)], [K1.s, 'REXLOX']],
			acts: [{ from: K1.s + 4, to: K1.e, clip: M.explain('R') }],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [K1.s, { eyes: 'focus', brows: 'focus', mouth: 'firm' }]],
		}),
		mem('PETUGAS_JALAN', [[0, ov(-5.4), -1.0, dz]], {
			yaw: [[0, -1.8], [T1.s - 10, -1.4]],
			look: [[0, 'REXLOX'], [J1.s, 'PENJAGA'], [R3.s, 'REXLOX']],
			acts: [{ from: T1.s + 6, to: T1.e - 6, clip: M.explain('L') }],
			face: [[0, { eyes: 'listen', brows: 'neutral', mouth: 'closed' }], [T1.s + 40, { eyes: 'pleased', brows: 'neutral', mouth: 'smallSmile' }]],
		}),
	];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="tense"
			background="#D8C8BC"
			collide={(fr) => [...shiftBoxes('OVERPASS', overpassColliders(shiftAt(F8))), ...crowdBoxes(CROWD, fr, ov(0)), ...(fr >= J1.s ? [panelBox(mapAt, map)] : [])]}
			anchors={() => ({ map: panelAnchor(mapAt) })}
			inserts={{ map: { type: 'panel', data: map } }}
			checks={{ acting: { listeners: ['REXLOX', 'WARGA_PENUMPANG'] } }}
			world={() => (
				<>
					<At place="OVERPASS">
						<Overpass3D f={f} shift={shiftAt(F8)} tilt={tiltAt(F8)} gantry={respawnAt('S09', f)} />
						<Bus3D p={[bus.x, 0, 0]} pitch={0} f={f} />
						<Crowd3D figures={CROWD} f={f} />
						<FarCrowd n={24} x0={-40} x1={40} z0={14} z1={22} f={f} seed={9} />
					</At>
					<Panel3D at={mapAt} data={map} show={ramp(f, J1.s + 20, J1.s + 36)} />
				</>
			)}
			overlay={<RespawnHud scene="S09" />}
		/>
	);
};
