import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { sceneApi, speechAtGlobal, useScene, type SceneInfo } from '../engine';
import type { CharacterSpec } from '../master';
import type { DirectorCtx } from '../three/director';
import { kinematics, type OBB } from '../three/kinematics';
import { hopArc } from '../three/motion';
import { MAIN_CAST, SPECS } from '../npc/cast';
import { evaluateCast, type CastFrame, type Member3D, type PathKey, type Vec3 } from '../three/performer';
import { bodyOf, type Pose3D } from '../three/Rig3D';
import type { Ref, ShotSpec } from '../three/shotTypes';
import { makeResolver, resolveShots, Stage3D, type Anchor, type InsertContent, type LightPreset, type ResolvedShot } from '../three/Stage3D';

/**
 * Shared wrapper for the ten 3D scenes: resolves the manual shot list against
 * the production timeline, evaluates the cast (pure function of the frame)
 * and renders the stage. `world` receives the evaluated cast so props held
 * by characters follow their hands/bodies.
 */

export const spec = (k: string) => SPECS[k];

/**
 * Capture mode (numeric checker, Node): when set, scenes are evaluated without
 * React hooks or rendering — Scene3D stores its inputs and the camera context
 * in `CAPTURE.out` and returns null. Nothing here changes the rendered film.
 */
export type CaptureOut = {
	members: Member3D[];
	cast: Record<string, CastFrame>;
	shots: ResolvedShot[];
	ctx: DirectorCtx;
	world: OBB[];
	anchors: Record<string, Anchor>;
	inserts: Record<string, InsertContent>;
	checks: SceneChecks;
	/** The set / prop elements of this frame (only called by scripts/check-tree.mjs). */
	tree: () => ReactNode;
};
export const CAPTURE: { scene: SceneInfo | null; f: number; out: CaptureOut | null } = { scene: null, f: 0, out: null };

export const useScene3D = () => {
	const sc = CAPTURE.scene ? sceneApi(CAPTURE.scene) : useScene();
	const f = CAPTURE.scene ? CAPTURE.f : useCurrentFrame();
	const lines = sc.lines.map((d) => sc.line(d.id));
	const R = makeResolver(sc.line, sc.ev);
	return { sc, f, lines, R, L: (id: string) => sc.line(id), E: (n: string) => sc.ev(n) };
};

/** Declared contacts / UI state changes of a scene, checked numerically (scripts/check-framing.mjs). */
export type SceneChecks = {
	/** Hand / foot ↔ prop contact at an impact frame (scene-relative). */
	/** `armL`/`armR` = the whole arm block (its nearest point to the target) — a press with the end of an R6 arm. */
	contacts?: { id: string; who: string; part: 'handL' | 'handR' | 'footL' | 'footR' | 'anyHand' | 'anyFoot' | 'armL' | 'armR'; frame: number; target: (cast: Record<string, CastFrame>, part: Vec3) => Vec3; tol?: number }[];
	/** UI state changes; each must coincide with a contact (± 1 frame). */
	ui?: { frame: number; state: string; contact: string }[];
	/** Intended body ↔ prop overlaps (written, with frame ranges): pairs the interpenetration test skips. */
	intended?: { who: string; part: string; with: string; from: number; to: number; reason: string }[];
	/**
	 * Acting checks (S01 revision): mouths open only inside the character's own lines, and every
	 * listed listener whose look target is the speaker really faces them (head + eyes ≤ 60°).
	 */
	acting?: { listeners: string[] };
	/** Body parts that may touch the panel plane (the pressing arm) and when; every other overlap fails. */
	panelTouch?: { who: string; part: string; windows: [number, number][] }[];
};

/** Contact target on a horizontal rectangle (top surface): the part point clamped into it, at height y. */
export const onRect = (x0: number, x1: number, z0: number, z1: number, y: number) => (_c: Record<string, CastFrame>, q: Vec3): Vec3 => [Math.min(x1, Math.max(x0, q[0])), y, Math.min(z1, Math.max(z0, q[2]))];
/** Contact target on an upright panel (centre, yaw of its normal, size): the part point projected onto it and clamped. */
export const onPanel = (c: Vec3, yaw: number, w: number, h: number) => (_c: Record<string, CastFrame>, q: Vec3): Vec3 => {
	const ux = Math.cos(yaw);
	const uz = -Math.sin(yaw);
	const du = (q[0] - c[0]) * ux + (q[2] - c[2]) * uz;
	const u = Math.min(w / 2, Math.max(-w / 2, du));
	const v = Math.min(h / 2, Math.max(-h / 2, q[1] - c[1]));
	return [c[0] + ux * u, c[1] + v, c[2] + uz * u];
};
/** Contact target on the top face of another character's body part (e.g. a shoulder = top of the torso), palm centre `lift` above it. */
export const onPartTop = (who: string, part: string, lift = 0.2) => (c: Record<string, CastFrame>, q: Vec3): Vec3 => {
	const o = kinematics(SPECS[who], c[who].pose).parts.find((b) => b.name === part)!;
	const d = [q[0] - o.c.x, q[1] - o.c.y, q[2] - o.c.z];
	const along = (i: number) => d[0] * o.ax[i].x + d[1] * o.ax[i].y + d[2] * o.ax[i].z;
	const u = Math.max(-o.h[0], Math.min(o.h[0], along(0)));
	const w = Math.max(-o.h[2], Math.min(o.h[2], along(2)));
	const t = o.c.clone().addScaledVector(o.ax[0], u).addScaledVector(o.ax[1], o.h[1]).addScaledVector(o.ax[2], w);
	return [t.x, t.y + lift, t.z];
};
/** Contact target on a horizontal disc (a round button top). */
export const onDisc = (cx: number, cz: number, r: number, y: number) => (_c: Record<string, CastFrame>, q: Vec3): Vec3 => {
	const dx = q[0] - cx;
	const dz = q[2] - cz;
	const d = Math.hypot(dx, dz);
	const k = d > r ? r / d : 1;
	return [cx + dx * k, y, cz + dz * k];
};

/** Director context of a scene (shared by the render and the checker). */
const makeCtx = (key: string, members: Member3D[], lines: ReturnType<typeof useScene3D>['lines'], start: number, worldAt: (fr: number, cast: Record<string, CastFrame>) => OBB[], R: (r: Ref) => number, rules: { headroom?: string[]; crowd?: number } = {}): DirectorCtx => {
	const cache = new Map<number, Record<string, CastFrame>>();
	const castAt = (fr: number) => {
		let c = cache.get(fr);
		if (!c) {
			c = evaluateCast(members, lines, fr, start);
			cache.set(fr, c);
		}
		return c;
	};
	const specs: Record<string, CharacterSpec> = {};
	for (const m of members) specs[m.who] = m.spec;
	return {
		key,
		castAt,
		specs,
		worldAt: (fr) => worldAt(fr, castAt(fr)),
		speechAt: (fr) => speechAtGlobal(fr + start),
		exceptAt: (shot, fr) =>
			(shot.exceptions ?? []).filter((x) => (x.from === undefined || fr >= R(x.from)) && (x.to === undefined || fr < R(x.to))).map((x) => x.rule),
		headroom: rules.headroom,
		crowd: rules.crowd,
	};
};

export const Scene3D = ({
	members,
	shots,
	light,
	background,
	world,
	overlay,
	anchors,
	inserts,
	collide,
	checks,
	headroom,
	crowd,
	contactShadows,
}: {
	members: Member3D[];
	shots: ShotSpec[];
	light: LightPreset;
	background: string;
	world: (cast: Record<string, CastFrame>, f: number) => ReactNode;
	overlay?: ReactNode;
	/** Props the INSERT shots frame along their real facing (panel, tablet…). */
	anchors?: (cast: Record<string, CastFrame>, f: number) => Record<string, Anchor>;
	/** Full-size UI close-ups for INSERT shots with a matching `anchor` (panel / tablet content). */
	inserts?: Record<string, InsertContent>;
	/** Set / prop / world-UI boxes at a frame (camera spring arm + checker). */
	collide: (f: number, cast: Record<string, CastFrame>) => OBB[];
	checks?: SceneChecks;
	/** Opt-in framing rules: hair-top headroom for these characters, max foreground crowd share. */
	headroom?: string[];
	crowd?: number;
	/** Soft contact shadows under every character's feet. */
	contactShadows?: boolean;
}) => {
	const { sc, f, lines, R } = useScene3D();
	// The S01 quality bar applies to every scene (owner approval, 23 Nov 2026): hair headroom for the
	// main cast present, foreground crowd ≤ 12 %, contact shadows. A scene may still override.
	const mainCast = members.filter((m) => MAIN_CAST.includes(m.who)).map((m) => m.who);
	const ctx = makeCtx(sc.id, members, lines, sc.start, collide, R, { headroom: headroom ?? mainCast, crowd: crowd ?? 0.12 });
	const cast = ctx.castAt(f);
	const resolved = resolveShots(shots, R, sc.len);
	const wld = ctx.worldAt(f);
	const anc = anchors ? anchors(cast, f) : {};
	if (CAPTURE.scene) {
		CAPTURE.out = { members, cast, shots: resolved, ctx, world: wld, anchors: anc, inserts: inserts ?? {}, checks: checks ?? {}, tree: () => world(cast, f) };
		return null;
	}
	return (
		<Stage3D members={members} cast={cast} shots={resolved} light={light} background={background} overlay={overlay} ctx={ctx} world={wld} anchors={anc} inserts={inserts} contactShadows={contactShadows ?? true}>
			{world(cast, f)}
		</Stage3D>
	);
};

/** Point in front of a character at hand height (for held props / panels). */
export const inFront = (p: Pose3D, dist: number, h: number, side = 0): Vec3 => [p.x + Math.sin(p.yaw) * dist + Math.cos(p.yaw) * side, p.y + h, p.z + Math.cos(p.yaw) * dist - Math.sin(p.yaw) * side];

/** Stand still at (x, z) for the whole scene. */
export const still = (x: number, z: number, y = 0): PathKey[] => [[0, x, z, y]];

/** Yaw that faces from (ax, az) toward (bx, bz). */
export const face = (ax: number, az: number, bx: number, bz: number) => Math.atan2(bx - ax, bz - az);

/** Fade-in/out visibility helper (scale pop). */
export const showFrom =
	(from: number, to = 1e9, k = 8) =>
	(f: number) =>
		f < from || f >= to ? 0 : Math.min(1, (f - from) / k, (to - f) / k);

/**
 * World position of a character's hands (approximate forward kinematics of
 * the R6 rig: shoulder → arm direction from armFwd/armOut, upper-body lean,
 * hip height, yaw). Used to keep held props in the hands.
 */
export const handsOf = (p: Pose3D, who: string): { L: Vec3; R: Vec3; mid: Vec3 } => {
	const B = bodyOf(SPECS[who]);
	const hand = (side: 1 | -1): Vec3 => {
		const fwd = side === 1 ? p.armLFwd : p.armRFwd;
		const out = side === 1 ? p.armLOut : p.armROut;
		const c = side * out;
		const reach = B.armL - B.armW / 2 - 0.08;
		const sx = side * (B.torsoW / 2 + B.armW / 2);
		const sy = B.torsoH - B.armW / 2;
		// arm direction (local), Euler XYZ (-fwd, 0, c)
		let x = sx + Math.sin(c) * reach;
		let y = sy - Math.cos(c) * Math.cos(fwd) * reach;
		let z = Math.cos(c) * Math.sin(fwd) * reach;
		// upper-body lean about the hips
		const l = p.lean;
		const y2 = y * Math.cos(l) - z * Math.sin(l);
		const z2 = y * Math.sin(l) + z * Math.cos(l);
		y = y2 + B.hipH + p.hipY;
		z = z2;
		// yaw + position
		const X = x * Math.cos(p.yaw) + z * Math.sin(p.yaw);
		const Z = -x * Math.sin(p.yaw) + z * Math.cos(p.yaw);
		x = X;
		return [p.x + x, p.y + y, p.z + Z];
	};
	const L = hand(1);
	const R = hand(-1);
	return { L, R, mid: [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2, (L[2] + R[2]) / 2] };
};

/** Anchor for a holo panel placed like HoloPanel(pos, yaw): screen faces +Z rotated by yaw. */
export const panelAnchor = (pos: Vec3, yaw: number): Anchor => ({ pos, normal: [Math.sin(yaw), 0, Math.cos(yaw)] });

/* ---------------- shared staging helpers ---------------- */

/** Cast of a scene at a frame (pure; used to place props exactly under a hand). */
export const castOf = (members: Member3D[], lines: ReturnType<typeof useScene3D>['lines'], f: number, start: number) => evaluateCast(members, lines, f, start);

/** World point of a hand (palm centre) of one member at a frame, from the real pose. */
export const handAt = (members: Member3D[], lines: ReturnType<typeof useScene3D>['lines'], start: number, who: string, f: number, side: 'L' | 'R'): Vec3 => {
	const c = evaluateCast(members, lines, f, start)[who];
	const k = kinematics(SPECS[who], c.pose, 1);
	const h = side === 'L' ? k.handL : k.handR;
	return [h.x, h.y, h.z];
};

const spotCache = new Map<string, Vec3>();
/**
 * Console button under the hand of a press (M.pressAt) — top of the button = underside of the hand at
 * the contact frame, so "hand presses → state changes" is a real contact. Cached per scene/id.
 */
export const pressSpot = (id: string, members: Member3D[], lines: ReturnType<typeof useScene3D>['lines'], start: number, who: string, f: number, side: 'L' | 'R' = 'R'): Vec3 => {
	let v = spotCache.get(id);
	if (!v) {
		const h = handAt(members, lines, start, who, f, side);
		v = [h[0], h[1] - 0.22, h[2]];
		spotCache.set(id, v);
	}
	return v;
};
/** Contact entry for a pressSpot. */
export const pressContact = (id: string, who: string, frame: number, top: Vec3, side: 'L' | 'R' = 'R') => ({ id, who, part: (side === 'R' ? 'handR' : 'handL') as 'handR' | 'handL', frame, target: (): Vec3 => [top[0], top[1] + 0.22, top[2]] });
/** Button travel 0..1 around a press frame. */
export const pressK = (f: number, at: number) => Math.max(0, Math.min(1, (f - at + 3) / 3, (at + 12 - f) / 6));
/** Smooth 0→1 over [a, b]. */
export const ramp = (f: number, a: number, b: number) => {
	const t = Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
	return t * t * (3 - 2 * t);
};
/** Text that counts from a to b over [f0, f1]. */
export const count = (f: number, f0: number, f1: number, a: number, b: number) => Math.round(a + (b - a) * ramp(f, f0, f1)).toLocaleString('id-ID');

/** Member shorthand: spec + a stable individual seed (blink / breathing phase) from the name. */
export const mem = (who: string, path: PathKey[], o: Omit<Partial<Member3D>, 'who' | 'spec' | 'path'> = {}): Member3D => ({ who, spec: SPECS[who], path, seed: [...who].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 97, 7), ...o });

/* ---------- the egg challenge (EGG lane z = −3) ---------- */
export type Spot = [number, number, number]; // x, y, z (local)
export const COURSE: Record<'start' | 'p1' | 'p2' | 'p3' | 'door' | 'p4' | 'prize', Spot> = { start: [-7.3, 0, -3], p1: [-5.4, 0.5, -3], p2: [-2.9, 0.8, -3], p3: [-0.4, 0.5, -3], door: [0.85, 0, -3], p4: [4.0, 0.6, -3], prize: [5.35, 0, -3] };
export const HOP = 14;
/** One hop: path keys + its act. Take-off at t, landing at t + HOP. */
export const hop = (ox: number, t: number, a: Spot, b: Spot, h = 0.75): { keys: PathKey[]; act: NonNullable<Member3D['acts']>[number] } => ({
	keys: [
		[t, ox + a[0], a[2], a[1]],
		[t + HOP, ox + b[0], b[2], b[1]],
	],
	act: { from: t - 10, to: t + HOP + 12, clip: hopArc(10, HOP, h), blendIn: 1, blendOut: 4 },
});
