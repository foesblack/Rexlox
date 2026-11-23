import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { H, W } from '../engine';
import type { CastFrame, Member3D, Vec3 } from './performer';
import { Rig3D } from './Rig3D';
import { paintPanel, paintTablet, panelHeight, type PanelData, type TabletScreen } from './props3d';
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

export type InsertContent = { type: 'panel'; data: PanelData } | { type: 'tablet'; screen: TabletScreen };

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
	const isPanel = content.type === 'panel';
	const cw = isPanel ? 1280 : 1200;
	const ch = isPanel ? panelHeight(content.data) : 800;
	const pad = isPanel ? 0 : 120;
	const top0 = H * 0.06;
	const bottom0 = H * 0.78;
	let dispW = isPanel ? 2100 : 2070;
	let dispH = (dispW * ch) / cw;
	if (dispH + pad > bottom0 - top0) {
		dispH = bottom0 - top0 - pad;
		dispW = (dispH * cw) / ch;
	}
	const top = (top0 + bottom0) / 2 - (dispH + pad) / 2;
	return { cw, ch, dispW, dispH, pad, top, left: W / 2 - (dispW + pad) / 2, bottom: top + dispH + pad, labelScale: dispW / cw };
};

const ScreenInsert = ({ content, k }: { content: InsertContent; k: number }) => {
	const ref = useRef<HTMLCanvasElement>(null);
	const isPanel = content.type === 'panel';
	const { cw, ch, dispW, dispH, pad, top, left } = insertBox(content);
	useLayoutEffect(() => {
		if (!ref.current) return;
		if (content.type === 'panel') paintPanel(ref.current, content.data);
		else paintTablet(ref.current, content.screen);
	});
	const s = 0.92 + 0.08 * k;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none', opacity: k }}>
			<AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(15,18,28,0.55) 0%, rgba(15,18,28,0.82) 75%)' }} />
			<div
				style={{
					position: 'absolute',
					left,
					top,
					width: dispW + pad,
					height: dispH + pad,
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

export type LightPreset = 'arena' | 'arenaKey' | 'home' | 'homeEvening' | 'emergency';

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

const Lights = ({ preset, focus, camPos }: { preset: LightPreset; focus: Vec3; camPos: Vec3 }) => {
	const home = preset.startsWith('home');
	/**
	 * 'arenaKey' (S01 revision): ONE clear sun does the modelling — lower and a bit more frontal
	 * so faces get a lit side and a shade side and every foot / prop drops a readable shadow; the
	 * sky fill is cut back (it flattened everything), the rim is stronger so characters separate
	 * from the lighter, hazier background.
	 */
	const crisp = preset === 'arenaKey' || preset === 'arena';
	const sun: Vec3 = home ? [-5, 7, 6] : crisp ? [-15, 12, 15] : [-18, 15, 13];
	const key = preset === 'homeEvening' ? '#FFC58A' : home ? '#FFE9CC' : '#FFE7C2';
	const sky = home ? '#FFF1DE' : '#A9D8FF';
	const groundC = home ? '#B98A5E' : '#6FB85C';
	const tgt = new THREE.Object3D();
	tgt.position.set(focus[0], 0, focus[2]);
	const fx = focus[0] + (camPos[0] - focus[0]) * 0.6;
	const fz = focus[2] + (camPos[2] - focus[2]) * 0.6;
	return (
		<>
			<hemisphereLight args={[sky, groundC, home ? 0.6 : crisp ? 0.42 : 0.65]} />
			<ambientLight intensity={crisp ? 0.04 : 0.06} />
			<primitive object={tgt} />
			<directionalLight
				position={[focus[0] + sun[0], sun[1], focus[2] + sun[2]]}
				intensity={preset === 'emergency' ? 2.4 : home ? 2.7 : crisp ? 3.6 : 3.1}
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
			<directionalLight position={[fx, focus[1] + 2.5, fz]} intensity={home ? 0.55 : crisp ? 0.36 : 0.5} color="#DCEBFF" target={tgt} />
			{/* rim from behind to separate characters from the background */}
			<directionalLight position={[focus[0] + 8, 7, focus[2] - 14]} intensity={home ? 0.7 : crisp ? 1.4 : 1.0} color={preset === 'emergency' ? '#FFB3B3' : '#FFF4E0'} target={tgt} />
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
				{light.startsWith('home') ? null : (
					<>
						<SkyDome center={cam.pos} emergency={light === 'emergency'} />
						<fog attach="fog" args={[light === 'emergency' ? '#FFD0C8' : '#D6EEFF', light === 'arenaKey' || light === 'arena' ? 30 : 45, light === 'arenaKey' || light === 'arena' ? 150 : 170]} />
					</>
				)}
				{children}
				{members.map((m) => {
					const c = cast[m.who];
					if (!c || c.visible <= 0) return null;
					return <Rig3D key={m.who} spec={m.spec} pose={c.pose} face={c.face} visible={c.visible} />;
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
			<AbsoluteFill style={{ pointerEvents: 'none', background: 'rgba(255,190,120,0.05)', mixBlendMode: 'soft-light' }} />
			{overlay}
		</AbsoluteFill>
	);
};
