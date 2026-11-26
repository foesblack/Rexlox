import { NEUTRAL, type Pose3D } from '../three/Rig3D';
import type { V3 } from './ease';
import { COIN_OUT, GRIP, gripAt, gripOnBucket, shoulderAt, standToReach } from './ik';
import { C05_FLOOR, C_P1, C_STACK, WALL_Z } from './stage';

/**
 * Derived geography: Rexlox's stances are SOLVED from the props he touches
 * (ik.ts), and the props he only reaches toward (switch A, the bucket's
 * home) are placed where his hand lands. So every contact is exact by
 * construction, and the numeric checker re-measures it frame by frame.
 *
 * V2: every stance keeps Rexlox's face toward the camera side and his body
 * on the side AWAY from the thief / the coin path (see stage.ts).
 */
const full = (p: Partial<Pose3D>, xz: [number, number]): Pose3D => ({ ...NEUTRAL, ...p, x: xz[0], z: xz[1] });

/* SH01–SH02: left of pedestal 1, turned three-quarter to camera-right; the LEFT hand reaches C01 (right-back of him). */
export const POSE_S1: Partial<Pose3D> = { yaw: 0.72, lean: 0.1 };
export const S1 = standToReach(C_P1, 'L', POSE_S1, 0.72 + Math.PI / 2 - 0.35, GRIP + COIN_OUT);

/* SH02: he steps toward the thief to test it (in front of pedestal 1, never in front of the thief). */
export const S2: [number, number] = [-0.45, 0.75];

/* SH03: the race ends right of the stack; the RIGHT hand closes on the (already empty) tray, face still to camera. */
export const POSE_S3: Partial<Pose3D> = { yaw: -0.85, lean: 0.12 };
export const S3 = standToReach(C_STACK[2], 'R', POSE_S3, -0.85 - Math.PI / 2 + 0.25, GRIP + COIN_OUT);

/* SH04: kneeling SIDEWAYS (facing +x, profile to the camera); the RIGHT hand puts C05 on the floor in front of him. */
export const KNEEL: Partial<Pose3D> = { yaw: Math.PI / 2, hipY: 0.672 * (Math.cos(1.1) - 1), lean: 0.95, legLFwd: 1.1, legRFwd: -1.1 };
export const S4 = standToReach(C05_FLOOR, 'R', KNEEL, Math.PI / 2 - 0.25, GRIP + COIN_OUT);
const kneelPose = full(KNEEL, S4);

/** Bucket side grip height (mid-height of the bucket wall) and grip → axis distance. */
export const BUCKET_GRIP_Y = 0.27;
export const BUCKET_GRIP_R = 0.32;

/** The bucket's home: upright at Rexlox's RIGHT-front (camera side) while he kneels — he takes it without a step. */
const homeGrip = (() => {
	const sh = shoulderAt(kneelPose, 'R');
	const heading = KNEEL.yaw! - 1.8;
	const dy = Math.max(-0.98, (BUCKET_GRIP_Y - sh[1]) / GRIP);
	const h = Math.sqrt(1 - dy * dy) * GRIP;
	return [sh[0] + Math.sin(heading) * h, BUCKET_GRIP_Y, sh[2] + Math.cos(heading) * h] as V3;
})();
/** u(yaw) of the bucket points from its axis toward the grip side (upright). */
const homeHeading = Math.atan2(homeGrip[0] - shoulderAt(kneelPose, 'R')[0], homeGrip[2] - shoulderAt(kneelPose, 'R')[2]);
export const BUCKET_HOME = {
	axis: [homeGrip[0] + Math.sin(homeHeading) * BUCKET_GRIP_R, 0, homeGrip[2] + Math.cos(homeHeading) * BUCKET_GRIP_R] as V3,
	yaw: homeHeading + Math.PI, // local +z (grip side) faces Rexlox
	grip: homeGrip,
};
/** Inverted over C05: grip on the side his right hand reaches exactly. */
export const BUCKET_TRAP = (() => {
	const grip = gripOnBucket(C05_FLOOR, shoulderAt(kneelPose, 'R'), BUCKET_GRIP_Y, BUCKET_GRIP_R);
	// inverted: axis = grip + R*u(yaw), u points from the grip to the axis
	const yaw = Math.atan2(C05_FLOOR[0] - grip[0], C05_FLOOR[2] - grip[2]);
	return { axis: [C05_FLOOR[0], 0, C05_FLOOR[2]] as V3, yaw, grip };
})();

/* SH04 end: sitting on the floor LEFT of the trap, three-quarter to the camera; the bucket is at his left-back (left hand). */
export const SIT: Partial<Pose3D> = { yaw: 0.45, hipY: 0.24 - 0.672, legLFwd: 1.45, legRFwd: 1.45, legLOut: 0.06, legROut: 0.06, lean: -0.05 };
export const S_SIT: [number, number] = [-2.95, -0.2];

/* SH06–SH07: work spot left of pedestal 1, three-quarter to camera-right; LEFT hand on the pedestal, RIGHT hand on switch A. */
export const POSE_S6: Partial<Pose3D> = { yaw: 0.35 };
export const S6 = standToReach(C_P1, 'L', POSE_S6, 0.35 + Math.PI / 2 - 0.15, GRIP + COIN_OUT);
export const SWITCH_A_POS: V3 = gripAt({ ...full(POSE_S6, S6), armROut: 0.22, armRFwd: 1.15 }, 'R', GRIP + 0.04);

/* SH10–SH11: the drop point under the bag. Rexlox stands to its LEFT facing +x (three-quarter to the payoff camera on the
   right) and holds the bucket in front of him, so his head is never between the camera and the falling coins or a thief's face. */
export const BAG_X = 0.0; // where the two thieves pull the bag
export const DROP: [number, number] = [BAG_X, WALL_Z + 0.55];
export const UNDER_YAW = Math.PI / 2;

/* SH09 / SH12: front centre, the bottom of the triangle — with the high wide camera he projects BELOW the bag and the faces. */
export const S_CENTER: [number, number] = [0.0, 2.3];
export const S_END: [number, number] = [0.15, 1.9];

export const WALL = WALL_Z;
