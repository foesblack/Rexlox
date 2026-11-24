import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { H, W } from '../engine';
import type { CastFrame, Member3D, Vec3 } from './performer';
import { Rig3D } from './Rig3D';
import { paintUI, uiHeight, type UIData } from './uiPanel';
import { cameraAt, type Anchor, type ResolvedShot } from './camera';
import type { DirectorCtx } from './director';
import { RULES } from './framing';
import type { OBB } from './kinematics';

/**
 * One 3D scene: ThreeCanvas (Remotion drives every frame; nothing depends on
 * wall clock), directional key light with soft shadows, sky/hemisphere fill,
 * and the camera from the scene's manual shot list.
 */

export { makeResolver, resolveShots, type Anchor, type ResolvedShot } from './camera';

/**
 * Applies the FINAL camera from camera.ts (director → clearance → spring arm
 * against the set boxes → shake). No extra correction happens here, so the
 * rendered camera is exactly the camera the numeric checker tested.
 */
const CameraRig = ({ pos, look, fov }: { pos: Vec3; look: Vec3; fov: number }) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	useLayoutEffect(() => {
		camera.position.set(pos[0], pos[1], pos[2]);
		camera.fov = fov;
		camera.near = RULES.near;
		camera.far = 400;
		camera.aspect = W / H;
		camera.up.set(0, 1, 0);
		camera.lookAt(look[0], look[1], look[2]);
		camera.updateProjectionMatrix();
	});
	return null;
};

export type InsertContent = { type: 'panel'; data: UIData };

/**
 * UI close-up for INSERT shots on a screen (ADMIN panel / tablet): the same
 * content as the in-world prop, painted full-size over the dimmed 3D frame so
 * every word is readable (no occlusion by heads or arms).
 */
/**
 * Box of a full-screen UI insert (4K px): as wide as possible but always between
 * 6 % from the top and the caption band (78 %), so it never covers the caption.
 */
export const insertBox = (content: InsertContent) => {
	const cw = 1280;
	const ch = uiHeight(content.data);
	const top0 = H * 0.06;
	const bottom0 = H * 0.78;
	let dispW = 2250;
	let dispH = (dispW * ch) / cw;
	if (dispH > bottom0 - top0) {
		dispH = bottom0 - top0;
		dispW = (dispH * cw) / ch;
	}
	const top = (top0 + bottom0) / 2 - dispH / 2;
	return { cw, ch, dispW, dispH, top, left: W / 2 - dispW / 2, bottom: top + dispH, labelScale: dispW / cw };
};

const ScreenInsert = ({ content, k }: { content: InsertContent; k: number }) => {
	const ref = useRef<HTMLCanvasElement>(null);
	const { cw, ch, dispW, dispH, top, left } = insertBox(content);
	useLayoutEffect(() => {
		if (ref.current) paintUI(ref.current, content.data);
	});
	const s = 0.95 + 0.05 * k;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none', opacity: k }}>
			<AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(8,14,26,0.86) 0%, rgba(8,14,26,0.97) 75%)' }} />
			<div style={{ position: 'absolute', left, top, width: dispW, height: dispH, transform: `scale(${s})`, filter: 'drop-shadow(0 30px 70px rgba(0,0,0,0.55))' }}>
				<canvas ref={ref} width={cw * 2} height={ch * 2} style={{ width: dispW, height: dispH }} />
			</div>
		</AbsoluteFill>
	);
};

export type LightPreset = 'shop' | 'shopPlain' | 'office' | 'officeLow' | 'egg' | 'garden' | 'event' | 'eggLow' | 'gardenLow' | 'eventLow';

/**
 * Lighting (revision 22 Nov 2026, after the flat first render): a warm, lower
 * sun with clear cast shadows does the modelling; the hemisphere/ambient fill
 * is much weaker so forms read as 3D; a soft cool fill from the camera side
 * keeps faces readable; a rim light separates characters from the background.
 */
/** Soft contact shadow (radial gradient on the ground): grounds feet and props where the shadow map is too soft. */
let blobTex: THREE.CanvasTexture | null = null;
const blob = () => {
	if (blobTex) return blobTex;
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g = c.getContext('2d')!;
	const r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
	r.addColorStop(0, 'rgba(20,24,40,1)');
	r.addColorStop(0.55, 'rgba(20,24,40,0.55)');
	r.addColorStop(1, 'rgba(20,24,40,0)');
	g.fillStyle = r;
	g.fillRect(0, 0, 128, 128);
	blobTex = new THREE.CanvasTexture(c);
	return blobTex;
};
export const ContactShadow = ({ pos, yaw = 0, w, d, opacity = 0.4 }: { pos: Vec3; yaw?: number; w: number; d: number; opacity?: number }) =>
	opacity <= 0.01 ? null : (
		<mesh position={pos} rotation={[-Math.PI / 2, 0, yaw]} renderOrder={1} userData={{ noCollide: true }}>
			<planeGeometry args={[w, d]} />
			<meshBasicMaterial map={blob()} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
		</mesh>
	);

type Look = { sun: Vec3; key: string; keyI: number; sky: string; ground: string; hemi: number; fill: number; fillC: string; rim: number; rimC: string; dome?: [string, string]; fog?: [string, number, number]; lamp?: [string, number, Vec3] };
/** One directional key per place does the modelling; fill only lifts the shade side; rim separates from the background. */
const LOOKS: Record<LightPreset, Look> = {
	shop: { sun: [-6, 8, 7], key: '#FFE2B0', keyI: 2.7, sky: '#FFF0D6', ground: '#7A5230', hemi: 0.55, fill: 0.5, fillC: '#FFE9D0', rim: 0.9, rimC: '#FFD9A0', lamp: ['#FFD08A', 14, [0, 4.4, 0.5]] },
	shopPlain: { sun: [-8, 7, 6], key: '#EDE6DA', keyI: 2.1, sky: '#DDE4EE', ground: '#6A5A48', hemi: 0.5, fill: 0.45, fillC: '#DCE6F2', rim: 0.6, rimC: '#DDE8F5', lamp: ['#FFE0B0', 5, [0, 4.4, 0.5]] },
	office: { sun: [-7, 8, 7], key: '#E6EEFF', keyI: 2.4, sky: '#BFD4FF', ground: '#2C3550', hemi: 0.55, fill: 0.5, fillC: '#DCEBFF', rim: 1.0, rimC: '#7FE0D4', lamp: ['#8CC8F5', 8, [0, 4.2, -3]] },
	officeLow: { sun: [-8, 6, 6], key: '#C8D6F2', keyI: 1.7, sky: '#8FA6D8', ground: '#1E2740', hemi: 0.42, fill: 0.5, fillC: '#C6D6F2', rim: 1.1, rimC: '#7FB4E0', lamp: ['#7AA8E0', 7, [0, 4.0, -3]] },
	egg: { sun: [-14, 12, 14], key: '#FFE4B5', keyI: 3.4, sky: '#BFE2FF', ground: '#C99F6C', hemi: 0.45, fill: 0.38, fillC: '#E6EFFF', rim: 1.2, rimC: '#FFF0D8', dome: ['#4FA6F0', '#FFE9CC'], fog: ['#FFE9CC', 32, 150] },
	garden: { sun: [13, 13, 13], key: '#FFF2C8', keyI: 3.3, sky: '#BDE3FF', ground: '#5E8F42', hemi: 0.45, fill: 0.38, fillC: '#E9F4FF', rim: 1.1, rimC: '#FFF8E0', dome: ['#62B4F4', '#E2F5E4'], fog: ['#E2F5E4', 34, 150] },
	event: { sun: [-12, 12, 13], key: '#FFD9C2', keyI: 2.7, sky: '#B9A6F5', ground: '#4A3A78', hemi: 0.6, fill: 0.5, fillC: '#E3DCFF', rim: 1.5, rimC: '#FF9CC0', dome: ['#4A3A9A', '#F2A6B8'], fog: ['#C9A0C8', 34, 130] },
	eggLow: { sun: [-16, 7, 10], key: '#FFC9A0', keyI: 2.1, sky: '#9FB4D8', ground: '#8A7458', hemi: 0.5, fill: 0.45, fillC: '#C9D6EE', rim: 0.9, rimC: '#FFD0A8', dome: ['#5878A8', '#E8C6A8'], fog: ['#D8BFA8', 24, 110] },
	gardenLow: { sun: [15, 7, 9], key: '#F2CFA8', keyI: 2.0, sky: '#9FB8D0', ground: '#4E6B42', hemi: 0.5, fill: 0.45, fillC: '#C9D8E8', rim: 0.9, rimC: '#FFDDB8', dome: ['#5F86A8', '#DCC8A8'], fog: ['#C8C4A8', 24, 110] },
	eventLow: { sun: [-12, 8, 10], key: '#D8C0E0', keyI: 1.9, sky: '#8678C0', ground: '#352A58', hemi: 0.5, fill: 0.5, fillC: '#C8BEE8', rim: 1.1, rimC: '#A88AD8', dome: ['#2E2668', '#8A6A9A'], fog: ['#7A6494', 24, 110] },
};

const Lights = ({ preset, focus, camPos }: { preset: LightPreset; focus: Vec3; camPos: Vec3 }) => {
	const L = LOOKS[preset];
	const tgt = new THREE.Object3D();
	tgt.position.set(focus[0], 0, focus[2]);
	const fx = focus[0] + (camPos[0] - focus[0]) * 0.6;
	const fz = focus[2] + (camPos[2] - focus[2]) * 0.6;
	const base = Math.round(focus[0] / 120) * 120; // centre of the place in use
	return (
		<>
			<hemisphereLight args={[L.sky, L.ground, L.hemi]} />
			<ambientLight intensity={0.05} />
			<primitive object={tgt} />
			<directionalLight
				position={[focus[0] + L.sun[0], L.sun[1], focus[2] + L.sun[2]]}
				intensity={L.keyI}
				color={L.key}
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
			<directionalLight position={[fx, focus[1] + 2.5, fz]} intensity={L.fill} color={L.fillC} target={tgt} />
			{/* rim from behind to separate characters from the background */}
			<directionalLight position={[focus[0] + 8, 7, focus[2] - 14]} intensity={L.rim} color={L.rimC} target={tgt} />
			{L.lamp ? <pointLight position={[base + L.lamp[2][0], L.lamp[2][1], L.lamp[2][2]]} color={L.lamp[0]} intensity={L.lamp[1]} distance={16} /> : null}
		</>
	);
};

/** Sky dome with a vertical gradient (zenith → horizon) for the outdoor sets; ignored by the camera spring arm. */
const SKY_GEO = new THREE.SphereGeometry(320, 32, 16);
const DOMES = new Map<string, THREE.ShaderMaterial>();
const skyMat = (top: string, horizon: string) => {
	const k = top + horizon;
	let m = DOMES.get(k);
	if (!m) {
		m = new THREE.ShaderMaterial({
			side: THREE.BackSide,
			depthWrite: false,
			fog: false,
			uniforms: { top: { value: new THREE.Color(top) }, horizon: { value: new THREE.Color(horizon) } },
			vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
			fragmentShader: 'uniform vec3 top; uniform vec3 horizon; varying vec3 vP; void main(){ float h = clamp(vP.y * 1.6, 0.0, 1.0); gl_FragColor = vec4(mix(horizon, top, pow(h, 0.7)), 1.0); }',
		});
		DOMES.set(k, m);
	}
	return m;
};
const SkyDome = ({ center, look }: { center: Vec3; look: [string, string] }) => <mesh geometry={SKY_GEO} material={skyMat(look[0], look[1])} position={[center[0], 0, center[2]]} userData={{ noCollide: true }} renderOrder={-1} />;

export const Stage3D = ({
	members,
	cast,
	shots,
	light,
	background,
	children,
	overlay,
	ctx,
	world,
	anchors,
	inserts,
	contactShadows = false,
}: {
	contactShadows?: boolean;
	members: Member3D[];
	cast: Record<string, CastFrame>;
	/** Director context (cast per frame, specs, set boxes, speech, exceptions). */
	ctx: DirectorCtx;
	/** Set / prop / UI boxes of this frame (spring arm). */
	world: OBB[];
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
	const cam = cameraAt(shots, f, cast, ctx, camAnchors, world);
	return (
		<AbsoluteFill style={{ backgroundColor: background }}>
			<ThreeCanvas width={W} height={H} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: cam.fov, position: cam.pos }}>
				<color attach="background" args={[background]} />
				<CameraRig pos={cam.pos} look={cam.look} fov={cam.fov} />
				<Lights preset={light} focus={cam.look} camPos={cam.pos} />
				{LOOKS[light].dome ? <SkyDome center={cam.pos} look={LOOKS[light].dome!} /> : null}
				{LOOKS[light].fog ? <fog attach="fog" args={LOOKS[light].fog!} /> : null}
				{children}
				{members.map((m) => {
					const c = cast[m.who];
					if (!c || c.visible <= 0) return null;
					return <Rig3D key={m.who} spec={m.spec} pose={c.pose} face={c.face} visible={c.visible} wear={c.wear} />;
				})}
				{contactShadows
					? members.map((m) => {
							const c = cast[m.who];
							if (!c || c.visible <= 0) return null;
							// fades as the body leaves the ground (hops), grows with a crouch / crawl
							const lift = Math.max(0, c.pose.hipY);
							return <ContactShadow key={`cs-${m.who}`} pos={[c.pose.x, c.pose.y + 0.012, c.pose.z]} yaw={c.pose.yaw} w={1.55 + Math.max(0, -c.pose.hipY) * 1.2} d={1.05} opacity={0.42 * Math.min(1, c.visible) * (1 - Math.min(1, lift * 3))} />;
						})
					: null}
			</ThreeCanvas>
			{cam.shot.anchor && inserts && inserts[cam.shot.anchor] ? <ScreenInsert content={inserts[cam.shot.anchor]} k={Math.min(1, (f - cam.shot.s + 1) / 5, (cam.shot.e - f) / 4)} /> : null}
			{/* Cinematic grade: soft vignette + a touch of warmth (reference look) */}
			<AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,14,30,0.28) 100%)' }} />
			<AbsoluteFill style={{ pointerEvents: 'none', background: 'rgba(255,190,120,0.04)', mixBlendMode: 'soft-light' }} />
			{overlay}
		</AbsoluteFill>
	);
};
