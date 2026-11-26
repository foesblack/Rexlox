import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Chest3D, Console3D, consoleBox, GiftRain, Panel3D, panelAnchor, panelBox, type PanelAt } from '../three/props3d';
import { At, eventColliders, EventArena3D, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S01.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { CornerCard, FictionLabel, Flash } from '../ui';
import { count, mem, pressContact, pressK, pressSpot, ramp, Scene3D, useScene3D } from './common3d';

/**
 * S01 — SEMUA MEMANGGIL NAMAMU. Beats: pride → three demands from three directions (eyes lead, head,
 * then body) → overwhelmed → the one big button (contact @592) → gifts, cheers, relief → the number turns.
 */
const PRESS = 592;
const STAGE = 0.64;
export const CROWD1: Figure[] = [
	{ x: -5.6, z: 1.6, yaw: 2.7, act: 'cheer', from: 612, to: 900 },
	{ x: -4.3, z: 2.9, yaw: 2.9, act: 'cheer', from: 618, to: 940 },
	{ x: 4.6, z: 1.9, yaw: -2.7, act: 'cheer', from: 609, to: 930 },
	{ x: 5.9, z: 2.9, yaw: -2.6, act: 'cheer', from: 622, to: 880 },
	{ x: -2.4, z: 3.5, yaw: 3.0, act: 'cheer', from: 615, to: 960 },
	{ x: 2.5, z: 3.6, yaw: -3.0, act: 'cheer', from: 611, to: 920 },
	{ x: -1.0, z: 5.6, yaw: 3.1, act: 'cheer', from: 620, to: 960 },
	{ x: 1.1, z: 5.4, yaw: 3.1, act: 'cheer', from: 613, to: 955 },
	{ x: -7.4, z: 3.4, yaw: 2.3, act: 'leave', from: 880, x2: -9.6, z2: 13 },
	{ x: 7.4, z: 3.8, yaw: -2.3, act: 'leave', from: 905, x2: 9.4, z2: 14 },
	{ x: 0.0, z: 7.4, yaw: 3.1, act: 'leave', from: 930, x2: 0, z2: 16 },
	{ x: -8.8, z: -1.5, act: 'walk', x2: -8.8, z2: 6 },
	{ x: 9.0, z: 0.5, act: 'walk', x2: 8.8, z2: 7.5 },
];
export const S01 = () => {
	const { sc, f, lines, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const T1 = L('PEMAIN_TELUR_001');
	const K1 = L('PEMAIN_KEBUN_001');
	const B1 = L('PEMAIN_BRAINROT_001');
	const R2 = L('REXLOX_002');
	const R3 = L('REXLOX_003');
	const N1 = L('NARATOR_001');
	const p1: PanelAt = { pos: P('EVENT', -2.7, 2.85, -3.5), yaw: 0.42, w: 1.9 };
	const p2: PanelAt = { pos: P('EVENT', 0, 4.35, -4.7), yaw: 0, w: 2.0 };
	const p3: PanelAt = { pos: P('EVENT', 2.7, 2.85, -3.5), yaw: -0.42, w: 1.9 };
	const clock = (from: number) => `00:${String(Math.max(0, from - Math.floor(f / 30))).padStart(2, '0')}`;
	const blink = Math.floor(f / 8) % 2 === 0;
	const d1: UIData = { title: 'STEAL AN EGG', tone: 'egg', blocks: [{ k: 'big', text: clock(24), px: 190 }, { k: 'note', text: 'ACARA TELUR' }], alert: f >= T1.s - 8 && f < PRESS ? '24 PESAN BARU' : undefined };
	const d2: UIData = { title: 'GROW A GARDEN', tone: f >= K1.s - 4 && f < K1.e + 20 && blink ? 'red' : 'garden', blocks: [{ k: 'big', text: clock(26), px: 190 }, { k: 'note', text: 'UPDATE KEBUN' }] };
	const d3: UIData = { title: 'STEAL A BRAINROT', tone: f >= B1.s - 14 ? 'red' : 'event', blocks: [{ k: 'big', text: clock(25), px: 190 }, { k: 'note', text: 'ADMIN ABUSE' }] };
	const members: Member3D[] = [
		mem('REXLOX', [[0, X('EVENT', 0), -2.4, STAGE]], {
			yaw: [
				[0, 0.15],
				[T1.s + 12, 0.1],
				[T1.s + 30, -0.55],
				[K1.s + 10, -0.45],
				[K1.s + 26, 0.1],
				[B1.s + 20, 0.25],
				[R2.s - 2, 0.2],
				[R2.s + 30, -0.4],
				[R2.s + 56, 0.25],
				[PRESS - 26, 0.1],
				[R3.s + 20, 0.2],
			],
			look: [
				[0, P('EVENT', 0.8, 1.9, 4)],
				[T1.s, P('EVENT', -2.4, 2.1, 1.3)],
				[K1.s, P('EVENT', 2.4, 2.1, 1.4)],
				[B1.s, P('EVENT', 0.4, 2.1, 2.7)],
				[R2.s + 14, P('EVENT', -2.7, 2.6, -1.6)],
				[R2.s + 44, P('EVENT', 2.7, 2.6, -1.6)],
				[PRESS - 28, P('EVENT', -0.6, 1.4, -1.4)],
				[PRESS + 12, P('EVENT', 0.6, 1.9, 4)],
				[N1.s + 26, P('EVENT', 4.4, 3.4, 2)],
			],
			acts: [
				{ from: R1.s + 4, to: R1.s + 76, clip: M.explain('L') },
				{ from: R1.s + 84, to: R1.e - 4, clip: M.proudStance },
				{ from: T1.s + 6, to: K1.s - 10, clip: M.reactBeat },
				{ from: R2.s + 2, to: R2.s + 66, clip: M.handsOnHead },
				{ from: PRESS - 24, to: PRESS + 14, clip: M.pressAt(24, 'R', 1.55) },
				{ from: R3.s + 24, to: R3.e, clip: M.cheer, blendIn: 10, blendOut: 14 },
			],
			face: [
				[0, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
				[T1.s + 8, { eyes: 'listen', brows: 'up', mouth: 'closed' }],
				[K1.s + 8, { eyes: 'wide', brows: 'worried', mouth: 'closed' }],
				[PRESS - 26, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
				[PRESS + 8, { eyes: 'wide', brows: 'up', mouth: 'smile' }],
				[R3.e + 10, { eyes: 'pleased', brows: 'worried', mouth: 'smile' }],
				[N1.s + 40, { eyes: 'listen', brows: 'worried', mouth: 'smallSmile', blink: true }],
			],
			wear: () => ({ gold: true, crown: true }),
			listenTurn: false,
		}),
		mem('PEMAIN_TELUR', [[0, X('EVENT', -2.4), 1.3]], { yaw: [[0, 2.75]], look: [[0, 'REXLOX']], cheat: -1.2, acts: [{ from: PRESS + 24, to: N1.s + 140, clip: M.cheer }] }),
		mem('PEMAIN_KEBUN', [[0, X('EVENT', 2.4), 1.4]], { yaw: [[0, -2.75]], look: [[0, 'REXLOX']], cheat: -1.2, acts: [{ from: PRESS + 30, to: N1.s + 100, clip: M.cheer }] }),
		mem('PEMAIN_BRAINROT', [[0, X('EVENT', 0.4), 2.7]], { yaw: [[0, 3.0]], look: [[0, 'REXLOX']], cheat: -1.2, acts: [{ from: B1.s - 4, to: B1.e, clip: M.callOver }, { from: PRESS + 20, to: N1.s + 120, clip: M.cheer }] }),
	];
	const top = pressSpot('S01', members, lines, sc.start, 'REXLOX', PRESS);
	const big: UIData = { title: 'AKSI GLOBAL', tone: 'gold', blocks: [{ k: 'big', text: 'SEMUA GAME', px: 110 }, { k: 'btn', text: f >= PRESS ? 'SEDANG DIBAGIKAN' : 'BAGIKAN SEMUA HADIAH', on: f >= PRESS, press: pressK(f, PRESS) }] };
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light="event"
			background="#6A5A9A"
			collide={(fr) => [...shiftBoxes('EVENT', eventColliders(1)), ...crowdBoxes(CROWD1, fr, X('EVENT', 0)), consoleBox(top), panelBox(p1, d1), panelBox(p2, d2), panelBox(p3, d3)]}
			anchors={() => ({ panel1: panelAnchor(p1), panel3: panelAnchor(p3), big: { pos: P('EVENT', 0, 2.6, -2.4), normal: [0, 0, 1] } })}
			inserts={{ big: { type: 'panel', data: big } }}
			checks={{ contacts: [pressContact('S01-tombol', 'REXLOX', PRESS, top)], ui: [{ frame: PRESS, state: 'SEDANG DIBAGIKAN', contact: 'S01-tombol' }] }}
			world={() => (
				<>
					<At place="EVENT">
						<EventArena3D f={f} gold={1} />
						<Crowd3D figures={CROWD1} f={f} />
						<GiftRain f={f} from={PRESS + 14} cx={0} cz={3.4} w={14} d={7} n={34} />
						<Chest3D pos={[2.9, STAGE, -1.8]} yaw={-0.3} open={ramp(f, N1.e - 34, N1.e - 8)} s={1.1} />
						<Chest3D pos={[-3.1, STAGE, -1.8]} yaw={0.3} open={ramp(f, PRESS + 10, PRESS + 30)} s={1.1} />
					</At>
					<Panel3D at={p1} data={d1} />
					<Panel3D at={p2} data={d2} />
					<Panel3D at={p3} data={d3} />
					<Console3D top={top} press={pressK(f, PRESS)} />
				</>
			)}
			overlay={
				<>
					<FictionLabel from={4} to={70} />
					<CornerCard text="PEMAIN PUBLIK" value={f < N1.s + 60 ? count(f, PRESS + 20, N1.s + 40, 48210, 48960) : count(f, N1.s + 100, N1.e, 48960, 46120)} from={PRESS + 40} to={N1.e - 34} color={f < N1.s + 100 ? '#A6E57A' : '#FF9C9C'} />
					<Flash at={sc.len} len={26} color="#FFDFA0" />
				</>
			}
		/>
	);
};
