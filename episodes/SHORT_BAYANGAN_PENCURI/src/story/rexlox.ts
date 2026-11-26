import { gait } from '../three/motion';
import { NEUTRAL, type Pose3D } from '../three/Rig3D';
import type { FaceAct } from '../three/faceAct';
import { clamp, lerp, recordTrack, smooth, stepTrack, track, win, type V3 } from './ease';
import { B, GRIP, aimArm, gripAt, gripForCoin, gripOnBucket, heldCoinAt, pocketAt, shoulderAt, standToReach } from './ik';
import { BUCKET_HOME, BUCKET_TRAP, DROP, KNEEL, POSE_S1, POSE_S3, POSE_S6, S1, S2, S3, S4, S6, SIT, SWITCH_A_POS, S_CENTER, S_END, S_SIT, UNDER_YAW } from './geometry';
import { B_ROLL, lampB, switchBPos } from './lamps';
import { C05_FLOOR, C_P1, C_STACK } from './stage';

/**
 * REXLOX's performance (one actor, no dialogue). Pure functions of the frame.
 *
 *  - MOVES: where the body travels. Legs come from the master-rig gait with
 *    LOCKED stance feet (motion.ts): the stride is driven by the distance
 *    travelled, so the feet never skate whatever the speed profile.
 *  - YAW: facing. POSE: posture / gaze / gesture keys (each field eases
 *    between the keys that set it; acting = anticipation → action → settle).
 *  - REACH: a hand aimed EXACTLY at a prop (IK on the straight R6 arm) —
 *    coins, pedestal, switches, the bucket, the lamp pole. These are the
 *    contact frames the checker measures.
 *  - FACE: layered master-face channels (eyes first, brows, then mouth).
 *    The mouth never lip-syncs: there is no speech in this film.
 */

type Move = { from: number; to: number; a: [number, number]; b: [number, number]; kind: 'walk' | 'run' | 'back'; acc?: number; dec?: number };

/* ---------------- key positions ---------------- */
const KNEEL_XZ = S4;
/** SH10 pick-up: he comes from the right, faces the trap (−x, slightly to the wall), left hand on its camera-side wall. */
const PICK_YAW = -Math.PI / 2 - 0.35;
const PICK_GRIP: V3 = [C05_FLOOR[0] + 0.32 * Math.sin(0.6), 0.27, C05_FLOOR[2] + 0.32 * Math.cos(0.6)];
const PICK_XZ: [number, number] = standToReach(PICK_GRIP, 'L', { yaw: PICK_YAW, lean: 0.95, hipY: KNEEL.hipY, legLFwd: 1.1, legRFwd: -1.1 }, PICK_YAW + 0.5);
/** SH10–SH11: LEFT of the drop point, facing +x, the bucket (held in front of the chest) right under the bag. */
const S_UNDER: [number, number] = [DROP[0] - 0.56, DROP[1]];
/** Pushing lamp B: stand behind the pole along the roll direction. */
const B0 = lampB(B_ROLL.from).base;
const B1 = lampB(B_ROLL.to).base;
const ROLL_DIR = (() => {
	const dx = B1[0] - B0[0];
	const dz = B1[2] - B0[2];
	const d = Math.hypot(dx, dz);
	return [dx / d, dz / d] as [number, number];
})();
const PUSH_BACK = 0.32 + 0.7; // body centre to pole (handle 0.32 behind the pole, arms forward, slight lean)
const ROLL_YAW = Math.atan2(ROLL_DIR[0], ROLL_DIR[1]);
const PUSH_A: [number, number] = [B0[0] - ROLL_DIR[0] * PUSH_BACK, B0[2] - ROLL_DIR[1] * PUSH_BACK];
const PUSH_B: [number, number] = [B1[0] - ROLL_DIR[0] * PUSH_BACK, B1[2] - ROLL_DIR[1] * PUSH_BACK];
/** After the lock he steps to the stage-side of the pole and reaches the switch with the right hand. */
const SW_YAW = Math.PI / 2 + 0.5;
const AT_SWITCH_B: [number, number] = standToReach(switchBPos(762), 'R', { yaw: SW_YAW }, SW_YAW - 0.35);

export const MOVES: Move[] = [
	// SH02: two steps toward the thief to test it
	{ from: 88, to: 108, a: S1, b: S2, kind: 'walk' },
	// SH03 the race: anticipation 133–146, run 146–205 with a braking finish
	{ from: 146, to: 205, a: S2, b: S3, kind: 'run', acc: 0.12, dec: 0.2 },
	// SH04 two steps to the kneeling spot by the wall, pulling C05 from the pocket on the way
	{ from: 248, to: 264, a: S3, b: KNEEL_XZ, kind: 'walk', acc: 0.25, dec: 0.4 },
	// stand up and step beside the trap, then sit
	{ from: 284, to: 296, a: KNEEL_XZ, b: S_SIT, kind: 'walk' },
	// SH05 up from the floor and over to the work spot (eyes on the switch)
	{ from: 445, to: 463, a: S_SIT, b: S6, kind: 'walk' },
	// SH08 to the parked lamp B, then rolling it to the far corner
	{ from: 674, to: 712, a: S6, b: PUSH_A, kind: 'walk' },
	{ from: B_ROLL.from, to: B_ROLL.to, a: PUSH_A, b: PUSH_B, kind: 'walk' },
	{ from: 743, to: 752, a: PUSH_B, b: AT_SWITCH_B, kind: 'walk' },
	// SH09 back to the centre front: the two silhouettes copy the walk for a moment
	{ from: 772, to: 786, a: AT_SWITCH_B, b: [AT_SWITCH_B[0] + 0.1, S_CENTER[1] + 0.3], kind: 'walk' },
	{ from: 786, to: 806, a: [AT_SWITCH_B[0] + 0.1, S_CENTER[1] + 0.3], b: S_CENTER, kind: 'walk' },
	// SH10 to the bucket (inverted trap) and with it under the bag
	{ from: 872, to: 904, a: S_CENTER, b: PICK_XZ, kind: 'walk' },
	{ from: 922, to: 950, a: PICK_XZ, b: S_UNDER, kind: 'walk' },
	// SH11 away from the wall with the coins, to the front (footsteps on the planted steps)
	{ from: 1128, to: 1162, a: S_UNDER, b: S_END, kind: 'walk' },
];

/** Normalised distance along a move with acceleration / deceleration phases (trapezoid speed). */
const travel = (u: number, acc = 0.25, dec = 0.25) => {
	const t = clamp(u);
	const vmax = 1 / (1 - acc / 2 - dec / 2);
	if (t < acc) return (vmax * t * t) / (2 * acc);
	if (t > 1 - dec) {
		const r = 1 - t;
		return 1 - (vmax * r * r) / (2 * dec);
	}
	return vmax * (acc / 2 + (t - acc));
};

export const posAt = (f: number): { x: number; z: number; move?: Move; dist: number; len: number } => {
	let last: [number, number] = S1;
	for (const m of MOVES) {
		if (f < m.from) break;
		const len = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]);
		if (f < m.to) {
			const k = travel((f - m.from) / (m.to - m.from), m.acc ?? 0.3, m.dec ?? 0.3);
			return { x: lerp(m.a[0], m.b[0], k), z: lerp(m.a[1], m.b[1], k), move: m, dist: k * len, len };
		}
		last = m.b;
	}
	return { x: last[0], z: last[1], dist: 0, len: 0 };
};

/* ---------------- facing ---------------- */
const toward = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
export const YAW: [number, number][] = [
	[0, POSE_S1.yaw!],
	// SH02: turns only part-way toward the thief (face stays three-quarter to the camera)
	[70, POSE_S1.yaw!],
	[86, 1.0],
	[96, 0.7],
	[110, 0.95],
	[124, 1.0],
	// SH03: turn toward the stack (left), run, brake facing the camera
	[132, -0.9],
	[146, -1.45],
	[196, -1.4],
	[206, POSE_S3.yaw!],
	// looks back up at the bag (thief at the right): face to the camera, head up-right
	[218, 0.35],
	[250, 0.35],
	// SH04: sideways (profile) to kneel, then sits three-quarter to the camera
	[262, KNEEL.yaw!],
	[282, KNEEL.yaw!],
	[290, toward(KNEEL_XZ, S_SIT)],
	[298, SIT.yaw!],
	[384, SIT.yaw!],
	// SH05: up; looks at the thief (right), along the beam to lamp A (left-front), at the switch, walks to the work spot
	[398, 0.3],
	[418, 0.65],
	[430, -0.55],
	[440, -0.2],
	[453, toward(S_SIT, S6)],
	[458, toward(S_SIT, S6)],
	[464, POSE_S6.yaw!],
	// SH06–SH07 three-quarter to the camera at the work spot
	[680, POSE_S6.yaw!],
	// SH08: to lamp B, roll, lock
	[680, toward(S6, PUSH_A)],
	[710, toward(S6, PUSH_A)],
	[716, ROLL_YAW],
	[740, ROLL_YAW],
	[748, SW_YAW],
	[770, SW_YAW],
	// SH09: walk to his spot in the wide, then face the camera (innocent)
	[776, 0.05],
	[784, 0.05],
	[792, -1.45],
	[802, -1.45],
	[808, -0.15],
	[872, -0.15],
	// SH10: to the bucket, then to the drop point (profile to the camera)
	[878, toward(S_CENTER, PICK_XZ)],
	[898, toward(S_CENTER, PICK_XZ)],
	[904, PICK_YAW],
	[914, PICK_YAW],
	[926, toward(PICK_XZ, S_UNDER)],
	[944, toward(PICK_XZ, S_UNDER)],
	[954, UNDER_YAW],
	[1058, UNDER_YAW],
	// SH11: turns to the camera with the full bucket (proof), pours, walks to the front
	[1072, -0.1],
	[1126, -0.1],
	[1132, toward(S_UNDER, S_END)],
	[1156, toward(S_UNDER, S_END)],
	[1166, 0.1],
	[1320, 0.1],
];

/* ---------------- posture / gesture / gaze keys ---------------- */
type P = Partial<Pose3D>;
/** Crouch by h with the stiff R6 legs in a lunge (feet stay on the floor: hipY = L·(cos a − 1)). */
const crouch = (h: number): P => {
	const a = Math.acos(Math.max(-1, 1 - h / B.legVis));
	return { hipY: -h, legLFwd: a, legRFwd: -a };
};
const UPRIGHT: P = { hipY: 0, legLFwd: 0, legRFwd: 0 };
const KNEEL_LEGS: P = { hipY: KNEEL.hipY, legLFwd: KNEEL.legLFwd, legRFwd: KNEEL.legRFwd };
const CROSS: P = { armLFwd: 1.32, armLOut: -0.5, armRFwd: 1.5, armROut: -0.46 };
export const POSE: [number, P][] = [
	// SH01: already reaching (the left arm is driven by REACH), confident lean
	[0, { lean: 0.12, headYaw: 0.25, headPitch: 0.12, armRFwd: 0.05, armROut: 0.12, tilt: -0.04 }],
	[24, { lean: 0.14, headYaw: 0.3, headPitch: 0.2 }],
	// stops dead
	[30, { lean: 0.06, rootPitch: -0.02 }],
	// SH02: looks at the empty hand (held up in front of the face)
	[56, { headYaw: 0.05, headPitch: 0.28, lean: 0.02, rootPitch: 0 }],
	[70, { headYaw: 0.0, headPitch: 0.3 }],
	// turns the head toward the thief on the wall (right-back); the face stays toward the camera
	[80, { headYaw: 0.15, headPitch: -0.12 }],
	[92, { headYaw: 0.35, headPitch: -0.25, armRFwd: 0.05, armROut: 0.12 }],
	// test: raises the right hand and wiggles it
	[98, { armRFwd: 0.3, armROut: 1.9 }],
	[104, { armROut: 2.2 }],
	[110, { armROut: 1.85 }],
	[116, { armROut: 2.1, headPitch: -0.3 }],
	[124, { armRFwd: 0.1, armROut: 0.15, headPitch: -0.25 }],
	// SH03: sees the stack, anticipation crouch
	[130, { headYaw: -0.4, headPitch: 0.05, lean: 0.05, hipY: 0 }],
	[136, { headYaw: -0.1 }],
	[140, { lean: 0.42, ...crouch(0.12), armLFwd: -0.7, armRFwd: -0.7, armLOut: 0.15, armROut: 0.15, headPitch: -0.25 }],
	[146, { lean: 0.38, ...crouch(0.1) }],
	// braking: leans back, then stands, grabbing air
	[196, { lean: 0.2, ...UPRIGHT, headPitch: -0.1 }],
	[204, { lean: -0.22, rootPitch: -0.05, headPitch: 0.05 }],
	[212, { lean: 0.08, rootPitch: 0, armLFwd: 0.2, armLOut: 0.15 }],
	// annoyed: looks up at the bag, fists down
	[226, { ...UPRIGHT, lean: -0.05, headPitch: -0.42, headYaw: 0.45, armLFwd: 0.1, armLOut: 0.05, armRFwd: 0.1, armROut: 0.05, tilt: 0 }],
	[244, { headPitch: -0.38, tilt: 0.05, headYaw: 0.4 }],
	// SH04: pulls C05 from the pocket, kneels to the floor
	[252, { headPitch: 0.0, lean: 0.02, tilt: 0 }],
	[258, { headPitch: 0.35 }],
	[266, { ...KNEEL, yaw: undefined }],
	[278, { ...KNEEL, yaw: undefined, headPitch: 0.5 }],
	[284, { ...UPRIGHT, lean: 0.05, headPitch: 0.2 }],
	// sits beside the trap, arms crossed, smug
	[294, { hipY: 0, lean: 0.1 }],
	[302, { ...SIT, yaw: undefined, headPitch: -0.05, headYaw: -0.25, ...CROSS }],
	[318, { headPitch: -0.15, headYaw: 0.05, lean: -0.12 }],
	[350, { headPitch: -0.12, headYaw: 0.05 }],
	// notices: glances at the bucket (on his right), reaches for it (REACH), lifts it
	[358, { headYaw: 0.55, headPitch: 0.2, lean: -0.02, armLFwd: 0.3, armLOut: 0.12, armRFwd: 0.4, armROut: 0.1 }],
	[372, { headYaw: 0.6, headPitch: 0.3, lean: 0.1, rootRoll: -0.05 }],
	[384, { headYaw: 0.3, headPitch: 0.2, lean: 0.05, rootRoll: 0 }],
	// SH05: gets up from the floor
	[386, { ...SIT, yaw: undefined }],
	[391, { lean: 0.35, hipY: KNEEL.hipY, legLFwd: 1.1, legRFwd: 1.1, legLOut: 0, legROut: 0 }],
	[398, { hipY: 0, legLFwd: 0, legRFwd: 0, legLOut: 0, legROut: 0, lean: 0.05, headPitch: 0.3, headYaw: 0 }],
	// coin in the palm (left), pocket pulled inside-out (right)
	[414, { headPitch: 0.36, headYaw: 0.1 }],
	// follows the silhouette back to lamp A, then the switch
	[424, { headPitch: -0.3, headYaw: 0.35 }],
	[432, { headPitch: -0.1, headYaw: -0.3 }],
	[440, { headPitch: 0.15, headYaw: 0.25 }],
	[452, { headPitch: 0.05, headYaw: 0.25 }],
	// SH06
	[462, { headPitch: 0.1, headYaw: 0.35, lean: 0.03 }],
	[474, { headYaw: -0.25, headPitch: 0.05 }],
	[488, { headYaw: -0.15, headPitch: -0.2 }],
	[500, { headYaw: 0.15, headPitch: -0.18 }],
	[512, { headYaw: 0.4, headPitch: 0.1 }],
	// tests the empty air where the arm came from (right hand waves), relieved
	[524, { armRFwd: 0.9, armROut: 1.2, headYaw: 0.05, headPitch: -0.1 }],
	[530, { armRFwd: 1.15, armROut: 0.7 }],
	[536, { armRFwd: 0.8, armROut: 1.3 }],
	[544, { armRFwd: 0.1, armROut: 0.12, headPitch: 0.15, headYaw: 0.25, lean: -0.04 }],
	// SH07: (switch by REACH) admires the coin, the arm comes, the coin is gone
	[570, { headPitch: 0.25, headYaw: 0.3 }],
	[600, { headPitch: 0.3, headYaw: 0.35 }],
	[610, { headPitch: 0.34, headYaw: 0.3 }],
	[622, { lean: 0.15, tilt: 0, headPitch: 0.42 }],
	// shoulders drop
	[632, { lean: 0.24, headPitch: 0.5, armLFwd: 0.05, armLOut: -0.04, armRFwd: 0.05, armROut: -0.04, ...crouch(0.03) }],
	[652, { lean: 0.24, headPitch: 0.45 }],
	// SH08: looks at lamp A (front left), then at lamp B (right)
	[660, { lean: 0.06, ...UPRIGHT, headPitch: -0.05, headYaw: 0.7, armLFwd: 0.08, armLOut: 0.08, armRFwd: 0.08, armROut: 0.08 }],
	[670, { headYaw: 0.75, headPitch: -0.1 }],
	[678, { headYaw: -0.8, headPitch: -0.02 }],
	[690, { headYaw: -0.25, headPitch: 0.0 }],
	[700, { headYaw: 0.0 }],
	// idea (706): small grin, then hands to the pole (REACH) and push
	[712, { lean: 0.15 }],
	[738, { lean: 0.16 }],
	// lock the wheel with the foot (right leg taps down)
	[740, { lean: 0.02, legRFwd: 0 }],
	[742, { legRFwd: 0.32, legROut: 0.1 }],
	[745, { legRFwd: 0.0, legROut: 0 }],
	// SH09: walks back, plays innocent (hands behind the back, eyes to the side)
	[806, { armLFwd: -0.5, armLOut: -0.2, armRFwd: -0.5, armROut: -0.2, headPitch: -0.05, headYaw: 0, tilt: 0.04, lean: -0.03 }],
	[830, { tilt: -0.04, headYaw: 0.12 }],
	[856, { tilt: 0.03, headYaw: -0.1 }],
	// SH10: looks up at the tug-of-war, gets the bucket
	[866, { headPitch: -0.5, tilt: 0, armLFwd: 0.05, armLOut: 0.08, armRFwd: 0.05, armROut: 0.08 }],
	[878, { headPitch: -0.45, headYaw: -0.2 }],
	[886, { headPitch: 0.05, headYaw: 0 }],
	[900, { lean: 0.2, headPitch: 0.3, ...UPRIGHT }],
	[905, { lean: 0.95, ...KNEEL_LEGS, headPitch: 0.4 }],
	[909, { lean: 0.95, ...KNEEL_LEGS }],
	[920, { lean: 0.04, ...UPRIGHT, headPitch: 0.05 }],
	// under the bag, bucket up, waiting, eyes up
	[954, { ...UPRIGHT, lean: -0.06, headPitch: -0.45 }],
	[960, { headYaw: 0.45 }],
	[996, { headPitch: -0.5, headYaw: 0.45, lean: -0.06 }],
	[1008, { headPitch: -0.3, lean: -0.12 }], // leans back a little as the coins start to fall in front of him
	[1046, { headPitch: 0.1, lean: -0.12, headYaw: 0.35 }],
	[1058, { headPitch: 0.15, headYaw: 0.4, lean: -0.05 }],
	[1066, { headYaw: 0 }],
	// SH11: proud (bucket up), pours into the pocket, puts the bucket down
	[1072, { headPitch: 0.15, lean: -0.08 }],
	[1090, { headPitch: 0.25, lean: 0.06 }],
	[1112, { ...UPRIGHT, headPitch: 0.3, lean: 0.1 }],
	[1118, { lean: 0.75, ...KNEEL_LEGS, headPitch: 0.35 }],
	[1124, { lean: 0.75, ...KNEEL_LEGS }],
	[1132, { lean: 0.03, ...UPRIGHT, headPitch: -0.05 }],
	// SH12: satisfied walk, stops; hand to the pocket, C06 up to admire
	[1152, { headPitch: 0.0, headYaw: 0.0, tilt: 0.02 }],
	[1200, { headPitch: -0.05, tilt: -0.02 }],
	[1236, { headPitch: 0.25 }],
	[1256, { headPitch: 0.1, headYaw: -0.15, armLFwd: -0.3, armLOut: 0.1 }],
	[1319, { headPitch: 0.06, headYaw: -0.12 }],
];

/* ---------------- hand contacts (IK) ---------------- */
export type Reach = { id: string; from: number; to: number; side: 'L' | 'R'; target: (f: number) => V3; in?: number; out?: number; /** frame where the grip must touch the target (checked) */ contact?: number };

const pocketL = (f: number) => pocketAt(rexBody(f), 'L');
const pocketR = (f: number) => pocketAt(rexBody(f), 'R');
/** C06 held up in the left palm in front (SH06–SH07): a fixed point relative to the body. */
const holdUp = (side: 'L' | 'R', fwd: number, up: number, across: number) => (f: number): V3 => {
	const p = rexBody(f);
	const sh = shoulderAt(p, side);
	const s = side === 'L' ? 1 : -1;
	const c = Math.cos(p.yaw);
	const sn = Math.sin(p.yaw);
	const lx = -s * across;
	return [sh[0] + lx * c + fwd * sn, sh[1] + up, sh[2] - lx * sn + fwd * c];
};

/** Bucket grip points that Rexlox needs (resolved in bucket.ts, constants here). */
export const BUCKET_LIFT_GRIP: V3 = gripOnBucket(C05_FLOOR, shoulderAt({ ...NEUTRAL, ...SIT, x: S_SIT[0], z: S_SIT[1] }, 'L'), 0.27, 0.32);
/** Lift of the trap 368–388: up 0.42 and back down onto the same spot. */
export const LIFT = { from: 368, up: 375, hold: 381, down: 388 };
export const liftGrip = (f: number): V3 => [BUCKET_LIFT_GRIP[0], BUCKET_LIFT_GRIP[1] + 0.42 * Math.min(smooth((f - LIFT.from) / (LIFT.up - LIFT.from)), 1 - smooth((f - LIFT.hold) / (LIFT.down - LIFT.hold))), BUCKET_LIFT_GRIP[2]];
export const BUCKET_PICK_GRIP: V3 = PICK_GRIP;

/** Two-handed hold in front of the chest (body-local): mid point between the hands. */
export const HOLD2 = { fwd: 0.55, side: 0.32 };
export const hold2Mid = (f: number): V3 => {
	const p = rexBody(f);
	const L = shoulderAt(p, 'L');
	const R = shoulderAt(p, 'R');
	const mx = (L[0] + R[0]) / 2;
	const mz = (L[2] + R[2]) / 2;
	const shY = (L[1] + R[1]) / 2;
	const raise = track([[1056, 0], [1066, 0], [1078, 0.18], [1090, 0.18], [1100, 0], [1112, -0.05]], f);
	const dx = 0.732 - HOLD2.side; // shoulder pivot → grip, sideways
	const lim = Math.sqrt(GRIP * GRIP - dx * dx - 0.004);
	// 1112–1124: down to the floor (bucket base at y 0 → grip line at 0.31)
	const want = lerp(-0.1 + raise, 0.27 - shY, smooth((f - 1112) / 12));
	const dy = Math.max(-lim, Math.min(lim, want));
	const dz = Math.sqrt(Math.max(0.004, GRIP * GRIP - dx * dx - dy * dy));
	const mid: V3 = [mx + Math.sin(p.yaw) * dz, shY + dy, mz + Math.cos(p.yaw) * dz];
	return mid;
};
const hold2Hand = (side: 'L' | 'R') => (f: number): V3 => {
	const p = rexBody(f);
	const m = hold2Mid(f);
	const s = side === 'L' ? 1 : -1;
	return [m[0] + Math.cos(p.yaw) * HOLD2.side * s, m[1], m[2] - Math.sin(p.yaw) * HOLD2.side * s];
};

export const REACH: Reach[] = [
	// SH01: left hand already on its way to C01 at frame 0; arrives where the coin WAS (f22) and closes on air
	// (his hand is still 0.3 short when the thief takes the coin at 18; it closes on the empty easel at ~26)
	{ id: 'C01-miss', from: -12, to: 56, side: 'L', target: (f) => gripForCoin(rexBody(f), 'L', C_P1, f < 22 ? 0.55 : 0.05), in: 38, out: 14 },
	// SH02: the empty hand brought up in front of the eyes
	{ id: 'look-hand', from: 44, to: 86, side: 'L', target: holdUp('L', 0.55, -0.2, -0.05), in: 12, out: 8 },
	// SH03: right hand reaches the stack top at the brake — the stack has just gone (grabs air)
	{ id: 'stack-miss', from: 194, to: 222, side: 'R', target: (f) => gripForCoin(rexBody(f), 'R', C_STACK[2]), in: 8, out: 10 },
	// SH04: C05 out of the pocket (right), down on the floor (contact 268)
	{ id: 'pocket-C05', from: 255, to: 267, side: 'R', target: pocketR, in: 5, out: 6, contact: 260 },
	{ id: 'place-C05', from: 261, to: 273, side: 'R', target: (f) => gripForCoin(rexBody(f), 'R', C05_FLOOR), in: 9, out: 3, contact: 270 },
	// left hand takes the bucket at home (270) and slams it over C05 (278)
	{ id: 'bucket-home', from: 270, to: 279, side: 'R', target: () => BUCKET_HOME.grip, in: 4, out: 5, contact: 274 },
	{ id: 'bucket-trap', from: 274, to: 286, side: 'R', target: () => BUCKET_TRAP.grip, in: 4, out: 6, contact: 278 },
	// lifts the trap while sitting (366–372), looks in, puts it back (388)
	{ id: 'bucket-lift', from: 362, to: 394, side: 'L', target: (f) => liftGrip(f), in: 6, out: 6, contact: 368 },
	// SH05: C06 out of the pocket with the LEFT hand, shown in the palm; right hand pulls the pocket lining out
	{ id: 'pocket-C06', from: 396, to: 412, side: 'L', target: pocketL, in: 5, out: 6, contact: 402 },
	{ id: 'palm-C06', from: 406, to: 470, side: 'L', target: holdUp('L', 0.55, -0.1, -0.2), in: 8, out: 6 },
	{ id: 'lining', from: 408, to: 434, side: 'R', target: pocketR, in: 5, out: 8, contact: 414 },
	// SH06: C06 on pedestal 1 (left, 471), switch A OFF (right, 474), C06 back (left, 519)
	{ id: 'put-C06', from: 464, to: 482, side: 'L', target: (f) => gripForCoin(rexBody(f), 'L', C_P1), in: 7, out: 8, contact: 471 },
	{ id: 'switch-off', from: 466, to: 486, side: 'R', target: () => SWITCH_A_POS, in: 7, out: 9, contact: 474 },
	{ id: 'take-C06', from: 510, to: 528, side: 'L', target: (f) => gripForCoin(rexBody(f), 'L', C_P1), in: 8, out: 8, contact: 519 },
	{ id: 'admire-C06', from: 524, to: 616, side: 'L', target: holdUp('L', 0.5, -0.1, -0.3), in: 10, out: 14 },
	// SH07: switch A ON (right, 567)
	{ id: 'switch-on', from: 558, to: 578, side: 'R', target: () => SWITCH_A_POS, in: 8, out: 10, contact: 567 },
	// SH08: both hands on the pole of lamp B (roll + turn), then the switch
	{ id: 'handle-L', from: 708, to: 744, side: 'L', target: (f) => handleB(f, 'L'), in: 7, out: 5, contact: B_ROLL.from },
	{ id: 'handle-R', from: 708, to: 744, side: 'R', target: (f) => handleB(f, 'R'), in: 7, out: 5, contact: B_ROLL.from },
	{ id: 'switch-B', from: 748, to: 772, side: 'R', target: (f) => switchBPos(f), in: 8, out: 10, contact: 762 },
	// SH10: picks the inverted bucket up by its side (left), carries it, both hands under the bag
	{ id: 'bucket-pick', from: 898, to: 918, side: 'L', target: () => BUCKET_PICK_GRIP, in: 7, out: 8, contact: 906 },
	{ id: 'bucket-hold-L', from: 910, to: 1127, side: 'L', target: hold2Hand('L'), in: 8, out: 3 },
	{ id: 'bucket-hold-R', from: 942, to: 1127, side: 'R', target: hold2Hand('R'), in: 10, out: 3 },
	// SH12: C06 out of the pocket (right) and held up to admire
	{ id: 'pocket-C06b', from: 1226, to: 1244, side: 'R', target: pocketR, in: 6, out: 6, contact: 1236 },
	{ id: 'admire-end', from: 1240, to: 1400, side: 'R', target: holdUp('R', 0.62, -0.32, 0.45), in: 12, out: 1 },
];

/** Push handle of lamp B's wheeled cart (a bar behind the pole, as wide as his shoulders). */
export const HANDLE = { back: 0.32, half: 0.732, h: 0.99 };
export const CART_YAW = ROLL_YAW;
export const handleB = (f: number, side: 'L' | 'R'): V3 => {
	const b = lampB(f).base;
	const s = side === 'L' ? 1 : -1;
	// left of a body facing ROLL_YAW = (cos, -sin)
	return [b[0] - ROLL_DIR[0] * HANDLE.back + Math.cos(ROLL_YAW) * HANDLE.half * s, HANDLE.h, b[2] - ROLL_DIR[1] * HANDLE.back - Math.sin(ROLL_YAW) * HANDLE.half * s];
};

/* ---------------- face ---------------- */
export const FACE: [number, FaceAct][] = [
	[0, { eyes: 'focus', brows: 'pleased', mouth: 'smug' }], // percaya diri
	[24, { eyes: 'wide', brows: 'up', mouth: 'closed' }], // terhenti
	[58, { eyes: 'wide', brows: 'up', mouth: 'open' }], // heran (silent O)
	[80, { eyes: 'focus', brows: 'skeptic', mouth: 'firm' }], // curiga
	[128, { eyes: 'firm', brows: 'focus', mouth: 'firm' }], // kompetitif
	[206, { eyes: 'wide', brows: 'up', mouth: 'open' }],
	[220, { eyes: 'firm', brows: 'firm', mouth: 'firm' }], // jengkel
	[252, { eyes: 'focus', brows: 'skeptic', mouth: 'smug' }], // plotting the trap
	[300, { eyes: 'smug', brows: 'pleased', mouth: 'smug' }], // puas
	[314, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }],
	[354, { eyes: 'focus', brows: 'skeptic', mouth: 'smug' }],
	[373, { eyes: 'wide', brows: 'up', mouth: 'open' }], // mata melebar
	[390, { eyes: 'firm', brows: 'firm', mouth: 'firm' }], // kesal
	[420, { eyes: 'focus', brows: 'focus', mouth: 'closed' }], // penasaran
	[444, { eyes: 'pleased', brows: 'skeptic', mouth: 'smug' }], // ide → percaya diri
	[486, { eyes: 'focus', brows: 'up', mouth: 'closed' }],
	[540, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }], // lega
	[604, { eyes: 'wide', brows: 'up', mouth: 'open' }], // gagal lagi
	[624, { eyes: 'firm', brows: 'worried', mouth: 'firm' }], // jengkel
	[668, { eyes: 'focus', brows: 'focus', mouth: 'firm' }],
	[700, { eyes: 'smug', brows: 'skeptic', mouth: 'smug' }], // cerdik (idea 706)
	[806, { eyes: 'listen', brows: 'pleased', mouth: 'smallSmile' }], // pura-pura polos
	[866, { eyes: 'focus', brows: 'skeptic', mouth: 'smug' }],
	[954, { eyes: 'focus', brows: 'focus', mouth: 'closed' }], // menunggu diam-diam
	[1018, { eyes: 'wide', brows: 'up', mouth: 'smallSmile' }],
	[1066, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }], // lega + bangga
	[1150, { eyes: 'pleased', brows: 'pleased', mouth: 'smallSmile' }], // puas
	[1250, { eyes: 'pleased', brows: 'pleased', mouth: 'smile' }],
];
/** Pupils: image-space look (x right, y down). Gaze leads the head by a few frames. */
const LOOK: [number, number, number][] = [
	[0, 0.5, 0.25],
	[22, 0.55, 0.35],
	[54, 0.1, 0.5],
	[74, -0.6, -0.2],
	[124, -0.6, 0.0],
	[134, -0.8, 0.1],
	[200, -0.5, 0.15],
	[216, 0.2, -0.6],
	[252, 0.0, 0.4],
	[300, 0.0, 0.0],
	[352, -0.7, 0.3],
	[384, 0.0, 0.5],
	[416, 0.6, -0.4],
	[426, -0.7, -0.1],
	[434, -0.6, 0.35],
	[456, 0.5, 0.3],
	[472, -0.7, 0.2],
	[484, 0.2, -0.5],
	[500, 0.6, -0.3],
	[540, 0.4, 0.4],
	[600, 0.5, 0.5],
	[656, 0.8, -0.1],
	[672, -0.8, -0.05],
	[694, 0.0, 0.0],
	[806, 0.7, -0.35],
	[828, -0.7, -0.35],
	[850, 0.6, -0.35],
	[864, 0.0, -0.7],
	[884, 0.0, 0.3],
	[952, 0.0, -0.7],
	[1060, 0.0, 0.1],
	[1100, 0.0, 0.6],
	[1150, 0.0, 0.0],
	[1240, 0.2, 0.3],
	[1256, 0.3, -0.1],
];
/** Blinks: at thought changes only (not a metronome). */
const BLINKS = [40, 82, 128, 222, 252, 300, 356, 420, 444, 486, 548, 626, 668, 702, 808, 868, 952, 1066, 1150, 1210, 1262];

/* ---------------- evaluation ---------------- */
const BASE: Record<string, number> = { ...NEUTRAL };
delete BASE.x;
delete BASE.y;
delete BASE.z;
delete BASE.yaw;

/** Accumulated on-the-spot turning (radians) up to frame f — drives the turning steps. */
let TURN: number[] | null = null;
const turnTravel = (f: number) => {
	if (!TURN) {
		TURN = [0];
		for (let i = 1; i < 1400; i++) TURN.push(TURN[i - 1] + (posAt(i).move ? 0 : Math.abs(track(YAW, i) - track(YAW, i - 1))));
	}
	return TURN[Math.max(0, Math.min(TURN.length - 1, Math.round(f)))];
};

/** Sitting on the floor (hip height keyed, not derived from the legs). */
const SEATED: [number, number][] = [[294, 391]];

/** Body without arm IK (position, facing, posture, gait). */
const bodyCache = new Map<number, Pose3D>();
export const rexBody = (f: number): Pose3D => {
	const hit = bodyCache.get(f);
	if (hit) return hit;
	const pos = posAt(f);
	const keyed = recordTrack(POSE, f, BASE) as unknown as Pose3D;
	const p: Pose3D = { ...NEUTRAL, ...keyed, x: pos.x, y: 0, z: pos.z, yaw: track(YAW, f) };
	// stiff R6 legs: hip height follows the leg spread so the soles stay on the floor (not while seated on the floor)
	if (!SEATED.some(([a, b]) => f >= a && f < b)) {
		// the supporting leg is the one closer to vertical
		p.hipY = B.legVis * (Math.cos(Math.min(Math.abs(p.legLFwd), Math.abs(p.legRFwd))) - 1);
	}
	// turning on the spot: small alternating steps (a planted foot never twists along the floor for long)
	if (!pos.move && !SEATED.some(([a, b]) => f >= a && f < b)) {
		const v = Math.abs(track(YAW, f + 1) - track(YAW, f - 1)) / 2;
		if (v > 0.012 && Math.max(Math.abs(p.legLFwd), Math.abs(p.legRFwd)) < 0.3) {
			const ph = turnTravel(f) / 0.42;
			const lift = Math.sin(Math.PI * (ph % 1)) * Math.min(1, v / 0.03);
			const leftStep = Math.floor(ph) % 2 === 0;
			if (leftStep) {
				p.legLFwd += 0.32 * lift;
				p.legLOut += 0.12 * lift;
			} else {
				p.legRFwd += 0.32 * lift;
				p.legROut += 0.12 * lift;
			}
		}
	}
	if (pos.move) {
		const m = pos.move;
		const kind = m.kind === 'back' ? 'walk' : m.kind;
		const natural = kind === 'run' ? 2 * B.legVis * Math.sin(0.6) : 2 * B.legVis * Math.sin(0.42);
		const steps = Math.max(1, Math.round(pos.len / natural));
		const g = gait(m.kind === 'back' ? -pos.dist : pos.dist, kind, B, pos.len / steps);
		// gait in the middle of a move, posture keys at its ends (8-frame blend)
		const w = Math.min(1, (f - m.from) / 6, (m.to - f) / 6);
		const k = smooth(w);
		for (const [key, val] of Object.entries(g) as [keyof Pose3D, number][]) {
			// legs follow the stride (locked feet); in the last 6 frames they ease into the keyed pose (a kneel / crouch at the arrival) so nothing pops
			if (key === 'hipY' || key.startsWith('leg')) (p[key] as number) = lerp(p[key] as number, val, smooth(Math.min(1, (m.to - f) / 6)));
			else (p[key] as number) = lerp(p[key] as number, val, k);
		}
	}
	if (bodyCache.size > 4000) bodyCache.clear();
	bodyCache.set(f, p);
	return p;
};

/** Full pose with hand contacts. */
export const rexPose = (f: number): Pose3D => {
	const p = { ...rexBody(f) };
	for (const side of ['L', 'R'] as const) {
		let wsum = 0;
		let fwd = 0;
		let out = 0;
		for (const r of REACH) {
			if (r.side !== side || f < r.from || f >= r.to) continue;
			const w = win(f, r.from, r.to, r.in ?? 6, r.out ?? 6);
			if (w <= 0) continue;
			const a = aimArm(p, side, r.target(f));
			fwd += a.fwd * w;
			out += a.out * w;
			wsum += w;
		}
		if (wsum > 0) {
			const k = Math.min(1, wsum);
			const baseF = side === 'L' ? p.armLFwd : p.armRFwd;
			const baseO = side === 'L' ? p.armLOut : p.armROut;
			const nf = lerp(baseF, fwd / wsum, k);
			const no = lerp(baseO, out / wsum, k);
			if (side === 'L') {
				p.armLFwd = nf;
				p.armLOut = no;
			} else {
				p.armRFwd = nf;
				p.armROut = no;
			}
		}
	}
	return p;
};

export const rexGrip = (f: number, side: 'L' | 'R') => gripAt(rexPose(f), side);
/** A coin held in that hand (beyond the fist). */
export const rexCoin = (f: number, side: 'L' | 'R') => heldCoinAt(rexPose(f), side);

export type RexFace = { act: FaceAct; prevAct: FaceAct; t: number; lookX: number; lookY: number; blink: number };
export const rexFaceKeys = FACE;
export const rexLook = (f: number) => ({
	x: track(LOOK.map(([k, x]) => [k, x] as [number, number]), f),
	y: track(LOOK.map(([k, , y]) => [k, y] as [number, number]), f),
});
export const rexBlink = (f: number) => {
	for (const b of BLINKS) if (f >= b && f < b + 6) return Math.sin((Math.PI * (f - b)) / 6);
	return 0;
};
export const rexFaceAt = (f: number) => stepTrack(FACE, f);

/**
 * Frames where a foot is planted during a walk / run (a new stance step of the
 * gait starts): footsteps are heard only here, i.e. only when a step is seen.
 */
export const footPlants = (): number[] => {
	const out: number[] = [];
	for (const m of MOVES) {
		const len = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]);
		const kind = m.kind === 'run' ? 'run' : 'walk';
		const natural = kind === 'run' ? 2 * B.legVis * Math.sin(0.6) : 2 * B.legVis * Math.sin(0.42);
		const steps = Math.max(1, Math.round(len / natural));
		const half = len / steps;
		let prev = 0;
		for (let f = m.from + 1; f <= m.to; f++) {
			const d = posAt(Math.min(f, m.to - 0.001)).dist;
			const i = Math.floor((d + half / 2) / half);
			if (i > prev) {
				out.push(f);
				prev = i;
			}
		}
	}
	return out;
};
