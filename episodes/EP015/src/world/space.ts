/**
 * EP015 world space — ONE unit system for the whole episode: centimetres.
 *
 * Axes: x to the right, y up (floor = 0), z towards the camera. The TV screen
 * (portal plane) is z = 0, the back wall is behind it; the room opens towards
 * the camera. Everything (characters, TV, car, sofa, props) is placed in cm and
 * projected by ONE fixed pinhole camera, so sizes and depth stay consistent in
 * every shot. Shots only zoom / pan / shake the projected picture as a whole
 * (master Camera); no asset is ever scaled on its own for framing.
 *
 * Character scale (REXLOX_VISUAL_RULES "Skala"): the Character Bible gives the
 * official R6 ratios in rig units but no absolute heights. Conversion anchor:
 * Ayah = 175 cm. Ayah is 752 rig units from hair top to sole (master anchors,
 * describeCharacter), so 1 cm = 752 / 175 = 4.297 rig units. Rexlox (738 units)
 * is then 172 cm and Ibu (758 units incl. the bun) 176 cm — the official ratio,
 * unchanged (scripts/check-world.mjs W1 re-measures it).
 */

export const UNITS_PER_CM = 752 / 175;

/** Fixed world camera (pinhole). F = focal length in px; (cx, cy) = image point of the optical axis. */
export const CAM = { x: 40, y: 175, z: 1050, F: 1500, cx: 540, cy: 560 } as const;

export type V3 = { x: number; y: number; z: number };
export type P2 = { x: number; y: number; s: number };

/** px per cm at depth z. */
export const scaleAt = (z: number) => CAM.F / (CAM.z - z);

/** World (cm) → frame px of the world layer (before the shot camera's zoom/pan). */
export const project = (x: number, y: number, z: number): P2 => {
	const s = scaleAt(z);
	return { x: CAM.cx + (x - CAM.x) * s, y: CAM.cy + (CAM.y - y) * s, s };
};
export const projectV = (v: V3) => project(v.x, v.y, v.z);

/** Pixels per rig unit for a character standing at depth z (the same law as every other object). */
export const charUnit = (z: number) => scaleAt(z) / UNITS_PER_CM;

/* ---------- Asset sizes (cm), recorded once (REXLOX_VISUAL_RULES: "ukuran aset tercatat") ---------- */

/** Room: wide living room with a free lane for a full-size car and a door on the right wall. */
export const ROOM = { x0: -470, x1: 470, back: -40, ceiling: 280, doorZ0: 520, doorZ1: 615, doorH: 210 } as const;

/**
 * TV: 150 inch, 16:9 → aperture 332 × 187 cm. Bezel 6 cm (sides, top), 8 cm bottom, on 4 cm feet.
 * Frame depth 8 cm (z −8 … 0). Aperture bottom at y 12, top at y 199.
 */
export const TV = {
	ax0: -166,
	ax1: 166,
	ay0: 12,
	ay1: 199,
	fx0: -172,
	fx1: 172,
	fy0: 4,
	fy1: 205,
	z0: -8,
	z1: 0,
} as const;

/** Portal ramp (only while the portal is open): light wedge from the aperture bottom (y 12, z 0) to the floor at z 60. */
export const RAMP = { x0: -140, x1: 140, y: TV.ay0, len: 60 } as const;
export const rampHeight = (z: number) => (z <= 0 ? RAMP.y : z >= RAMP.len ? 0 : RAMP.y * (1 - z / RAMP.len));

/**
 * Car: full-size mid-engine supercar (Lamborghini Aventador class): 480 × 203 cm
 * (227 with mirrors), 114 cm high, wheelbase 270, wheels Ø 68. Own blocky design,
 * no brand logo.
 */
export const CAR = { L: 480, W: 203, Wm: 227, H: 114, wheelR: 34, axleF: -95, axleR: -365 } as const;

/** The car leaves the screen at 30° towards the camera-left; its centreline crosses the portal plane at x = 0. */
export const CAR_YAW = (30 * Math.PI) / 180;
/** Forward (front direction) and the car's own left side, in (x, z). */
export const FWD = { x: -Math.sin(CAR_YAW), z: Math.cos(CAR_YAW) };
export const LEFT = { x: Math.cos(CAR_YAW), z: Math.sin(CAR_YAW) };
/** Width of the car's cross-section in the portal plane (mirrors included): must fit the 332 cm aperture. */
export const CAR_PORTAL_WIDTH = CAR.Wm / Math.cos(CAR_YAW);

/** Sofa (3-seat), facing the TV: 220 × 90 cm, seat 44, back 85, arms 62 (20 wide). */
export const SOFA = { x0: -260, x1: -40, z0: 337, d: 90, seat: 44, back: 85, arm: 62, armW: 20, backD: 22 } as const;

/** Side table (left of the TV): 60 × 60, top 55. */
export const TABLE = { x0: -445, x1: -385, z0: 10, z1: 70, h: 55 } as const;

/** Props (cm). */
export const PROP = {
	chicken: { l: 18, w: 9 },
	carton: { w: 40, h: 28, d: 30 },
	remote: { l: 19, w: 5, h: 2.4 },
} as const;

/** T-Rex: realistic scale; head 150 cm long, 90 cm high (only head + part of the neck are shown). */
export const TREX = { headL: 150, headH: 90 } as const;

/** Character body footprint used by the collision check (cm, half extents). */
export const BODY = { REXLOX: { hx: 30, hz: 13 }, AYAH: { hx: 32, hz: 14 }, IBU: { hx: 30, hz: 13 } } as const;
