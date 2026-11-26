import type { V3 } from './ease';

/**
 * Stage geography (world units: 1 = Rexlox's head width, the master rig scale).
 * x = left/right (+x = image right from the front camera), y = up, z = depth
 * (+z toward the camera). Everything that the story touches has ONE position
 * here, so shots, contacts and the checkers all use the same geography.
 *
 * V2 (portrait staging, after the audit of the first render): a compact stage.
 * Rexlox acts in the foreground on one side, the active thief is on the wall on
 * the OTHER side, so his head never sits between the camera and the thief, the
 * coin path or the bag. Coins are bigger and stand three-quarter to the camera.
 */
export const WALL_Z = -2.4; // back wall plane (silhouettes live on it)
export const WALL_W = 15;
export const WALL_H = 8.4;
export const SIL_Z = WALL_Z + 0.03; // silhouette plane, just in front of the wall
export const SIL_SCALE = 1.4; // thieves larger than Rexlox (projected): faces above his head in the high wides

/** Where each light throws Rexlox's outline on the wall: A (left lamp) → right of him, B (right lamp) → left. */
export const SIL_OFFSET = { A: 2.0, B: -2.0 } as const;
export const SIL_FOLLOW = 0.5; // a "normal" outline moves half as far as Rexlox (projection parallax)
/** Where the two thieves stand on the wall when both lamps are on (SH09–SH12): faces at the top corners of the triangle. */
export const DUO_X = { A: 1.85, B: -1.85 } as const;

/** Pedestal 1 (C01 at the start, C06 in SH06): right of Rexlox's work spot, in front of thief A. */
export const P1 = { x: 0.05, z: -0.45, top: 1.12 };
/** Pedestal 2, "next door" on the LEFT: the stack C02–C04 (the thief's rubber arm crosses the wall above Rexlox). */
export const P2 = { x: -3.55, z: -0.55, top: 1.12 };
export const COIN_R = 0.26;
export const COIN_T = 0.07;
/** Coins stand three-quarter to the camera on a small easel (face tilted toward +z). */
export const COIN_TILT = 1.12;
const lean = (x: number, top: number, z: number): V3 => [x, top + 0.05 + COIN_R * Math.sin(COIN_TILT), z - COIN_R * Math.cos(COIN_TILT) * 0.3];
/** Coin rest positions (centre of the disc). */
export const C_P1: V3 = lean(P1.x, P1.top, P1.z);
/** The stack: three coins side by side in a tray. */
export const C_STACK: V3[] = [-1, 0, 1].map((i) => lean(P2.x + i * 0.2, P2.top, P2.z - i * 0.04));
/** C05 on the floor near the wall, under the bucket (SH04), lying flat. */
export const C05_FLOOR: V3 = [-1.75, COIN_T / 2, -0.95];

/** Bucket (one bucket for the whole film). */
export const BUCKET = { rTop: 0.36, rBot: 0.28, h: 0.54 };

/** Lamps: stand base position (floor), head height, aim point on the wall. A is in frame at the left of the medium shots. */
export const LAMP_H = 3.2;
export const LAMP_A = { base: [-3.5, 0, 1.0] as V3, aim: [0.9, 2.3, WALL_Z] as V3 };
/** Lamp B: parked at the right (off), then rolled by Rexlox to the opposite front corner. */
export const LAMP_B_PARK = { base: [2.45, 0, 0.35] as V3 };
export const LAMP_B_SET = { base: [3.3, 0, 1.75] as V3, aim: [-0.9, 2.3, WALL_Z] as V3 };
