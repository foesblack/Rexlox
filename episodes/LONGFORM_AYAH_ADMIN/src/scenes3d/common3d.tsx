import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { useScene } from '../engine';
import { SPECS } from '../stage';
import { evaluateCast, type CastFrame, type Member3D, type PathKey, type Vec3 } from '../three/performer';
import { bodyOf, type Pose3D } from '../three/Rig3D';
import type { ShotSpec } from '../three/shotTypes';
import { makeResolver, resolveShots, Stage3D, type Anchor, type InsertContent, type LightPreset } from '../three/Stage3D';

/**
 * Shared wrapper for the ten 3D scenes: resolves the manual shot list against
 * the production timeline, evaluates the cast (pure function of the frame)
 * and renders the stage. `world` receives the evaluated cast so props held
 * by characters follow their hands/bodies.
 */

export const spec = (k: string) => SPECS[k];

export const useScene3D = () => {
	const sc = useScene();
	const f = useCurrentFrame();
	const lines = sc.lines.map((d) => sc.line(d.id));
	const R = makeResolver(sc.line, sc.ev);
	return { sc, f, lines, R, L: (id: string) => sc.line(id), E: (n: string) => sc.ev(n) };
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
}) => {
	const { sc, f, lines, R } = useScene3D();
	const cast = evaluateCast(members, lines, f, sc.start);
	const resolved = resolveShots(shots, R, sc.len);
	return (
		<Stage3D
			members={members}
			cast={cast}
			shots={resolved}
			light={light}
			background={background}
			overlay={overlay}
			castAtStart={(fr) => evaluateCast(members, lines, fr, sc.start)}
			anchors={anchors ? anchors(cast, f) : undefined}
			inserts={inserts}
		>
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

/** Anchor for a tablet screen: group yaw, then tilt about X (screen normal tilts up for negative tilt). */
export const screenAnchor = (pos: Vec3, yaw: number, tilt: number): Anchor => ({ pos, normal: [Math.sin(yaw) * Math.cos(tilt), -Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)] });

/**
 * Over-the-shoulder anchor for a device a character holds facing themself:
 * the camera sits behind/above the holder's shoulder and looks at the screen.
 */
export const overShoulderAnchor = (target: Vec3, p: Pose3D, who: string, side: 1 | -1 = -1): Anchor => {
	const B = bodyOf(SPECS[who]);
	const hy = p.y + B.height - B.headH * 0.5 + p.hipY;
	const fx = Math.sin(p.yaw);
	const fz = Math.cos(p.yaw);
	// character's right = -local X → world (-cos yaw, +sin yaw)
	const rx = -Math.cos(p.yaw) * side * -1;
	const rz = Math.sin(p.yaw) * side * -1;
	const cam: Vec3 = [p.x - fx * 0.45 + rx * 0.42, hy + 0.32, p.z - fz * 0.45 + rz * 0.42];
	const v: Vec3 = [cam[0] - target[0], cam[1] - target[1], cam[2] - target[2]];
	return { pos: target, normal: v, dist: Math.hypot(v[0], v[1], v[2]) };
};
