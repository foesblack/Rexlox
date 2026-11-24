import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Crowd3D, crowdBoxes, type Figure } from '../three/Crowd3D';
import { Box, Panel3D, panelBox, Statue3D, type PanelAt } from '../three/props3d';
import { GOLD, mat } from '../three/Rig3D';
import { aabb } from '../three/kinematics';
import { At, EventArena3D, eventColliders, Garden3D, gardenColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S04.ts';
import type { UIData } from '../three/uiPanel';
import type { Member3D } from '../three/performer';
import { BlockWipe, CornerCard } from '../ui';
import { mem, ramp, Scene3D, useScene3D } from './common3d';

/** S04 — JANJI DI MANA-MANA: tiga lokasi, tiga kebutuhan, satu jam yang sama. */
const GO = 556;
const ADM = 1182;
const CG: Figure[] = [
	{ x: -6.2, z: -1.0, yaw: Math.PI, act: 'bend' },
	{ x: -3.6, z: -1.2, yaw: Math.PI, act: 'bend' },
	{ x: 9.4, z: 1.0, act: 'walk', x2: 9.4, z2: -5 },
	{ x: -9.6, z: 1.6, act: 'walk', x2: -4.6, z2: 6.6 },
];
const CV: Figure[] = [
	{ x: -5.4, z: 2.6, yaw: 1.6 },
	{ x: -6.4, z: 0.9, yaw: 1.3, act: 'trade' },
	{ x: -11.2, z: 0.4, act: 'walk', x2: -11.2, z2: -5 },
	{ x: 11, z: 3.4, act: 'walk', x2: 11, z2: -4 },
	{ x: 7.2, z: 2.2, yaw: -1.8, act: 'trade' },
	{ x: 8.2, z: 0.6, yaw: -0.4 },
	{ x: -8.2, z: 5.6, act: 'run', x2: -8.2, z2: 11 },
];
export const S04 = () => {
	const { f, L } = useScene3D();
	const K1 = L('PEMAIN_KEBUN_001');
	const R1 = L('REXLOX_001');
	const AK = L('ADMIN_KEBUN_001');
	const R2 = L('REXLOX_002');
	const B1 = L('PEMAIN_BRAINROT_001');
	const R3 = L('REXLOX_003');
	const A1 = L('ADMIN_ACARA_001');
	const R4 = L('REXLOX_004');
	const A2 = L('ADMIN_ACARA_002');
	const R5 = L('REXLOX_005');
	const R6 = L('REXLOX_006');
	const inV = f >= GO;
	const gateLook = P('GARDEN', 5.2, 2.4, -2.6);
	const movePanel: PanelAt = { pos: P('EVENT', 0.9, 2.5, -0.4), yaw: 0.1, w: 1.8 };
	const moveD: UIData = { title: 'PINDAH GAME', tone: 'teal', blocks: [{ k: 'rows', rows: [['Steal An Egg', 'PINDAH', 'egg'], ['Grow a Garden', 'PINDAH', 'garden']] }] };
	const jamP: PanelAt = { pos: P('EVENT', -4.4, 2.6, -0.6), yaw: 0.5, w: 2.2 };
	const jam: UIData = { title: 'JADWAL ACARA', tone: 'red', blocks: [{ k: 'rows', rows: [['STEAL AN EGG', '19.00', f >= R4.s ? 'red' : 'egg'], ['GROW A GARDEN', '19.00', f >= R4.s ? 'red' : 'garden'], ['STEAL A BRAINROT', '19.00', f >= R4.s ? 'red' : 'event']] }] };
	const members: Member3D[] = [
		mem('REXLOX', [[0, X('GARDEN', 0.6), 1.2], [GO, X('EVENT', 4.6), 2.8, 0, 'cut'], [GO + 4, X('EVENT', 4.6), 2.8], [B1.s + 8, X('EVENT', 0.2), 1.6], [R5.e + 6, X('EVENT', 0.2), 1.6], [R6.s - 16, X('EVENT', -1.6), 1.0]], {
			yaw: [
				[0, 0.1],
				[R1.s, -0.4],
				[AK.s + 12, 0.35],
				[AK.s + 100, -0.35],
				[GO, -1.2],
				[B1.s + 14, -0.4],
				[A1.s + 14, 0.4],
				[R5.s, 0.35],
				[R6.s - 12, -0.15],
			],
			look: [
				[0, 'PEMAIN_KEBUN'],
				[R1.s + 12, gateLook],
				[R1.s + 60, 'PEMAIN_KEBUN'],
				[AK.s + 4, 'ADMIN_KEBUN'],
				[AK.s + 96, 'PEMAIN_KEBUN'],
				[R2.s + 10, 'ADMIN_KEBUN'],
				[GO, 'PEMAIN_BRAINROT'],
				[A1.s, 'ADMIN_ACARA'],
				[R4.s + 50, P('EVENT', -1.5, 2.2, 5)],
				[A2.s, 'ADMIN_ACARA'],
				[R5.s - 4, P('EVENT', 0.9, 2.4, -0.2)],
				[R5.s + 34, 'ADMIN_ACARA'],
				[R6.s - 40, P('EVENT', -2.2, 1.6, 2.6)],
			],
			acts: [
				{ from: R1.s + 8, to: R1.e - 8, clip: M.pointSide('L', -0.4) },
				{ from: R2.s + 2, to: R2.e, clip: M.waveOff },
				{ from: R3.s, to: R3.e, clip: M.proudStance },
				{ from: R4.s + 50, to: R4.e, clip: M.command },
				{ from: R5.s + 2, to: R5.e, clip: M.pointSide('L', -0.2) },
				{ from: R6.s - 8, to: R6.s + 34, clip: M.thinking },
				{ from: R6.s + 38, to: R6.e + 30, clip: M.pointSide('R', -0.6) },
			],
			face: [
				[0, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
				[AK.s + 20, { eyes: 'smug', brows: 'neutral', mouth: 'firm' }],
				[GO, { eyes: 'pleased', brows: 'up', mouth: 'smallSmile' }],
				[A1.s + 20, { eyes: 'listen', brows: 'skeptic', mouth: 'closed' }],
				[R4.s - 4, { eyes: 'pleased', brows: 'up', mouth: 'smile' }],
				[R6.e, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }],
			],
			wear: () => ({ gold: true, crown: true }),
		}),
		mem('PEMAIN_KEBUN', [[0, X('GARDEN', -1.4), 1.4]], { yaw: [[0, 0.8]], visible: (fr) => (fr < GO ? 1 : 0), look: [[0, gateLook], [K1.s + 46, 'REXLOX'], [AK.s + 8, 'ADMIN_KEBUN'], [R2.s, 'REXLOX']], acts: [{ from: K1.s - 8, to: K1.s + 50, clip: M.pointSide('L', -0.5) }, { from: R1.e - 30, to: R1.e + 10, clip: M.cheer, blendIn: 10 }] }),
		mem('ADMIN_KEBUN', [[0, X('GARDEN', 2.9), 1.0]], { yaw: [[0, -0.6]], visible: (fr) => (fr < GO || fr >= ADM ? 1 : 0), look: [[0, 'PEMAIN_KEBUN'], [R1.s, 'REXLOX'], [AK.s + 26, gateLook], [AK.s + 60, 'REXLOX']], acts: [{ from: -5, to: AK.s - 8, clip: M.takeNotes }, { from: AK.s + 10, to: AK.s + 70, clip: M.pointSide('L', -0.3) }, { from: AK.s + 78, to: AK.e, clip: M.protest }, { from: R2.s + 10, to: GO, clip: M.slump }], face: [[R2.s + 10, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]] }),
		mem('PEMAIN_BRAINROT', [[0, X('EVENT', -1.9), 1.8]], { yaw: [[0, 0.8]], visible: (fr) => (fr >= GO && fr < ADM ? 1 : 0), look: [[0, 'REXLOX']], acts: [{ from: B1.s + 6, to: B1.e, clip: M.callOver }, { from: R3.e - 40, to: R3.e, clip: M.cheer }] }),
		mem('ADMIN_ACARA', [[0, X('EVENT', 2.3), 1.4]], { yaw: [[0, -0.6], [ADM + 16, 0.2]], visible: (fr) => (fr >= GO ? 1 : 0), look: [[0, 'REXLOX'], [ADM, 'ADMIN_TELUR'], [ADM + 40, 'ADMIN_KEBUN'], [R6.s + 20, 'REXLOX']], acts: [{ from: A1.s + 8, to: A1.e - 6, clip: M.explain('R') }, { from: A2.s + 14, to: A2.e - 8, clip: M.shrug }, { from: R6.e, to: 9999, clip: M.slump }], face: [[R4.s + 30, { eyes: 'listen', brows: 'skeptic', mouth: 'firm' }], [R5.e, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]] }),
		mem('ADMIN_TELUR', [[0, X('EVENT', 4.1), 1.0]], { yaw: [[0, -0.5]], visible: (fr) => (fr >= ADM ? 1 : 0), look: [[0, 'ADMIN_ACARA'], [ADM + 46, 'ADMIN_KEBUN'], [R6.s + 20, 'REXLOX']], face: [[ADM, { eyes: 'listen', brows: 'worried', mouth: 'firm' }]] }),
	];
	// Admin Kebun comes over for the silent look between the admins.
	members[2].path = [[0, X('GARDEN', 2.9), 1.0], [ADM, X('EVENT', 5.7), 1.4, 0, 'cut']];
	members[2].yaw = [[0, -0.6], [ADM, -0.9]];
	members[2].look!.push([ADM, 'ADMIN_ACARA'], [ADM + 34, 'ADMIN_TELUR'], [R6.s + 20, 'REXLOX']);
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={inV ? 'event' : 'garden'}
			background={inV ? '#6A5A9A' : '#E2F5E4'}
			collide={(fr) => (fr >= GO ? [...shiftBoxes('EVENT', eventColliders(0)), ...crowdBoxes(CV, fr, X('EVENT', 0)), panelBox(jamP, jam), panelBox(movePanel, moveD), ...(fr >= R5.e ? [-3.4, -2.3, -1.2].map((x) => aabb('patung', X('EVENT', x - 0.4), 1.2, 2.9, 0.35, 0.6, 0.3)) : [])] : [...shiftBoxes('GARDEN', gardenColliders(0)), ...crowdBoxes(CG, fr, X('GARDEN', 0))])}
			anchors={() => ({ jam: { pos: P('EVENT', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{ jam: { type: 'panel', data: jam } }}
			world={() =>
				inV ? (
					<>
						<At place="EVENT">
							<EventArena3D f={f} />
							<Crowd3D figures={CV} f={f} />
							{f >= R5.e
								? [-3.8, -2.7, -1.6].map((x, i) => (
										<group key={x} position={[x, 0, 2.9]}>
											<Box p={[0, 0.4, 0]} s={[0.8, 0.8, 0.7]} c="#2B1F48" />
											<group position={[0, 0.8, 0]} rotation={[0, f / 50 + i, 0]}>
												<Statue3D pos={[0, 0, 0]} s={0.3 + (i === 0 ? 0.06 * ramp(f, R6.s + 10, R6.s + 30) : 0)} m={i === 0 ? GOLD : mat(i === 1 ? '#C0CAD8' : '#2865E8', 0.5)} />
											</group>
										</group>
									))
								: null}
						</At>
						<Panel3D at={jamP} data={jam} stand />
						<Panel3D at={movePanel} data={moveD} show={ramp(f, R5.s - 16, R5.s)} />
					</>
				) : (
					<At place="GARDEN">
						<Garden3D f={f} />
						<Crowd3D figures={CG} f={f} />
					</At>
				)
			}
			overlay={
				<>
					<CornerCard text="GROW A GARDEN" from={8} to={96} color="#A6E57A" side="L" />
					<CornerCard text="STEAL A BRAINROT" from={GO + 10} to={GO + 96} color="#E3A8FF" side="L" />
					<BlockWipe at={GO} color="#3A2B5E" />
				</>
			}
		/>
	);
};
