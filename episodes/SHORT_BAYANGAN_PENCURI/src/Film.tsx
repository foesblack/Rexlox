import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo } from 'react';
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import cues from './data/sfx_cues.json';
import { REXLOX, staticFace, withBlink } from './master';
import { Bag2D, Bucket3D, CartLamp, Coin3D, PocketLining, Pedestals, StudioSet, SwitchPost, TripodLamp } from './scene/Props';
import { ShadowActor } from './scene/ShadowActor';
import { blinkEye, faceAt, resolveAct, type FaceChannels } from './three/faceAct';
import { Rig3D } from './three/Rig3D';
import { bucketAt } from './story/bucket';
import { cameraAt } from './story/camera';
import { bagAt, COIN_IDS, coinAt } from './story/coins';
import type { V3 } from './story/ease';
import { win } from './story/ease';
import { SWITCH_A_POS } from './story/geometry';
import { pocketAt } from './story/ik';
import { lampA, lampB, lampLevel, lampTarget, switchState, SWITCH_B_LOCAL } from './story/lamps';
import { CART_YAW, HANDLE, rexBlink, rexFaceKeys, rexLook, rexPose } from './story/rexlox';
import { shadowAt } from './story/shadows';
import { LAMP_H } from './story/stage';
import { DURATION, H, W } from './timeline';

/**
 * REXLOX SHORT — "Bayanganku Mencuri Semua Robuxku!" (silent visual comedy).
 * 2160×3840 (vertical 4K), 30 fps, 1320 frames. One Three.js scene evaluated
 * per frame from src/story (pure functions of the frame). No dialogue, no
 * narration, no captions, no text on screen. Audio = the package's music bed
 * + individual SFX cues (the package's reference mix is NOT played).
 */

const CameraRig = ({ pos, look, fov }: { pos: V3; look: V3; fov: number }) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	useLayoutEffect(() => {
		camera.position.set(pos[0], pos[1], pos[2]);
		camera.fov = fov;
		camera.near = 0.05;
		camera.far = 200;
		camera.aspect = W / H;
		camera.up.set(0, 1, 0);
		camera.lookAt(look[0], look[1], look[2]);
		camera.updateProjectionMatrix();
	});
	return null;
};

/** A stage spot (one per lamp); its target object is part of the scene so the cone points where the head points. */
const Spot = ({ pos, target, level, color }: { pos: V3; target: V3; level: number; color: string }) => {
	const tgt = useMemo(() => new THREE.Object3D(), []);
	tgt.position.set(target[0], target[1], target[2]);
	if (level <= 0.001) return <primitive object={tgt} />;
	return (
		<>
			<primitive object={tgt} />
			<spotLight
				position={pos}
				target={tgt}
				color={color}
				intensity={95 * level}
				distance={0}
				decay={2}
				angle={0.62}
				penumbra={0.55}
				castShadow
				shadow-mapSize-width={2048}
				shadow-mapSize-height={2048}
				shadow-bias={-0.0004}
				shadow-normalBias={0.02}
				shadow-radius={5}
			/>
		</>
	);
};

const FACE_KEYS: [number, FaceChannels][] = rexFaceKeys.map(([k, a]) => [k, resolveAct(a, REXLOX)]);

/** Everything in the 3D scene at frame f except the camera (pure; also built by the non-render tree check). */
export const SceneAt = ({ f }: { f: number }) => {
	const cam = cameraAt(f);
	const pose = rexPose(f);
	const blink = rexBlink(f);
	const act = faceAt(FACE_KEYS, f, REXLOX);
	const look = rexLook(f);
	const face = { state: withBlink(staticFace('senang'), blink), mouth: 0, lookX: look.x, lookY: look.y, act: { ...act, eye: blinkEye(act.eye, blink) } };
	const A = lampA();
	const Bl = lampB(f);
	const levA = lampLevel(f, 'A');
	const levB = lampLevel(f, 'B');
	const lining = win(f, 412, 446, 6, 8);
	return (
		<>
			<color attach="background" args={['#1B2030']} />
			{/* fill: Rexlox stays readable with both lamps off; it throws no figure on the wall */}
			<hemisphereLight args={['#DCE6FF', '#5A4E40', 0.85]} />
			<ambientLight intensity={0.18} />
			<directionalLight position={[cam.pos[0] * 0.6, 6, 9]} intensity={0.55} color="#E8EEFF" />
			<Spot pos={[A.base[0], LAMP_H, A.base[2]]} target={lampTarget(A)} level={levA} color="#FFE3B0" />
			<Spot pos={[Bl.base[0], LAMP_H, Bl.base[2]]} target={lampTarget(Bl)} level={levB} color="#DCE8FF" />
			<StudioSet />
			<Pedestals />
			<TripodLamp base={A.base} yaw={A.yaw} pitch={A.pitch} level={levA} />
			<CartLamp base={Bl.base} yaw={Bl.yaw} pitch={Bl.pitch} level={levB} cartYaw={CART_YAW} handleBack={HANDLE.back} handleHalf={HANDLE.half} handleH={HANDLE.h} switchLocal={SWITCH_B_LOCAL} switchOn={switchState(f, 'B')} />
			<SwitchPost top={SWITCH_A_POS} on={switchState(f, 'A')} cableTo={A.base} />
			<Bucket3D m={bucketAt(f).m} />
			{COIN_IDS.map((id) => (
				<Coin3D key={id} c={coinAt(id, f)} />
			))}
			<Rig3D spec={REXLOX} pose={pose} face={face} />
			<PocketLining at={pocketAt(pose, 'R')} yaw={pose.yaw} k={lining} />
			<ShadowActor st={shadowAt('A', f)} />
			<ShadowActor st={shadowAt('B', f)} />
			<Bag2D b={bagAt(f)} />
		</>
	);
};

const Scene = () => {
	const f = useCurrentFrame();
	const cam = cameraAt(f);
	return (
		<>
			<CameraRig pos={cam.pos} look={cam.look} fov={cam.fov} />
			<SceneAt f={f} />
		</>
	);
};

type Cue = { cue_id: string; frame: number; asset: string; gain: number; duration_frames: number };

export const Film = () => (
	<AbsoluteFill style={{ backgroundColor: '#1B2030' }}>
		<ThreeCanvas width={W} height={H} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 50, position: [0, 2, 8] }}>
			<Scene />
		</ThreeCanvas>
		{/* soft vignette only; no text, no logo, no captions */}
		<AbsoluteFill style={{ pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(10,12,22,0.32) 100%)' }} />
		{/* music bed (instrumental, the package's own) */}
		<Sequence from={0} durationInFrames={DURATION} layout="none" name="music">
			<Html5Audio src={staticFile('audio/music/cartoon_pluck_bed_44s.wav')} volume={(fr) => Math.min(1, (fr + 1) / 8, (DURATION - fr) / 12) * 0.9} />
		</Sequence>
		{/* SFX at their contact frames (sfx_cues.json) */}
		{(cues.cues as Cue[]).map((c) => (
			<Sequence key={c.cue_id} from={c.frame} durationInFrames={Math.max(c.duration_frames + 12, 20)} layout="none" name={`${c.cue_id} ${c.asset}`}>
				<Html5Audio src={staticFile(c.asset)} volume={c.gain} />
			</Sequence>
		))}
	</AbsoluteFill>
);
