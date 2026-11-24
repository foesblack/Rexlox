import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Chest3D, Cyl, glow, Panel3D, Teleport, type PanelAt } from '../three/props3d';
import { At, EggArena3D, eggColliders, EventArena3D, eventColliders, Garden3D, gardenColliders, Office3D, officeColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S14.ts';
import type { UIData, UITone } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { BlockWipe, CornerCard } from '../ui';
import { count, mem, ramp, Scene3D, useScene3D } from './common3d';
import { Board3D, boardBox } from './S12';

/** S14 — RAMAI LAGI: beberapa siklus pembaruan, pertumbuhan bertahap, tim tetap menanggapi laporan. */
const G = 136;
const V = 240;
const OFC = 374;
const CE: Figure[] = [
	{ x: -2.8, z: 2.2, yaw: 0.9, act: 'trade' },
	{ x: -1.5, z: 2.6, yaw: -0.9, act: 'trade' },
	{ x: 2.4, z: 1.8, yaw: -0.4, act: 'cheer', from: 30, to: 110 },
	{ x: 3.8, z: 2.4, yaw: -0.9 },
	{ x: -4.2, z: -0.6, yaw: 2.6, act: 'cheer', from: 60, to: 130 },
	{ x: -2.4, z: -0.4, yaw: 2.9, act: 'cheer', from: 66, to: 128 },
	{ x: -5.4, z: -3, y: 0.5, yaw: 1.57 },
	{ x: 6.6, z: 2.8, act: 'run', x2: 1.6, z2: 4.4 },
];
const CG: Figure[] = [
	{ x: 5.0, z: 0.8, act: 'enter', from: G - 30, x2: 4.6, z2: -5.0, yaw: 3.0 },
	{ x: 5.8, z: 1.8, act: 'enter', from: G - 10, x2: 6.6, z2: -5.6, yaw: -2.6 },
	{ x: 3.2, z: -5.6, yaw: 2.4, act: 'bend' },
	{ x: 7.4, z: -7.2, yaw: -0.8, act: 'bend' },
	{ x: -3.6, z: -1.0, yaw: Math.PI, act: 'bend' },
	{ x: -0.2, z: 1.2, act: 'walk', x2: -5.2, z2: 1.2 },
	{ x: 8.8, z: 0.2, yaw: -1.8 },
];
const CV: Figure[] = [
	{ x: -3.4, z: 1.2, yaw: 2.7, act: 'cheer', from: V + 14, to: 320 },
	{ x: -1.6, z: 2.0, yaw: 2.9 },
	{ x: 1.8, z: 1.4, yaw: -2.9, act: 'cheer', from: V + 22, to: 310 },
	{ x: 3.6, z: 2.2, yaw: -2.7, act: 'cheer', from: V + 18, to: 330 },
	{ x: 0.2, z: 3.0, yaw: 3.1 },
	{ x: -10.8, z: 1.0, yaw: -0.8, act: 'trade' },
	{ x: -12.2, z: 1.2, yaw: 0.9, act: 'trade' },
	{ x: -11.4, z: -2.0, act: 'run', x2: -11.4, z2: -7 },
	{ x: -8.6, z: 2.4, act: 'walk', x2: -12.4, z2: -1.6 },
	{ x: 10.8, z: 1, act: 'walk', x2: 10.8, z2: -5 },
];
export const S14 = () => {
	const { f, L } = useScene3D();
	const A = L('ADMIN_ACARA_001');
	const K = L('ADMIN_KEBUN_001');
	const T1 = L('ADMIN_TELUR_001');
	const R = L('REXLOX_001');
	const T2 = L('ADMIN_TELUR_002');
	const place = (fr: number) => (fr < G ? 'EGG' : fr < V ? 'GARDEN' : fr < OFC ? 'EVENT' : 'OFFICE');
	const here = place(f);
	const GO = T2.e + 2;
	const members: Member3D[] = [
		mem('ADMIN_ACARA', [[0, X('EVENT', 0.4), -1.8, 0.64], [OFC, X('OFFICE', 1.6), 0.0, 0, 'cut']], { yaw: [[0, 0.1], [OFC, -0.2]], visible: (fr) => (fr >= V ? 1 : 0), look: [[0, P('EVENT', 0, 1.9, 4)], [OFC, 'ADMIN_KEBUN'], [A.s, P('OFFICE', 0.6, 2.2, 5)], [A.s + 40, 'REXLOX']], acts: [{ from: V + 4, to: V + 50, clip: M.callOver }, { from: V + 56, to: 340, clip: M.explain('R') }, { from: A.s + 4, to: A.e, clip: M.cheer, blendIn: 10 }], face: [[0, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }]] }),
		mem('REXLOX', [[0, X('OFFICE', -2.0), 0.6], [GO, X('OFFICE', -2.0), 0.6], [GO + 34, X('OFFICE', -4.4), 2.2]], { gait: 'run', yaw: [[0, 0.4]], visible: (fr) => (fr >= OFC ? 1 - ramp(fr, GO + 34, GO + 42) : 0), look: [[0, P('OFFICE', 0.4, 2.6, 4)], [T1.s - 4, 'ADMIN_TELUR']], acts: [{ from: K.e + 4, to: K.e + 46, clip: M.reactBeat }, { from: R.s - 2, to: R.e + 6, clip: M.startle }, { from: T2.s + 30, to: T2.e, clip: M.laugh }], face: [[0, { eyes: 'listen', brows: 'pleased', mouth: 'closed' }], [K.e + 10, { eyes: 'open', brows: 'up', mouth: 'closed' }], [K.e + 34, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }], [R.s - 4, { eyes: 'wide', brows: 'up', mouth: 'smile' }], [R.e + 8, { eyes: 'pleased', brows: 'up', mouth: 'smile' }]] }),
		mem('ADMIN_TELUR', [[0, X('OFFICE', -0.1), 0.0]], { yaw: [[0, 0.1], [T1.s, -0.6]], visible: (fr) => (fr >= OFC ? 1 : 0), look: [[0, P('OFFICE', 0.2, 2.0, 4)], [A.s, 'ADMIN_ACARA'], [K.s, 'ADMIN_KEBUN'], [T1.s - 12, 'REXLOX']], acts: [{ from: OFC, to: A.s, clip: M.takeNotes }, { from: T2.s + 4, to: T2.e, clip: M.explain('R') }] }),
		mem('ADMIN_KEBUN', [[0, X('OFFICE', 3.4), 0.5]], { yaw: [[0, -0.3]], visible: (fr) => (fr >= OFC ? 1 : 0), look: [[0, P('OFFICE', 3.2, 1.3, 2.0)], [A.s + 10, 'ADMIN_ACARA'], [K.s + 14, 'ADMIN_ACARA'], [K.s + 60, P('OFFICE', 3.2, 1.3, 2.0)], [T1.s, 'REXLOX']], acts: [{ from: OFC, to: 9999, clip: M.takeNotes }] }),
	];
	const steps = [0.06, 0.1, 0.1, 0.2, 0.22, 0.36, 0.38, 0.55, 0.58, 0.78];
	const wall: { at: PanelAt; d: UIData }[] = ([['STEAL AN EGG', 'egg', -3.5, '8.420'], ['GROW A GARDEN', 'garden', 0, '6.110'], ['STEAL A BRAINROT', 'event', 3.5, '7.350']] as [string, UITone, number, string][]).map(([t, tone, x, v]) => ({ at: { pos: P('OFFICE', x, 3.6, -5.05), yaw: 0, w: 2.9 }, d: { title: t, tone, blocks: [{ k: 'stat', label: 'PEMAIN PUBLIK', value: v, tone }] } }));
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={here === 'EGG' ? 'egg' : here === 'GARDEN' ? 'garden' : here === 'EVENT' ? 'event' : 'office'}
			background="#A9C8E8"
			collide={(fr) => {
				const p = place(fr);
				return p === 'EGG' ? [...shiftBoxes('EGG', eggColliders()), boardBox(), ...crowdBoxes(CE, fr, X('EGG', 0))] : p === 'GARDEN' ? [...shiftBoxes('GARDEN', gardenColliders(1)), ...crowdBoxes(CG, fr, X('GARDEN', 0))] : p === 'EVENT' ? [...shiftBoxes('EVENT', eventColliders(0)), ...crowdBoxes(CV, fr, X('EVENT', 0))] : shiftBoxes('OFFICE', officeColliders(0));
			}}
			anchors={() => ({ d1: { pos: P('OFFICE', 0, 2, 0), normal: [0, 0, 1] }, d2: { pos: P('OFFICE', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{
				d1: { type: 'panel', data: { title: 'STEAL AN EGG', tone: 'egg', blocks: [{ k: 'stat', label: 'PEMAIN PUBLIK', value: count(f, 110, 130, 3, 240), tone: 'egg' }, { k: 'note', text: 'PEMBARUAN 2' }] } },
				d2: { type: 'panel', data: { title: 'SEMUA GAME', tone: 'teal', blocks: [{ k: 'graph', pts: steps, t: ramp(f, 344, 370) }, { k: 'stat', label: 'PEMAIN PUBLIK', value: count(f, 346, 370, 2400, 21880) }] } },
			}}
			world={() =>
				here === 'EGG' ? (
					<At place="EGG">
						<EggArena3D f={f} bar2 board={<Board3D lines={['PEMBARUAN 2', 'TUJUAN BARU']} />} />
						<Crowd3D figures={CE} f={f} />
					</At>
				) : here === 'GARDEN' ? (
					<At place="GARDEN">
						<Garden3D f={f} gate={ramp(f, G - 10, G + 24)} fresh={ramp(f, G + 10, V)} />
						<Crowd3D figures={CG} f={f} />
					</At>
				) : here === 'EVENT' ? (
					<At place="EVENT">
						<EventArena3D f={f} lights={0.8} simple={1} />
						<Chest3D pos={[-2.0, 0.64, -1.9]} yaw={0.3} open={ramp(f, V + 20, V + 40)} />
						<Crowd3D figures={CV} f={f} />
					</At>
				) : (
					<>
						<At place="OFFICE">
							<Office3D f={f} throne={0} />
							<Cyl p={[-4.4, 0.04, 2.2]} rt={0.95} h={0.08} c="#202A40" n={28} />
							<Cyl p={[-4.4, 0.09, 2.2]} rt={0.8} h={0.02} m={glow('#5EEAD4', 0.7)} n={28} />
						</At>
						{wall.map((w, i) => (
							<Panel3D key={i} at={w.at} data={w.d} />
						))}
						<Teleport f={f} at={GO + 26} pos={P('OFFICE', -4.4, 0.1, 2.2)} />
					</>
				)
			}
			overlay={
				<>
					<CornerCard text="PEMBARUAN 2" from={6} to={100} color="#FFC58A" side="L" />
					<CornerCard text="PEMBARUAN 3" from={G + 10} to={V - 6} color="#A6E57A" side="L" />
					<CornerCard text="PEMBARUAN 4" from={V + 10} to={338} color="#E3A8FF" side="L" />
					<BlockWipe at={G} color="#3E6B33" len={9} />
					<BlockWipe at={V} color="#3A2B5E" len={9} />
				</>
			}
		/>
	);
};
