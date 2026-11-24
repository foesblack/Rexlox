/**
 * Manual shot list format (one file per scene in src/three/shots/). Pure data,
 * readable by scripts/shotlist.mjs to produce docs/SHOTLIST.md and to validate
 * coverage. Frame refs are scene-relative:
 *   number | 'line:REXLOX_001' | 'lineEnd:S01_R001' | 'event:S01_bell' | 'eventEnd:S01_bell'
 *   with an optional offset: 'line:S01_R001-4', 'event:S05_chase+20'.
 */
export type Ref = number | string;
export type V3 = [number, number, number];

export type ShotSpec = {
	id: string;
	from: Ref;
	/** End (exclusive); defaults to the next shot's start / scene end. */
	to?: Ref;
	framing: 'WIDE' | 'MEDIUM 3/4' | 'OTS' | 'INSERT' | 'CLOSE' | 'TRACK' | 'POV' | 'TWO-SHOT' | 'LOW' | 'HIGH';
	/** Camera position and look-at point (world units), lens as vertical FOV in degrees. */
	cam: V3;
	look: V3;
	fov?: number;
	/** Optional end values (eased move inside the shot: dolly, pan, reveal). */
	cam2?: V3;
	look2?: V3;
	fov2?: number;
	/** INSERT on a prop: the camera sits on the prop's real screen normal (scene anchor), at the authored distance or `dist`. */
	anchor?: string;
	dist?: number;
	/** Camera + look offsets are relative to this cast member's position (tracking). */
	track?: string;
	/** Small decaying shake at the cut (impacts only). */
	shake?: number;
	purpose: string;
	action: string;
	listener?: string;
	prop?: string;
	transition?: string;
	audio?: string;
	/**
	 * Who the camera frames (main cast keys). Default: the main character(s)
	 * nearest the authored look point at the start of the shot.
	 */
	subject?: string | string[];
	/** OTS roles: whose shoulder is in the foreground, whose face is framed. */
	ots?: { shoulder: string; face: string };
	/** Explicit, written exceptions to the framing rules (rule = clearance | speaker | margin | ots | ui | ui-label | away = back of a head while walking off | listener = eyeline during an anticipation), optional frame range. */
	exceptions?: { rule: string; from?: Ref; to?: Ref; reason: string }[];
	/** Production notes per shot (shot list): gaze targets, prop contact, NPC response, reason for the cut, UI state, cue. */
	gaze?: string;
	contact?: string;
	npc?: string;
	cut?: string;
	ui?: string;
	/** Keep the authored camera exactly (no face-direction correction) — tight hand-composed spaces. */
	fixed?: boolean;
	/** Deliberate long hold (emotional beat) — allowed over 8 s. */
	hold?: boolean;
};

/* ---------------- camera helpers (pure; used by the shot files) ---------------- */

type Cam = { cam: V3; look: V3; fov: number };

/** Three-quarter view of a subject at (x, z) facing yaw: camera on side (±1) of its facing by ~35°. */
export const q34 = (x: number, z: number, yaw: number, side: 1 | -1, dist: number, camH: number, lookH: number, fov = 30): Cam => {
	const a = yaw + side * 0.62;
	return { cam: [x + Math.sin(a) * dist, camH, z + Math.cos(a) * dist], look: [x, lookH, z], fov };
};

/** Over-the-shoulder: behind A's shoulder (side ±1) looking at B's head. */
export const ots = (ax: number, az: number, bx: number, bz: number, side: 1 | -1, camH: number, lookH: number, back = 1.6, fov = 28): Cam => {
	const dx = bx - ax;
	const dz = bz - az;
	const d = Math.hypot(dx, dz) || 1;
	const ux = dx / d;
	const uz = dz / d;
	// perpendicular (right of the A→B direction)
	const px = -uz * side;
	const pz = ux * side;
	return { cam: [ax - ux * back + px * 0.75, camH, az - uz * back + pz * 0.75], look: [bx, lookH, bz], fov };
};

/** Wide frame of a region centred on (cx, cz), width world units across, seen from dirYaw (0 = from +Z). */
export const wideOn = (cx: number, cz: number, width: number, camH: number, lookH: number, fov = 40, dirYaw = 0): Cam => {
	const vh = (width * 9) / 16;
	const dist = vh / 2 / Math.tan(((fov / 2) * Math.PI) / 180);
	return { cam: [cx + Math.sin(dirYaw) * dist, camH, cz + Math.cos(dirYaw) * dist], look: [cx, lookH, cz], fov };
};

/** Front-facing close/medium on a subject: distance from the framed height (head+shoulders ≈ 1.1, waist-up ≈ 1.9, full ≈ 3.2). */
export const frameH = (x: number, z: number, yaw: number, side: number, visibleH: number, lookH: number, camDy = 0.1, fov = 30): Cam => {
	const dist = visibleH / 2 / Math.tan(((fov / 2) * Math.PI) / 180);
	const a = yaw + side;
	return { cam: [x + Math.sin(a) * dist, lookH + camDy, z + Math.cos(a) * dist], look: [x, lookH, z], fov };
};

/** End-position helper: the same shot pushed in by k (0.1 = 10 % closer). */
export const push = (c: Cam, k: number): { cam2: V3; look2: V3 } => ({
	cam2: [c.cam[0] + (c.look[0] - c.cam[0]) * k, c.cam[1] + (c.look[1] - c.cam[1]) * k, c.cam[2] + (c.look[2] - c.cam[2]) * k],
	look2: c.look,
});
