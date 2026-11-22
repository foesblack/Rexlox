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
import { directCamera, foregroundBlock } from './director';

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

/**
 * Keeps the camera out of the characters (smooth, no popping):
 *  1. clearance — every visible character is a vertical capsule (r 1.15); when
 *     the camera comes closer, it backs away from the look point in
 *     proportion to the overlap (a runner passing by never fills the frame);
 *  2. line of sight — when a character's head/chest comes close to the line
 *     camera → look point (and is not the subject at the look point), the
 *     camera rises in proportion, looking over them.
 */
const clearCharacters = (pos0: V3, look: V3, cast: Record<string, CastFrame>, fov: number): V3 => {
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
	// Foreground blockers (someone between the lens and the subject, inside the picture): rise over them.
	const sev = foregroundBlock(pos, look, fov, cast, (_k, c) => Math.hypot(c.pose.x - look[0], c.pose.z - look[2]) < 0.9);
	const lift = sev * 1.8;
	return [pos[0], pos[1] + lift, pos[2]];
};

/** A prop the camera can frame along its facing (panel / tablet screen). */
export type Anchor = { pos: V3; normal: V3; dist?: number };


/**
 * Current camera (position, look-at, fov) from the shot list; hard cuts between shots.
 *
 * Shots are authored in world coordinates, then CORRECTED against the real
 * performance so the intent survives motion:
 *  - INSERT shots with `anchor` sit on the prop's actual screen normal (text readable);
 *  - CLOSE / MEDIUM 3/4 / TWO-SHOT / OTS shots are framed by the director
 *    (director.ts): live subjects, standard sizes, authored side kept;
 *  - other shots without their own move get one slow push-in.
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
	} else if (castAtStart) {
		// Character shots: the director frames the live subjects (see director.ts).
		const d = directCamera(cur, f, cast, castAtStart);
		if (d) {
			pos = d.pos;
			look = d.look;
		} else if (!cur.cam2 && !cur.look2 && !cur.fixed && cur.framing !== 'INSERT') {
			// Authored shots without their own move still get one slow push-in (never a frozen frame).
			const k = 0.07 * t;
			pos = [pos[0] + (look[0] - pos[0]) * k, pos[1] + (look[1] - pos[1]) * k, pos[2] + (look[2] - pos[2]) * k];
		}
	}
	const fov = cur.fov2 !== undefined ? (cur.fov ?? 35) + (cur.fov2 - (cur.fov ?? 35)) * t : cur.fov ?? 35;
	if (cur.framing !== 'INSERT') pos = clearCharacters(pos, look, cast, fov);
	if (cur.shake) {
		const k = f - cur.s;
		const amp = cur.shake * 0.01 * Math.max(0, 1 - k / 12);
		pos = [pos[0] + (random(`cx${cur.s}-${k}`) - 0.5) * amp, pos[1] + (random(`cy${cur.s}-${k}`) - 0.5) * amp, pos[2]];
	}
	return { pos, look, fov, shot: cur };
};

const RAY = new THREE.Raycaster();
const isCharacter = (o: THREE.Object3D | null): boolean => {
	for (let p = o; p; p = p.parent) if (p.userData?.character || p.userData?.noCollide) return true;
	return false;
};

/** Only big geometry counts (walls, sofa, house…): small hand props never push the camera around. */
const isSetPiece = (m: THREE.Mesh) => {
	const g = m.geometry;
	if (!g) return false;
	if (!g.boundingSphere) g.computeBoundingSphere();
	const sc = m.getWorldScale(new THREE.Vector3());
	return (g.boundingSphere?.radius ?? 0) * Math.max(sc.x, sc.y, sc.z) > 0.7;
};

/**
 * Applies the camera. Spring arm: a ray from the look point toward the camera;
 * if the camera sits inside or right behind a set piece (wall, sofa, house…),
 * it moves just in front of it, so it never shows the inside of geometry.
 * Characters are ignored here (the director handles them per shot). Runs in a
 * layout effect, i.e. after the scene is mounted and before @remotion/three advances.
 */
const CameraRig = ({ pos, look, fov }: { pos: Vec3; look: Vec3; fov: number }) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const scene = useThree((s) => s.scene);
	useLayoutEffect(() => {
		let p = new THREE.Vector3(pos[0], pos[1], pos[2]);
		const l = new THREE.Vector3(look[0], look[1], look[2]);
		const dir = p.clone().sub(l);
		const dist = dir.length();
		if (dist > 0.8) {
			dir.normalize();
			scene.updateMatrixWorld(true);
			RAY.set(l.clone().add(dir.clone().multiplyScalar(0.55)), dir);
			RAY.near = 0;
			RAY.far = dist - 0.55;
			const hit = RAY.intersectObjects(scene.children, true).find((h) => !isCharacter(h.object) && (h.object as THREE.Mesh).isMesh && isSetPiece(h.object as THREE.Mesh));
			// Only when the camera itself is inside / right behind a set piece (hit within 1 unit of the camera):
			// a table or fence between camera and subject is a normal foreground, not a reason to zoom into a face.
			const camGap = hit ? RAY.far - hit.distance : 99;
			if (hit && camGap < 1.0) p = l.clone().add(dir.multiplyScalar(Math.max(1.6, hit.distance + 0.55 - 0.25)));
		}
		camera.position.copy(p);
		camera.fov = fov;
		camera.near = 0.2;
		camera.far = 400;
		camera.aspect = W / H;
		camera.lookAt(l);
		camera.updateProjectionMatrix();
	});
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

/**
 * Lighting (revision 22 Nov 2026, after the flat first render): a warm, lower
 * sun with clear cast shadows does the modelling; the hemisphere/ambient fill
 * is much weaker so forms read as 3D; a soft cool fill from the camera side
 * keeps faces readable; a rim light separates characters from the background.
 */
const Lights = ({ preset, focus, camPos }: { preset: LightPreset; focus: Vec3; camPos: Vec3 }) => {
	const home = preset.startsWith('home');
	const sun: Vec3 = home ? [-5, 7, 6] : [-18, 15, 13];
	const key = preset === 'homeEvening' ? '#FFC58A' : home ? '#FFE9CC' : '#FFE7C2';
	const sky = home ? '#FFF1DE' : '#A9D8FF';
	const groundC = home ? '#B98A5E' : '#6FB85C';
	const tgt = new THREE.Object3D();
	tgt.position.set(focus[0], 0, focus[2]);
	const fx = focus[0] + (camPos[0] - focus[0]) * 0.6;
	const fz = focus[2] + (camPos[2] - focus[2]) * 0.6;
	return (
		<>
			<hemisphereLight args={[sky, groundC, home ? 0.6 : 0.65]} />
			<ambientLight intensity={0.06} />
			<primitive object={tgt} />
			<directionalLight
				position={[focus[0] + sun[0], sun[1], focus[2] + sun[2]]}
				intensity={preset === 'emergency' ? 2.4 : home ? 2.7 : 3.1}
				color={key}
				castShadow
				target={tgt}
				shadow-mapSize-width={4096}
				shadow-mapSize-height={4096}
				shadow-bias={-0.0004}
				shadow-normalBias={0.02}
				shadow-radius={4}
				shadow-camera-left={-16}
				shadow-camera-right={16}
				shadow-camera-top={16}
				shadow-camera-bottom={-16}
				shadow-camera-near={1}
				shadow-camera-far={90}
			/>
			{/* soft fill from the camera side (faces never go muddy) */}
			<directionalLight position={[fx, focus[1] + 2.5, fz]} intensity={home ? 0.55 : 0.5} color="#DCEBFF" target={tgt} />
			{/* rim from behind to separate characters from the background */}
			<directionalLight position={[focus[0] + 8, 7, focus[2] - 14]} intensity={home ? 0.7 : 1.0} color={preset === 'emergency' ? '#FFB3B3' : '#FFF4E0'} target={tgt} />
			{preset === 'emergency' ? <pointLight position={[focus[0], 6, focus[2] + 2]} color="#FF5A5A" intensity={14} distance={20} /> : null}
			{home ? <pointLight position={[0, 4.2, 1.5]} color="#FFD9A8" intensity={preset === 'homeEvening' ? 18 : 8} distance={14} /> : null}
		</>
	);
};

/** Sky dome with a vertical gradient (zenith → horizon) for the outdoor sets; ignored by the camera spring arm. */
const SKY_GEO = new THREE.SphereGeometry(320, 32, 16);
const skyMat = (top: string, horizon: string) =>
	new THREE.ShaderMaterial({
		side: THREE.BackSide,
		depthWrite: false,
		fog: false,
		uniforms: { top: { value: new THREE.Color(top) }, horizon: { value: new THREE.Color(horizon) } },
		vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
		fragmentShader: 'uniform vec3 top; uniform vec3 horizon; varying vec3 vP; void main(){ float h = clamp(vP.y * 1.6, 0.0, 1.0); gl_FragColor = vec4(mix(horizon, top, pow(h, 0.7)), 1.0); }',
	});
const SKY_DAY = skyMat('#4FA6F0', '#D6EEFF');
const SKY_RED = skyMat('#C24B5A', '#FFD0C8');

const SkyDome = ({ center, emergency }: { center: Vec3; emergency: boolean }) => (
	<mesh geometry={SKY_GEO} material={emergency ? SKY_RED : SKY_DAY} position={[center[0], 0, center[2]]} userData={{ noCollide: true }} renderOrder={-1} />
);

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
			<ThreeCanvas width={W} height={H} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: cam.fov, position: cam.pos }}>
				<color attach="background" args={[background]} />
				<CameraRig pos={cam.pos} look={cam.look} fov={cam.fov} />
				<Lights preset={light} focus={cam.look} camPos={cam.pos} />
				{light.startsWith('home') ? null : (
					<>
						<SkyDome center={cam.pos} emergency={light === 'emergency'} />
						<fog attach="fog" args={[light === 'emergency' ? '#FFD0C8' : '#D6EEFF', 45, 170]} />
					</>
				)}
				{children}
				{members.map((m) => {
					const c = cast[m.who];
					if (!c || c.visible <= 0) return null;
					return <Rig3D key={m.who} spec={m.spec} pose={c.pose} face={c.face} visible={c.visible} />;
				})}
			</ThreeCanvas>
			{cam.shot.anchor && inserts && inserts[cam.shot.anchor] ? <ScreenInsert content={inserts[cam.shot.anchor]} k={Math.min(1, (f - cam.shot.s + 1) / 5, (cam.shot.e - f) / 4)} /> : null}
			{/* Cinematic grade: soft vignette + a touch of warmth (reference look) */}
			<AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,14,30,0.28) 100%)' }} />
			<AbsoluteFill style={{ pointerEvents: 'none', background: 'rgba(255,190,120,0.05)', mixBlendMode: 'soft-light' }} />
			{overlay}
		</AbsoluteFill>
	);
};
