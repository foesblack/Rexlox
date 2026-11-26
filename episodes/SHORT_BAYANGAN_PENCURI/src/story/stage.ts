import type { V3 } from './ease';

/**
 * Stage geography (world units: 1 = Rexlox's head width, the master rig scale;
 * the package's metre layout in stage_and_camera.json × ≈2.2). x = left/right
 * (+x = image right from the front camera), y = up, z = depth (+z toward the
 * camera). Everything that the story touches has ONE position here, so shots,
 * contacts and the numeric checker all use the same geography.
 */
export const WALL_Z = -2.6; // back wall plane (silhouettes live on it)
export const WALL_W = 15;
export const WALL_H = 8.4;
export const SIL_Z = WALL_Z + 0.03; // silhouette plane, just in front of the wall
export const SIL_SCALE = 1.45; // silhouettes are larger than Rexlox (projected)

/** Where each light throws Rexlox's outline on the wall: A (left lamp) → right of him, B (right lamp) → left. */
export const SIL_OFFSET = { A: 2.1, B: -2.1 } as const;
export const SIL_FOLLOW = 0.85; // silhouette x moves 85 % of Rexlox's x (projection parallax)

/** Pedestal 1 (C01 at the start, C06 in SH06). */
export const P1 = { x: 1.6, z: -0.3, top: 1.18 };
/** Pedestal 2, "next door": the stack C02–C04 (the race goes LEFT, so the shadow's rubber arm crosses the wall). */
export const P2 = { x: -3.5, z: -0.4, top: 1.18 };
export const COIN_R = 0.17;
export const COIN_T = 0.055;
/** Coin rest positions (centre of the disc, lying flat). */
export const C_P1: V3 = [P1.x, P1.top + COIN_T / 2, P1.z];
export const C_STACK: V3[] = [0, 1, 2].map((i) => [P2.x, P2.top + COIN_T / 2 + i * COIN_T, P2.z] as V3);
/** C05 on the floor near the wall, under the bucket (SH04). */
export const C05_FLOOR: V3 = [-2.45, COIN_T / 2, -1.55];

/** Bucket (one bucket for the whole film): home on the floor, left, near the wall. */
export const BUCKET = { rTop: 0.36, rBot: 0.28, h: 0.54 };

/** Lamps: stand base position (floor), head height, aim point on the wall. */
export const LAMP_H = 3.3;
export const LAMP_A = { base: [-3.9, 0, 2.7] as V3, aim: [0.9, 2.4, WALL_Z] as V3 };
/** Lamp B: parked at the right (off, pointing off-stage), then rolled by Rexlox to the opposite front corner. */
export const LAMP_B_PARK = { base: [2.95, 0, 1.15] as V3 };
export const LAMP_B_SET = { base: [3.75, 0, 2.6] as V3, aim: [-0.9, 2.4, WALL_Z] as V3 };

