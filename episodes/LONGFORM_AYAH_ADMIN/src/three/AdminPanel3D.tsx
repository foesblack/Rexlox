import { useMemo } from 'react';
import * as THREE from 'three';
import { FOCUS, FOCUS_MIN_PX, paintAdminUI, UI_LABEL_PX, uiHeight, type UIData } from './adminUI';
import { aabb, type OBB } from './kinematics';
import { mat, rbox } from './Rig3D';
import type { V3 } from './shotTypes';

/**
 * World-space admin panel bound to the place of interaction: its plane passes
 * through the points where the hand actually touches it (contact points from
 * the rig's forward kinematics), and each contact point carries a physical
 * button. So "hand presses toggle → state changes" is a real contact, and the
 * panel stays beside the torso, out of the face line.
 */

export type PanelFrame = { center: V3; u: V3; v: V3; n: V3; w: number; h: number; buttons: { id: string; at: V3 }[] };

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3): V3 => {
	const l = Math.hypot(a[0], a[1], a[2]) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};

/**
 * Panel frame through contact points. `facing` = a point the panel faces (the
 * user's head). The plane is kept upright when the points are nearly collinear.
 */
export const panelThrough = (points: { id: string; at: V3 }[], facing: V3, minW = 1.0, minH = 0.85): PanelFrame => {
	const c: V3 = [0, 0, 0];
	for (const p of points) for (let i = 0; i < 3; i++) c[i] += p.at[i] / points.length;
	let n: V3 = [0, 0, 1];
	if (points.length >= 3) {
		const cr = cross(sub(points[1].at, points[0].at), sub(points[2].at, points[0].at));
		if (Math.hypot(...cr) > 0.01) n = norm(cr);
	}
	// Upright: no more than ~25° from vertical.
	n = norm([n[0], Math.max(-0.42, Math.min(0.42, n[1])), n[2]]);
	if (dot(n, sub(facing, c)) < 0) n = [-n[0], -n[1], -n[2]];
	const up: V3 = [0, 1, 0];
	const u = norm(cross(up, n));
	const v = norm(cross(n, u));
	let u0 = 0;
	let u1 = 0;
	let v0 = 0;
	let v1 = 0;
	for (const p of points) {
		const d = sub(p.at, c);
		u0 = Math.min(u0, dot(d, u));
		u1 = Math.max(u1, dot(d, u));
		v0 = Math.min(v0, dot(d, v));
		v1 = Math.max(v1, dot(d, v));
	}
	const w = Math.max(minW, u1 - u0 + 0.45);
	const h = Math.max(minH, v1 - v0 + 0.45);
	const cu = (u0 + u1) / 2;
	const cv = (v0 + v1) / 2 + 0.05;
	const center: V3 = [c[0] + u[0] * cu + v[0] * cv - n[0] * 0.03, c[1] + u[1] * cu + v[1] * cv - n[1] * 0.03, c[2] + u[2] * cu + v[2] * cv - n[2] * 0.03];
	return { center, u, v, n, w, h, buttons: points };
};

/**
 * Upright panel for the FOCUS layout (production fix S01): the plane is given
 * explicitly — normal `n` (horizontal, toward the camera side) and the world
 * point where the fingertip touches the action button — instead of being fitted
 * through hand points (which made it lean and face the user's head). The touch
 * point sits at the button's end on the `touchSide` (+1 = right edge as seen from
 * the front, −1 = left), so the hand never covers the label or the status.
 */
export const panelFocus = (touch: V3, nIn: V3, w: number, touchSide: 1 | -1, id = 'aksi'): PanelFrame => {
	const n = norm([nIn[0], 0, nIn[2]]);
	const u = norm(cross([0, 1, 0], n));
	const v: V3 = [0, 1, 0];
	const k = w / 1280;
	const h = FOCUS.h * k;
	const b = FOCUS.button;
	const tx = (touchSide > 0 ? b.x1 - FOCUS.touchInset : b.x0 + FOCUS.touchInset) - 640;
	const ty = FOCUS.h / 2 - (b.y0 + b.y1) / 2; // canvas y down → +v up
	const du = tx * k;
	const dv = ty * k;
	const center: V3 = [touch[0] - u[0] * du - v[0] * dv, touch[1] - u[1] * du - v[1] * dv, touch[2] - u[2] * du - v[2] * dv];
	return { center, u, v, n, w, h, buttons: [{ id, at: touch }] };
};

/** World point of a focus-layout element (canvas px at 1280 wide, y down) on the panel. */
export const panelPoint = (p: PanelFrame, x: number, y: number): V3 => {
	const k = p.w / 1280;
	const du = (x - 640) * k;
	const dv = (FOCUS.h / 2 - y) * k;
	return [p.center[0] + p.u[0] * du + p.v[0] * dv, p.center[1] + p.u[1] * du + p.v[1] * dv, p.center[2] + p.u[2] * du + p.v[2] * dv];
};

/** Share of the panel height the (top-aligned) UI content really fills. */
export const panelFill = (p: PanelFrame, data?: UIData) => (data ? Math.min(1, uiHeight(data) / Math.round((1280 * p.h) / p.w)) : 1);

/** Collider of the visible panel (for the camera and the checker): the top-aligned content, not the empty plane. */
export const panelFrameCollider = (p: PanelFrame, data?: UIData): OBB => {
	const fill = panelFill(p, data);
	const dy = (p.h - p.h * fill) / 2;
	const o = aabb('uiPanel', p.center[0] + p.v[0] * dy, p.center[1] + p.v[1] * dy, p.center[2] + p.v[2] * dy, p.w / 2, (p.h * fill) / 2, 0.02);
	o.ax = [new THREE.Vector3(...p.u), new THREE.Vector3(...p.v), new THREE.Vector3(...p.n)];
	o.labelPx = data?.focus ? FOCUS_MIN_PX : UI_LABEL_PX.status;
	return o;
};

export const AdminPanel3D = ({ frame, data, show = 1, pressed = {} }: { frame: PanelFrame; data: UIData; show?: number; pressed?: Record<string, number> }) => {
	// Focus panels are read in close-up: a 2× canvas keeps the text sharp at 4K.
	const px = data.focus ? 2560 : 1280;
	const canvas = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = px;
		c.height = Math.round((px * frame.h) / frame.w);
		return c;
	}, [frame.w, frame.h, px]);
	const tex = useMemo(() => {
		const t = new THREE.CanvasTexture(canvas);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}, [canvas]);
	paintAdminUI(canvas, data);
	tex.needsUpdate = true;
	const q = useMemo(() => {
		const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...frame.u), new THREE.Vector3(...frame.v), new THREE.Vector3(...frame.n));
		return new THREE.Quaternion().setFromRotationMatrix(m);
	}, [frame]);
	if (show <= 0) return null;
	const fill = Math.min(1, (uiHeight(data) * (px / 1280)) / canvas.height);
	return (
		<group>
			<group position={frame.center} quaternion={q} scale={0.7 + 0.3 * Math.min(1, show)}>
				{/* thin frame + the UI plane (top-aligned content) */}
				<mesh castShadow geometry={rbox(frame.w + 0.04, frame.h * fill + 0.04, 0.03, 0.012)} material={mat('#0B1626', 0.6)} position={[0, frame.h / 2 - (frame.h * fill) / 2, -0.02]} />
				<mesh position={[0, 0, 0.001]}>
					<planeGeometry args={[frame.w, frame.h]} />
					<meshBasicMaterial map={tex} transparent toneMapped={false} side={THREE.DoubleSide} depthWrite={false} opacity={Math.min(1, show)} />
				</mesh>
			</group>
			{/* physical buttons at the contact points (pressed in on contact) */}
			{frame.buttons.map((b) => {
				const k = pressed[b.id] ?? 0;
				const pos: V3 = [b.at[0] - frame.n[0] * (0.02 + 0.03 * k), b.at[1] - frame.n[1] * (0.02 + 0.03 * k), b.at[2] - frame.n[2] * (0.02 + 0.03 * k)];
				return (
					<group key={b.id} position={pos} quaternion={q}>
						<mesh castShadow geometry={rbox(0.2, 0.2, 0.06, 0.02)} material={mat(k > 0.05 ? '#5EEAD4' : '#2DD4BF', 0.4)} />
					</group>
				);
			})}
		</group>
	);
};
