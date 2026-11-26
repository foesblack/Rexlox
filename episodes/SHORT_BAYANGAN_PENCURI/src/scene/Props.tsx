import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mat, rbox } from '../three/Rig3D';
import type { V3 } from '../story/ease';
import type { BagFrame, CoinFrame } from '../story/coins';
import { BUCKET, COIN_R, COIN_T, COIN_TILT, LAMP_H, P1, P2, SIL_Z, WALL_H, WALL_W, WALL_Z } from '../story/stage';

/**
 * Real 3D props (volume, contact shadows) and the set. Everything is driven
 * by values computed per frame in src/story (no state, no physics playback).
 */

/* ---------------- set: matte wall, stage floor with perspective lines, wings ---------------- */
let floorTex: THREE.CanvasTexture | null = null;
const floorTexture = () => {
	if (floorTex) return floorTex;
	const c = document.createElement('canvas');
	c.width = 1024;
	c.height = 1024;
	const g = c.getContext('2d')!;
	g.fillStyle = '#B9AE9C';
	g.fillRect(0, 0, 1024, 1024);
	// boards running toward the wall (perspective lines), deterministic shade per board
	for (let i = 0; i < 16; i++) {
		const shade = 180 + ((i * 37) % 11) - 5;
		g.fillStyle = `rgb(${shade + 6},${shade},${shade - 14})`;
		g.fillRect(i * 64, 0, 64, 1024);
		g.fillStyle = 'rgba(70,58,44,0.55)';
		g.fillRect(i * 64, 0, 3, 1024);
		for (let j = 0; j < 3; j++) g.fillRect(i * 64, ((i * 211 + j * 340) % 1024), 64, 2);
	}
	floorTex = new THREE.CanvasTexture(c);
	floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
	floorTex.repeat.set(3, 2.4);
	floorTex.colorSpace = THREE.SRGBColorSpace;
	floorTex.anisotropy = 8;
	return floorTex;
};

export const StudioSet = () => (
	<group>
		{/* floor (receives prop / Rexlox floor shadows) */}
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3.4]} receiveShadow>
			<planeGeometry args={[WALL_W + 4, 12]} />
			<meshStandardMaterial map={floorTexture()} roughness={0.85} metalness={0} />
		</mesh>
		{/* the back wall: calm matte blue-grey. It does NOT receive shadow maps: the only figures on it are the two thieves */}
		<mesh position={[0, WALL_H / 2, WALL_Z]}>
			<planeGeometry args={[WALL_W, WALL_H]} />
			<meshStandardMaterial color="#73809C" roughness={0.95} metalness={0} />
		</mesh>
		{/* skirting board + a faint dado line give the wall scale */}
		<mesh position={[0, 0.09, WALL_Z + 0.03]} castShadow receiveShadow>
			<boxGeometry args={[WALL_W, 0.18, 0.06]} />
			<meshStandardMaterial color="#535E78" roughness={0.8} />
		</mesh>
		<mesh position={[0, 5.6, WALL_Z + 0.01]}>
			<boxGeometry args={[WALL_W, 0.05, 0.02]} />
			<meshStandardMaterial color="#66728E" roughness={0.9} />
		</mesh>
		{/* dark wings left/right */}
		{[-1, 1].map((s) => (
			<mesh key={s} position={[s * (WALL_W / 2 + 0.2), WALL_H / 2, WALL_Z + 2.2]} rotation={[0, (-s * Math.PI) / 2, 0]}>
				<planeGeometry args={[5, WALL_H]} />
				<meshStandardMaterial color="#3A4258" roughness={0.95} />
			</mesh>
		))}
	</group>
);

/* ---------------- pedestals ---------------- */
const Pedestal = ({ x, z, top }: { x: number; z: number; top: number }) => (
	<group position={[x, 0, z]}>
		<mesh castShadow receiveShadow position={[0, (top - 0.08) / 2, 0]}>
			<cylinderGeometry args={[0.26, 0.32, top - 0.08, 28]} />
			<meshStandardMaterial color="#D9D3C7" roughness={0.6} />
		</mesh>
		<mesh castShadow receiveShadow position={[0, top - 0.04, 0]}>
			<cylinderGeometry args={[0.36, 0.36, 0.08, 32]} />
			<meshStandardMaterial color="#8C5BD6" roughness={0.5} />
		</mesh>
		<mesh receiveShadow position={[0, 0.03, 0]}>
			<cylinderGeometry args={[0.4, 0.42, 0.06, 32]} />
			<meshStandardMaterial color="#8C5BD6" roughness={0.6} />
		</mesh>
	</group>
);
/** A small easel (P1) / slotted tray (P2) the coins lean on, so their faces turn to the camera. */
const Easel = ({ x, z, top, w }: { x: number; z: number; top: number; w: number }) => (
	<group position={[x, top, z]}>
		<mesh castShadow receiveShadow position={[0, 0.03, 0.02]}>
			<boxGeometry args={[w, 0.06, 0.16]} />
			<meshStandardMaterial color="#4A3F6B" roughness={0.6} />
		</mesh>
		<mesh castShadow position={[0, 0.2, -0.12]} rotation={[-(Math.PI / 2 - COIN_TILT), 0, 0]}>
			<boxGeometry args={[w, 0.36, 0.04]} />
			<meshStandardMaterial color="#4A3F6B" roughness={0.6} />
		</mesh>
	</group>
);
export const Pedestals = () => (
	<>
		<Pedestal x={P1.x} z={P1.z} top={P1.top} />
		<Pedestal x={P2.x} z={P2.z} top={P2.top} />
		<Easel x={P1.x} z={P1.z} top={P1.top} w={0.42} />
		<Easel x={P2.x} z={P2.z - 0.02} top={P2.top} w={0.66} />
	</>
);

/* ---------------- coins (generic gold coin with a hexagon emblem) ---------------- */
const COIN_GOLD = new THREE.MeshStandardMaterial({ color: '#F6C443', roughness: 0.28, metalness: 0.65, emissive: '#6E4A00', emissiveIntensity: 0.35 });
const COIN_EDGE = new THREE.MeshStandardMaterial({ color: '#D99A1E', roughness: 0.35, metalness: 0.6, emissive: '#4E3300', emissiveIntensity: 0.3 });
const COIN_GEO = new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_T, 36);
const HEX = new THREE.TorusGeometry(COIN_R * 0.55, COIN_R * 0.1, 4, 6);
export const Coin3D = ({ c }: { c: CoinFrame }) =>
	!c.visible ? null : (
		<group position={c.pos} rotation={c.rot}>
			<mesh geometry={COIN_GEO} material={[COIN_EDGE, COIN_GOLD, COIN_GOLD]} castShadow />
			{[1, -1].map((s) => (
				<mesh key={s} geometry={HEX} material={COIN_EDGE} position={[0, (s * COIN_T) / 2, 0]} rotation={[Math.PI / 2, 0, Math.PI / 6]} />
			))}
		</group>
	);

/* ---------------- the bucket (one; symmetric, red with a white band) ---------------- */
const lathe = (r0: number, r1: number, h: number) => {
	const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r0, 0), new THREE.Vector2(r1, h)];
	return new THREE.LatheGeometry(pts, 40);
};
const BUCKET_GEO = lathe(BUCKET.rBot, BUCKET.rTop, BUCKET.h);
const BAND_GEO = new THREE.CylinderGeometry(BUCKET.rBot + (BUCKET.rTop - BUCKET.rBot) * 0.62 + 0.006, BUCKET.rBot + (BUCKET.rTop - BUCKET.rBot) * 0.48 + 0.006, 0.08, 40, 1, true);
const RIM_GEO = new THREE.TorusGeometry(BUCKET.rTop, 0.022, 10, 40);
export const Bucket3D = ({ m }: { m: THREE.Matrix4 }) => {
	const ref = useRef<THREE.Group>(null);
	useLayoutEffect(() => {
		if (!ref.current) return;
		ref.current.matrixAutoUpdate = false;
		ref.current.matrix.copy(m);
		ref.current.matrixWorldNeedsUpdate = true;
	});
	return (
		<group ref={ref}>
			<mesh geometry={BUCKET_GEO} castShadow receiveShadow>
				<meshStandardMaterial color="#E5533D" roughness={0.55} side={THREE.DoubleSide} />
			</mesh>
			<mesh geometry={BAND_GEO} position={[0, BUCKET.h * 0.55, 0]}>
				<meshStandardMaterial color="#F7F1E6" roughness={0.6} side={THREE.DoubleSide} />
			</mesh>
			<mesh geometry={RIM_GEO} position={[0, BUCKET.h, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
				<meshStandardMaterial color="#C9402D" roughness={0.5} />
			</mesh>
		</group>
	);
};

/* ---------------- lamps ---------------- */
export const LampHead = ({ yaw, pitch, level, color }: { yaw: number; pitch: number; level: number; color: string }) => (
	<group position={[0, LAMP_H, 0]} rotation={[0, yaw, 0]}>
		<group rotation={[-pitch, 0, 0]}>
			{/* housing points along +z */}
			<mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
				<cylinderGeometry args={[0.32, 0.26, 0.62, 28]} />
				<meshStandardMaterial color="#2C2F38" roughness={0.45} metalness={0.4} />
			</mesh>
			<mesh position={[0, 0, 0.315]} rotation={[Math.PI / 2, 0, 0]}>
				<cylinderGeometry args={[0.27, 0.27, 0.02, 28]} />
				<meshStandardMaterial color={level > 0.05 ? '#FFF6D8' : '#5A5E68'} emissive={color} emissiveIntensity={2.2 * level} roughness={0.2} toneMapped={false} />
			</mesh>
			{/* barn doors */}
			{[1, -1].map((s) => (
				<mesh key={s} castShadow position={[0, s * 0.34, 0.42]} rotation={[s * 0.5, 0, 0]}>
					<boxGeometry args={[0.6, 0.02, 0.26]} />
					<meshStandardMaterial color="#25272E" roughness={0.5} metalness={0.3} />
				</mesh>
			))}
		</group>
		{/* yoke */}
		<mesh position={[0, -0.36, 0]}>
			<boxGeometry args={[0.08, 0.3, 0.08]} />
			<meshStandardMaterial color="#25272E" />
		</mesh>
	</group>
);

/** Lamp A: tripod stand. */
export const TripodLamp = ({ base, yaw, pitch, level }: { base: V3; yaw: number; pitch: number; level: number }) => (
	<group position={base}>
		<mesh castShadow position={[0, (LAMP_H - 0.5) / 2 + 0.5, 0]}>
			<cylinderGeometry args={[0.035, 0.045, LAMP_H - 0.5, 12]} />
			<meshStandardMaterial color="#3A3D47" metalness={0.5} roughness={0.4} />
		</mesh>
		{[0, 2.09, 4.19].map((a) => (
			<mesh key={a} castShadow position={[Math.sin(a) * 0.38, 0.32, Math.cos(a) * 0.38]} rotation={[Math.cos(a) * 0.95, 0, -Math.sin(a) * 0.95]}>
				<cylinderGeometry args={[0.025, 0.025, 0.95, 8]} />
				<meshStandardMaterial color="#3A3D47" metalness={0.5} roughness={0.4} />
			</mesh>
		))}
		<LampHead yaw={yaw} pitch={pitch} level={level} color="#FFE2A6" />
	</group>
);

/** Lamp B: wheeled cart with a push handle (as wide as Rexlox's shoulders), pole and head; its switch is on the pole. */
export const CartLamp = ({ base, yaw, pitch, level, cartYaw, handleBack, handleHalf, handleH, switchLocal, switchOn }: { base: V3; yaw: number; pitch: number; level: number; cartYaw: number; handleBack: number; handleHalf: number; handleH: number; switchLocal: V3; switchOn: number }) => (
	<group position={base}>
		<group rotation={[0, cartYaw, 0]}>
			<mesh castShadow receiveShadow position={[0, 0.16, 0]}>
				<boxGeometry args={[0.9, 0.12, 0.9]} />
				<meshStandardMaterial color="#454A57" roughness={0.6} metalness={0.3} />
			</mesh>
			{[
				[-0.36, -0.36],
				[0.36, -0.36],
				[-0.36, 0.36],
				[0.36, 0.36],
			].map(([x, z]) => (
				<mesh key={`${x}${z}`} castShadow position={[x, 0.07, z]} rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[0.07, 0.07, 0.06, 16]} />
					<meshStandardMaterial color="#1E2027" roughness={0.7} />
				</mesh>
			))}
			{/* push handle: two uprights and a bar behind the pole (local −z = behind) */}
			{[-1, 1].map((s) => (
				<mesh key={s} castShadow position={[s * handleHalf, (handleH + 0.22) / 2, -handleBack]}>
					<cylinderGeometry args={[0.025, 0.025, handleH - 0.22, 8]} />
					<meshStandardMaterial color="#C7CCD6" metalness={0.6} roughness={0.3} />
				</mesh>
			))}
			<mesh castShadow position={[0, handleH, -handleBack]} rotation={[0, 0, Math.PI / 2]}>
				<cylinderGeometry args={[0.035, 0.035, handleHalf * 2 + 0.1, 10]} />
				<meshStandardMaterial color="#E8553D" roughness={0.5} />
			</mesh>
		</group>
		<mesh castShadow position={[0, (LAMP_H - 0.22) / 2 + 0.22, 0]}>
			<cylinderGeometry args={[0.04, 0.05, LAMP_H - 0.22, 12]} />
			<meshStandardMaterial color="#3A3D47" metalness={0.5} roughness={0.4} />
		</mesh>
		{/* switch box on the pole (turns with the head mount) */}
		<group rotation={[0, yaw, 0]}>
			<SwitchBox at={[switchLocal[0], switchLocal[1], switchLocal[2]]} on={switchOn} />
		</group>
		<LampHead yaw={yaw} pitch={pitch} level={level} color="#D8E8FF" />
	</group>
);

/** A rocker switch (box + rocker), facing +z of its parent. */
export const SwitchBox = ({ at, on }: { at: V3; on: number }) => (
	<group position={at}>
		<mesh castShadow>
			<boxGeometry args={[0.18, 0.24, 0.1]} />
			<meshStandardMaterial color="#F2F0EA" roughness={0.5} />
		</mesh>
		<mesh position={[0, 0, 0.055]} rotation={[(on - 0.5) * 0.5, 0, 0]}>
			<boxGeometry args={[0.09, 0.13, 0.04]} />
			<meshStandardMaterial color={on > 0.5 ? '#3FBF6F' : '#D8473A'} roughness={0.4} />
		</mesh>
	</group>
);

/** Switch post of lamp A with the cable running over the floor to the tripod. */
export const SwitchPost = ({ top, on, cableTo }: { top: V3; on: number; cableTo: V3 }) => {
	const cable = useMemo(() => {
		const pts = [new THREE.Vector3(top[0], 0.02, top[2]), new THREE.Vector3((top[0] + cableTo[0]) / 2 - 0.4, 0.02, (top[2] + cableTo[2]) / 2 + 0.3), new THREE.Vector3(cableTo[0], 0.02, cableTo[2])];
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 6, false);
	}, [top[0], top[2], cableTo[0], cableTo[2]]);
	return (
		<group>
			<mesh castShadow position={[top[0], (top[1] - 0.12) / 2, top[2] - 0.06]}>
				<boxGeometry args={[0.07, top[1] - 0.12, 0.07]} />
				<meshStandardMaterial color="#5B6070" roughness={0.5} metalness={0.3} />
			</mesh>
			<mesh receiveShadow position={[top[0], 0.02, top[2] - 0.06]}>
				<cylinderGeometry args={[0.2, 0.22, 0.04, 20]} />
				<meshStandardMaterial color="#5B6070" roughness={0.6} />
			</mesh>
			<group position={[top[0], top[1], top[2] - 0.06]} rotation={[0, 0.4, 0]}>
				<SwitchBox at={[0, 0, 0]} on={on} />
			</group>
			<mesh geometry={cable}>
				<meshStandardMaterial color="#1D1F26" roughness={0.7} />
			</mesh>
		</group>
	);
};

/* ---------------- THE bag (flat on the wall, outlined so it reads against the thieves) ---------------- */
/** Pouch outline: a gathered neck at the top, round soft belly; torn = split along the bottom seam. */
const pouch = (w: number, h: number, half: -1 | 0 | 1, gap: number) => {
	const s = new THREE.Shape();
	const neck = w * 0.16;
	const top = h / 2;
	const bot = -h / 2;
	const shoulderY = top - h * 0.22;
	if (half === 0) {
		s.moveTo(-neck, top);
		s.lineTo(-neck * 0.8, shoulderY);
		s.bezierCurveTo(-w * 0.62, shoulderY - h * 0.05, -w * 0.58, bot + h * 0.05, 0, bot);
		s.bezierCurveTo(w * 0.58, bot + h * 0.05, w * 0.62, shoulderY - h * 0.05, neck * 0.8, shoulderY);
		s.lineTo(neck, top);
		s.lineTo(-neck, top);
		return s;
	}
	const sg = half;
	s.moveTo(sg * neck * 0.15, top);
	s.lineTo(sg * neck, top);
	s.lineTo(sg * neck * 0.8, shoulderY);
	s.bezierCurveTo(sg * w * 0.62, shoulderY - h * 0.05, sg * w * 0.58, bot + h * 0.12, sg * (gap / 2 + w * 0.12), bot + h * 0.08);
	s.lineTo(sg * (gap / 2), bot + h * 0.3);
	s.lineTo(sg * (gap / 2 * 0.6), shoulderY - h * 0.1);
	s.closePath();
	return s;
};
const BAG_INK = '#232A46';
const BAG_EDGE = '#B8CBFA';
export const Bag2D = ({ b }: { b: BagFrame }) => {
	if (b.vis <= 0.02) return null;
	const w = b.w;
	const h = b.h;
	const torn = b.torn > 0.02;
	const gap = 0.06 + 0.4 * b.torn;
	const shapes = torn ? [pouch(w, h, -1, gap), pouch(w, h, 1, gap)] : [pouch(w, h, 0, 0)];
	const geo = new THREE.ShapeGeometry(shapes, 12);
	const glints = Math.min(6, b.count);
	const m = (color: string, o = 1) => <meshBasicMaterial color={color} transparent opacity={b.vis * o} depthWrite={false} toneMapped={false} />;
	return (
		<group position={[b.cx, b.cy, SIL_Z + 0.04]} rotation={[0, 0, b.tilt]}>
			{/* light outline so the bag reads on the dark thieves */}
			<mesh geometry={geo} scale={[1.1, 1.08, 1]} position={[0, -0.01, -0.002]} renderOrder={6}>
				{m(BAG_EDGE)}
			</mesh>
			<mesh geometry={geo} renderOrder={7}>
				{m(BAG_INK)}
			</mesh>
			{/* gathered neck: the drawstring knot and two loops */}
			<mesh position={[0, h / 2 - h * 0.2, 0.003]} renderOrder={8}>
				<planeGeometry args={[w * 0.42, 0.06]} />
				{m(BAG_EDGE)}
			</mesh>
			{[-1, 1].map((sd) => (
				<mesh key={sd} position={[sd * w * 0.12, h / 2 - h * 0.08, 0.003]} rotation={[0, 0, sd * 0.5]} renderOrder={8}>
					<torusGeometry args={[0.07, 0.016, 6, 16]} />
					{m(BAG_EDGE)}
				</mesh>
			))}
			{/* fabric folds */}
			{[-0.28, 0.28].map((x) => (
				<mesh key={`f${x}`} position={[x * w, -h * 0.05, 0.003]} rotation={[0, 0, x * 0.6]} renderOrder={8}>
					<planeGeometry args={[0.025, h * 0.45]} />
					{m(BAG_EDGE, 0.35)}
				</mesh>
			))}
			{/* the seam up the middle: stitches pull apart as the bag stretches, then it opens */}
			{!torn
				? Array.from({ length: 6 }, (_, i) => (
						<mesh key={i} position={[0, -h / 2 + 0.1 + i * (h * 0.09 + 0.06 * b.stretch), 0.003]} renderOrder={8}>
							<planeGeometry args={[0.11 + 0.12 * b.stretch, 0.03]} />
							{m(BAG_EDGE, 1 - 0.3 * b.stretch)}
						</mesh>
					))
				: null}
			{/* coins peeking out of the neck: one glint per coin inside */}
			{Array.from({ length: glints }, (_, i) => (
				<mesh key={`g${i}`} position={[(i - (glints - 1) / 2) * 0.1, h / 2 - h * 0.14 + (i % 2) * 0.04, 0.004]} renderOrder={9}>
					<circleGeometry args={[0.07, 18]} />
					{m('#F6C443')}
				</mesh>
			))}
		</group>
	);
};

/** Pocket lining pulled inside-out (SH05): a pale flap at the hoodie pocket. */
export const PocketLining = ({ at, yaw, k }: { at: V3; yaw: number; k: number }) =>
	k <= 0.02 ? null : (
		<mesh position={[at[0], at[1] - 0.12 * k, at[2]]} rotation={[0.2, yaw, 0]} scale={[1, k, 1]} geometry={rbox(0.24, 0.22, 0.04, 0.03)} material={mat('#EDE7DA', 0.8)} castShadow />
	);
