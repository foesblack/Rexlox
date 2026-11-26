import { useMemo } from 'react';
import * as THREE from 'three';
import { GOLD, mat, rbox } from './Rig3D';
import { paintUI, UI_LABEL_PX, uiHeight, type UIData } from './uiPanel';
import { aabb, type OBB } from './kinematics';
import type { Vec3 } from './performer';

/** 3D props (matte blocks, Roblox scale). All state comes in as props computed from the frame. */

export type B4 = [number, number, number];
const INK = '#0F121C';
const LILITA = '"Lilita One", "Fredoka", sans-serif';

const EMI = new Map<string, THREE.MeshStandardMaterial>();
/** Emissive material cached by colour + rounded intensity. */
export const glow = (color: string, k = 0.8) => {
	const key = `${color}|${k.toFixed(1)}`;
	let m = EMI.get(key);
	if (!m) {
		m = new THREE.MeshStandardMaterial({ color, roughness: 0.45, emissive: color, emissiveIntensity: Number(k.toFixed(1)) });
		EMI.set(key, m);
	}
	return m;
};
const GLASS = new THREE.MeshStandardMaterial({ color: '#CFEFFF', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false });
export { GLASS };

/** Shorthand block. */
export const Box = ({ p, s, c, r = 0.03, rot, rough = 0.8, m }: { p: B4; s: B4; c?: string; r?: number; rot?: B4; rough?: number; m?: THREE.Material }) => (
	<mesh castShadow receiveShadow geometry={rbox(s[0], s[1], s[2], r)} material={m ?? mat(c ?? '#FFFFFF', rough)} position={p} rotation={rot} />
);
const CYL = new Map<string, THREE.CylinderGeometry>();
export const cyl = (rt: number, rb: number, h: number, n = 20) => {
	const k = `${rt}|${rb}|${h}|${n}`;
	let g = CYL.get(k);
	if (!g) {
		g = new THREE.CylinderGeometry(rt, rb, h, n);
		CYL.set(k, g);
	}
	return g;
};
export const Cyl = ({ p, rt, rb, h, c, n = 20, rot, m }: { p: B4; rt: number; rb?: number; h: number; c?: string; n?: number; rot?: B4; m?: THREE.Material }) => (
	<mesh castShadow receiveShadow geometry={cyl(rt, rb ?? rt, h, n)} material={m ?? mat(c ?? '#FFFFFF', 0.75)} position={p} rotation={rot} />
);
const SPH = new THREE.SphereGeometry(1, 28, 20);
export const Egg3D = ({ pos, s = 0.4, c = '#FFC58A', spot = '#FFFFFF', roll = 0, gold = false }: { pos: Vec3; s?: number; c?: string; spot?: string; roll?: number; gold?: boolean }) => (
	<group position={pos} rotation={[0, 0, roll]}>
		<mesh castShadow receiveShadow geometry={SPH} material={gold ? GOLD : mat(c, 0.55)} scale={[s * 0.78, s, s * 0.78]} />
		{[
			[0.35, 0.3, 0.62, 0.2],
			[-0.4, -0.1, 0.6, 0.17],
			[0.1, -0.45, 0.62, 0.15],
			[-0.2, 0.55, 0.45, 0.13],
		].map(([x, y, z, r]) => (
			<mesh key={`${x}${y}`} geometry={SPH} material={mat(spot, 0.6)} position={[x * s * 0.9, y * s, z * s * 0.95]} scale={[r * s, r * s, r * s * 0.5]} />
		))}
	</group>
);

/* ---------------- signs ---------------- */
const TEX = new Map<string, THREE.CanvasTexture>();
const signTexture = (lines: string[], w: number, h: number, bg: string, fg: string, border?: string) => {
	const key = JSON.stringify([lines, w, h, bg, fg, border]);
	let t = TEX.get(key);
	if (t) return t;
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const ctx = c.getContext('2d')!;
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, w, h);
	if (border) {
		ctx.strokeStyle = border;
		ctx.lineWidth = 20;
		ctx.strokeRect(10, 10, w - 20, h - 20);
	}
	ctx.fillStyle = fg;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	// largest size that fits both ways (a sign never cuts its own words)
	let size = Math.min(h / (lines.length * 1.15 + 0.25), 260);
	ctx.font = `${size}px ${LILITA}`;
	while (size > 30 && lines.some((l) => ctx.measureText(l).width > w - 110)) {
		size -= 4;
		ctx.font = `${size}px ${LILITA}`;
	}
	lines.forEach((l, i) => ctx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.12));
	t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	TEX.set(key, t);
	return t;
};
export const Sign = ({ lines, w, h, pos, rot = [0, 0, 0], bg = '#2F4FC0', fg = '#FFFFFF', border }: { lines: string[]; w: number; h: number; pos: Vec3; rot?: Vec3; bg?: string; fg?: string; border?: string }) => (
	<group position={pos} rotation={rot}>
		<mesh castShadow geometry={rbox(w + 0.1, h + 0.1, 0.1, 0.03)} material={mat(INK)} />
		<mesh position={[0, 0, 0.053]}>
			<planeGeometry args={[w, h]} />
			<meshStandardMaterial map={signTexture(lines, 1024, Math.round((1024 * h) / w), bg, fg, border)} roughness={0.7} />
		</mesh>
	</group>
);

/* ---------------- UI panels in the world ---------------- */
export type PanelAt = { pos: Vec3; yaw: number; w: number };
export const panelH = (w: number, d: UIData) => (w * uiHeight(d)) / 1280;
/** Upright screen (bottom edge at pos.y − h/2), optional stand. */
export const Panel3D = ({ at, data, show = 1, stand = false, px = 1280 }: { at: PanelAt; data: UIData; show?: number; stand?: boolean; px?: number }) => {
	const hh = uiHeight(data);
	const canvas = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = px;
		c.height = Math.round((px * hh) / 1280);
		return c;
	}, [px, hh]);
	const tex = useMemo(() => {
		const t = new THREE.CanvasTexture(canvas);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}, [canvas]);
	const sig = JSON.stringify(data);
	useMemo(() => {
		paintUI(canvas, data);
		tex.needsUpdate = true;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [canvas, tex, sig]);
	if (show <= 0) return null;
	const h = panelH(at.w, data);
	return (
		<group position={at.pos} rotation={[0, at.yaw, 0]}>
			<group scale={0.75 + 0.25 * Math.min(1, show)}>
				<mesh castShadow geometry={rbox(at.w + 0.08, h + 0.08, 0.07, 0.03)} material={mat(INK, 0.5)} position={[0, 0, -0.045]} />
				<mesh>
					<planeGeometry args={[at.w, h]} />
					<meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} opacity={Math.min(1, show)} />
				</mesh>
			</group>
			{stand ? (
				<>
					<Box p={[0, -h / 2 - (at.pos[1] - h / 2) / 2, -0.05]} s={[0.16, Math.max(0.05, at.pos[1] - h / 2), 0.12]} c="#3A4358" />
					<Box p={[0, 0.04 - at.pos[1], -0.05]} s={[0.9, 0.08, 0.5]} c="#2B3346" />
				</>
			) : null}
		</group>
	);
};
export const panelBox = (at: PanelAt, data: UIData): OBB => {
	const o = aabb('uiPanel', at.pos[0], at.pos[1], at.pos[2], at.w / 2, panelH(at.w, data) / 2, 0.05, at.yaw);
	o.labelPx = UI_LABEL_PX.status;
	return o;
};
export const panelAnchor = (at: PanelAt) => ({ pos: at.pos, normal: [Math.sin(at.yaw), 0, Math.cos(at.yaw)] as Vec3 });

/** Console with a big push button under a hand (`top` = world point of the button top). */
export const Console3D = ({ top, press = 0, c = '#F5B82E', yaw = 0 }: { top: Vec3; press?: number; c?: string; yaw?: number }) => (
	<group position={[top[0], 0, top[2]]} rotation={[0, yaw, 0]}>
		<Box p={[0, 0.06, 0]} s={[0.62, 0.12, 0.56]} c="#1C2436" />
		<Box p={[0, (top[1] - 0.1) / 2, 0]} s={[0.3, top[1] - 0.1, 0.28]} c="#33405C" r={0.05} />
		<Box p={[0, top[1] - 0.13, 0]} s={[0.58, 0.12, 0.54]} c="#202A40" r={0.04} />
		<Cyl p={[0, top[1] - 0.06, 0]} rt={0.25} h={0.06} c="#10182A" />
		<Cyl p={[0, top[1] - 0.04 - 0.04 * press, 0]} rt={0.21} h={0.08} m={glow(c, press > 0.4 ? 1.2 : 0.5)} />
	</group>
);
export const consoleBox = (top: Vec3): OBB => aabb('console', top[0], (top[1] - 0.1) / 2, top[2], 0.2, (top[1] - 0.1) / 2, 0.2);

/** Treasure chest; `open` 0..1 lifts the lid. */
export const Chest3D = ({ pos, yaw = 0, open = 0, s = 1 }: { pos: Vec3; yaw?: number; open?: number; s?: number }) => (
	<group position={pos} rotation={[0, yaw, 0]} scale={s}>
		<Box p={[0, 0.28, 0]} s={[1.0, 0.56, 0.7]} c="#7A4B2E" />
		{[-0.42, 0, 0.42].map((x) => (
			<Box key={x} p={[x, 0.28, 0]} s={[0.1, 0.6, 0.74]} m={GOLD} />
		))}
		{open > 0.05 ? <Box p={[0, 0.56, 0]} s={[0.86, 0.08, 0.56]} m={glow('#FFE08A', 0.9)} /> : null}
		<group position={[0, 0.56, -0.35]} rotation={[-1.7 * open, 0, 0]}>
			<Box p={[0, 0.14, 0.35]} s={[1.02, 0.28, 0.72]} c="#8B5634" r={0.1} />
			<Box p={[0, 0.06, 0.72]} s={[0.2, 0.24, 0.06]} m={GOLD} />
		</group>
	</group>
);

/** Pair of shoes (the golden pair is the R6 shoe shape used on the rig). */
export const Shoes3D = ({ pos, yaw = 0, gold = true, s = 1 }: { pos: Vec3; yaw?: number; gold?: boolean; s?: number }) => (
	<group position={pos} rotation={[0, yaw, 0]} scale={s}>
		{[-0.27, 0.27].map((x) => (
			<mesh key={x} castShadow receiveShadow geometry={rbox(0.5, 0.17, 0.54, 0.035)} material={gold ? GOLD : mat('#F4F4F4', 0.6)} position={[x, 0.085, 0]} />
		))}
	</group>
);

/** Gift boxes falling from the sky (deterministic loop, spread over an area). */
export const GiftRain = ({ f, from, cx, cz, w, d, n = 26, floor = 0, stop }: { f: number; from: number; cx: number; cz: number; w: number; d: number; n?: number; floor?: number; stop?: number }) => {
	if (f < from) return null;
	const C = ['#E5484D', '#2FB6E8', '#FFD43B', '#3FBF4F', '#9A8DF0', '#FF8A1E'];
	return (
		<group>
			{Array.from({ length: n }, (_, i) => {
				const hx = (Math.sin(i * 91.7) * 43758.5) % 1;
				const hz = (Math.sin(i * 37.3) * 24634.6) % 1;
				const period = 80 + (i % 5) * 13;
				const start = from + ((i * 17) % period);
				if (f < start || (stop !== undefined && start + Math.floor((f - start) / period) * period > stop)) return null;
				const t = ((f - start) % period) / period;
				const y = floor + 0.16 + Math.max(0, 9 * (1 - Math.min(1, t / 0.7) ** 1.6));
				const fade = t > 0.92 ? (1 - t) / 0.08 : 1;
				const s = 0.32 * fade;
				return (
					<group key={i} position={[cx + hx * w * 0.5, y, cz + hz * d * 0.5]} rotation={[0, i + t * 2, 0]} scale={s / 0.32}>
						<Box p={[0, 0, 0]} s={[0.32, 0.32, 0.32]} c={C[i % 6]} />
						<Box p={[0, 0, 0]} s={[0.09, 0.335, 0.335]} c="#FFFFFF" />
					</group>
				);
			})}
		</group>
	);
};

/** Fireworks: short radial bursts of glowing blocks. */
export const Fireworks = ({ f, from, to, at }: { f: number; from: number; to: number; at: Vec3[] }) => {
	if (f < from || f >= to + 30) return null;
	const C = ['#FFD25A', '#FF7AA8', '#7AD6F7', '#A6E57A'];
	return (
		<group>
			{at.map((p, i) => {
				const per = 46;
				const k = f - from - i * 13;
				if (k < 0) return null;
				const born = from + i * 13 + Math.floor(k / per) * per;
				if (born > to) return null;
				const t = (k % per) / 34;
				if (t > 1) return null;
				return Array.from({ length: 14 }, (_, j) => {
					const a = (j / 14) * Math.PI * 2;
					const el = ((j * 5) % 7) / 7 - 0.5;
					const r = 2.2 * (1 - (1 - t) ** 2);
					const s = 0.16 * (1 - t);
					return s < 0.01 ? null : <mesh key={`${i}-${j}`} geometry={rbox(0.16, 0.16, 0.16, 0.02)} material={glow(C[(i + j) % 4], 1.4)} position={[p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.9 - t * t * 0.8, p[2] + el * r]} scale={s / 0.16} />;
				});
			})}
		</group>
	);
};

/** Teleport pad effect: rising ring of blocks around a point (arrive / leave). */
export const Teleport = ({ f, at, pos, c = '#5EEAD4' }: { f: number; at: number; pos: Vec3; c?: string }) => {
	const t = (f - at) / 22;
	if (t < 0 || t > 1) return null;
	return (
		<group position={pos}>
			{Array.from({ length: 10 }, (_, i) => {
				const a = (i / 10) * Math.PI * 2 + t * 2;
				const s = Math.sin(Math.PI * t);
				return <mesh key={i} geometry={rbox(0.14, 0.14, 0.14, 0.02)} material={glow(c, 1.2)} position={[Math.cos(a) * 0.9, t * 2.6 + (i % 3) * 0.2, Math.sin(a) * 0.9]} scale={Math.max(0.01, s)} />;
			})}
		</group>
	);
};

/** Shopping trolley with a growing pile. */
export const Trolley3D = ({ pos, yaw = 0, fill = 0 }: { pos: Vec3; yaw?: number; fill?: number }) => (
	<group position={pos} rotation={[0, yaw, 0]}>
		<Box p={[0, 0.45, 0]} s={[0.9, 0.06, 1.3]} c="#C0CAD8" />
		{[-0.44, 0.44].map((x) => (
			<Box key={x} p={[x, 0.72, 0]} s={[0.05, 0.5, 1.3]} c="#AEB9C9" />
		))}
		<Box p={[0, 0.72, 0.64]} s={[0.9, 0.5, 0.05]} c="#AEB9C9" />
		<Box p={[0, 1.15, -0.72]} s={[0.9, 0.08, 0.08]} c="#E5484D" />
		{[-0.4, 0.4].flatMap((x) => [-0.6, 0.55].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.12, z]} rt={0.12} h={0.08} c="#2B2F3F" rot={[0, 0, Math.PI / 2]} />))}
		{Array.from({ length: Math.floor(fill) }, (_, i) => (
			<Box key={i} p={[((i % 3) - 1) * 0.26, 0.62 + Math.floor(i / 6) * 0.24, (Math.floor(i / 3) % 2 === 0 ? -0.25 : 0.25) + (i % 2) * 0.06]} s={[0.24, 0.22, 0.3]} c={['#E5484D', '#F5B82E', '#2FB6E8', '#9A8DF0', '#3FBF4F'][i % 5]} rot={[0, i * 0.5, 0]} />
		))}
	</group>
);

/** Golden statue of Rexlox's silhouette on a plinth (plain blocks: head, hair spikes, body). */
export const Statue3D = ({ pos, s = 1, m }: { pos: Vec3; s?: number; m?: THREE.Material }) => {
	const k = m ?? GOLD;
	return (
		<group position={pos} scale={s}>
			<Box p={[0, 0.2, 0]} s={[1.5, 0.4, 1.2]} c="#3A4358" />
			{[-0.26, 0.26].map((x) => (
				<Box key={x} p={[x, 0.72, 0]} s={[0.5, 0.66, 0.5]} m={k} />
			))}
			<Box p={[0, 1.52, 0]} s={[1.04, 0.95, 0.52]} m={k} />
			<Box p={[-0.74, 1.5, 0]} s={[0.42, 0.98, 0.42]} m={k} />
			<Box p={[0.82, 2.0, 0]} s={[0.42, 0.98, 0.42]} m={k} rot={[0, 0, 2.5]} />
			<Box p={[0, 2.42, 0]} s={[1, 0.86, 0.9]} m={k} r={0.07} />
			{[-0.36, 0, 0.36].map((x, i) => (
				<Box key={x} p={[x, 2.98 + (i === 1 ? 0.1 : 0), 0]} s={[0.26, 0.4, 0.8]} m={k} />
			))}
		</group>
	);
};

export const Cloud3D = ({ pos, s = 1 }: { pos: Vec3; s?: number }) => (
	<group position={pos} scale={s}>
		{[
			[0, 0, 0, 2.2],
			[1.8, -0.3, 0.2, 1.6],
			[-1.8, -0.4, -0.2, 1.5],
			[0.8, 0.8, 0, 1.4],
		].map(([x, y, z, r]) => (
			<mesh key={`${x}${y}`} position={[x, y, z]} geometry={rbox(r * 1.4, r, r, r * 0.3)} material={mat('#FFFFFF', 0.95)} />
		))}
	</group>
);
export const Tree3D = ({ pos, s = 1, c = '#4FB04A', c2 = '#5FC85A', sway = 0 }: { pos: Vec3; s?: number; c?: string; c2?: string; sway?: number }) => (
	<group position={pos} scale={s}>
		<Box p={[0, 1.2, 0]} s={[0.6, 2.4, 0.6]} c="#8A5A3A" />
		<group rotation={[0, 0, sway]}>
			<Box p={[0, 3.3, 0]} s={[2.6, 2.2, 2.6]} c={c} r={0.2} />
			<Box p={[0.2, 4.7, 0.1]} s={[1.8, 1.4, 1.8]} c={c2} r={0.15} />
		</group>
	</group>
);

/** Golden luxury car (display). */
export const Car3D = ({ pos, yaw = 0 }: { pos: Vec3; yaw?: number }) => (
	<group position={pos} rotation={[0, yaw, 0]}>
		<Box p={[0, 0.48, 0]} s={[3.2, 0.5, 1.6]} m={GOLD} r={0.1} />
		<Box p={[-0.15, 0.95, 0]} s={[1.7, 0.5, 1.4]} c="#2B2F3F" r={0.12} />
		<Box p={[-0.15, 1.24, 0]} s={[1.6, 0.1, 1.36]} m={GOLD} r={0.04} />
		{[-1.05, 1.05].flatMap((x) => [-0.78, 0.78].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.3, z]} rt={0.32} h={0.22} c="#1B1E2A" rot={[Math.PI / 2, 0, 0]} />))}
		{[-0.5, 0.5].map((z) => (
			<Box key={z} p={[1.6, 0.55, z]} s={[0.06, 0.16, 0.3]} m={glow('#FFF3C4', 1)} />
		))}
	</group>
);
