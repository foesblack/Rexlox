import { useMemo } from 'react';
import * as THREE from 'three';
import { buildFacePoses, resolveFace, staticFace, type CharacterSpec } from '../master';
import { CROWD_SPECS } from '../npc/cast';
import { gait } from './motion';
import { makeFaceCanvas, paintFace, svgShape } from './paint';
import { bodyOf, mat, rbox, U } from './Rig3D';
import { aabb, type OBB } from './kinematics';
import { ContactShadow } from './Stage3D';

/**
 * Crowd figures: set dressing with the same R6 blocks but a shared, static face per avatar (cheap).
 * Every figure has its own activity and phase — nothing is synchronous — and is a pure function of f.
 *  stand  shifts weight, looks around      cheer  hops with raised arms (from → to), else stands
 *  walk   paces between (x,z) and (x2,z2)   run    same, faster            trade  two-handed offering
 *  bend   tends something low               leave  walks off toward (x2,z2) from `from`, then gone
 *  enter  appears at `from`, walks in to (x2,z2)
 *  dash   ready stance, runs to (x2,z2) from `from`, hops over `hopX`
 *  fall   ready stance, runs toward (x2,z2) hopping over `gaps`, misses the gap at (x2,z2) at `from`,
 *         drops out of sight, reappears on the spawn spot (sx,sz) at `to` and waits there
 */
export type CrowdAct = 'stand' | 'cheer' | 'walk' | 'run' | 'trade' | 'bend' | 'leave' | 'enter' | 'dash' | 'fall';
export type Figure = { x: number; z: number; yaw?: number; s?: number; act?: CrowdAct; x2?: number; z2?: number; from?: number; to?: number; y?: number; hopX?: number; gaps?: number[]; sx?: number; sz?: number };

const FACES = new Map<number, THREE.MeshStandardMaterial>();
const faceOf = (i: number) => {
	let m = FACES.get(i);
	if (!m) {
		const spec = CROWD_SPECS[i];
		const fc = makeFaceCanvas();
		paintFace(fc, spec, resolveFace(staticFace('senang'), buildFacePoses(spec.face)), 0, 0, 0, 0);
		m = new THREE.MeshStandardMaterial({ map: fc.texture, roughness: 0.75 });
		FACES.set(i, m);
	}
	return m;
};
const HAIRS = new Map<number, THREE.ExtrudeGeometry>();
const hairOf = (i: number, spec: CharacterSpec) => {
	let g = HAIRS.get(i);
	if (!g) {
		g = new THREE.ExtrudeGeometry(svgShape(spec.hair!.shape, (x, y) => [(x - 330) * U, (350 - y) * U]), { depth: 0.97, bevelEnabled: false, curveSegments: 6 });
		g.translate(0, 0, -0.485);
		HAIRS.set(i, g);
	}
	return g;
};
const PLANE = new THREE.PlaneGeometry(1, 1);
const smooth = (v: number) => {
	const t = Math.max(0, Math.min(1, v));
	return t * t * (3 - 2 * t);
};

type State = { x: number; z: number; y: number; yaw: number; armL: number; armR: number; out: number; legL: number; legR: number; lean: number; head: number; headYaw: number; hip: number; vis: number };
/** State of a figure at frame f (pure). */
export const figureState = (g: Figure, i: number, f: number): State => {
	const spec = CROWD_SPECS[(g.s ?? i) % CROWD_SPECS.length];
	const B = bodyOf(spec);
	const ph = i * 2.37;
	const st: State = { x: g.x, z: g.z, y: g.y ?? 0, yaw: g.yaw ?? 0, armL: 0.05 * Math.sin(f / 24 + ph), armR: -0.05 * Math.sin(f / 21 + ph), out: 0.07, legL: 0, legR: 0, lean: 0.02 * Math.sin(f / 33 + ph), head: 0.04 * Math.sin(f / 29 + ph), headYaw: 0.35 * Math.sin(f / 61 + ph), hip: 0, vis: 1 };
	const act = g.act ?? 'stand';
	const go = (x2: number, z2: number, t: number, kind: 'walk' | 'run') => {
		const D = Math.hypot(x2 - g.x, z2 - g.z);
		st.x = g.x + (x2 - g.x) * t;
		st.z = g.z + (z2 - g.z) * t;
		const p = gait(D * t, kind, B);
		st.legL = p.legLFwd!;
		st.legR = p.legRFwd!;
		st.armL = p.armLFwd!;
		st.armR = p.armRFwd!;
		st.hip = p.hipY!;
		st.lean = p.lean!;
		st.headYaw *= 0.3;
	};
	if (act === 'cheer') {
		const on = f >= (g.from ?? -1e9) && f < (g.to ?? 1e9);
		const k = on ? Math.min(1, (f - (g.from ?? -100)) / 8, ((g.to ?? 1e9) - f) / 10) : 0;
		const per = 17 + (i % 4) * 2;
		const hop = Math.max(0, Math.sin(((f + i * 5) / per) * Math.PI * 2)) ** 1.3;
		st.y += 0.26 * hop * k;
		st.armL = st.armL * (1 - k) + (2.6 + 0.25 * Math.sin(f / 5 + ph)) * k;
		st.armR = st.armR * (1 - k) + ((i % 3 === 0 ? 1.2 : 2.6) + 0.25 * Math.sin(f / 6 + ph)) * k;
		st.out += 0.28 * k;
		st.legL = 0.3 * hop * k;
		st.legR = -0.2 * hop * k;
	} else if (act === 'walk' || act === 'run') {
		const D = Math.hypot((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
		const sp = act === 'run' ? 0.1 : 0.05;
		const T = Math.max(30, D / sp);
		const hold = act === 'run' ? 24 : 46;
		const c = (f + i * 53) % (2 * (T + hold));
		const yawF = Math.atan2((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
		const turn = (k: number) => yawF + Math.PI * smooth(k);
		if (c < T) {
			go(g.x2 ?? g.x, g.z2 ?? g.z, smooth(c / T) * 0.35 + (c / T) * 0.65, act);
			st.yaw = yawF;
		} else if (c < T + hold) {
			go(g.x2 ?? g.x, g.z2 ?? g.z, 1, act);
			st.legL = st.legR = 0;
			st.hip = 0;
			st.lean = 0;
			st.yaw = turn((c - T - 8) / 20);
		} else if (c < 2 * T + hold) {
			const q = (c - T - hold) / T;
			go(g.x2 ?? g.x, g.z2 ?? g.z, 1 - (smooth(q) * 0.35 + q * 0.65), act);
			[st.legL, st.legR] = [-st.legL, -st.legR];
			st.yaw = yawF + Math.PI;
		} else {
			st.yaw = yawF + Math.PI + Math.PI * smooth((c - 2 * T - hold - 8) / 20);
		}
	} else if (act === 'trade') {
		const k = 0.5 + 0.5 * Math.sin(f / 26 + ph);
		st.armL = 0.95 + 0.25 * k;
		st.armR = 0.95 + 0.25 * (1 - k);
		st.out = -0.12;
		st.head = 0.12;
		st.headYaw = 0.08 * Math.sin(f / 30 + ph);
	} else if (act === 'bend') {
		const k = 0.55 + 0.45 * Math.sin(f / 22 + ph);
		st.lean = 0.35 + 0.3 * k;
		st.armL = 0.8 + 0.5 * k;
		st.armR = 0.7 + 0.5 * (1 - k);
		st.head = 0.1;
	} else if (act === 'leave') {
		const s = g.from ?? 0;
		const D = Math.hypot((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
		const T = Math.max(30, D / 0.06);
		const q = (f - s) / T;
		if (q > 0) {
			go(g.x2 ?? g.x, g.z2 ?? g.z, Math.min(1, smooth(q * 1.2) * 0.2 + q * 0.8), 'walk');
			const yawF = Math.atan2((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
			const d = yawF - st.yaw - Math.PI * 2 * Math.round((yawF - st.yaw) / (Math.PI * 2));
			st.yaw += d * smooth((f - s + 14) / 18);
			st.vis = Math.max(0, Math.min(1, (1 - q) * 6));
		}
	} else if (act === 'dash') {
		const s = g.from ?? 0;
		const D = Math.hypot((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
		const q = (f - s) / (D / 0.09);
		const ready = smooth((f - s + 60) / 30) * (1 - smooth((f - s) / 8));
		st.lean += 0.22 * ready;
		st.hip -= 0.05 * ready;
		st.armL -= 0.5 * ready;
		st.armR -= 0.5 * ready;
		if (q > 0) {
			go(g.x2 ?? g.x, g.z2 ?? g.z, Math.min(1, smooth(q * 2) * 0.1 + q * 0.9), 'run');
			if (g.hopX !== undefined) {
				const k = 1 - Math.abs(st.x - g.hopX) / 1.1;
				if (k > 0) st.y += 0.75 * (1 - (1 - k) ** 2);
			}
		}
	} else if (act === 'fall') {
		const slip = g.from ?? 0;
		const back = g.to ?? slip + 40;
		const D = Math.hypot((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
		const runT = Math.max(12, D / 0.1);
		const t0 = slip - runT;
		const yawF = Math.atan2((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
		if (f < t0) {
			const ready = smooth((f - t0 + 50) / 30);
			st.lean += 0.2 * ready;
			st.hip -= 0.04 * ready;
			st.yaw = g.yaw ?? yawF;
		} else if (f < slip) {
			go(g.x2 ?? g.x, g.z2 ?? g.z, (f - t0) / runT, 'run');
			st.yaw = yawF;
			for (const gx of g.gaps ?? []) {
				const k = 1 - Math.abs(st.x - gx) / 0.9;
				if (k > 0) st.y += 0.7 * (1 - (1 - k) ** 2);
			}
			// the last stride: a short, flat hop that comes up short
			const k2 = 1 - Math.abs(st.x - (g.x2 ?? g.x)) / 0.9;
			if (k2 > 0) st.y += 0.35 * (1 - (1 - k2) ** 2);
		} else if (f < back) {
			const q = f - slip;
			st.x = g.x2 ?? g.x;
			st.z = g.z2 ?? g.z;
			st.yaw = yawF;
			st.y += -0.02 * q * q;
			st.armL = 2.6 + 0.4 * Math.sin(q / 2);
			st.armR = 2.4 + 0.4 * Math.sin(q / 2 + 1.5);
			st.out = 0.5;
			st.vis = Math.max(0, 1 - q / 14);
		} else {
			st.x = g.sx ?? g.x;
			st.z = g.sz ?? g.z;
			st.y = g.y ?? 0;
			st.yaw = 0.5 + (i % 3) * 0.3;
			st.vis = Math.min(1, (f - back) / 8);
		}
	} else if (act === 'enter') {
		const s = g.from ?? 0;
		const D = Math.hypot((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
		const T = Math.max(30, D / 0.06);
		const q = (f - s) / T;
		st.vis = Math.max(0, Math.min(1, (f - s) / 10));
		if (q > 0) {
			const t = Math.min(1, q * 0.8 + smooth(q) * 0.2);
			go(g.x2 ?? g.x, g.z2 ?? g.z, t, 'walk');
			const yawF = Math.atan2((g.x2 ?? g.x) - g.x, (g.z2 ?? g.z) - g.z);
			if (q >= 1) {
				st.legL = st.legR = st.hip = 0;
				st.lean = 0;
			}
			const end = g.yaw ?? yawF;
			const d = end - yawF - Math.PI * 2 * Math.round((end - yawF) / (Math.PI * 2));
			st.yaw = yawF + d * smooth((q - 1) * 3);
		}
	}
	return st;
};

const FigureMesh = ({ g, i, f }: { g: Figure; i: number; f: number }) => {
	const si = (g.s ?? i) % CROWD_SPECS.length;
	const spec = CROWD_SPECS[si];
	const b = useMemo(() => bodyOf(spec), [spec]);
	const st = figureState(g, i, f);
	if (st.vis <= 0.01) return null;
	const top = mat(spec.top.tone.base);
	const skin = mat(spec.skin.base);
	const arm = (sd: 1 | -1, fwd: number) => (
		<group position={[sd * (b.torsoW / 2 + b.armW / 2), b.torsoH - b.armW / 2, 0]} rotation={[-fwd, 0, sd * st.out]}>
			<mesh castShadow geometry={rbox(b.armW, b.armL * 0.45, b.armW, 0.025)} material={top} position={[0, b.armW / 2 - b.armL * 0.225, 0]} />
			<mesh castShadow geometry={rbox(b.armW * 0.98, b.armL * 0.55, b.armW * 0.98, 0.025)} material={skin} position={[0, b.armW / 2 - b.armL * 0.725, 0]} />
		</group>
	);
	const leg = (sd: 1 | -1, fwd: number) => (
		<mesh castShadow geometry={rbox(b.legW - 0.01, b.legVis, b.torsoD * 0.98, 0.025)} material={mat(spec.bottom.tone.base)} position={[sd * (b.legW / 2), -Math.cos(fwd) * (b.legVis / 2), Math.sin(fwd) * (b.legVis / 2)]} rotation={[-fwd, 0, 0]} />
	);
	return (
		<group>
			<ContactShadow pos={[st.x, 0.013 + (g.y ?? 0), st.z]} yaw={st.yaw} w={1.5} d={1.0} opacity={0.36 * st.vis * (1 - Math.min(1, (st.y - (g.y ?? 0)) * 2))} />
			<group position={[st.x, st.y, st.z]} rotation={[0, st.yaw, 0]} scale={st.vis}>
				<group position={[0, b.hipH + st.hip, 0]}>
					{leg(-1, st.legR)}
					{leg(1, st.legL)}
					<group rotation={[st.lean, 0, 0]}>
						<mesh castShadow receiveShadow geometry={rbox(b.torsoW, b.torsoH, b.torsoD, 0.03)} material={top} position={[0, b.torsoH / 2, 0]} />
						{arm(-1, st.armR)}
						{arm(1, st.armL)}
						<group position={[0, b.torsoH - 0.03, 0]} rotation={[st.head, st.headYaw, 0]}>
							<mesh castShadow geometry={rbox(1, b.headH, 0.92, 0.075)} material={skin} position={[0, b.headH / 2, 0]} />
							<mesh geometry={PLANE} material={faceOf(si)} position={[0, b.headH / 2, 0.4615]} scale={[0.9, b.headH - 0.08, 1]} />
							<mesh castShadow geometry={hairOf(si, spec)} material={mat(spec.hair!.tone.base, 0.7)} />
						</group>
					</group>
				</group>
			</group>
		</group>
	);
};

export const Crowd3D = ({ figures, f }: { figures: Figure[]; f: number }) => (
	<group>
		{figures.map((g, i) => (
			<FigureMesh key={i} g={g} i={i} f={f} />
		))}
	</group>
);
/** Camera / occlusion boxes of the crowd (body block). */
export const crowdBoxes = (figures: Figure[], f: number, ox = 0): OBB[] =>
	figures.flatMap((g, i) => {
		const st = figureState(g, i, f);
		return st.vis < 0.3 ? [] : [aabb('warga', st.x + ox, st.y + 1.3, st.z, 0.6, 1.4, 0.45, st.yaw)];
	});
