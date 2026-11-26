import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { buildFacePoses, computeLayout, resolveFace, type CharacterSpec, type FaceState } from '../master';
import type { FaceActOut } from './faceAct';
import { makeFaceCanvas, paintFace, svgShape, torsoFrontTexture } from './paint';

/**
 * R6 character in real 3D (volumetric blocks, readable from front, three-quarter,
 * side and back). It is an ADAPTATION of the 2D master, not a redesign:
 *
 *  - proportions: master computeLayout() (head 250 × 220, torso / arm / leg / shoe
 *    sizes per preset scale); 1 world unit = 1 head width (250 master units);
 *  - colors: preset tones (skin, top, sleeves, pants, shoes, hair, accessories);
 *  - hair: master hair outline EXTRUDED through the head depth;
 *  - torso front: master decals painted on the front face;
 *  - face: master expression numbers painted on the head's front face.
 * Depths (not defined in 2D) follow R6 conventions: torso depth = ½ width,
 * arms/legs square, head depth ≈ 0.92 head width. See docs/MAPPING_3D.md.
 *
 * Pivots: shoulders at the arm top (center of the top square), hips at the
 * torso bottom, neck at the head bottom. Axes: +Y up, the character faces +Z,
 * its left side is +X.
 */

export const U = 1 / 250;

/** Story props on the body: `gold` (golden shoes), `crown` (golden crown on the head). */
export type Wear = { gold?: boolean; crown?: boolean } | undefined;

export type Pose3D = {
	x: number;
	y: number;
	z: number;
	/** Facing (radians, 0 = +Z, positive turns toward +X). */
	yaw: number;
	/** Hip height offset from standing (negative = sitting / crawling). */
	hipY: number;
	/** Upper body pitch at the hips (+ = lean forward). */
	lean: number;
	/** Upper body roll (+ = toward the character's left). */
	tilt: number;
	/** Upper body twist (yaw) at the waist. */
	twist: number;
	/** Whole-body pitch/roll about the feet (balance wobble). */
	rootPitch: number;
	rootRoll: number;
	headYaw: number;
	headPitch: number;
	headRoll: number;
	/** Arms: Fwd = raise forward (rad), Out = raise sideways (rad). L = character's left (+X). */
	armLFwd: number;
	armLOut: number;
	armRFwd: number;
	armROut: number;
	legLFwd: number;
	legLOut: number;
	legRFwd: number;
	legROut: number;
};

export const NEUTRAL: Pose3D = {
	x: 0,
	y: 0,
	z: 0,
	yaw: 0,
	hipY: 0,
	lean: 0,
	tilt: 0,
	twist: 0,
	rootPitch: 0,
	rootRoll: 0,
	headYaw: 0,
	headPitch: 0,
	headRoll: 0,
	armLFwd: 0,
	armLOut: 0.06,
	armRFwd: 0,
	armROut: 0.06,
	legLFwd: 0,
	legLOut: 0,
	legRFwd: 0,
	legROut: 0,
};

export type FaceInput = { state: FaceState; mouth: number; lookX: number; lookY: number; /** Brow lift 0..1 on stressed words. */ brow?: number; /** Layered face channels (faceAct.ts), replacing the whole-expression blend. */ act?: FaceActOut };

/* ---------------- shared resources ---------------- */

const MATS = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (color: string, rough = 0.74) => {
	const k = `${color}|${rough}`;
	let m = MATS.get(k);
	if (!m) {
		m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
		MATS.set(k, m);
	}
	return m;
};
const LENS = new Map<string, THREE.MeshStandardMaterial>();
const lensMat = (c: string, e: string) => {
	let m = LENS.get(c);
	if (!m) {
		m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.05, emissive: e, emissiveIntensity: 0.15 });
		LENS.set(c, m);
	}
	return m;
};
export const GOLD = new THREE.MeshStandardMaterial({ color: '#F5B82E', roughness: 0.26, metalness: 0.5, emissive: '#7A4A00', emissiveIntensity: 0.35 });
const GEOS = new Map<string, THREE.BufferGeometry>();
export const rbox = (w: number, h: number, d: number, r = 0.03) => {
	const k = `${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}|${r}`;
	let g = GEOS.get(k);
	if (!g) {
		g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
		GEOS.set(k, g);
	}
	return g;
};

/** Body measurements of one spec, in world units. */
export const bodyOf = (spec: CharacterSpec) => {
	const L = computeLayout(spec.scale, spec.top.sleeve.length);
	const torsoW = L.torso.w * U;
	const torsoH = L.torso.h * U;
	const legVis = (L.leg.bottom - L.torsoBottom) * U;
	return {
		L,
		torsoW,
		torsoH,
		torsoD: torsoW * 0.5,
		armW: L.arm.w * U,
		armL: L.arm.length * U,
		sleeve: L.arm.sleeve * U,
		legW: L.leg.w * U,
		legVis,
		shoeH: L.shoe.h * U,
		headW: 1,
		headH: 220 * U,
		headD: 0.92,
		/** Feet → hip height when standing. */
		hipH: legVis,
		/** Feet → top of head when standing. */
		height: legVis + torsoH - 8 * U + 220 * U,
	};
};

type Body = ReturnType<typeof bodyOf>;

const useCharacterParts = (spec: CharacterSpec, body: Body) =>
	useMemo(() => {
		const toHead = (x: number, y: number): [number, number] => [(x - 330) * U, (350 - y) * U];
		const extrude = (shapes: THREE.Shape[], depth: number) => {
			const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 });
			g.translate(0, 0, -depth / 2);
			return g;
		};
		const hair = spec.hair ? extrude(svgShape(spec.hair.shape, toHead), body.headD + 0.07) : null;
		const hairBack = spec.hairBack ? extrude(svgShape(spec.hairBack.shape, toHead), 0.16) : null;
		const torsoTex = torsoFrontTexture(spec, body.L.torso, body.L.torsoScale);
		const torsoFront = new THREE.MeshStandardMaterial({ map: torsoTex, roughness: 0.78, metalness: 0 });
		return { hair, hairBack, torsoFront };
	}, [spec, body]);

/* ---------------- the character ---------------- */

export const Rig3D = ({ spec, pose, face, visible = 1, wear }: { spec: CharacterSpec; pose: Pose3D; face: FaceInput; visible?: number; wear?: Wear }) => {
	const body = useMemo(() => bodyOf(spec), [spec]);
	const parts = useCharacterParts(spec, body);
	const poses = useMemo(() => buildFacePoses(spec.face), [spec]);
	const fc = useMemo(() => makeFaceCanvas(), []);
	const faceMat = useMemo(() => new THREE.MeshStandardMaterial({ map: fc.texture, roughness: 0.7, metalness: 0, transparent: false }), [fc]);

	// Paint the face for this frame (deterministic: depends only on the inputs).
	const rf0 = resolveFace(face.state, poses);
	const rf = face.act ? { ...rf0, eye: face.act.eye, brow: face.act.brow, browImageRight: face.act.browR, mouths: face.act.mouths, fx: face.act.fx as typeof rf0.fx } : rf0;
	paintFace(fc, spec, rf, face.mouth, face.lookX, face.lookY, face.brow ?? 0);

	if (visible <= 0) return null;
	const b = body;
	const skin = mat(spec.skin.base);
	const top = mat(spec.top.tone.base);
	const pants = mat(spec.bottom.tone.base);
	const shoes = wear?.gold ? GOLD : mat(spec.shoes.tone.base, 0.6);
	const p = pose;

	// Arm: sleeve part (top color) + bare part (skin). Pivot at the top square center.
	const arm = (side: 1 | -1) => {
		const fwd = side === 1 ? p.armLFwd : p.armRFwd;
		const out = side === 1 ? p.armLOut : p.armROut;
		const x = side * (b.torsoW / 2 + b.armW / 2 - 2 * U);
		const y = b.torsoH - 3 * U - b.armW / 2;
		const sleeve = Math.min(b.sleeve, b.armL);
		const bare = b.armL - sleeve;
		return (
			<group position={[x, y, 0]} rotation={[-fwd, 0, side * out]}>
				<mesh castShadow receiveShadow geometry={rbox(b.armW, sleeve, b.armW, 0.025)} material={top} position={[0, b.armW / 2 - sleeve / 2, 0]} />
				{bare > 0.001 ? <mesh castShadow receiveShadow geometry={rbox(b.armW * 0.985, bare, b.armW * 0.985, 0.03)} material={skin} position={[0, b.armW / 2 - sleeve - bare / 2, 0]} /> : null}
			</group>
		);
	};
	const leg = (side: 1 | -1) => {
		const fwd = side === 1 ? p.legLFwd : p.legRFwd;
		const out = side === 1 ? p.legLOut : p.legROut;
		const len = b.legVis + 8 * U;
		const pantsLen = len - b.shoeH;
		return (
			<group position={[side * (b.legW / 2), 0, 0]} rotation={[-fwd, 0, side * out]}>
				<mesh castShadow receiveShadow geometry={rbox(b.legW - 0.01, pantsLen, b.torsoD * 0.96, 0.025)} material={pants} position={[0, 8 * U - pantsLen / 2, 0]} />
				<mesh castShadow receiveShadow geometry={rbox(b.legW - 0.01, b.shoeH, b.torsoD * 1.04, 0.035)} material={shoes} position={[0, 8 * U - pantsLen - b.shoeH / 2, 0.025]} />
			</group>
		);
	};

	const neckY = b.torsoH - 8 * U;
	const goggles = spec.headAccessories?.find((a) => a.type === 'goggles');
	return (
		<group position={[p.x, p.y, p.z]} rotation={[0, p.yaw, 0]} scale={Math.min(1, visible)} userData={{ character: true }}>
			<group rotation={[p.rootPitch, 0, p.rootRoll]}>
				{/* contact shadow blob (soft) */}
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} renderOrder={-1}>
					<circleGeometry args={[b.torsoW * 0.62, 24]} />
					<meshBasicMaterial color="#000000" transparent opacity={0.16 * Math.max(0, 1 - Math.max(0, p.hipY + 0) * 0)} depthWrite={false} />
				</mesh>
				<group position={[0, b.hipH + p.hipY, 0]}>
					{leg(-1)}
					{leg(1)}
					{spec.bottom.kind === 'skirt' ? (
						<mesh castShadow geometry={rbox(b.torsoW * (spec.bottom.flare ?? 1.1), b.legVis * (spec.bottom.legCover ?? 0.45), b.torsoD * 1.15, 0.03)} material={mat(spec.bottom.tone.base)} position={[0, -(b.legVis * (spec.bottom.legCover ?? 0.45)) / 2 + 0.02, 0]} />
					) : null}
					{spec.apron ? (
						<mesh castShadow geometry={rbox(b.torsoW * 0.62, b.legVis * (spec.apron.legCover ?? 0.45), 0.04, 0.015)} material={mat(spec.apron.tone.base)} position={[0, -(b.legVis * (spec.apron.legCover ?? 0.45)) / 2 + 0.03, b.torsoD / 2 + 0.03]} rotation={[-Math.min(0.6, Math.max(0, Math.max(p.legLFwd, p.legRFwd))) * 0.9, 0, 0]} />
					) : null}
					{/* upper body: bends at the hips */}
					<group rotation={[p.lean, p.twist, -p.tilt]}>
						<mesh castShadow receiveShadow geometry={rbox(b.torsoW, b.torsoH, b.torsoD, 0.03)} material={top} position={[0, b.torsoH / 2, 0]} />
						<mesh geometry={PLANE} material={parts.torsoFront} position={[0, b.torsoH / 2, b.torsoD / 2 + 0.0015]} scale={[b.torsoW - 0.04, b.torsoH - 0.03, 1]} />
						{arm(-1)}
						{arm(1)}
						<group position={[0, neckY, 0]} rotation={[p.headPitch, p.headYaw, -p.headRoll]} rotation-order="YXZ">
							<mesh castShadow receiveShadow geometry={rbox(b.headW, b.headH, b.headD, 0.075)} material={skin} position={[0, b.headH / 2, 0]} />
							<mesh geometry={PLANE} material={faceMat} position={[0, b.headH / 2, b.headD / 2 + 0.0015]} scale={[b.headW - 0.1, b.headH - 0.08, 1]} />
							{parts.hairBack ? <mesh castShadow geometry={parts.hairBack} material={mat(spec.hairBack!.tone.base, 0.7)} position={[0, 0, -b.headD / 2 + 0.02]} /> : null}
							{spec.bun ? (
								<mesh castShadow material={mat(spec.bun.tone.base, 0.7)} position={[(spec.bun.cx - 330) * U, (350 - spec.bun.cy) * U, -0.12]}>
									<sphereGeometry args={[spec.bun.r * U, 20, 14]} />
								</mesh>
							) : null}
							{parts.hair ? <mesh castShadow receiveShadow geometry={parts.hair} material={mat(spec.hair!.tone.base, 0.68)} /> : null}
							{spec.ribbon ? (
								<group position={[(spec.ribbon.x - 330) * U, (350 - spec.ribbon.y) * U, 0.1]} scale={(spec.ribbon.size ?? 1) * 0.9}>
									<mesh castShadow geometry={rbox(0.2, 0.15, 0.08, 0.03)} material={mat(spec.ribbon.tone.base)} position={[-0.12, 0, 0]} rotation={[0, 0, 0.3]} />
									<mesh castShadow geometry={rbox(0.2, 0.15, 0.08, 0.03)} material={mat(spec.ribbon.tone.shade)} position={[0.12, 0, 0]} rotation={[0, 0, -0.3]} />
									<mesh castShadow geometry={rbox(0.08, 0.08, 0.1, 0.03)} material={mat(spec.ribbon.tone.highlight ?? spec.ribbon.tone.base)} />
								</group>
							) : null}
							{wear?.crown ? <Crown3D /> : null}
							{goggles && goggles.type === 'goggles' ? (
								<group>
									<mesh castShadow geometry={rbox(270 * U, 28 * U, b.headD + 0.1, 0.02)} material={mat(goggles.strap.base, 0.6)} position={[0, (350 - 141) * U, 0]} />
									{[272, 385].map((cx) => (
										<group key={cx} position={[(cx - 330) * U, (350 - 140) * U, b.headD / 2 + 0.05]} rotation={[Math.PI / 2, 0, 0]}>
											<mesh castShadow material={mat(goggles.rim.base, 0.45)}>
												<cylinderGeometry args={[31 * U, 31 * U, 0.08, 28]} />
											</mesh>
											<mesh position={[0, 0.042, 0]} material={lensMat(goggles.lens.base, goggles.lens.shade)}>
												<cylinderGeometry args={[22 * U, 22 * U, 0.01, 28]} />
											</mesh>
										</group>
									))}
								</group>
							) : null}
						</group>
					</group>
				</group>
			</group>
		</group>
	);
};

const PLANE = new THREE.PlaneGeometry(1, 1);

/** Golden crown (head-local): a band above the goggles with blocky points. `pos`/`s` for the loose prop. */
export const Crown3D = ({ pos = [0, 0.98, 0], yaw = 0, s = 1 }: { pos?: [number, number, number]; yaw?: number; s?: number }) => (
	<group position={pos} rotation={[0, yaw, 0]} scale={s}>
		{[0.53, -0.53].map((z) => (
			<mesh key={z} castShadow geometry={rbox(1.12, 0.17, 0.08, 0.02)} material={GOLD} position={[0, 0, z]} />
		))}
		{[-0.55, 0.55].map((x) => (
			<mesh key={x} castShadow geometry={rbox(0.08, 0.17, 1.06, 0.02)} material={GOLD} position={[x, 0, 0]} />
		))}
		{[-0.48, -0.16, 0.16, 0.48].flatMap((x) => [0.53, -0.53].map((z) => <mesh key={`${x}${z}`} castShadow geometry={rbox(0.15, 0.24, 0.08, 0.02)} material={GOLD} position={[x, 0.16, z]} />))}
		{[-0.48, 0, 0.48].map((x, i) => (
			<mesh key={`g${x}`} geometry={rbox(0.12, 0.1, 0.05, 0.02)} material={mat(['#E63946', '#2865E8', '#3FBF4F'][i], 0.3)} position={[x, 0, 0.585]} />
		))}
	</group>
);
