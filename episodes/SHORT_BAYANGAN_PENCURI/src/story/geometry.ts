import { NEUTRAL, type Pose3D } from '../three/Rig3D';
import type { V3 } from './ease';
import { GRIP, gripAt, gripOnBucket, shoulderAt, standToReach } from './ik';
import { C05_FLOOR, C_P1, C_STACK, WALL_Z } from './stage';

/**
 * Derived geography: Rexlox's stances are SOLVED from the props he touches
 * (ik.ts), and the props he only reaches toward (switch A, the bucket's
 * home) are placed where his hand lands. So every contact is exact by
 * construction, and the numeric checker re-measures it frame by frame.
 */
const full = (p: Partial<Pose3D>, xz: [number, number]): Pose3D => ({ ...NEUTRAL, ...p, x: xz[0], z: xz[1] });

/* SH01–SH02: reaching C01 on pedestal 1 with the LEFT hand, body turned toward it. */
export const POSE_S1: Partial<Pose3D> = { yaw: 0.5, lean: 0.1 };
export const S1 = standToReach(C_P1, 'L', POSE_S1, 1.75);

/* SH03: the race ends where the RIGHT hand closes on the top of the (already empty) stack. */
export const POSE_S3: Partial<Pose3D> = { yaw: -1.25, lean: 0.12 };
export const S3 = standToReach(C_STACK[2], 'R', POSE_S3, -1.8);

/* SH04: kneeling toward the wall, RIGHT hand puts C05 on the floor. */
export const KNEEL: Partial<Pose3D> = { yaw: Math.PI + 0.2, hipY: 0.672 * (Math.cos(1.1) - 1), lean: 0.95, legLFwd: 1.1, legRFwd: -1.1 };
export const S4 = standToReach(C05_FLOOR, 'R', KNEEL, Math.PI + 0.2 + 0.2);
const kneelPose = full(KNEEL, S4);

/** Bucket side grip height (mid-height of the bucket wall) and grip → axis distance. */
export const BUCKET_GRIP_Y = 0.27;
export const BUCKET_GRIP_R = 0.32;

/** The bucket's home: standing upright at Rexlox's RIGHT-front while he kneels at S4 (he grabs it right after placing C05, no step). */
const homeGrip = (() => {
	const sh = shoulderAt(kneelPose, 'R');
	const heading = KNEEL.yaw! - 0.95;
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

/* SH04 end: sitting on the floor beside the trap, facing front-left (face to the camera), bucket at his right. */
export const SIT: Partial<Pose3D> = { yaw: -0.85, hipY: 0.24 - 0.672, legLFwd: 1.45, legRFwd: 1.45, legLOut: 0.06, legROut: 0.06, lean: -0.05 };
export const S_SIT: [number, number] = [-1.55, -1.0];

/* SH06–SH07: work spot facing the camera; LEFT hand on pedestal 1, RIGHT hand on switch A (post placed under the hand). */
export const POSE_S6: Partial<Pose3D> = { yaw: 0.12 };
export const S6 = standToReach(C_P1, 'L', POSE_S6, Math.PI / 2 + 0.12);
export const SWITCH_A_POS: V3 = gripAt({ ...full(POSE_S6, S6), armROut: 1.18, armRFwd: 0.34 }, 'R', GRIP + 0.04);

/* SH10–SH11: under the bag, facing the wall, bucket held up in both hands in front of the chest. */
export const S_UNDER: [number, number] = [0.15, -1.62];
export const BAG_X = 0.15; // where the two shadows pull the bag (above S_UNDER)

/* SH09/SH12: Rexlox's centre spot in front of the stage. */
export const S_CENTER: [number, number] = [0.2, 0.9];
export const S_END: [number, number] = [1.7, 0.55];

export const WALL = WALL_Z;
