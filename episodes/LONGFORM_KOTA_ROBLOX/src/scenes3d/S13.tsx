import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Console3D, consoleBox, Panel3D, panelAnchor, panelBox, type PanelAt } from '../three/props3d';
import { At, Overpass3D, overpassColliders, ROUTES, Routes3D, routesColliders, shiftBoxes } from '../three/sets3d';
import { Bus3D, FarCrowd } from '../three/city3d';
import { SHOTS } from '../three/shots/S13.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { Flash } from '../ui';
import { mem, pressContact, pressK, pressSpot, ramp, Scene3D, useScene3D } from './common3d';
import { gripW, HOLD } from './routes';
import { RespawnHud } from './kota';

/**
 * S13 — PILIHAN TERAKHIR. Behind the centre door: the recovery console and its confirmation panel (city back
 * to normal). Rexlox hesitates — he still loves the game world; on the radio Penjaga asks; through the door
 * he sees the three still holding the switches and the broken roads. He admits it, thanks them, presses
 * PULIHKAN (contact f630) — the counter (still 1) and the game UI disappear, the recovery wave runs, the
 * holders can let go, the bus stands on the road again, nobody is missing.
 */
export const PRESS = 630;
const WAVE = [640, 760] as const;
const AWAY = [744, 822] as const;
const C = ROUTES.mid.console;
const CROWD: Figure[] = [
	{ x: -2.4, z: 6.4, yaw: Math.PI, s: 9, act: 'cheer', from: 700, to: 900 },
	{ x: 2.6, z: 6.8, yaw: Math.PI, s: 4, act: 'cheer', from: 710, to: 880 },
	{ x: -6.0, z: 5.4, yaw: 2.6, s: 12 },
	{ x: 6.2, z: 5.6, yaw: -2.6, s: 13, act: 'cheer', from: 720, to: 900 },
];
const BACK: Figure[] = [
	{ x: -8.4, z: 1.6, y: 5, yaw: 1.4, s: 8, act: 'cheer', from: AWAY[0], to: AWAY[1] },
	{ x: -9.4, z: -1.2, y: 5, yaw: 1.2, s: 10, act: 'cheer', from: AWAY[0] + 6, to: AWAY[1] },
	{ x: -11.2, z: 0.6, y: 5, yaw: 1.5, s: 5 },
	{ x: -1, z: 8.6, yaw: 2.8, s: 0, act: 'cheer', from: AWAY[0], to: AWAY[1] },
	{ x: 2.6, z: 8.2, yaw: 3.0, s: 7 },
	{ x: 5.4, z: 9.4, yaw: -2.9, s: 11, act: 'cheer', from: AWAY[0] + 10, to: AWAY[1] },
	{ x: 8.8, z: 6.4, act: 'enter', from: AWAY[0], x2: 6.4, z2: 4.6, s: 3 },
];
export const S13 = () => {
	const { sc, f, lines, L } = useScene3D();
	const J1 = L('PENJAGA_001');
	const R1 = L('REXLOX_001');
	const R2 = L('REXLOX_002');
	const R3 = L('REXLOX_003');
	const rt = (x: number) => X('ROUTES', x);
	const away = f >= AWAY[0] && f < AWAY[1];
	const released = f >= WAVE[0] + 30;
	const holdUntil = WAVE[0] + 30;
	const members: Member3D[] = [
		mem('REXLOX', [[0, rt(2.0), -12.6], [40, rt(2.3), -13.55], [800, rt(2.3), -13.55], [860, rt(2.0), -10.4]], {
			yaw: [[40, Math.PI / 2], [R1.s - 20, 0.9], [R2.s + 60, 0.2], [R3.s - 10, Math.PI / 2], [PRESS + 60, 0.5]],
			look: [
				[0, P('ROUTES', C[0], 2.2, C[2])],
				[100, P('ROUTES', C[0] + 0.3, 2.3, C[2])],
				[J1.s + 10, null],
				[R1.s - 20, P('ROUTES', -3.6, 3.2, -7.3)],
				[R1.s + 40, P('ROUTES', -8.7, 1.6, -6.7)],
				[R2.s + 20, P('ROUTES', 8.7, 1.6, -8.7)],
				[R2.s + 80, P('ROUTES', 2, 0.6, -6.5)],
				[R3.s - 10, P('ROUTES', C[0] + 0.3, 2.3, C[2])],
				[PRESS - 24, P('ROUTES', C[0], 1.2, C[2] + 0.6)],
				[PRESS + 30, P('ROUTES', 2, 4, 2)],
			],
			acts: [
				{ from: 60, to: 140, clip: M.reachAndStop },
				{ from: R1.s + 10, to: R1.e, clip: M.neckRub },
				{ from: R2.s + 20, to: R2.e - 10, clip: M.shame },
				{ from: R3.s, to: R3.e, clip: M.pleasedNod },
				{ from: PRESS - 26, to: PRESS + 18, clip: M.pressAt(26, 'R', 1.25) },
				{ from: WAVE[0] + 40, to: 900, clip: M.cheerHold },
			],
			face: [
				[0, { eyes: 'focus', brows: 'worried', mouth: 'closed' }],
				[100, { eyes: 'listen', brows: 'worried', mouth: 'smallSmile' }],
				[R1.s, { eyes: 'open', brows: 'worried', mouth: 'smallSmile' }],
				[R2.s, { eyes: 'listen', brows: 'worried', mouth: 'closed' }],
				[R3.s, { eyes: 'open', brows: 'neutral', mouth: 'smallSmile' }],
				[PRESS + 10, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
			],
		}),
		mem('PENJAGA', [[0, rt(0.4), 4.6]], {
			yaw: [[0, Math.PI - 0.2]],
			look: [[0, P('ROUTES', 2, 2, -11)], [WAVE[0], P('ROUTES', 0, 6, -20)]],
			acts: [{ from: J1.s - 10, to: J1.e + 20, clip: M.holdPhone }, { from: WAVE[0] + 20, to: 900, clip: M.cheer }],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'firm' }], [WAVE[0] + 10, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
		mem('PEMAIN_KECIL', [[0, rt(HOLD.C[0]), HOLD.C[1], 2.0], [holdUntil + 20, rt(HOLD.C[0]), HOLD.C[1], 2.0], [holdUntil + 50, rt(HOLD.C[0]), HOLD.C[1] + 0.8, 2.0]], {
			yaw: [[0, Math.PI], [holdUntil + 50, 0.4]],
			look: [[0, P('ROUTES', 2, 2.0, -11)], [WAVE[0], P('ROUTES', 0, 6, -20)]],
			acts: [{ from: -10, to: holdUntil, clip: M.holdLever('R', 1.95) }, { from: holdUntil + 10, to: 900, clip: M.cheer }],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [WAVE[0], { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
		mem('PETUGAS_JALAN', [[0, rt(HOLD.A[0]), HOLD.A[1]]], {
			yaw: [[0, Math.PI], [holdUntil + 20, 0.6]],
			look: [[0, P('ROUTES', 2, 2.0, -11)], [WAVE[0], P('ROUTES', 0, 6, -20)]],
			acts: [{ from: -10, to: holdUntil, clip: M.holdLever('R', 1.39) }, { from: holdUntil + 10, to: 900, clip: M.cheer }],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [WAVE[0], { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
		mem('PENGEMUDI_BUS', [[0, rt(HOLD.B[0]), HOLD.B[1]]], {
			yaw: [[0, Math.PI], [holdUntil + 20, -0.6]],
			look: [[0, P('ROUTES', 2, 2.0, -11)], [WAVE[0], P('ROUTES', 0, 6, -20)]],
			acts: [{ from: -10, to: holdUntil, clip: M.holdLever('R', 1.39) }, { from: holdUntil + 10, to: 900, clip: M.cheer }],
			face: [[0, { eyes: 'focus', brows: 'worried', mouth: 'firm' }], [WAVE[0], { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }]],
		}),
	];
	const spot = pressSpot('S13-pulihkan', members, lines, sc.start, 'REXLOX', PRESS, 'R');
	const on = f >= PRESS;
	const panelAt: PanelAt = { pos: P('ROUTES', C[0] + 0.35, 2.35, C[2]), yaw: -Math.PI / 2, w: 1.9 };
	const data: UIData = on
		? { title: 'PEMULIHAN', tone: 'green', blocks: [{ k: 'bar', label: 'KOTA KEMBALI', v: ramp(f, WAVE[0], WAVE[1]), tone: 'green' }, { k: 'note', text: 'SEMUA WARGA KEMBALI', tone: 'teal' }] }
		: { title: 'PULIHKAN KOTA?', tone: 'gold', blocks: [{ k: 'note', text: 'KOTA KEMBALI NORMAL · MODE PERMAINAN BERAKHIR', tone: 'gold' }, { k: 'btn', text: 'PULIHKAN', press: pressK(f, PRESS), tone: 'green' }] };
	const levers = released ? [1 - ramp(f, holdUntil, holdUntil + 20), 1 - ramp(f, holdUntil, holdUntil + 20), 1 - ramp(f, holdUntil, holdUntil + 20)] : [1, 1, 1];
	const restore = ramp(f, WAVE[0], WAVE[1]);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={on ? 'restore' : 'dusk'}
			background={on ? '#FFF0DC' : '#E2C8B0'}
			collide={(fr) => (fr >= AWAY[0] && fr < AWAY[1] ? [...shiftBoxes('OVERPASS', overpassColliders(0)), ...crowdBoxes(BACK, fr, X('OVERPASS', 0))] : [...shiftBoxes('ROUTES', routesColliders()), ...crowdBoxes(CROWD, fr, rt(0)), panelBox(panelAt, data), consoleBox(spot)])}
			anchors={() => ({ panel: panelAnchor(panelAt) })}
			inserts={{ panel: { type: 'panel', data } }}
			checks={{
				contacts: [pressContact('tekan-PULIHKAN', 'REXLOX', PRESS, spot, 'R'), { id: 'C-ditahan-sampai-pemulihan', who: 'PEMAIN_KECIL', part: 'handR', frame: PRESS, target: () => gripW('C'), tol: 0.25 }],
				ui: [{ frame: PRESS, state: 'PEMULIHAN', contact: 'tekan-PULIHKAN' }],
			}}
			world={() =>
				away ? (
					<At place="OVERPASS">
						<Overpass3D f={f} shift={0} tilt={0} gantry={null} />
						<Bus3D p={[-2, 0, 3.0]} yaw={0} f={f} door={0.9} heads={4} />
						<Crowd3D figures={BACK} f={f} />
						<FarCrowd n={30} x0={-40} x1={40} z0={14} z1={22} f={f} seed={8} />
					</At>
				) : (
					<>
						<At place="ROUTES">
							<Routes3D f={f} bridgeA={1} levers={levers} lamps={on ? [1 - restore, 1 - restore, 1 - restore] : [1, 1, 1]} door={1} spare={2} gapFill={2} seatY={1 - restore} restore={restore} />
							<Crowd3D figures={CROWD} f={f} />
							<FarCrowd n={26} x0={-34} x1={34} z0={-26} z1={-18} f={f} seed={31} />
						</At>
						<Console3D top={spot} press={pressK(f, PRESS)} c="#3FBF4F" yaw={Math.PI / 2} />
						<Panel3D at={panelAt} data={data} />
					</>
				)
			}
			overlay={
				<>
					<RespawnHud scene="S13" />
					<Flash at={WAVE[0] + 6} color="#FFF4DC" len={22} max={0.55} />
				</>
			}
		/>
	);
};
