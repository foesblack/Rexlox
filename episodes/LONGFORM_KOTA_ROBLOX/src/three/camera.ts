import { Easing, random } from 'remotion';
import * as THREE from 'three';
import { directCamera, foregroundBlock, type DirectorCtx } from './director';
import { rayOBB, type OBB } from './kinematics';
import type { CastFrame } from './performer';
import type { Ref, ShotSpec, V3 } from './shotTypes';

/**
 * The FINAL camera of a frame, as pure functions (no scene, no renderer):
 *   raw (authored / track / anchor / director) → clearance from characters →
 *   spring arm against the set boxes → impact shake.
 * Stage3D renders exactly this camera; scripts/check-framing.mjs checks exactly
 * this camera on every frame.
 */

export type ResolvedShot = ShotSpec & { s: number; e: number };

/** A prop the camera can frame along its facing (panel / tablet screen). */
export type Anchor = { pos: V3; normal: V3; dist?: number };

export type CamOut = { pos: V3; look: V3; fov: number; shot: ResolvedShot };

export const resolveShots = (shots: ShotSpec[], resolve: (r: Ref) => number, len: number): ResolvedShot[] => {
	const withS = shots.map((sh) => ({ ...sh, s: resolve(sh.from) }));
	withS.sort((a, b) => a.s - b.s);
	return withS.map((sh, i) => ({ ...sh, e: sh.to !== undefined ? resolve(sh.to) : (withS[i + 1]?.s ?? len) }));
};

/** Ref resolver for a scene (scene-relative frames). */
export const makeResolver =
	(line: (id: string) => { s: number; e: number }, ev: (n: string) => { s: number; e: number }) =>
	(r: Ref): number => {
		if (typeof r === 'number') return r;
		const m = r.match(/^(line|lineEnd|event|eventEnd):([A-Za-z0-9_]+)([+-]\d+)?$/);
		if (!m) throw new Error(`bad shot ref ${r}`);
		const off = m[3] ? Number(m[3]) : 0;
		if (m[1] === 'line') return line(m[2]).s + off;
		if (m[1] === 'lineEnd') return line(m[2]).e + off;
		if (m[1] === 'event') return ev(m[2]).s + off;
		return ev(m[2]).e + off;
	};

const EASE = Easing.inOut(Easing.cubic);

export const shotAt = (shots: ResolvedShot[], f: number) => {
	let cur = shots[0];
	for (const s of shots) if (s.s <= f) cur = s;
	return cur;
};

/** Camera before the safety passes. */
/** The hand-written camera of a shot (cam/cam2 move, track, anchor, slow push-in), before any repair. */
export const authoredCamera = (cur: ResolvedShot, f: number, cast: Record<string, CastFrame>, anchors: Record<string, Anchor> = {}): CamOut => {
	const t = EASE(Math.min(1, Math.max(0, (f - cur.s) / Math.max(1, cur.e - cur.s))));
	const lerp3 = (a: V3, b: V3 | undefined): V3 => (b ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] : a);
	let pos = lerp3(cur.cam, cur.cam2);
	let look = lerp3(cur.look, cur.look2);
	if (cur.track && cast[cur.track]) {
		const p = cast[cur.track].pose;
		pos = [pos[0] + p.x, pos[1] + p.y, pos[2] + p.z];
		look = [look[0] + p.x, look[1] + p.y, look[2] + p.z];
	} else if (cur.anchor && anchors[cur.anchor]) {
		const an = anchors[cur.anchor];
		const d0 = Math.hypot(cur.cam[0] - cur.look[0], cur.cam[1] - cur.look[1], cur.cam[2] - cur.look[2]);
		const d1 = cur.cam2 ? Math.hypot(cur.cam2[0] - cur.look[0], cur.cam2[1] - cur.look[1], cur.cam2[2] - cur.look[2]) : d0;
		const d = an.dist ?? cur.dist ?? d0 + (d1 - d0) * t;
		const n = an.normal;
		const nl = Math.hypot(n[0], n[1], n[2]) || 1;
		look = an.pos;
		pos = [an.pos[0] + (n[0] / nl) * d, an.pos[1] + (n[1] / nl) * d + 0.04, an.pos[2] + (n[2] / nl) * d];
	} else if (!cur.cam2 && !cur.look2 && !cur.fixed && cur.framing !== 'INSERT') {
		// Authored shots without their own move still get one slow push-in (never a frozen frame).
		const k = 0.07 * t;
		pos = [pos[0] + (look[0] - pos[0]) * k, pos[1] + (look[1] - pos[1]) * k, pos[2] + (look[2] - pos[2]) * k];
	}
	const fov = cur.fov2 !== undefined ? (cur.fov ?? 35) + (cur.fov2 - (cur.fov ?? 35)) * t : cur.fov ?? 35;
	return { pos, look, fov, shot: cur };
};

/** Raw camera: the director's plan (character shots, repaired hand-written shots) or the authored camera. */
export const rawCamera = (cur: ResolvedShot, f: number, cast: Record<string, CastFrame>, ctx: DirectorCtx | null, anchors: Record<string, Anchor> = {}): CamOut => {
	if (ctx && !(cur.anchor && anchors[cur.anchor])) {
		const d = directCamera(cur, f, cast, ctx);
		if (d) return { pos: d.pos, look: d.look, fov: d.fov, shot: cur };
	}
	return authoredCamera(cur, f, cast, anchors);
};

/**
 * Keeps the camera out of the characters (smooth, proportional): backs away
 * from any character capsule closer than 1.15, then rises over foreground
 * blockers inside the picture.
 */
export const clearCharacters = (pos0: V3, look: V3, cast: Record<string, CastFrame>, fov: number): V3 => {
	let pos: V3 = [...pos0];
	const R = 1.15;
	const members = Object.values(cast).filter((c) => c.visible > 0);
	for (let it = 0; it < 3; it++) {
		let push = 0;
		for (const c of members) {
			const top = c.pose.y + 2.7 + Math.max(0, c.pose.hipY);
			const dy = pos[1] < c.pose.y ? c.pose.y - pos[1] : pos[1] > top ? pos[1] - top : 0;
			const d = Math.hypot(pos[0] - c.pose.x, pos[2] - c.pose.z, dy);
			if (d < R) push = Math.max(push, R - d);
		}
		if (push <= 0) break;
		const vx = pos[0] - look[0];
		const vy = pos[1] - look[1];
		const vz = pos[2] - look[2];
		const L = Math.hypot(vx, vy, vz) || 1;
		const k = (push * 1.6) / L;
		pos = [pos[0] + vx * k, pos[1] + vy * k + push * 0.4, pos[2] + vz * k];
	}
	const sev = foregroundBlock(pos, look, fov, cast, (_k, c) => Math.hypot(c.pose.x - look[0], c.pose.z - look[2]) < 0.9);
	return [pos[0], pos[1] + sev * 1.8, pos[2]];
};

/**
 * Spring arm against set boxes: a ray from the look point toward the camera;
 * when the camera sits inside or right behind a big set piece, it moves in
 * front of it. Thin props (legs, poles) never move the camera.
 */
export const springArm = (pos: V3, look: V3, world: OBB[]): V3 => {
	const l = new THREE.Vector3(...look);
	const p = new THREE.Vector3(...pos);
	const dir = p.clone().sub(l);
	const dist = dir.length();
	if (dist <= 0.8) return pos;
	dir.normalize();
	const o = l.clone().addScaledVector(dir, 0.55);
	let hit = Infinity;
	for (const b of world) {
		if (Math.max(b.h[0], b.h[1], b.h[2]) < 0.35 || b.name === 'uiPanel') continue;
		const t = rayOBB(o, dir, b);
		if (t < hit) hit = t;
	}
	const far = dist - 0.55;
	if (hit < far && far - hit < 1.0) {
		const nd = Math.max(1.6, hit + 0.55 - 0.25);
		const q = l.clone().addScaledVector(dir, nd);
		return [q.x, q.y, q.z];
	}
	return pos;
};

/** Raw camera → final camera (what is rendered and what is checked). */
export const finalizeCamera = (raw: CamOut, f: number, cast: Record<string, CastFrame>, world: OBB[]): CamOut => {
	let pos = raw.pos;
	if (raw.shot.framing !== 'INSERT') pos = clearCharacters(pos, raw.look, cast, raw.fov);
	pos = springArm(pos, raw.look, world);
	const cur = raw.shot;
	if (cur.shake) {
		const k = f - cur.s;
		const amp = cur.shake * 0.01 * Math.max(0, 1 - k / 12);
		pos = [pos[0] + (random(`cx${cur.s}-${k}`) - 0.5) * amp, pos[1] + (random(`cy${cur.s}-${k}`) - 0.5) * amp, pos[2]];
	}
	return { ...raw, pos };
};

export const cameraAt = (shots: ResolvedShot[], f: number, cast: Record<string, CastFrame>, ctx: DirectorCtx | null, anchors: Record<string, Anchor> = {}, world: OBB[] = []): CamOut =>
	finalizeCamera(rawCamera(shotAt(shots, f), f, cast, ctx, anchors), f, cast, world);
