import { SPECS } from '../npc/cast';
import { evaluateFrame, kinOfCast, makeCamera, screenArea, type Cam } from '../three/framing';
import type { CastFrame } from '../three/performer';
import { bodyOf, NEUTRAL, type Pose3D } from '../three/Rig3D';
import { kinematics } from '../three/kinematics';
import { gait } from '../three/motion';

const { PEDAGANG, REXLOX } = SPECS;

/**
 * Acceptance tests for the OTS rule (PRODUCTION_DIRECTION.md §5):
 *  - REJECT: the S01-04 case — the camera sits behind Rexlox's head and his
 *    hair/head covers Ayah's eyes/mouth while Ayah speaks;
 *  - ACCEPT: a clean OTS — Rexlox's shoulder at the frame edge (≤ 20 % of the
 *    frame), Ayah's eyes and mouth clear, face inside the margins.
 */
const cf = (pose: Partial<Pose3D>): CastFrame =>
	({
		pose: { ...NEUTRAL, ...pose },
		face: { state: { from: 'senang', to: 'senang', progress: 1, blink: 0 }, mouth: 0, lookX: 0, lookY: 0 },
		visible: 1,
		head: [pose.x ?? 0, 2.0, pose.z ?? 0],
	}) as CastFrame;

export const otsTests = () => {
	const cast: Record<string, CastFrame> = {
		REXLOX: cf({ x: 0, z: 0, yaw: 0 }),
		PEDAGANG: cf({ x: 1.3, z: 2.8, yaw: Math.PI - 0.35 }),
	};
	const kin = kinOfCast(cast, { REXLOX, PEDAGANG });
	const face = kin.PEDAGANG.mouth;
	const look: Cam['look'] = [face.x, face.y + 0.15, face.z];
	// Camera on the line Ayah → Rexlox, behind his head: his head/hair covers Ayah.
	const bad: Cam = { pos: [-0.63, 2.3, -1.36], look, fov: 30 };
	// Behind his left shoulder, offset to the side: shoulder at the frame edge, Ayah clear.
	const good: Cam = { pos: [0.7, 2.2, -1.4], look, fov: 30 };
	const rb = evaluateFrame({ cam: bad, kin, world: [], speaker: 'PEDAGANG', captionOn: true, otsShoulder: 'REXLOX' });
	const rg = evaluateFrame({ cam: good, kin, world: [], speaker: 'PEDAGANG', captionOn: true, otsShoulder: 'REXLOX' });
	const badRejected = rb.v.some((v) => v.rule === 'landmark-occluded' && (v.occluder ?? '').startsWith('REXLOX'));
	const area = screenArea(makeCamera(good), kin.REXLOX.parts).area;
	// A real OTS: the shoulder IS in the picture (≥ 2 %) and still passes every rule.
	const goodAccepted = rg.v.length === 0 && area >= 0.02;
	return { badRejected, goodAccepted, bad: rb.v, good: rg.v, goodShoulderArea: area };
};

/** Probe used to tune the fixture (same scene, any camera position). */
export const otsProbe = (pos: [number, number, number], fov = 30) => {
	const cast: Record<string, CastFrame> = { REXLOX: cf({ x: 0, z: 0, yaw: 0 }), PEDAGANG: cf({ x: 1.3, z: 2.8, yaw: Math.PI - 0.35 }) };
	const kin = kinOfCast(cast, { REXLOX, PEDAGANG });
	const m = kin.PEDAGANG.mouth;
	return evaluateFrame({ cam: { pos, look: [m.x, m.y + 0.15, m.z], fov }, kin, world: [], speaker: 'PEDAGANG', captionOn: true, otsShoulder: 'REXLOX' }).v;
};

/** Gait probe: a straight walk along +Z (yaw 0); returns stance-foot drift per step (should be ~0). */
export const gaitProbe = () => {
	const B = bodyOf(REXLOX);
	const rows: string[] = [];
	for (let d = 0; d <= 1.2; d += 0.05) {
		const g = gait(d, 'walk', B);
		const pose = { ...NEUTRAL, ...g, z: d, hipY: g.hipY ?? 0 } as Pose3D;
		const k = kinematics(REXLOX, pose);
		rows.push(`d ${d.toFixed(2)} L(${k.footL.y.toFixed(3)},${k.footL.z.toFixed(3)}) R(${k.footR.y.toFixed(3)},${k.footR.z.toFixed(3)}) legL ${(g.legLFwd ?? 0).toFixed(2)} legR ${(g.legRFwd ?? 0).toFixed(2)}`);
	}
	return rows;
};

/** Sign probe: face normal for a pitched head. */
export const pitchProbe = (p: number) => kinematics(REXLOX, { ...NEUTRAL, headPitch: p }).faceN.toArray().map((v) => +v.toFixed(3));
