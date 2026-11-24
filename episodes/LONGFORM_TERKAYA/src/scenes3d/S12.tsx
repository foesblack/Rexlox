import * as M from '../three/motion';
import { P, X } from '../three/places';
import { Box, Chest3D, Egg3D, Sign } from '../three/props3d';
import { aabb } from '../three/kinematics';
import { At, EggArena3D, eggColliders, EventArena3D, eventColliders, Garden3D, gardenColliders, shiftBoxes } from '../three/sets3d';
import { SHOTS } from '../three/shots/S12.ts';
import type { Member3D } from '../three/performer';
import { BlockWipe, CornerCard } from '../ui';
import { COURSE as C, handsOf, hop, mem, ramp, Scene3D, useScene3D } from './common3d';

/** S12 — PERCOBAAN YANG GAGAL: kerja nyata, pembukaan tetap nol, lalu satu bunyi. */
const O = X('EGG', 0);
const G = 136;
const V = 204;
const B = 260;
const OPEN = 548;
export const Board3D = ({ lines }: { lines: string[] }) => (
	<group position={[-4.4, 0, 0.8]} rotation={[0, 0.45, 0]}>
		{[-0.9, 0.9].map((x) => (
			<Box key={x} p={[x, 1.0, 0]} s={[0.14, 2.0, 0.14]} c="#7A5230" />
		))}
		<Sign lines={lines} w={2.4} h={1.1} pos={[0, 1.75, 0.08]} bg="#F4EAD2" fg="#3A2B1E" border="#A97142" />
	</group>
);
export const boardBox = () => aabb('papan', O - 4.4, 1.2, 0.8, 1.2, 1.1, 0.1, 0.45);
export const S12 = () => {
	const { f, L } = useScene3D();
	const R1 = L('REXLOX_001');
	const A1 = L('ADMIN_TELUR_001');
	const R2 = L('REXLOX_002');
	const A2 = L('ADMIN_TELUR_002');
	const R3 = L('REXLOX_003');
	const STOP = 1018;
	const place = (fr: number) => (fr < G ? 'EGG' : fr < V ? 'GARDEN' : fr < B ? 'EVENT' : 'EGG');
	const here = place(f);
	const h1 = hop(O, 12, C.p2, C.p3);
	const h2 = hop(O, 36, C.p3, C.door, 0.5);
	const doorPt = P('EGG', 1.9, 1.8, -3);
	const members: Member3D[] = [
		mem('REXLOX', [[0, O + C.p2[0], -3, C.p2[1]], ...h1.keys, ...h2.keys, [54, O + 0.95, -3], [66, O + 1.12, -3], [G, X('GARDEN', -5.2), -0.6, 0, 'cut'], [G + 4, X('GARDEN', -5.2), -0.6], [G + 44, X('GARDEN', -7.9), -2.3], [V, X('EVENT', -0.6), 0.4, 0, 'cut'], [V + 18, X('EVENT', -0.6), 0.4], [V + 34, X('EVENT', 0.8), 0.4], [B, O - 0.2, 1.2, 0, 'cut'], [A1.e + 8, O - 0.2, 1.2], [A1.e + 52, O - 5.2, -0.6], [OPEN, O - 0.2, 1.4, 0, 'cut'], [R3.e + 6, O - 0.2, 1.4], [STOP, O - 2.8, 0.2]], {
			yaw: [[0, 1.4], [66, 1.45], [100, 1.0], [G, -1.2], [V, 0.3], [B, 0.5], [OPEN, 0.3], [STOP + 4, -1.0], [STOP + 20, 0.5]],
			gait: 'run',
			look: [[0, doorPt], [108, P('EGG', 1.3, 1.2, -2.0)], [126, doorPt], [G, P('GARDEN', -8.4, 1.0, -3.4)], [V, P('EVENT', 0.2, 0.6, 1.4)], [B, 'ADMIN_TELUR'], [R1.s + 20, doorPt], [R1.s + 60, 'ADMIN_TELUR'], [OPEN, P('EGG', -4.0, 1.6, 4.0)], [R2.s + 30, 'ADMIN_TELUR'], [A2.e + 4, P('EGG', 0.1, 1.2, 2.6)], [R3.s - 6, 'ADMIN_TELUR'], [R3.s + 40, P('EGG', -2.9, 1.4, -3)], [STOP, P('EGG', 2.0, 2.0, 5)]],
			acts: [{ from: -5, to: 58, clip: M.hugEgg, blendIn: 1 }, h1.act, h2.act, { from: 68, to: 98, clip: M.pushBraced }, { from: 104, to: G - 4, clip: M.takeNotes }, { from: G, to: V - 4, clip: M.carryBook, blendIn: 1 }, { from: V + 2, to: V + 18, clip: M.workLow }, { from: V + 36, to: B - 2, clip: M.takeNotes }, { from: R1.s + 14, to: R1.s + 66, clip: M.pointSide('R', -0.3) }, { from: A1.s + 60, to: A1.e, clip: M.nod }, { from: OPEN + 10, to: R2.s - 8, clip: M.weightShift(1) }, { from: R2.s, to: R2.e + 20, clip: M.slump }, { from: A2.e + 6, to: A2.e + 40, clip: M.lookAtFeet }, { from: R3.s + 6, to: R3.e - 6, clip: M.firmBeat(40, 'L') }, { from: STOP + 4, to: STOP + 30, clip: M.reactBeat }],
			face: [[0, { eyes: 'focus', brows: 'focus', mouth: 'firm' }], [66, { eyes: 'focus', brows: 'worried', mouth: 'firm' }], [OPEN, { eyes: 'listen', brows: 'up', mouth: 'closed' }], [R2.s - 20, { eyes: 'listen', brows: 'worried', mouth: 'firm', blink: true }], [R3.s - 8, { eyes: 'firm', brows: 'neutral', mouth: 'smallSmile' }], [STOP, { eyes: 'wide', brows: 'up', mouth: 'closed' }]],
		}),
		mem('ADMIN_TELUR', [[0, O + 2.0, 1.2]], { yaw: [[0, -0.7], [OPEN, -0.5]], visible: (fr) => (fr >= B ? 1 : 0), look: [[0, 'REXLOX'], [A1.s + 40, P('EGG', -2.9, 1.4, -2)], [A1.s + 70, 'REXLOX'], [OPEN, P('EGG', -3.4, 1.6, 4.4)], [R2.s, 'REXLOX']], acts: [{ from: R1.s + 70, to: A1.s + 30, clip: M.takeNotes }, { from: A1.s + 38, to: A1.e, clip: M.pointSide('R', -0.3) }, { from: OPEN, to: R2.s - 4, clip: M.weightShift(-1) }, { from: A2.s + 6, to: A2.e, clip: M.explain('L') }, { from: R3.e - 6, to: STOP, clip: M.nod }] }),
	];
	return (
		<Scene3D
			members={members}
			shots={SHOTS}
			light={here === 'GARDEN' ? 'garden' : here === 'EVENT' ? 'event' : f >= 636 && f < R3.s - 8 ? 'eggLow' : 'egg'}
			background="#E8D8B8"
			collide={(fr) => {
				const p = place(fr);
				return p === 'EGG' ? [...shiftBoxes('EGG', eggColliders()), ...(fr < OPEN ? [aabb('pintu3', O + 1.9, 1.5, -3, 0.11, 1.5, 1.0)] : [boardBox()])] : p === 'GARDEN' ? shiftBoxes('GARDEN', gardenColliders(0)) : shiftBoxes('EVENT', eventColliders(0));
			}}
			anchors={() => ({ nol: { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] }, inv: { pos: P('EGG', 0, 2, 0), normal: [0, 0, 1] } })}
			inserts={{
				nol: { type: 'panel', data: { title: 'STEAL AN EGG', tone: 'teal', blocks: [{ k: 'stat', label: 'PEMAIN PUBLIK', value: '0', tone: 'red' }, { k: 'note', text: 'PEMBARUAN 1 DIBUKA' }] } },
				inv: { type: 'panel', data: { title: 'INVENTARIS REXLOX', tone: 'plain', blocks: [{ k: 'grid', total: 8, filled: f < A2.e + 40 ? 1 : 1, kind: 'item' }, { k: 'rows', rows: [['Sepatu emas', 'TERJUAL', 'gold']] }, { k: 'note', text: f > A2.e + 38 ? 'DITUTUP' : 'ROBUX: 0' }] } },
			}}
			checks={{ contacts: [{ id: 'S12-pintu', who: 'REXLOX', part: 'anyHand', frame: 84, target: (_c, q) => [Math.min(q[0] + 0.22, O + 1.79) - 0.22, q[1], q[2]], tol: 0.25 }] }}
			world={(cast) => {
				const h = handsOf(cast.REXLOX.pose, 'REXLOX');
				const fx = Math.sin(cast.REXLOX.pose.yaw) * 0.16;
				const fz = Math.cos(cast.REXLOX.pose.yaw) * 0.16;
				return here === 'EGG' ? (
					<>
						<At place="EGG">
							<EggArena3D f={f} door={f < OPEN ? 0.02 : 1} egg={1} bars={f < OPEN ? 0.3 : 1} board={f >= OPEN ? <Board3D lines={['PEMBARUAN 1', 'TANTANGAN BARU']} /> : null} />
						</At>
						{f < 60 ? <Egg3D pos={[h.mid[0] + fx, h.mid[1] + 0.16, h.mid[2] + fz]} s={0.32} c="#8FE3F0" /> : f < G ? <Egg3D pos={[O + 0.3, 0.32, -2.2]} s={0.32} c="#8FE3F0" /> : null}
					</>
				) : here === 'GARDEN' ? (
					<>
						<At place="GARDEN">
							<Garden3D f={f} grow={0.9} />
						</At>
						<Box p={[h.mid[0] + fx, h.mid[1] + 0.2, h.mid[2] + fz]} s={[0.55, 0.42, 0.55]} c="#F08A24" r={0.18} />
					</>
				) : (
					<At place="EVENT">
						<EventArena3D f={f} lights={0.4} simple={1} />
						{[-0.6, 0.8, 2.2].map((x, i) => (
							<Chest3D key={x} pos={[x, 0, 1.6]} yaw={Math.PI} open={ramp(f, V + 6 + i * 18, V + 16 + i * 18)} />
						))}
					</At>
				);
			}}
			overlay={
				<>
					<CornerCard text="LAPORAN" value="1" from={110} to={G - 2} color="#5EEAD4" />
					<CornerCard text="LAPORAN" value="2" from={G + 40} to={V - 2} color="#5EEAD4" />
					<CornerCard text="LAPORAN" value="3" from={V + 34} to={B - 2} color="#5EEAD4" />
					<CornerCard text="PEMAIN PUBLIK" value="0" from={640} to={R2.s - 8} color="#FF9C9C" />
					<BlockWipe at={G} color="#3E6B33" len={8} />
					<BlockWipe at={V} color="#3A2B5E" len={8} />
					<BlockWipe at={B} color="#A34E2B" len={8} />
					<BlockWipe at={OPEN} color="#A97142" />
				</>
			}
		/>
	);
};
