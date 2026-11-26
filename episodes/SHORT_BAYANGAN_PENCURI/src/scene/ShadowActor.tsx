import { useMemo } from 'react';
import * as THREE from 'three';
import { REXLOX } from '../master';
import { bodyOf, U } from '../three/Rig3D';
import { svgShape } from '../three/paint';
import { bez3, type V3 } from '../story/ease';
import type { EyeKind, MouthKind, ShadowReach, SilState } from '../story/shadows';
import { SIL_Z } from '../story/stage';

/**
 * ShadowActor — a shadow thief: the master R6 outline of Rexlox (body sizes
 * from bodyOf(), hair from the master hair geometry, goggles band and lenses)
 * drawn FLAT on the wall, with light eyes and a mouth so it can act. It is a
 * character with its own pose, not a shadow map. Arms rotate in the wall
 * plane and can stretch; a reach leaves the wall as a tube (root puddle on
 * the wall → hand in 3D) so the contact with a real prop is visible.
 * Reusable: any id / pose / face; nothing here is specific to one shot.
 */
const B = bodyOf(REXLOX);
const INK = '#151B2E';
const EDGE = '#26304C';
const GLOW = '#EAF4FF';

const flat = (color: string) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false });
const makeMats = () => ({ body: flat(INK), edge: flat(EDGE), eye: flat(GLOW), tube: new THREE.MeshBasicMaterial({ color: INK, transparent: true, toneMapped: false }) });
type Mats = ReturnType<typeof makeMats>;
/** One material set per thief (they fade with their own lamp). */
const MATS_OF: Record<'A' | 'B', Mats> = { A: makeMats(), B: makeMats() };

const RECT = new THREE.PlaneGeometry(1, 1);
const roundRect = (w: number, h: number, r: number) => {
	const s = new THREE.Shape();
	const x = -w / 2;
	const y = -h / 2;
	s.moveTo(x + r, y);
	s.lineTo(x + w - r, y);
	s.quadraticCurveTo(x + w, y, x + w, y + r);
	s.lineTo(x + w, y + h - r);
	s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	s.lineTo(x + r, y + h);
	s.quadraticCurveTo(x, y + h, x, y + h - r);
	s.lineTo(x, y + r);
	s.quadraticCurveTo(x, y, x + r, y);
	return new THREE.ShapeGeometry(s, 6);
};
const GEO = {
	torso: roundRect(B.torsoW, B.torsoH, 0.06),
	head: roundRect(B.headW, B.headH, 0.12),
	arm: roundRect(B.armW, 1, 0.08),
	leg: roundRect(B.legW - 0.01, B.legVis + 8 * U, 0.05),
	eye: new THREE.CircleGeometry(1, 28),
	ring: new THREE.RingGeometry(0.1, 0.135, 28),
	arc: (arc: number) => new THREE.TorusGeometry(1, 0.13, 6, 24, arc),
};
const ARC_HALF = GEO.arc(Math.PI);
const ARC_SMALL = GEO.arc(Math.PI * 0.7);
const HAIR = (() => {
	const toHead = (x: number, y: number): [number, number] => [(x - 330) * U, (350 - y) * U];
	return REXLOX.hair ? new THREE.ShapeGeometry(svgShape(REXLOX.hair.shape, toHead), 8) : null;
})();

/** In-plane limbs: rotation about the joint (radians, counter-clockwise on the wall). */
const Limb = ({ at, rot, len, kind, o, M }: { at: [number, number]; rot: number; len: number; kind: 'arm' | 'leg'; o: number; M: Mats }) => {
	const w = kind === 'arm' ? B.armW : B.legW;
	const top = kind === 'arm' ? B.armW / 2 : 8 * U;
	const L = kind === 'arm' ? B.armL * len : B.legVis + 8 * U;
	return (
		<group position={[at[0], at[1], 0.002]} rotation={[0, 0, rot]}>
			<mesh geometry={kind === 'arm' ? GEO.arm : GEO.leg} material={M.body} position={[0, top - L / 2, 0]} scale={[1, kind === 'arm' ? L : 1, 1]} renderOrder={2} />
			{void w}
			{void o}
		</group>
	);
};

const Eye = ({ kind, x, y, look, squash, flip, M }: { kind: EyeKind; x: number; y: number; look: [number, number]; squash: number; flip: number; M: Mats }) => {
	const px = x + look[0] * 0.045;
	const py = y - look[1] * 0.035;
	const sq = 1 - 0.85 * squash;
	if (kind === 'happy')
		return <mesh geometry={ARC_HALF} material={M.eye} position={[px, py - 0.03, 0.004]} scale={[0.075, 0.075 * sq, 1]} renderOrder={4} />;
	const ry = { open: 0.11, narrow: 0.045, smug: 0.06, wide: 0.14, angry: 0.07 }[kind];
	const rx = kind === 'wide' ? 0.1 : 0.085;
	return (
		<group position={[px, py, 0.004]}>
			<mesh geometry={GEO.eye} material={M.eye} scale={[rx, ry * sq, 1]} position={[0, kind === 'smug' ? -0.02 : 0, 0]} renderOrder={4} />
			{kind === 'angry' ? <mesh geometry={RECT} material={M.body} position={[0.02 * flip, 0.075, 0.001]} rotation={[0, 0, -0.45 * flip]} scale={[0.24, 0.07, 1]} renderOrder={5} /> : null}
		</group>
	);
};

const Mouth = ({ kind, y, M }: { kind: MouthKind; y: number; M: Mats }) => {
	switch (kind) {
		case 'grin':
			return <mesh geometry={ARC_HALF} material={M.eye} position={[0, y + 0.06, 0.004]} rotation={[0, 0, Math.PI]} scale={[0.17, 0.12, 1]} renderOrder={4} />;
		case 'smirk':
			return <mesh geometry={ARC_SMALL} material={M.eye} position={[0.04, y + 0.05, 0.004]} rotation={[0, 0, Math.PI + 0.35]} scale={[0.13, 0.08, 1]} renderOrder={4} />;
		case 'frown':
			return <mesh geometry={ARC_SMALL} material={M.eye} position={[0, y - 0.04, 0.004]} rotation={[0, 0, 0.47]} scale={[0.12, 0.07, 1]} renderOrder={4} />;
		case 'o':
			return <mesh geometry={GEO.eye} material={M.eye} position={[0, y, 0.004]} scale={[0.055, 0.07, 1]} renderOrder={4} />;
		case 'tight':
			return <mesh geometry={RECT} material={M.eye} position={[0, y, 0.004]} scale={[0.12, 0.03, 1]} renderOrder={4} />;
		default:
			return <mesh geometry={RECT} material={M.eye} position={[0, y, 0.004]} scale={[0.17, 0.03, 1]} renderOrder={4} />;
	}
};

/** A reach out of the wall: tube along the curve up to k, a puddle where it leaves the wall, a blocky hand at the end. */
const ReachTube = ({ r, radius, M }: { r: ShadowReach; radius: number; M: Mats }) => {
	const geo = useMemo(() => {
		const n = 18;
		const pts: THREE.Vector3[] = [];
		for (let i = 0; i <= n; i++) {
			const p = bez3(r.root, r.via, r.target, (r.k * i) / n);
			pts.push(new THREE.Vector3(p[0], p[1], p[2]));
		}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, radius, 10, false);
	}, [r.root[0], r.root[1], r.via[0], r.via[1], r.via[2], r.target[0], r.target[1], r.target[2], r.k, radius]);
	const end = bez3(r.root, r.via, r.target, r.k);
	const pre = bez3(r.root, r.via, r.target, Math.max(0, r.k - 0.04));
	const dir = new THREE.Vector3(end[0] - pre[0], end[1] - pre[1], end[2] - pre[2]).normalize();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
	return (
		<group>
			<mesh geometry={geo} material={M.tube} />
			<mesh position={[r.root[0], r.root[1], SIL_Z + 0.01]} renderOrder={3}>
				<circleGeometry args={[radius * 1.9, 24]} />
				<primitive object={M.body} attach="material" />
			</mesh>
			<mesh position={end as V3} quaternion={q} material={M.tube}>
				<boxGeometry args={[radius * 2.3, radius * 1.8, radius * 2.3]} />
			</mesh>
		</group>
	);
};

export const ShadowActor = ({ st }: { st: SilState }) => {
	if (st.vis <= 0.01) return null;
	const M = MATS_OF[st.id];
	for (const m of Object.values(M)) m.opacity = Math.min(1, st.vis) * 0.94;
	const hipY = B.hipH + st.crouch;
	const shY = B.torsoH - 3 * U - B.armW / 2; // from the hips, as in Rig3D
	const shX = B.torsoW / 2 + B.armW / 2 - 2 * U;
	const neckY = B.torsoH - 8 * U;
	const head = (
		<group position={[0, neckY, 0]} rotation={[0, 0, st.headTilt]}>
			<mesh geometry={GEO.head} material={M.body} position={[0, B.headH / 2, 0.003]} renderOrder={3} />
			{HAIR ? <mesh geometry={HAIR} material={M.body} position={[0, 0, 0.0035]} renderOrder={3} /> : null}
			{/* goggles: the band edges stick out of the head outline, lenses as faint rings */}
			<mesh geometry={RECT} material={M.body} position={[0, (350 - 141) * U, 0.0036]} scale={[270 * U + 0.06, 30 * U, 1]} renderOrder={3} />
			{[272, 385].map((cx) => (
				<mesh key={cx} geometry={GEO.ring} material={M.edge} position={[(cx - 330) * U, (350 - 140) * U, 0.0038]} renderOrder={4} />
			))}
			{[-1, 1].map((side) => (
				<Eye key={side} kind={st.face.eyes} x={side < 0 ? -0.209 : 0.198} y={0.455} look={[st.face.lookX, st.face.lookY]} squash={st.face.squash} flip={side} M={M} />
			))}
			<Mouth kind={st.face.mouth} y={0.2} M={M} />
		</group>
	);
	return (
		<group>
			<group position={[st.x, st.y, SIL_Z]} scale={[st.s, st.s, 1]}>
				<Limb at={[-B.legW / 2, hipY]} rot={-st.legR} len={1} kind="leg" o={st.vis} M={M} />
				<Limb at={[B.legW / 2, hipY]} rot={st.legL} len={1} kind="leg" o={st.vis} M={M} />
				<group position={[0, hipY, 0]} rotation={[0, 0, st.lean]}>
					<mesh geometry={GEO.torso} material={M.body} position={[0, B.torsoH / 2, 0.002]} renderOrder={2} />
					<Limb at={[shX, shY]} rot={st.armL.a} len={st.armL.len} kind="arm" o={st.vis} M={M} />
					<Limb at={[-shX, shY]} rot={-st.armR.a} len={st.armR.len} kind="arm" o={st.vis} M={M} />
					{head}
				</group>
			</group>
			{st.reachL ? <ReachTube r={st.reachL} radius={0.15} M={M} /> : null}
			{st.reachR ? <ReachTube r={st.reachR} radius={0.15} M={M} /> : null}
		</group>
	);
};
