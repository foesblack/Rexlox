import { useMemo } from 'react';
import * as THREE from 'three';
import { mat, rbox } from './Rig3D';
import type { Vec3 } from './performer';

/**
 * 3D props for the longform (matte materials, blocky Roblox scale). All state
 * comes in as props computed from the frame (deterministic).
 * Text (signs, the ADMIN panel, the tablet screen) is painted on canvases.
 */

const EMI = new Map<string, THREE.MeshStandardMaterial>();
/** Emissive material cached by (color, emissive, rounded intensity) — no per-frame material creation. */
const emissiveMat = (color: string, emissive: string, k: number, rough = 0.4) => {
	const key = `${color}|${emissive}|${k.toFixed(2)}|${rough}`;
	let m = EMI.get(key);
	if (!m) {
		m = new THREE.MeshStandardMaterial({ color, roughness: rough, emissive, emissiveIntensity: Number(k.toFixed(2)) });
		EMI.set(key, m);
	}
	return m;
};

const ROOFS = new Map<string, THREE.CylinderGeometry>();
/** 4-sided pyramid roof (cached). */
const roofGeo = (r: number, h: number) => {
	const k = `${r}|${h}`;
	let g = ROOFS.get(k);
	if (!g) {
		g = new THREE.CylinderGeometry(0.01, r, h, 4, 1);
		ROOFS.set(k, g);
	}
	return g;
};

const LILITA = '"Lilita One", "Fredoka", sans-serif';
const MONO = 'Consolas, "Courier New", monospace';
const INK = '#0F121C';

/* ---------------- canvas text helpers ---------------- */

const TEX = new Map<string, THREE.CanvasTexture>();
/** A static sign texture (cached by content). */
export const signTexture = (lines: string[], opts: { w?: number; h?: number; bg?: string; fg?: string; size?: number; border?: string } = {}) => {
	const key = JSON.stringify([lines, opts]);
	let t = TEX.get(key);
	if (t) return t;
	const w = opts.w ?? 1024;
	const h = opts.h ?? 256;
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const ctx = c.getContext('2d')!;
	ctx.fillStyle = opts.bg ?? '#2F4FC0';
	ctx.fillRect(0, 0, w, h);
	if (opts.border) {
		ctx.strokeStyle = opts.border;
		ctx.lineWidth = 16;
		ctx.strokeRect(8, 8, w - 16, h - 16);
	}
	ctx.fillStyle = opts.fg ?? '#FFFFFF';
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	const size = opts.size ?? Math.min(h / (lines.length + 0.4), 150);
	ctx.font = `${size}px ${LILITA}`;
	lines.forEach((l, i) => ctx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.1));
	t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	TEX.set(key, t);
	return t;
};

const Sign = ({ lines, w, h, pos, rot = [0, 0, 0], bg, fg, border }: { lines: string[]; w: number; h: number; pos: Vec3; rot?: Vec3; bg?: string; fg?: string; border?: string }) => {
	const tex = signTexture(lines, { w: 1024, h: Math.round((1024 * h) / w), bg, fg, border });
	return (
		<group position={pos} rotation={rot}>
			<mesh castShadow geometry={rbox(w + 0.08, h + 0.08, 0.1, 0.03)} material={mat(INK)} />
			<mesh position={[0, 0, 0.051]}>
				<planeGeometry args={[w, h]} />
				<meshStandardMaterial map={tex} roughness={0.7} />
			</mesh>
		</group>
	);
};

/* ---------------- ADMIN panel (hologram in the world) ---------------- */

export type PanelRow = { cmd: string; state?: 'on' | 'off' | 'warn' | 'queue' | 'locked'; note?: string };
export type PanelData = {
	title?: string;
	rows: PanelRow[];
	big?: string;
	bigTone?: 'info' | 'danger' | 'ok';
	buttons?: { label: string; tone: 'ok' | 'danger' | 'neutral' }[];
	pick?: number;
	press?: number;
	queue?: number;
	mode?: 'normal' | 'warning' | 'error' | 'confirm';
	flash?: number;
};

const QUEUE = ['/clean stop', '/spawn meja', '/gate open', '/freeze', '/clean stop', '/gate lock', '/spawn meja', '/undo', '/freeze'];

/** Paint the panel (same content/colours as the 2D AdminPanel) on a canvas. */
/** Canvas height (px at 1280 wide) that fits the panel content. */
export const panelHeight = (d: PanelData) => {
	let y = 160;
	for (const r of d.rows) y += r.note ? 126 : 100;
	if (d.big) y += 140;
	y += Math.min(9, Math.floor(d.queue ?? 0)) * 64;
	if (d.buttons) y += 190;
	return Math.max(420, Math.min(1280, y + 40));
};

export const paintPanel = (c: HTMLCanvasElement, d: PanelData) => {
	const ctx = c.getContext('2d')!;
	const w = c.width;
	const h = c.height;
	ctx.clearRect(0, 0, w, h);
	const header = d.mode === 'error' ? '#E63946' : d.mode === 'warning' ? '#FF8A1E' : d.mode === 'confirm' ? '#2F4FC0' : '#1F9E4A';
	ctx.fillStyle = 'rgba(16,22,36,0.92)';
	ctx.beginPath();
	ctx.roundRect(6, 6, w - 12, h - 12, 40);
	ctx.fill();
	ctx.lineWidth = 10;
	ctx.strokeStyle = d.mode === 'error' ? '#FF6B6B' : '#7FDCD6';
	ctx.stroke();
	ctx.globalAlpha = d.mode === 'error' ? 0.65 + 0.35 * (d.flash ?? 1) : 1;
	ctx.fillStyle = header;
	ctx.beginPath();
	ctx.roundRect(6, 6, w - 12, 120, [40, 40, 0, 0]);
	ctx.fill();
	ctx.globalAlpha = 1;
	ctx.fillStyle = '#FFFFFF';
	ctx.font = `64px ${LILITA}`;
	ctx.textBaseline = 'middle';
	ctx.fillText(d.title ?? 'PANEL ADMIN — 24 JAM', 50, 68);
	let y = 160;
	for (const r of d.rows) {
		ctx.fillStyle = 'rgba(255,255,255,0.08)';
		ctx.beginPath();
		ctx.roundRect(30, y, w - 60, r.note ? 112 : 86, 18);
		ctx.fill();
		ctx.fillStyle = '#E6EDF7';
		ctx.font = `bold 52px ${MONO}`;
		ctx.fillText(r.cmd, 60, y + 44);
		if (r.state) {
			const col = r.state === 'on' ? '#5EEA6A' : r.state === 'off' ? '#FF4B5C' : r.state === 'warn' ? '#FFB347' : r.state === 'locked' ? '#9AA6B8' : '#7FDCD6';
			ctx.fillStyle = col;
			ctx.beginPath();
			ctx.roundRect(w - 250, y + 14, 190, 60, 30);
			ctx.fill();
			ctx.fillStyle = INK;
			ctx.font = `40px ${LILITA}`;
			ctx.textAlign = 'center';
			ctx.fillText(r.state === 'on' ? 'ON' : r.state === 'off' ? 'OFF' : r.state === 'warn' ? '!' : r.state === 'locked' ? 'KUNCI' : 'ANTRE', w - 155, y + 45);
			ctx.textAlign = 'left';
		}
		if (r.note) {
			ctx.fillStyle = '#9AA6B8';
			ctx.font = `30px ${LILITA}`;
			ctx.fillText(r.note, 60, y + 92);
		}
		y += r.note ? 126 : 100;
	}
	if (d.big) {
		const col = d.bigTone === 'danger' ? '#FF4B5C' : d.bigTone === 'ok' ? '#5EEA6A' : '#FFD43B';
		ctx.fillStyle = col;
		ctx.globalAlpha = 0.18;
		ctx.beginPath();
		ctx.roundRect(30, y + 6, w - 60, 120, 22);
		ctx.fill();
		ctx.globalAlpha = 1;
		ctx.fillStyle = col;
		ctx.font = `60px ${LILITA}`;
		ctx.textAlign = 'center';
		ctx.fillText(d.big, w / 2, y + 68);
		ctx.textAlign = 'left';
		y += 140;
	}
	const q = Math.min(9, Math.floor(d.queue ?? 0));
	for (let i = 0; i < q; i++) {
		ctx.globalAlpha = Math.min(1, (d.queue ?? 0) - i);
		ctx.fillStyle = '#E63946';
		ctx.beginPath();
		ctx.roundRect(30, y, w - 60, 56, 14);
		ctx.fill();
		ctx.fillStyle = '#FFFFFF';
		ctx.font = `bold 38px ${MONO}`;
		ctx.fillText(`${QUEUE[i]} — ANTRE`, 54, y + 30);
		y += 64;
	}
	ctx.globalAlpha = 1;
	if (d.buttons) {
		const bw = (w - 60 - 30 * (d.buttons.length - 1)) / d.buttons.length;
		d.buttons.forEach((b, i) => {
			const col = b.tone === 'danger' ? '#E63946' : b.tone === 'ok' ? '#3FBF4F' : '#4C7BE8';
			const x = 30 + i * (bw + 30);
			const pr = d.pick === i ? (d.press ?? 0) : 0;
			ctx.fillStyle = col;
			ctx.beginPath();
			ctx.roundRect(x + pr * 8, y + 20 + pr * 8, bw - pr * 16, 140 - pr * 16, 30);
			ctx.fill();
			if (d.pick === i) {
				ctx.strokeStyle = '#FFD43B';
				ctx.lineWidth = 12;
				ctx.stroke();
			}
			ctx.fillStyle = '#FFFFFF';
			ctx.font = `52px ${LILITA}`;
			ctx.textAlign = 'center';
			ctx.fillText(b.label, x + bw / 2, y + 92);
			ctx.textAlign = 'left';
		});
	}
};

/** Floating holographic ADMIN panel (world object, faces +Z rotated by yaw). Size in world units. */
export const HoloPanel = ({ pos, yaw = 0, width = 2.4, data, show = 1 }: { pos: Vec3; yaw?: number; width?: number; data: PanelData; show?: number }) => {
	const canvas = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = 1280;
		c.height = 1280;
		return c;
	}, []);
	const tex = useMemo(() => {
		const t = new THREE.CanvasTexture(canvas);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}, [canvas]);
	paintPanel(canvas, data);
	tex.needsUpdate = true;
	if (show <= 0) return null;
	return (
		<group position={pos} rotation={[0, yaw, 0]} scale={0.6 + 0.4 * Math.min(1, show)}>
			<mesh>
				<planeGeometry args={[width, width]} />
				<meshBasicMaterial map={tex} transparent opacity={Math.min(1, show) * 0.97} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
			</mesh>
		</group>
	);
};

/* ---------------- tablet (S02) ---------------- */

export type TabletScreen = { mode: 'obby' | 'prize' | 'off'; t: number; fall?: number; pick?: number; press?: number };

export const paintTablet = (c: HTMLCanvasElement, s: TabletScreen) => {
	const ctx = c.getContext('2d')!;
	const w = c.width;
	const h = c.height;
	ctx.fillStyle = s.mode === 'off' ? '#1E1A26' : '#9ED8FF';
	ctx.fillRect(0, 0, w, h);
	if (s.mode === 'obby') {
		ctx.fillStyle = '#5FBF4A';
		ctx.fillRect(0, h * 0.68, w, h * 0.32);
		ctx.fillStyle = '#E63946';
		ctx.fillRect(w * 0.42, h * 0.68, w * 0.3, h * 0.06);
		ctx.fillStyle = '#E63946';
		ctx.font = `44px ${LILITA}`;
		ctx.textAlign = 'center';
		ctx.fillText('JANGAN INJAK!', w * 0.57, h * 0.86);
		const x = w * (0.12 + Math.min(1, s.t / 40) * 0.45);
		const fall = s.fall ?? 0;
		const y = h * 0.68 + fall * h * 0.35;
		ctx.globalAlpha = 1 - Math.max(0, fall - 0.7) / 0.3;
		ctx.fillStyle = '#F8D038';
		ctx.fillRect(x - 26, y - 150, 52, 52);
		ctx.fillStyle = '#18A04E';
		ctx.fillRect(x - 30, y - 98, 60, 55);
		ctx.fillStyle = '#8C5530';
		ctx.fillRect(x - 26, y - 43, 52, 43);
		ctx.globalAlpha = 1;
		if (fall > 0.2) {
			ctx.fillStyle = '#E63946';
			ctx.font = `110px ${LILITA}`;
			ctx.fillText('JATUH!', w / 2, h * 0.3);
		}
	} else if (s.mode === 'prize') {
		ctx.fillStyle = INK;
		ctx.font = `70px ${LILITA}`;
		ctx.textAlign = 'center';
		ctx.fillText('HADIAH PEMAIN PERTAMA', w / 2, h * 0.16);
		[0, 1].map((i) => {
			const cx = i === 0 ? w * 0.28 : w * 0.72;
			const sel = s.pick === i;
			const pr = sel ? (s.press ?? 0) : 0;
			const bw = w * 0.36 * (1 - 0.06 * pr);
			const bh = h * 0.6 * (1 - 0.06 * pr);
			ctx.fillStyle = i === 0 ? '#FFF3A6' : '#2B2238';
			ctx.beginPath();
			ctx.roundRect(cx - bw / 2, h * 0.27 + (h * 0.6 - bh) / 2, bw, bh, 30);
			ctx.fill();
			ctx.lineWidth = sel ? 22 : 10;
			ctx.strokeStyle = sel ? '#FFD43B' : INK;
			ctx.stroke();
			if (i === 0) {
				ctx.fillStyle = '#FFD43B';
				ctx.beginPath();
				ctx.ellipse(cx, h * 0.58, 90, 42, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.beginPath();
				ctx.arc(cx + 26, h * 0.49, 48, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = '#FF8A1E';
				ctx.beginPath();
				ctx.moveTo(cx + 70, h * 0.49);
				ctx.lineTo(cx + 120, h * 0.5);
				ctx.lineTo(cx + 70, h * 0.52);
				ctx.fill();
				ctx.fillStyle = INK;
				ctx.font = `48px ${LILITA}`;
				ctx.fillText('TOPI BEBEK', cx, h * 0.8);
			} else {
				ctx.fillStyle = '#5EEA6A';
				ctx.font = `96px ${LILITA}`;
				ctx.fillText('ADMIN', cx, h * 0.57);
				ctx.fillStyle = '#FFFFFF';
				ctx.font = `48px ${LILITA}`;
				ctx.fillText('24 JAM', cx, h * 0.8);
			}
			return null;
		});
	}
};

/** Tablet held in the hands. (pos = center, rot = euler) */
export const Tablet3D = ({ pos, rot, screen }: { pos: Vec3; rot: Vec3; screen: TabletScreen }) => {
	const canvas = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = 1200;
		c.height = 800;
		return c;
	}, []);
	const tex = useMemo(() => {
		const t = new THREE.CanvasTexture(canvas);
		t.colorSpace = THREE.SRGBColorSpace;
		return t;
	}, [canvas]);
	paintTablet(canvas, screen);
	tex.needsUpdate = true;
	return (
		<group position={pos} rotation={rot}>
			<mesh castShadow geometry={rbox(0.95, 0.66, 0.05, 0.04)} material={mat('#2B2238', 0.5)} />
			<mesh position={[0, 0, 0.027]}>
				<planeGeometry args={[0.86, 0.57]} />
				<meshBasicMaterial map={tex} toneMapped={false} />
			</mesh>
		</group>
	);
};

/* ---------------- arena props ---------------- */

const BOOK_COLORS = ['#E63946', '#2865E8', '#3FBF4F', '#FFD43B', '#9A8DF0', '#FF8A1E'];
export const BOOK = { w: 0.62, h: 0.14, d: 0.46 };

/** One homework book lying flat. pos = bottom center. */
export const Book3D = ({ pos, yaw = 0, color = 0, tilt = 0 }: { pos: Vec3; yaw?: number; color?: number; tilt?: number }) => (
	<group position={pos} rotation={[tilt, yaw, 0]}>
		<mesh castShadow receiveShadow geometry={rbox(BOOK.w, BOOK.h, BOOK.d, 0.02)} material={mat(BOOK_COLORS[((color % 6) + 6) % 6])} position={[0, BOOK.h / 2, 0]} />
		<mesh geometry={rbox(BOOK.w * 0.92, BOOK.h * 0.7, BOOK.d * 0.97, 0.01)} material={mat('#FFFDF2')} position={[0.025, BOOK.h / 2, 0]} />
		<mesh position={[0, BOOK.h + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
			<planeGeometry args={[0.3, 0.12]} />
			<meshStandardMaterial map={signTexture(['PR'], { w: 256, h: 100, bg: BOOK_COLORS[((color % 6) + 6) % 6], fg: '#FFFFFF', size: 80 })} />
		</mesh>
	</group>
);

/** School table (big, Roblox scale). pos = floor center. Characters fit under it. */
export const TABLE = { w: 3.8, d: 2.0, h: 2.3, top: 0.18, leg: 0.18 };
export const Table3D = ({ pos, yaw = 0, roll = 0, pitch = 0 }: { pos: Vec3; yaw?: number; roll?: number; pitch?: number }) => (
	<group position={pos} rotation={[pitch, yaw, roll]}>
		<mesh castShadow receiveShadow geometry={rbox(TABLE.w, TABLE.top, TABLE.d, 0.04)} material={mat('#C98A4B', 0.8)} position={[0, TABLE.h - TABLE.top / 2, 0]} />
		{[
			[-1, -1],
			[1, -1],
			[-1, 1],
			[1, 1],
		].map(([sx, sz]) => (
			<mesh key={`${sx}${sz}`} castShadow receiveShadow geometry={rbox(TABLE.leg, TABLE.h - TABLE.top, TABLE.leg, 0.02)} material={mat('#8A5A3A', 0.8)} position={[sx * (TABLE.w / 2 - 0.2), (TABLE.h - TABLE.top) / 2, sz * (TABLE.d / 2 - 0.2)]} />
		))}
		<mesh castShadow geometry={rbox(TABLE.w - 0.5, 0.1, 0.1, 0.02)} material={mat('#8A5A3A', 0.8)} position={[0, 0.6, -TABLE.d / 2 + 0.2]} />
	</group>
);

/** Table laid flat across the chasm as a plank (top side up, legs folded under). */
export const TablePlank3D = ({ x0, x1, z, roll = 0, y = 0 }: { x0: number; x1: number; z: number; roll?: number; y?: number }) => (
	<group position={[(x0 + x1) / 2, y, z]} rotation={[roll, 0, 0]}>
		<mesh castShadow receiveShadow geometry={rbox(x1 - x0, TABLE.top, TABLE.d, 0.04)} material={mat('#C98A4B', 0.8)} position={[0, TABLE.top / 2, 0]} />
		<mesh castShadow geometry={rbox(x1 - x0 - 0.6, 0.12, 0.14, 0.02)} material={mat('#8A5A3A', 0.8)} position={[0, -0.06, -TABLE.d / 2 + 0.25]} />
		<mesh castShadow geometry={rbox(x1 - x0 - 0.6, 0.12, 0.14, 0.02)} material={mat('#8A5A3A', 0.8)} position={[0, -0.06, TABLE.d / 2 - 0.25]} />
	</group>
);

/** The cleaner: blocky broom robot with a sweeping head. pos = ground point; yaw = travel direction. */
export const Broom3D = ({ pos, yaw = 0, t, alarm = true, frozen = false, scale = 1 }: { pos: Vec3; yaw?: number; t: number; alarm?: boolean; frozen?: boolean; scale?: number }) => {
	const bob = frozen ? 0 : Math.abs(Math.sin(t / 5)) * 0.08;
	const sweep = frozen ? 0 : Math.sin(t / 4) * 0.35;
	const blink = alarm ? (Math.floor(t / 6) % 2 ? '#FF4B5C' : '#FFD43B') : '#5EEA6A';
	return (
		<group position={pos} rotation={[0, yaw, 0]} scale={scale}>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
				<circleGeometry args={[1.2, 24]} />
				<meshBasicMaterial color="#000" transparent opacity={0.18} depthWrite={false} />
			</mesh>
			<group position={[0, bob, 0]}>
				{/* bristle head sweeping side to side */}
				<group position={[0, 0.25, 0.75]} rotation={[0, sweep, 0]}>
					<mesh castShadow geometry={rbox(2.2, 0.5, 0.6, 0.06)} material={mat('#FFD43B', 0.85)} />
					<mesh castShadow geometry={rbox(2.0, 0.16, 0.5, 0.03)} material={mat('#E0A800', 0.85)} position={[0, -0.3, 0]} />
				</group>
				{/* body */}
				<mesh castShadow receiveShadow geometry={rbox(1.4, 1.1, 1.1, 0.12)} material={mat('#9AA6B8', 0.55)} position={[0, 1.0, 0]} />
				<mesh geometry={rbox(1.05, 0.55, 0.05, 0.05)} material={mat('#2B2238', 0.4)} position={[0, 1.08, 0.56]} />
				{[-0.25, 0.25].map((x) => (
					<mesh key={x} position={[x, 1.08, 0.59]}>
						<circleGeometry args={[0.11, 20]} />
						<meshBasicMaterial color={alarm && !frozen ? '#FF4B5C' : '#7FDCD6'} toneMapped={false} />
					</mesh>
				))}
				<mesh castShadow geometry={rbox(0.12, 1.3, 0.12, 0.03)} material={mat('#B07A50')} position={[0, 2.2, -0.1]} rotation={[-0.12, 0, 0]} />
				<mesh position={[0, 2.9, -0.18]}>
					<sphereGeometry args={[0.16, 16, 12]} />
					<meshBasicMaterial color={frozen ? '#7FDCD6' : blink} toneMapped={false} />
				</mesh>
			</group>
		</group>
	);
};

/** Obby gate (frame + optional bars and sign). Spans z; pos = ground center. */
export const Gate3D = ({ pos, locked }: { pos: Vec3; locked: number }) => (
	<group position={pos}>
		{[-2.7, 2.7].map((z) => (
			<mesh key={z} castShadow receiveShadow geometry={rbox(0.6, 5, 0.6, 0.05)} material={mat('#DCE3EC', 0.6)} position={[0, 2.5, z]} />
		))}
		<mesh castShadow receiveShadow geometry={rbox(0.8, 0.7, 6.2, 0.06)} material={mat('#2F4FC0', 0.6)} position={[0, 5.2, 0]} />
		<Sign lines={['OBBY']} w={3} h={0.55} pos={[0.42, 5.2, 0]} rot={[0, Math.PI / 2, 0]} bg="#2F4FC0" />
		{locked > 0 ? (
			<group position={[0, (1 - locked) * 5, 0]}>
				{Array.from({ length: 9 }, (_, i) => (
					<mesh key={i} castShadow geometry={rbox(0.14, 4.8, 0.14, 0.02)} material={mat('#4C5566', 0.5)} position={[0, 2.4, -2.2 + i * 0.55]} />
				))}
				<Sign lines={['TERKUNCI', 'JAWAB 50 SOAL']} w={2.2} h={1.1} pos={[0.2, 2.6, 0]} rot={[0, Math.PI / 2, 0]} bg="#FFFDF2" fg="#E63946" border={INK} />
				<Sign lines={['TERKUNCI', 'JAWAB 50 SOAL']} w={2.2} h={1.1} pos={[-0.2, 2.6, 0]} rot={[0, -Math.PI / 2, 0]} bg="#FFFDF2" fg="#E63946" border={INK} />
			</group>
		) : null}
	</group>
);

/** Admin post with the physical RESET button. */
export const ResetPost3D = ({ pos, glow, press, t }: { pos: Vec3; glow: number; press: number; t: number }) => (
	<group position={pos}>
		<mesh castShadow receiveShadow geometry={rbox(1.3, 1.6, 1.3, 0.08)} material={mat('#6E7888', 0.6)} position={[0, 0.8, 0]} />
		<mesh castShadow geometry={rbox(1.5, 0.2, 1.5, 0.06)} material={mat('#9AA6B8', 0.6)} position={[0, 1.7, 0]} />
		<mesh castShadow position={[0, 1.83 - press * 0.1, 0]} material={emissiveMat('#E63946', '#FF2030', 0.35 * glow * (0.7 + 0.3 * Math.sin(t / 8)))}>
			<cylinderGeometry args={[0.42, 0.48, 0.28, 32]} />
		</mesh>
		<mesh castShadow geometry={rbox(0.12, 1.3, 0.12, 0.02)} material={mat('#4C5566')} position={[0, 2.35, -0.55]} />
		<Sign lines={['RESET SESI']} w={2.0} h={0.55} pos={[0, 3.1, -0.55]} bg="#2B2238" fg="#FFD43B" />
		{glow > 0 ? <pointLight position={[0, 2.4, 0.4]} color="#FF4B5C" intensity={6 * glow} distance={6} /> : null}
	</group>
);

/** Ayah's simple house (not a mansion): porch with chair + newspaper, door, yellow window, BLUE window (Rexlox's room). */
export const House3D = ({ pos, show = 1, glowBlue = 0 }: { pos: Vec3; show?: number; glowBlue?: number }) =>
	show <= 0.01 ? null : (
		<group position={pos} scale={[1, Math.max(0.01, show), 1]}>
			<mesh castShadow receiveShadow geometry={rbox(8, 4.6, 5, 0.06)} material={mat('#FFF3D6', 0.85)} position={[0, 2.3, 0]} />
			<mesh castShadow geometry={roofGeo(6.2, 2.6)} material={mat('#7A4B2E', 0.8)} position={[0, 5.9, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.72]} />
			{/* porch floor, posts, roof */}
			<mesh receiveShadow castShadow geometry={rbox(5, 0.25, 2.4, 0.04)} material={mat('#C98A4B', 0.85)} position={[-1.2, 0.12, 3.7]} />
			{[-3.5, 1.1].map((x) => (
				<mesh key={x} castShadow geometry={rbox(0.22, 3.1, 0.22, 0.02)} material={mat('#B07A50')} position={[x, 1.75, 4.7]} />
			))}
			<mesh castShadow geometry={rbox(5.4, 0.22, 2.8, 0.03)} material={mat('#8A5A3A')} position={[-1.2, 3.35, 3.7]} />
			{/* chair + newspaper */}
			<group position={[-2.6, 0.25, 3.6]} rotation={[0, 0.35, 0]}>
				<mesh castShadow geometry={rbox(1.0, 0.14, 0.9, 0.02)} material={mat('#8A5A3A')} position={[0, 0.75, 0]} />
				<mesh castShadow geometry={rbox(1.0, 1.0, 0.12, 0.02)} material={mat('#8A5A3A')} position={[0, 1.25, -0.4]} />
				{[
					[-0.4, -0.35],
					[0.4, -0.35],
					[-0.4, 0.35],
					[0.4, 0.35],
				].map(([x, z]) => (
					<mesh key={`${x}${z}`} castShadow geometry={rbox(0.1, 0.75, 0.1, 0.01)} material={mat('#6B4426')} position={[x, 0.37, z]} />
				))}
				<group position={[0.05, 0.84, 0.05]} rotation={[-Math.PI / 2, 0, 0.3]}>
					<mesh>
						<planeGeometry args={[0.7, 0.5]} />
						<meshStandardMaterial map={signTexture(['KORAN', '— — — —'], { w: 512, h: 360, bg: '#F4F4F0', fg: INK })} roughness={0.9} />
					</mesh>
				</group>
			</group>
			{/* door */}
			<mesh geometry={rbox(1.3, 2.4, 0.12, 0.03)} material={mat('#8A5A3A')} position={[1.3, 1.45, 2.52]} />
			<mesh position={[1.75, 1.45, 2.6]}>
				<sphereGeometry args={[0.07, 10, 8]} />
				<meshStandardMaterial color="#FFD43B" />
			</mesh>
			{/* yellow window (living room) and BLUE window (Rexlox's room) */}
			<mesh geometry={rbox(1.3, 1.1, 0.1, 0.02)} material={mat('#FFE9A8', 0.4)} position={[-2.6, 2.9, 2.52]} />
			<group position={[3.1, 2.9, 2.52]}>
				<mesh geometry={rbox(1.4, 1.3, 0.1, 0.02)} material={emissiveMat('#4C9BFF', '#2F6BD8', 0.25 + 0.5 * glowBlue, 0.3)} />
				<mesh geometry={rbox(0.08, 1.3, 0.14, 0.01)} material={mat(INK)} />
				<mesh geometry={rbox(1.4, 0.08, 0.14, 0.01)} material={mat(INK)} />
			</group>
			<Sign lines={['RUMAH AYAH']} w={2.6} h={0.5} pos={[-1.2, 3.75, 4.95]} bg="#FFD43B" fg={INK} />
		</group>
	);

/** School building with bell tower and the admin banner. */
export const School3D = ({ pos, bell, banner }: { pos: Vec3; bell: number; banner: number }) => (
	<group position={pos}>
		<mesh castShadow receiveShadow geometry={rbox(12, 5.5, 5, 0.06)} material={mat('#F6E3C0', 0.85)} position={[0, 2.75, 0]} />
		<mesh castShadow geometry={roofGeo(8.6, 2.4)} material={mat('#D7343F', 0.8)} position={[0, 6.7, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.42]} />
		{[-4.2, -2, 2, 4.2].map((x) => (
			<mesh key={x} geometry={rbox(1.4, 1.3, 0.1, 0.02)} material={mat('#BFE6F7', 0.3)} position={[x, 3.2, 2.52]} />
		))}
		<mesh geometry={rbox(1.6, 2.6, 0.12, 0.02)} material={mat('#8A5A3A')} position={[0, 1.3, 2.53]} />
		<group position={[4.5, 0, -0.5]}>
			<mesh castShadow receiveShadow geometry={rbox(2.2, 9, 2.2, 0.05)} material={mat('#F6E3C0', 0.85)} position={[0, 4.5, 0]} />
			<mesh castShadow geometry={roofGeo(1.8, 1.6)} material={mat('#D7343F')} position={[0, 9.8, 0]} rotation={[0, Math.PI / 4, 0]} />
			<group position={[0, 8.2, 1.2]} rotation={[0, 0, Math.sin(bell * 9) * 0.5 * Math.min(1, bell * 3)]}>
				<mesh castShadow position={[0, -0.4, 0]} material={mat('#FFD43B', 0.35)}>
					<cylinderGeometry args={[0.18, 0.5, 0.7, 20]} />
				</mesh>
			</group>
		</group>
		{banner > 0 ? <Sign lines={['SEKOLAH SERVER']} w={6} h={0.9} pos={[0, 4.6, 2.62]} bg="#2F4FC0" /> : null}
	</group>
);

/** Floating glass waiting room. */
export const WaitingRoom3D = ({ pos, show }: { pos: Vec3; show: number }) =>
	show <= 0 ? null : (
		<group position={pos} scale={Math.max(0.01, show)}>
			<mesh receiveShadow geometry={rbox(6, 0.3, 3, 0.05)} material={mat('#9AA6B8', 0.5)} position={[0, 0, 0]} />
			<mesh geometry={rbox(6, 3, 3, 0.05)} position={[0, 1.6, 0]}>
				<meshStandardMaterial color="#BFE6F7" transparent opacity={0.28} roughness={0.15} depthWrite={false} />
			</mesh>
			<Sign lines={['RUANG TUNGGU']} w={4} h={0.7} pos={[0, 3.5, 1.52]} bg="#2F4FC0" />
		</group>
	);

/** The way-too-big block bridge (grows from the ground). */
export const GiantBridge3D = ({ pos, grow }: { pos: Vec3; grow: number }) =>
	grow <= 0.001 ? null : (
		<group position={pos} scale={[1, grow, 1]}>
			<mesh castShadow receiveShadow geometry={rbox(18, 7, 9, 0.05)} material={mat('#A6A6B8', 0.85)} position={[0, 3.5, 0]} />
			{Array.from({ length: 6 }, (_, r) => (
				<mesh key={r} geometry={rbox(18.02, 0.06, 9.02, 0.001)} material={mat('#7E7E92')} position={[0, 1.1 * (r + 1), 0]} />
			))}
		</group>
	);

/** House built block by block in normal build mode (S10). progress 0..1. */
export const BuildHouse3D = ({ pos, progress }: { pos: Vec3; progress: number }) => {
	const blocks = [];
	const cols = 6;
	const rows = 4;
	const total = cols * rows + 1;
	const shown = progress * total;
	let k = 0;
	for (let r = 0; r < rows; r++)
		for (let c = 0; c < cols; c++) {
			const t = Math.max(0, Math.min(1, shown - k));
			k++;
			if (t <= 0) continue;
			const win = r === 2 && (c === 1 || c === 4);
			blocks.push(
				<mesh key={`${r}-${c}`} castShadow receiveShadow geometry={rbox(1, 1, 1, 0.04)} material={mat(win ? (c === 4 ? '#4C9BFF' : '#FFE9A8') : '#FFF3D6', 0.8)} position={[c - (cols - 1) / 2, 0.5 + r + (1 - t) * 2.5, 0]} scale={0.6 + 0.4 * t} />,
			);
		}
	const roof = Math.max(0, Math.min(1, shown - k));
	return (
		<group position={pos}>
			{blocks}
			{roof > 0 ? <mesh castShadow geometry={roofGeo(4.6, 1.8)} material={mat('#7A4B2E')} position={[0, rows + 0.9 + (1 - roof) * 2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.3]} /> : null}
		</group>
	);
};

/** Puffy blocky cloud. */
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

/** Blocky tree. */
export const Tree3D = ({ pos, s = 1 }: { pos: Vec3; s?: number }) => (
	<group position={pos} scale={s}>
		<mesh castShadow geometry={rbox(0.6, 2.4, 0.6, 0.04)} material={mat('#8A5A3A')} position={[0, 1.2, 0]} />
		<mesh castShadow receiveShadow geometry={rbox(2.6, 2.2, 2.6, 0.2)} material={mat('#4FB04A', 0.9)} position={[0, 3.3, 0]} />
		<mesh castShadow geometry={rbox(1.8, 1.4, 1.8, 0.15)} material={mat('#5FC85A', 0.9)} position={[0.2, 4.7, 0.1]} />
	</group>
);
