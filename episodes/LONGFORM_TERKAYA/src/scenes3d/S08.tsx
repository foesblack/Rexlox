import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Chest3D, Fireworks, GiftRain, Panel3D, Statue3D, type PanelAt } from '../three/props3d';
import { At, EggArena3D, eggColliders, EventArena3D, eventColliders, Garden3D, gardenColliders, GoldStage3D, goldStageBoxes, Office3D, officeColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S08.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { BlockWipe, CornerCard, CountDigit } from '../ui';
import { count, mem, ramp, Scene3D, useScene3D } from './common3d';

/** S08 — megah lalu memalukan: sorak yang tidak ada, musik pesta jalan terus sebelum berhenti. */
const ST = 0.62;
const ZERO = 690;
const GDN = 990;
const EVT = 1044;
const OFC = 1100;
export const S08 = () => {
	const { f, L } = useScene3D();
	const N = L('NARATOR_001');
	const R1 = L('REXLOX_001');
	const R2 = L('REXLOX_002');
	const R3 = L('REXLOX_003');
	const R4 = L('REXLOX_004');
	const R5 = L('REXLOX_005');
	const R6 = L('REXLOX_006');
	const CHEST = [R5.e + 4, R6.s - 4];
	const place = (fr: number) => (fr < GDN || (fr >= CHEST[0] && fr < CHEST[1]) ? 'EGG' : fr < EVT ? 'GARDEN' : fr < OFC ? 'EVENT' : 'OFFICE');
	const here = place(f);
	const members: Member3D[] = [
		mem('REXLOX', [[0, X('EGG', 0), 0.2, ST], [GDN, X('GARDEN', -2.0), 2.2, 0, 'cut'], [GDN + 4, X('GARDEN', -2.0), 2.2], [EVT - 6, X('GARDEN', 0.8), 1.4], [EVT, X('EVENT', -2.4), 2.4, 0, 'cut'], [EVT + 4, X('EVENT', -2.4), 2.4], [OFC - 10, X('EVENT', -0.2), 2.0], [OFC, X('OFFICE', 1.8), 2.2, 0, 'cut'], [OFC + 4, X('OFFICE', 1.8), 2.2], [R5.s - 24, X('OFFICE', 0), 0.0], [CHEST[0], X('OFFICE', 0), 0.0]], {
			yaw: [[0, 0.1], [R2.s - 8, -0.25], [R2.e, 0.05], [R4.e, 0.1], [GDN, 1.0], [EVT, 1.0], [OFC, -2.2], [R5.s - 10, 0.15], [1418, 0.15], [1436, 1.1]],
			look: [[0, P('EGG', -1.2, 1.6, 2.2)], [N.s + 60, P('EGG', 1.8, 1.6, 2.0)], [R1.s, P('EGG', 1.0, 2.2, 5)], [R2.e, P('EGG', 0.2, 3.0, 5)], [R3.s, P('EGG', 0.5, 2.0, 6)], [R3.e + 20, P('EGG', -2.4, 1.6, 6)], [R3.e + 60, P('EGG', 2.4, 1.6, 6)], [R4.s - 14, P('EGG', 0.7, 2.0, 4)], [GDN, P('GARDEN', 4, 1.6, 2)], [EVT, P('EVENT', 4, 1.6, 3)], [OFC, P('OFFICE', 0, 3.4, -5)], [R5.s - 14, P('OFFICE', 0.6, 2.1, 4)], [R6.s + 20, P('OFFICE', 0.4, 1.0, 2.6)], [1376, P('OFFICE', 1.4, 2.2, 3)], [1430, P('OFFICE', 6, 2.2, 2)]],
			acts: [
				{ from: N.s + 6, to: N.s + 60, clip: M.adjustCrown },
				{ from: N.s + 70, to: N.e - 4, clip: M.pointSide('L', -0.4) },
				{ from: R1.s, to: R1.e - 4, clip: M.callOver },
				{ from: R2.s - 4, to: R2.e, clip: M.cheerHold },
				{ from: R2.e + 10, to: ZERO - 4, clip: M.proudStance },
				{ from: ZERO + 2, to: R3.e + 70, clip: M.cheerHold, blendOut: 34 },
				{ from: R4.s + 8, to: GDN - 2, clip: M.slump },
				{ from: R5.s - 20, to: R5.s - 2, clip: M.slump },
				{ from: R5.s + 4, to: R5.e, clip: M.shrug },
				{ from: R6.s + 10, to: 1378, clip: M.slump },
				{ from: 1384, to: 1404, clip: M.startle },
			],
			face: [[0, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }], [R1.s, { eyes: 'pleased', brows: 'up', mouth: 'smile' }], [R3.e + 50, { eyes: 'listen', brows: 'up', mouth: 'smile' }], [R4.s - 24, { eyes: 'listen', brows: 'worried', mouth: 'smallSmile', blink: true }], [R4.s, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [GDN, { eyes: 'wide', brows: 'worried', mouth: 'closed' }], [OFC, { eyes: 'listen', brows: 'worried', mouth: 'closed' }], [R6.s + 24, { eyes: 'listen', brows: 'worried', mouth: 'firm', blink: true }], [1380, { eyes: 'wide', brows: 'up', mouth: 'closed' }]],
			wear: () => ({ gold: true, crown: true }),
		}),
	];
	const zero = f >= 1376 ? '1' : '0';
	const wall: { at: PanelAt; d: UIData }[] = ['STEAL AN EGG', 'GROW A GARDEN', 'STEAL A BRAINROT'].map((t, i) => ({ at: { pos: P('OFFICE', -3.5 + i * 3.5, 3.6, -5.05), yaw: 0, w: 2.9 }, d: { title: t, tone: 'red', blocks: [{ k: 'stat', label: 'PEMAIN PUBLIK', value: i === 0 ? zero : '0', tone: 'red' }] } }));
	const chests: [number, number, number][] = [[-2.6, 0.9, 96], [2.6, 0.9, 112], [-1.5, 1.0, 128], [1.6, 1.0, 120]];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={here === 'EGG' ? (f >= R4.s ? 'eggLow' : 'egg') : here === 'GARDEN' ? 'gardenLow' : here === 'EVENT' ? 'eventLow' : 'officeLow'}
			background="#27304A"
			collide={(fr) => {
				const p = place(fr);
				return p === 'EGG' ? shiftBoxes('EGG', [...goldStageBoxes(), ...eggColliders()]) : p === 'GARDEN' ? shiftBoxes('GARDEN', gardenColliders(0)) : p === 'EVENT' ? shiftBoxes('EVENT', eventColliders(0)) : shiftBoxes('OFFICE', officeColliders(1));
			}}
			anchors={() => Object.fromEntries(['biaya', 'nol', 'satu'].map((k) => [k, { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] as [number, number, number] }]))}
			inserts={{
				biaya: { type: 'panel', data: { title: 'BIAYA ACARA', tone: 'gold', blocks: [{ k: 'big', text: count(f, N.s + 102, N.e - 10, 120000000, 1850000000), px: 150 }, { k: 'note', text: 'ROBUX' }] } },
				nol: { type: 'panel', data: { title: 'STEAL AN EGG', tone: 'red', blocks: [{ k: 'stat', label: 'PEMAIN PUBLIK', value: '0', tone: 'red' }] } },
				satu: { type: 'panel', data: { title: 'NOTIFIKASI', tone: 'teal', blocks: [{ k: 'big', text: '1 PEMAIN AKTIF', px: 130 }, { k: 'note', text: 'STEAL AN EGG · PEMAIN PUBLIK: 1' }] } },
			}}
			checks={{ intended: ['legL', 'legR'].map((part) => ({ who: 'REXLOX', part, with: 'panggungEmas', from: 0, to: GDN, reason: 'berdiri di panggung' })) }}
			world={() =>
				here === 'EGG' ? (
					<At place="EGG">
						<EggArena3D f={f} bars={0.2} />
						<GoldStage3D f={f} k={ramp(f, 0, 170)} open={f < 660 ? 0.1 : ramp(f, ZERO - 4, ZERO + 24)} />
						{[-5.4, 5.4].map((x) => (
							<Statue3D key={x} pos={[x, 0, 0.6]} s={1.25 * Math.max(0.01, ramp(f, 96, 130))} />
						))}
						{chests.map(([x, z, at], i) => (
							<Chest3D key={i} pos={[x, f < at ? 30 : ST + 7 * (1 - ramp(f, at, at + 16)), z - 0.6]} s={1.2} open={ramp(f, ZERO, ZERO + 20)} />
						))}
						<Fireworks f={f} from={150} to={215} at={[[-4, 7, -6], [4, 8, -6]]} />
						<Fireworks f={f} from={ZERO} to={R4.s + 10} at={[[-5, 7, -5], [0, 8.4, -6], [5, 7, -5], [-7, 6, 2], [7, 6.4, 2]]} />
						<GiftRain f={f} from={ZERO + 10} cx={0} cz={5.4} w={12} d={8} n={28} />
					</At>
				) : here === 'GARDEN' ? (
					<At place="GARDEN">
						<Garden3D f={f} grow={0.9} />
					</At>
				) : here === 'EVENT' ? (
					<At place="EVENT">
						<EventArena3D f={f} lights={0.15} />
					</At>
				) : (
					<>
						<At place="OFFICE">
							<Office3D f={f} throne={1} night={1} />
						</At>
						{wall.map((w, i) => (
							<Panel3D key={i} at={w.at} data={w.d} />
						))}
					</>
				)
			}
			overlay={
				<>
					<CountDigit at={ZERO - 72} step={24} n={3} />
					<CornerCard text="PEMAIN PUBLIK" value="0" from={GDN + 10} to={EVT - 4} color="#FF9C9C" />
					<CornerCard text="PEMAIN PUBLIK" value="0" from={EVT + 10} to={OFC - 4} color="#FF9C9C" />
					<BlockWipe at={GDN} color="#27304A" len={9} />
					<BlockWipe at={EVT} color="#27304A" len={9} />
					<BlockWipe at={OFC} color="#151C30" len={9} />
				</>
			}
		/>
	);
};
