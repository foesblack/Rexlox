import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { At, PLAY, Play3D, playColliders, shiftBoxes } from '../three/sets3d';
import { FarCrowd } from '../three/city3d';
import { SHOTS } from '../three/shots/S06.ts';
import type { Member3D } from '../three/performer';
import { mem, Scene3D, useScene3D } from './common3d';
import { FarFalls, fallsIn, lastChange, respawnAt, RespawnHud } from './kota';

/**
 * S06 — ANGKA BERKURANG. Citizens copy Rexlox's hops on the narrow pads; they jam at the start and miss
 * one by one (never in sync) — each one drops out of sight and reappears on the spawn pad, and each
 * return takes one off the tower. The child crosses by the safe bridge and links the two; Rexlox calls it a
 * score. Penjaga arrives to call him back; the road worker stops him going for "one more practice". The
 * ones who came back wait in the safe area. Later failures happen on far platforms of the city.
 */
const R = PLAY.laneR;
const GAPS = [-4.8, -2.1, 0.5, 3.1, 5.7];
const ALL = fallsIn('S06');
const NEAR = ALL.slice(0, 12);
const FAR = ALL.slice(12);
const FAIL_GAP = [-2.1, 0.5, -2.1, -2.1, 3.1, 0.5, -4.8, 0.5, 3.1, -2.1, 0.5, 3.1];
const WAIT: [number, number][] = [
	[-10.6, -0.8],
	[-11.4, 0.6],
	[-10.2, 2.6],
	[-11.8, 2.2],
	[-12.4, -0.4],
	[-10.8, 4.0],
	[-12.6, 3.6],
	[-9.8, -2.2],
	[-11.6, -2.4],
	[-13.2, 1.2],
	[-12.8, -1.8],
	[-13.4, 3.0],
];
/** The imitators (one per near failure): ready at the start, run, hop, miss, return to the spawn spot, wait. */
const IMIT: Figure[] = NEAR.map((t, i) => ({ x: -6.0 - (i % 3) * 0.7, z: R + ((i % 2) - 0.5) * 0.4, x2: FAIL_GAP[i], z2: R + ((i % 2) - 0.5) * 0.3, act: 'fall', from: t - 30, to: t, gaps: GAPS.filter((g) => g < FAIL_GAP[i]), sx: WAIT[i][0], sz: WAIT[i][1], yaw: Math.PI / 2, s: [0, 2, 3, 4, 9, 10, 1, 5, 12, 13, 15, 6][i] }));
const CROWD: Figure[] = [
	{ x: 13.0, z: 1.6, yaw: -1.6, s: 7 },
	{ x: 14.4, z: -1.0, yaw: -1.8, s: 8, act: 'cheer', from: 60, to: 220 },
	{ x: 12.2, z: 4.4, yaw: -2.4, s: 11 },
	{ x: 9.4, z: -6.4, act: 'walk', x2: 15, z2: -6.4, s: 14 },
];
const FAR_SPOTS: [number, number, number][] = [
	[22, 7, -24],
	[-26, 9, -28],
	[30, 10, -14],
	[-18, 6, -18],
];
export const S06 = () => {
	const { f, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const K1 = L('PEMAIN_KECIL_001');
	const R2 = L('REXLOX_002');
	const K2 = L('PEMAIN_KECIL_002');
	const J1 = L('PENJAGA_001');
	const R3 = L('REXLOX_003');
	const T1 = L('PETUGAS_JALAN_001');
	const pl = (x: number) => X('PLAY', x);
	const tense = f >= J1.s - 10;
	const members: Member3D[] = [
		mem('REXLOX', [[0, pl(6.8), R], [R3.s + 20, pl(6.8), R], [R3.s + 44, pl(6.3), R + 0.1]], {
			yaw: [
				[0, -1.4],
				[K1.s - 10, -0.6],
				[R2.s, -0.5],
				[J1.s - 6, 0.9],
				[R3.s + 10, -1.5],
				[T1.s, 2.6],
			],
			look: [
				[0, P('PLAY', -6.4, 1.6, R)],
				[260, P('PLAY', -2.1, 0, R)],
				[K1.s, 'PEMAIN_KECIL'],
				[K1.s + 70, P('PLAY', 12.6, 7.0, -9.5)],
				[R2.s + 10, 'PEMAIN_KECIL'],
				[J1.s, 'PENJAGA'],
				[R3.s + 30, P('PLAY', -2, 0.2, R)],
				[T1.s, 'PETUGAS_JALAN'],
			],
			acts: [
				{ from: R1.s, to: R1.s + 60, clip: M.callOver },
				{ from: R1.s + 64, to: R1.e, clip: M.explain('R') },
				{ from: 240, to: 300, clip: M.laugh },
				{ from: R2.s, to: R2.e, clip: M.shrug },
				{ from: K2.e - 10, to: K2.e + 40, clip: M.neckRub },
				{ from: R3.s, to: R3.e, clip: M.waveOff },
				{ from: T1.s + 4, to: T1.e + 30, clip: M.reflexStop },
			],
			face: [
				[0, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
				[K1.s + 40, { eyes: 'listen', brows: 'skeptic', mouth: 'closed' }],
				[R2.s, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
				[K2.s + 20, { eyes: 'open', brows: 'worried', mouth: 'firm' }],
				[J1.s + 30, { eyes: 'listen', brows: 'worried', mouth: 'firm' }],
				[R3.s, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
				[T1.s + 20, { eyes: 'wide', brows: 'worried', mouth: 'closed' }],
			],
		}),
		mem('PEMAIN_KECIL', [[0, pl(-7.4), 0.4], [200, pl(-7.4), 0.4], [222, pl(-5.6), PLAY.laneP], [330, pl(6.4), PLAY.laneP], [392, pl(5.5), 2.2]], {
			gait: (fr) => (fr >= 200 && fr < 392 ? 'run' : 'walk'),
			yaw: [[392, -1.2], [K1.s + 60, -0.4], [K2.s, 1.4]],
			look: [[0, P('PLAY', -2.1, 0, R)], [392, P('PLAY', 12.6, 7.0, -9.5)], [K1.s, 'REXLOX'], [K1.s + 50, P('PLAY', 12.6, 7.0, -9.5)], [R2.s, 'REXLOX'], [J1.s, 'PENJAGA'], [T1.s, 'PETUGAS_JALAN']],
			acts: [
				{ from: K1.s, to: K1.s + 60, clip: M.pointSide('L', -0.4) },
				{ from: K2.s, to: K2.e, clip: M.explain('R') },
			],
			face: [[0, { eyes: 'focus', brows: 'worried', mouth: 'closed' }], [K2.s, { eyes: 'listen', brows: 'skeptic', mouth: 'firm' }]],
		}),
		mem('PENJAGA', [[0, pl(17), 3.2], [640, pl(17), 3.2], [700, pl(9.0), 2.8]], {
			visible: (fr) => (fr >= 630 ? 1 : 0),
			yaw: [[700, -1.7]],
			look: [[640, 'REXLOX']],
			acts: [{ from: J1.s + 2, to: J1.e, clip: M.command }],
			face: [[640, { eyes: 'firm', brows: 'firm', mouth: 'firm' }]],
		}),
		mem('PETUGAS_JALAN', [[0, pl(-6.2), -2.8], [600, pl(-6.2), -2.8], [620, pl(-5.4), PLAY.laneP], [740, pl(6.6), PLAY.laneP], [790, pl(7.2), -1.0]], {
			yaw: [[790, -2.6], [T1.s, -2.8]],
			look: [[0, P('PLAY', -2.1, 0, R)], [790, 'REXLOX']],
			acts: [{ from: 380, to: 560, clip: M.protest }, { from: T1.s, to: T1.e + 10, clip: M.reflexStop }],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'firm' }], [T1.s, { eyes: 'firm', brows: 'firm', mouth: 'firm' }]],
		}),
	];
	const tower = respawnAt('S06', f);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={tense ? 'tense' : 'play'}
			background={tense ? '#D8C8BC' : '#DDEBFF'}
			collide={(fr) => [...shiftBoxes('PLAY', playColliders()), ...crowdBoxes(CROWD, fr, pl(0)), ...crowdBoxes(IMIT, fr, pl(0))]}
			checks={{ acting: { listeners: ['PEMAIN_KECIL'] } }}
			world={() => (
				<At place="PLAY">
					<Play3D f={f} tower={tower} towerFlash={lastChange('S06', f)} spawnFlash={NEAR} dull={tense ? 1 : 0} />
					<Crowd3D figures={IMIT} f={f} />
					<Crowd3D figures={CROWD} f={f} />
					<FarCrowd n={24} x0={-30} x1={30} z0={-22} z1={-14} f={f} seed={23} />
					<FarFalls f={f} events={FAR} spots={FAR_SPOTS} />
				</At>
			)}
			overlay={<RespawnHud scene="S06" />}
		/>
	);
};
