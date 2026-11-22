import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { AbsoluteFill, Easing, random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { H, W } from '../engine';
import type { CastFrame, Member3D, Vec3 } from './performer';
import { Rig3D } from './Rig3D';
import { paintPanel, paintTablet, panelHeight, type PanelData, type TabletScreen } from './props3d';
import type { Ref, ShotSpec, V3 } from './shotTypes';

/**
 * One 3D scene: ThreeCanvas (Remotion drives every frame; nothing depends on
 * wall clock), directional key light with soft shadows, sky/hemisphere fill,
 * and the camera from the scene's manual shot list.
 */

export type ResolvedShot = ShotSpec & { s: number; e: number };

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

/** A prop the camera can frame along its facing (panel / tablet screen). */
export type Anchor = { pos: V3; normal: V3; dist?: number };

const wrapA = (x: number) => (Number.isFinite(x) ? x - Math.PI * 2 * Math.floor((x + Math.PI) / (Math.PI * 2)) : 0);
const FACE_CAST = ['REXLOX', 'AYAH', 'IBU'];
const FACE_CACHE = new Map<string, { who: string | null; facing: number; p0: { x: number; z: number } }>();

/**
 * Current camera (position, look-at, fov) from the shot list; hard cuts between shots.
 *
 * Shots are authored in world coordinates, then CORRECTED against the real
 * performance so the intent survives motion:
 *  - INSERT shots with `anchor` sit on the prop's actual screen normal (text readable);
 *  - CLOSE / MEDIUM 3/4 shots find their subject (main character nearest the
 *    authored look point) and keep the authored distance/height, but the camera
 *    angle is clamped to within ±50° of where that character's FACE points at the
 *    start of the shot — the face is always seen (no blank side of the head).
 */
export const cameraAt = (shots: ResolvedShot[], f: number, cast: Record<string, CastFrame>, castAtStart?: (fr: number) => Record<string, CastFrame>, anchors: Record<string, Anchor> = {}) => {
	let cur = shots[0];
	for (const s of shots) if (s.s <= f) cur = s;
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
	} else if ((cur.framing === 'CLOSE' || cur.framing === 'MEDIUM 3/4') && castAtStart && !cur.fixed) {
		// Subject + its average face direction over the shot (cached per shot).
		let info = FACE_CACHE.get(cur.id);
		if (!info) {
			const start = castAtStart(cur.s);
			let who: string | null = null;
			let best = 2.2;
			for (const k of FACE_CAST) {
				const c = start[k];
				if (!c || c.visible <= 0) continue;
				const dd = Math.hypot(c.pose.x - cur.look[0], c.pose.z - cur.look[2]);
				if (dd < best) {
					best = dd;
					who = k;
				}
			}
			let sx = 0;
			let sz = 0;
			if (who) {
				const len = Math.max(1, cur.e - cur.s);
				for (const q of [0, 0.3, 0.6, 0.95]) {
					const c = q === 0 ? start[who] : castAtStart(cur.s + Math.floor(len * q))[who];
					if (!c) continue;
					const fa = c.pose.yaw + c.pose.twist + c.pose.headYaw;
					sx += Math.sin(fa);
					sz += Math.cos(fa);
				}
			}
			info = { who, facing: Math.atan2(sx, sz), p0: who ? { x: start[who].pose.x, z: start[who].pose.z } : { x: 0, z: 0 } };
			FACE_CACHE.set(cur.id, info);
		}
		if (info.who) {
			const who = info.who;
			const vx = pos[0] - look[0];
			const vz = pos[2] - look[2];
			const hd = Math.hypot(vx, vz);
			const rel = wrapA(Math.atan2(vx, vz) - info.facing);
			const lim = 0.52;
			const clamped = Math.max(-lim, Math.min(lim, rel));
			const p = cast[who] ? cast[who].pose : { x: info.p0.x, z: info.p0.z };
			const lx = p.x + (look[0] - info.p0.x);
			const lz = p.z + (look[2] - info.p0.z);
			const target: V3 = [lx, look[1], lz];
			// Avoid other characters between the camera and the face: try the authored side,
			// the mirrored side, then a higher camera.
			const blocked = (c: V3) => {
				for (const [k, o] of Object.entries(cast)) {
					if (k === who || o.visible <= 0) continue;
					const pts: V3[] = [o.head, [o.head[0], o.head[1] + 0.5, o.head[2]], [o.pose.x, o.pose.y + 1.3, o.pose.z]];
					for (const h0 of pts) {
						const h: V3 = [h0[0], h0[1] + (k === 'AYAH' || k === 'REXLOX' || k === 'IBU' ? o.pose.hipY : 0), h0[2]];
						const dx = target[0] - c[0];
						const dy = target[1] - c[1];
						const dz = target[2] - c[2];
						const L2 = dx * dx + dy * dy + dz * dz;
						const u = Math.max(0, Math.min(1, ((h[0] - c[0]) * dx + (h[1] - c[1]) * dy + (h[2] - c[2]) * dz) / L2));
						if (u > 0.92) continue;
						const qx = c[0] + dx * u - h[0];
						const qy = c[1] + dy * u - h[1];
						const qz = c[2] + dz * u - h[2];
						if (qx * qx + qy * qy + qz * qz < 0.62 * 0.62) return true;
					}
				}
				return false;
			};
			const at = (ang: number, dy: number, dist: number): V3 => [lx + Math.sin(ang) * dist, pos[1] + dy, lz + Math.cos(ang) * dist];
			const cands: V3[] = [at(info.facing + clamped, 0, hd), at(info.facing - clamped, 0, hd), at(info.facing, 0, hd), at(info.facing + clamped * 0.5, 0.9, hd * 0.85), at(info.facing, 1.2, hd * 0.8)];
			const authored: V3 = [pos[0] + (lx - look[0]), pos[1], pos[2] + (lz - look[2])];
			cands.push(at(info.facing + clamped * 1.6, 0.3, hd), at(info.facing - clamped * 1.6, 0.3, hd), authored);
			const high = at(info.facing, 1.7, hd * 1.15);
			pos = cands.find((c) => !blocked(c)) ?? (blocked(high) ? at(info.facing + clamped, 2.6, hd * 1.4) : high);
			look = target;
		}
	}
	const fov = cur.fov2 !== undefined ? (cur.fov ?? 35) + (cur.fov2 - (cur.fov ?? 35)) * t : cur.fov ?? 35;
	if (cur.shake) {
		const k = f - cur.s;
		const amp = cur.shake * 0.01 * Math.max(0, 1 - k / 12);
		pos = [pos[0] + (random(`cx${cur.s}-${k}`) - 0.5) * amp, pos[1] + (random(`cy${cur.s}-${k}`) - 0.5) * amp, pos[2]];
	}
	return { pos, look, fov, shot: cur };
};

const CameraRig = ({ pos, look, fov }: { pos: Vec3; look: Vec3; fov: number }) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	camera.position.set(pos[0], pos[1], pos[2]);
	camera.fov = fov;
	camera.near = 0.1;
	camera.far = 400;
	camera.aspect = W / H;
	camera.lookAt(look[0], look[1], look[2]);
	camera.updateProjectionMatrix();
	return null;
};

export type InsertContent = { type: 'panel'; data: PanelData } | { type: 'tablet'; screen: TabletScreen };

/**
 * UI close-up for INSERT shots on a screen (ADMIN panel / tablet): the same
 * content as the in-world prop, painted full-size over the dimmed 3D frame so
 * every word is readable (no occlusion by heads or arms).
 */
const ScreenInsert = ({ content, k }: { content: InsertContent; k: number }) => {
	const ref = useRef<HTMLCanvasElement>(null);
	const isPanel = content.type === 'panel';
	const cw = isPanel ? 1280 : 1200;
	const ch = content.type === 'panel' ? panelHeight(content.data) : 800;
	useLayoutEffect(() => {
		if (!ref.current) return;
		if (content.type === 'panel') paintPanel(ref.current, content.data);
		else paintTablet(ref.current, content.screen);
	});
	const dispW = isPanel ? 2100 : 2070;
	const dispH = (dispW * ch) / cw;
	const s = 0.92 + 0.08 * k;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none', opacity: k }}>
			<AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(15,18,28,0.55) 0%, rgba(15,18,28,0.82) 75%)' }} />
			<div
				style={{
					position: 'absolute',
					left: W / 2 - (dispW + (isPanel ? 0 : 120)) / 2,
					top: H / 2 - (dispH + (isPanel ? 0 : 120)) / 2 - 60,
					width: dispW + (isPanel ? 0 : 120),
					height: dispH + (isPanel ? 0 : 120),
					transform: `scale(${s})`,
					borderRadius: isPanel ? 48 : 70,
					background: isPanel ? 'transparent' : '#2B2238',
					boxShadow: isPanel ? '0 0 80px rgba(127,220,214,0.55)' : '0 30px 80px rgba(0,0,0,0.6)',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				<canvas ref={ref} width={cw} height={ch} style={{ width: dispW, height: dispH, borderRadius: isPanel ? 40 : 18 }} />
			</div>
		</AbsoluteFill>
	);
};

export type LightPreset = 'arena' | 'home' | 'homeEvening' | 'emergency';

const Lights = ({ preset, focus }: { preset: LightPreset; focus: Vec3 }) => {
	const sun: Vec3 = preset.startsWith('home') ? [-6, 9, 7] : [-14, 22, 16];
	const key = preset === 'homeEvening' ? '#FFD2A1' : preset.startsWith('home') ? '#FFF1DC' : '#FFF6E5';
	const sky = preset.startsWith('home') ? '#FFF4E6' : '#BFE3FF';
	const groundC = preset.startsWith('home') ? '#C99A6B' : '#7DC46A';
	const tgt = new THREE.Object3D();
	tgt.position.set(focus[0], 0, focus[2]);
	return (
		<>
			<hemisphereLight args={[sky, groundC, preset.startsWith('home') ? 1.05 : 1.15]} />
			<ambientLight intensity={0.18} />
			<primitive object={tgt} />
			<directionalLight
				position={[focus[0] + sun[0], sun[1], focus[2] + sun[2]]}
				intensity={preset === 'emergency' ? 2.1 : preset.startsWith('home') ? 1.9 : 2.5}
				color={key}
				castShadow
				target={tgt}
				shadow-mapSize-width={4096}
				shadow-mapSize-height={4096}
				shadow-bias={-0.0004}
				shadow-normalBias={0.02}
				shadow-camera-left={-16}
				shadow-camera-right={16}
				shadow-camera-top={16}
				shadow-camera-bottom={-16}
				shadow-camera-near={1}
				shadow-camera-far={90}
			/>
			{/* soft rim from behind to separate characters from the background */}
			<directionalLight position={[focus[0] + 8, 7, focus[2] - 14]} intensity={preset.startsWith('home') ? 0.45 : 0.7} color={preset === 'emergency' ? '#FFB3B3' : '#E8F4FF'} />
			{preset === 'emergency' ? <pointLight position={[focus[0], 6, focus[2] + 2]} color="#FF5A5A" intensity={14} distance={20} /> : null}
			{preset.startsWith('home') ? <pointLight position={[0, 4.2, 1.5]} color="#FFD9A8" intensity={preset === 'homeEvening' ? 18 : 9} distance={14} /> : null}
		</>
	);
};

export const Stage3D = ({
	members,
	cast,
	shots,
	light,
	background,
	children,
	overlay,
	castAtStart,
	anchors,
	inserts,
}: {
	members: Member3D[];
	cast: Record<string, CastFrame>;
	castAtStart?: (fr: number) => Record<string, CastFrame>;
	anchors?: Record<string, Anchor>;
	inserts?: Record<string, InsertContent>;
	shots: ResolvedShot[];
	light: LightPreset;
	background: string;
	children?: ReactNode;
	overlay?: ReactNode;
}) => {
	const f = useCurrentFrame();
	// Screen inserts are shown as UI close-ups; the 3D camera then keeps its authored framing behind the dimmer.
	const camAnchors = inserts && anchors ? Object.fromEntries(Object.entries(anchors).filter(([k]) => !(k in inserts))) : anchors;
	const cam = cameraAt(shots, f, cast, castAtStart, camAnchors);
	return (
		<AbsoluteFill style={{ backgroundColor: background }}>
			<ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: cam.fov, position: cam.pos }}>
				<color attach="background" args={[background]} />
				<CameraRig pos={cam.pos} look={cam.look} fov={cam.fov} />
				<Lights preset={light} focus={cam.look} />
				{children}
				{members.map((m) => {
					const c = cast[m.who];
					if (!c || c.visible <= 0) return null;
					return <Rig3D key={m.who} spec={m.spec} pose={c.pose} face={c.face} visible={c.visible} />;
				})}
			</ThreeCanvas>
			{cam.shot.anchor && inserts && inserts[cam.shot.anchor] ? <ScreenInsert content={inserts[cam.shot.anchor]} k={Math.min(1, (f - cam.shot.s + 1) / 5, (cam.shot.e - f) / 4)} /> : null}
			{overlay}
		</AbsoluteFill>
	);
};
