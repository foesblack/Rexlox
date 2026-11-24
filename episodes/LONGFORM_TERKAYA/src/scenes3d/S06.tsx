import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Box, Console3D, consoleBox, GiftRain, Panel3D, panelAnchor, panelBox, type PanelAt } from '../three/props3d';
import { At, EventArena3D, eventColliders, Garden3D, gardenColliders, Office3D, officeColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S06.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { BlockWipe } from '../ui';
import { handAt, mem, pressContact, pressK, pressSpot, ramp, Scene3D, useScene3D } from './common3d';

/** S06 — TERLALU BANYAK TOMBOL. Tergesa → defensif; tombol ditekan (760, 1050); grafik dibalik, penurunan tetap. */
const GO = 436;
const PRESS1 = 752;
const PRESS2 = 1050;
const G2 = 1066;
const OFC = 1096;
const ST = 0.64;
const SEAT = 0.9;
const CV: Figure[] = [
	{ x: -4.4, z: 2.2, yaw: 2.7, act: 'cheer', from: PRESS1 + 24, to: 880 },
	{ x: -3.0, z: 3.4, yaw: 2.9, act: 'trade' },
	{ x: 3.4, z: 2.4, yaw: -2.8, act: 'cheer', from: PRESS1 + 30, to: 860 },
	{ x: 4.8, z: 1.6, yaw: -2.6, act: 'bend' },
	{ x: 1.6, z: 3.6, yaw: 3.1, act: 'trade' },
	{ x: 2.6, z: 4.6, yaw: 3.0 },
	{ x: -5.6, z: 3.6, yaw: 2.4, act: 'leave', from: 900, x2: -8.4, z2: 12 },
	{ x: 6.2, z: 3.6, yaw: -2.4, act: 'leave', from: 930, x2: 8.6, z2: 12 },
	{ x: 10.6, z: -1, act: 'walk', x2: 10.6, z2: 5 },
];
const CG: Figure[] = [
	{ x: -4.4, z: -1.0, yaw: Math.PI, act: 'bend' },
	{ x: -9.4, z: 1.0, act: 'walk', x2: -3.8, z2: 6.4 },
	{ x: 9.6, z: 0, act: 'walk', x2: 9.6, z2: -5 },
];
export const S06 = () => {
	const { sc, f, lines, L } = useScene3D();
	const K1 = L('PEMAIN_KEBUN_001');
	const R1 = L('REXLOX_001');
	const AK = L('ADMIN_KEBUN_001');
	const B1 = L('PEMAIN_BRAINROT_001');
	const R2 = L('REXLOX_002');
	const AC = L('ADMIN_ACARA_001');
	const R3 = L('REXLOX_003');
	const B2 = L('PEMAIN_BRAINROT_002');
	const R4 = L('REXLOX_004');
	const T1 = L('PEMAIN_TELUR_001');
	const place = (fr: number) => (fr < GO ? 'GARDEN' : fr < G2 ? 'EVENT' : fr < OFC ? 'GARDEN' : 'OFFICE');
	const here = place(f);
	const gateLook = P('GARDEN', 5.2, 2.2, -2.6);
	const hover = P('GARDEN', 0.4, 1.2, 2.0);
	const callAt: PanelAt = { pos: P('GARDEN', -0.7, 2.5, -0.5), yaw: 0.15, w: 1.9 };
	const call: UIData = { title: 'STEAL A BRAINROT', tone: f >= B1.s - 6 && Math.floor(f / 7) % 2 ? 'red' : 'event', blocks: [{ k: 'chat', msgs: ['SEMUA SUDAH NUNGGU', 'REXLOX!'] }] };
	const pubAt: PanelAt = { pos: P('GARDEN', 2.15, 2.0, 0.2), yaw: -0.25, w: 1.35 };
	const pub: UIData = { title: 'AREA BARU', tone: 'garden', blocks: [{ k: 'btn', text: 'PUBLIKASIKAN', tone: 'garden' }, { k: 'note', text: f > B1.e - 10 ? 'BELUM SELESAI' : 'UJI PENYIMPANAN 60%', tone: f > B1.e - 10 ? 'red' : 'gold' }] };
	const telurAt: PanelAt = { pos: P('EVENT', -2.7, 2.8, -3.3), yaw: 0.45, w: 1.9 };
	const telur: UIData = { title: 'STEAL AN EGG', tone: f >= T1.s - 6 ? 'red' : 'egg', blocks: [{ k: 'chat', msgs: f >= T1.s - 6 ? ['MINTA EVENT LAGI', 'Belum kebagian!'] : ['Makasih!', 'Wah!'] }] };
	const yawG = 0.5 + 2.55 * ramp(f, 1112, 1132);
	const grafAt: PanelAt = { pos: P('OFFICE', 1.75, 1.85, -0.2), yaw: yawG - 1.1, w: 1.8 };
	const graf: UIData = { title: 'PEMAIN PUBLIK', tone: 'red', blocks: [{ k: 'graph', pts: [0.9, 0.86, 0.8, 0.66, 0.5, 0.34, 0.2], t: ramp(f, 1096, 1160) * 0.5 + 0.5 }] };
	const members: Member3D[] = [
		mem('REXLOX', [[0, X('GARDEN', 1.0), 1.2], [B1.e, X('GARDEN', 1.0), 1.2], [GO - 4, X('GARDEN', 2.8), 4.4], [GO, X('EVENT', 0), -2.0, ST, 'cut'], [G2, X('GARDEN', 0.6), 1.6, 0, 'cut'], [OFC, X('OFFICE', 0), -1.4, 0, 'cut']], {
			yaw: [[0, -0.2], [R1.s + 4, 0.1], [B1.s + 18, -0.35], [GO, 0.1], [AC.s + 14, 0.2], [R3.s, 0.15], [PRESS1 - 22, 0.1], [B2.s + 10, -0.3], [R4.s, -0.2], [T1.s + 14, -0.5], [PRESS2 - 24, 0.1], [G2, 0.1], [OFC, 0.3]],
			look: [[0, 'PEMAIN_KEBUN'], [R1.s + 6, hover], [AK.s + 10, 'ADMIN_KEBUN'], [AK.s + 60, hover], [B1.s + 4, P('GARDEN', -0.7, 2.4, 0.6)], [GO, P('EVENT', 0.6, 1.9, 4)], [AC.s + 4, 'ADMIN_ACARA'], [AC.s + 84, P('EVENT', -1.5, 2.2, 3)], [PRESS1 - 26, P('EVENT', -0.6, 1.5, -1.0)], [B2.s, 'PEMAIN_BRAINROT'], [T1.s, P('EVENT', -2.6, 2.6, -1.2)], [PRESS2 - 26, P('EVENT', -0.6, 1.5, -1.0)], [G2, P('GARDEN', -2, 1.0, -1)], [OFC, P('OFFICE', 1.7, 1.8, 0.2)]],
			acts: [
				{ from: R1.s + 10, to: AK.s + 10, clip: M.pressHover('R', 1.1) },
				{ from: AK.s + 10, to: B1.s + 36, clip: M.pressHover('R', 1.0), blendIn: 2 },
				{ from: R2.s, to: R2.e, clip: M.cheer, blendIn: 10 },
				{ from: AC.s + 60, to: AC.e, clip: M.reactBeat },
				{ from: R3.s, to: R3.e - 6, clip: M.waveOff },
				{ from: PRESS1 - 24, to: PRESS1 + 14, clip: M.pressAt(24, 'R', 1.55) },
				{ from: R4.s, to: R4.e, clip: M.protest },
				{ from: PRESS2 - 24, to: PRESS2 + 14, clip: M.pressAt(24, 'R', 1.55) },
				{ from: G2, to: OFC, clip: M.command },
				{ from: OFC, to: 9999, clip: M.sitOn(SEAT), blendIn: 1 },
				{ from: 1104, to: 1138, clip: M.sitTurnScreen(SEAT), blendIn: 6 },
			],
			face: [[0, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [B1.s + 6, { eyes: 'wide', brows: 'worried', mouth: 'firm' }], [R2.s - 2, { eyes: 'wide', brows: 'up', mouth: 'smile' }], [AC.s + 20, { eyes: 'firm', brows: 'firm', mouth: 'firm' }], [PRESS1 - 20, { eyes: 'focus', brows: 'firm', mouth: 'firm' }], [R4.s, { eyes: 'firm', brows: 'firm', mouth: 'firm' }], [T1.s + 10, { eyes: 'wide', brows: 'worried', mouth: 'firm' }], [OFC, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [1128, { eyes: 'firm', brows: 'firm', mouth: 'firm' }]],
			wear: () => ({ gold: true, crown: true }),
			listenTurn: false,
		}),
		mem('PEMAIN_KEBUN', [[0, X('GARDEN', -1.8), 1.4]], { yaw: [[0, 0.8]], visible: (fr) => (fr < GO ? 1 : 0), look: [[0, 'REXLOX'], [K1.s + 20, gateLook], [K1.s + 54, 'REXLOX'], [B1.s, 'REXLOX']], acts: [{ from: K1.s + 4, to: K1.e - 6, clip: M.protest }, { from: B1.e - 8, to: GO, clip: M.slump }] }),
		mem('ADMIN_KEBUN', [[0, X('GARDEN', 3.3), 1.0]], { yaw: [[0, -0.6]], visible: (fr) => (fr < GO ? 1 : 0), look: [[0, 'PEMAIN_KEBUN'], [R1.s, 'REXLOX'], [B1.s + 30, 'REXLOX'], [B1.e + 14, P('GARDEN', 2.1, 1.8, 0.4)]], acts: [{ from: AK.s - 4, to: AK.s + 50, clip: M.command }, { from: AK.s + 54, to: AK.e, clip: M.protest }, { from: B1.e, to: GO, clip: M.slump }] }),
		mem('ADMIN_ACARA', [[0, X('EVENT', 2.4), -1.7, ST]], { yaw: [[0, -0.6]], visible: (fr) => (fr >= GO && fr < G2 ? 1 : 0), look: [[0, 'REXLOX'], [AC.s + 20, P('EVENT', 3.6, 1.4, -0.4)], [AC.s + 54, 'REXLOX'], [B2.s, 'PEMAIN_BRAINROT'], [R4.s, 'REXLOX']], acts: [{ from: AC.s + 6, to: AC.s + 56, clip: M.pointSide('L', -0.4) }, { from: AC.s + 70, to: AC.e, clip: M.explain('R') }, { from: PRESS1 + 8, to: B2.s, clip: M.slump }], face: [[PRESS1 + 8, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]] }),
		mem('PEMAIN_BRAINROT', [[0, X('EVENT', -1.4), 1.7]], { yaw: [[0, 2.85]], cheat: -1.2, visible: (fr) => (fr >= GO && fr < G2 ? 1 : 0), look: [[0, 'REXLOX'], [PRESS1 + 20, P('EVENT', -1.4, 1.2, 0.6)], [B2.s - 4, 'REXLOX']], acts: [{ from: PRESS1 + 18, to: B2.s - 6, clip: M.takeNotes }, { from: B2.s, to: B2.e, clip: M.shrug }, { from: R4.s + 10, to: G2, clip: M.slump }] }),
	];
	const top = pressSpot('S06', members, lines, sc.start, 'REXLOX', PRESS1);
	const hov = handAt(members, lines, sc.start, 'REXLOX', AK.s + 44, 'R');
	const garCon: [number, number, number] = [hov[0], hov[1] - 0.46, hov[2]];
	const full: UIData = { title: 'INVENTARIS', tone: 'event', blocks: [{ k: 'grid', total: 24, filled: f < 770 ? 5 : 5 + 19 * ramp(f, 768, 776), kind: 'item' }, { k: 'stat', label: 'KOLEKSI', value: 'PENUH', tone: 'gold' }] };
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={here === 'GARDEN' ? 'garden' : here === 'EVENT' ? 'event' : 'officeLow'}
			background={here === 'OFFICE' ? '#151C30' : '#8FB8D8'}
			collide={(fr) => {
				const p = place(fr);
				return p === 'GARDEN'
					? [...shiftBoxes('GARDEN', gardenColliders(0)), ...crowdBoxes(CG, fr, X('GARDEN', 0)), ...(fr < GO ? [consoleBox(garCon), panelBox(callAt, call), panelBox(pubAt, pub)] : [])]
					: p === 'EVENT'
						? [...shiftBoxes('EVENT', eventColliders(1)), ...crowdBoxes(CV, fr, X('EVENT', 0)), consoleBox(top), panelBox(telurAt, telur)]
						: [...shiftBoxes('OFFICE', officeColliders(1)), panelBox(grafAt, graf)];
			}}
			anchors={() => ({ call: panelAnchor(callAt), telur: panelAnchor(telurAt), penuh: { pos: P('EVENT', 0, 2, 0), normal: [0, 0, 1] }, grafik: { pos: P('OFFICE', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{ penuh: { type: 'panel', data: full }, grafik: { type: 'panel', data: { title: 'PEMAIN PUBLIK', tone: 'red', blocks: [{ k: 'rows', rows: [['Steal An Egg', 'TURUN', 'red'], ['Grow a Garden', 'TURUN', 'red'], ['Steal a Brainrot', 'TURUN', 'red']] }, ...graf.blocks] } } }}
			checks={{
				contacts: [pressContact('S06-bagi-1', 'REXLOX', PRESS1, top), pressContact('S06-bagi-2', 'REXLOX', PRESS2, top)],
				ui: [{ frame: PRESS1, state: 'hadiah dibagikan', contact: 'S06-bagi-1' }, { frame: PRESS2, state: 'dibagikan lagi', contact: 'S06-bagi-2' }],
				intended: [...['legL', 'legR'].map((part) => ({ who: 'REXLOX', part, with: 'stage', from: GO, to: G2, reason: 'berdiri di panggung' })), ...['legL', 'legR'].map((part) => ({ who: 'ADMIN_ACARA', part, with: 'stage', from: GO, to: G2, reason: 'berdiri di panggung' })), ...['legL', 'legR', 'torso', 'armL', 'armR'].map((part) => ({ who: 'REXLOX', part, with: 'chair', from: OFC, to: 9999, reason: 'duduk di kursi emas' }))],
			}}
			world={() =>
				here === 'GARDEN' ? (
					<>
						<At place="GARDEN">
							<Garden3D f={f} />
							<Crowd3D figures={CG} f={f} />
							{f >= G2 ? <GiftRain f={f} from={G2 - 60} cx={-2.6} cz={-1.6} w={10} d={4} n={24} /> : null}
						</At>
						{f < GO ? (
							<>
								<Panel3D at={callAt} data={call} show={ramp(f, B1.s - 12, B1.s)} />
								<Panel3D at={pubAt} data={pub} stand />
								<Console3D top={garCon} c="#A6E57A" />
							</>
						) : null}
					</>
				) : here === 'EVENT' ? (
					<>
						<At place="EVENT">
							<EventArena3D f={f} gold={1} />
							<Crowd3D figures={CV} f={f} />
							{/* empty prize plinths on the stage */}
							{[3.4, 4.5].map((x) => (
								<group key={x} position={[x, ST, -0.8]}>
									<Box p={[0, 0.35, 0]} s={[0.8, 0.7, 0.7]} c="#2B1F48" />
									<Box p={[0, 0.72, 0]} s={[0.9, 0.08, 0.8]} c="#E3A8FF" />
								</group>
							))}
							<GiftRain f={f} from={PRESS1 + 8} cx={0} cz={3} w={12} d={6} n={22} stop={900} />
						</At>
						<Panel3D at={telurAt} data={telur} />
						<Console3D top={top} press={Math.max(pressK(f, PRESS1), pressK(f, PRESS2))} />
					</>
				) : (
					<>
						<At place="OFFICE">
							<Office3D f={f} throne={1} />
						</At>
						<Panel3D at={grafAt} data={graf} stand />
					</>
				)
			}
			overlay={
				<>
					<BlockWipe at={GO} color="#3A2B5E" />
					<BlockWipe at={G2} color="#3E6B33" len={8} />
					<BlockWipe at={OFC} color="#151C30" len={8} />
				</>
			}
		/>
	);
};
