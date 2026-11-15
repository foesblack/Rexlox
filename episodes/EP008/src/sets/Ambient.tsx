import type { ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from 'remotion';
import { Cloud, FONT, HomeForeground, HomeLivingRoom, INK, OW, UI, type CharacterSpec } from '../master';
import { BUILDERMAN, MURID_BUDI, MURID_DANI, MURID_SINTA, NOOB } from '../npc/temporary';
import { Actor } from '../rig/Actor';
import { bounce, cheer, wave } from '../rig/poses';
import { Overlay } from '../props/Overlay';

/**
 * "Always something moving" (owner request after the reference video, 16 Nov 2026):
 * ambient life for every set — drifting clouds, swaying curtains and trees,
 * mug steam, a ticking clock, birds, bunting, and NPC crowds walking around in
 * the Roblox world. All motion is slow and eased (SCENE_STYLE.md §0.13 A).
 * Frames are cut-relative (useCurrentFrame inside a Cut).
 */

const W = 1080;
const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);

/* ---------------- Sky life ---------------- */

/** Clouds drifting slowly across the sky, wrapping around (world layer). */
export const DriftClouds = ({ y = 200, count = 4, speed = 0.6, seed = 1, scale = 0.8 }: { y?: number; count?: number; speed?: number; seed?: number; scale?: number }) => {
	const f = useCurrentFrame();
	const span = W + 900;
	return (
		<Overlay>
			{Array.from({ length: count }, (_, i) => {
				const x0 = random(`dc-x-${seed}-${i}`) * span;
				const yy = y + (random(`dc-y-${seed}-${i}`) - 0.5) * 260;
				const s = scale * (0.6 + random(`dc-s-${seed}-${i}`) * 0.6);
				const x = ((x0 + f * speed * (0.7 + i * 0.15)) % span) - 450;
				return <Cloud key={i} x={x} y={yy} s={s} />;
			})}
		</Overlay>
	);
};

/** A few birds flapping across the sky. */
export const Birds = ({ y = 260, count = 3, seed = 2 }: { y?: number; count?: number; seed?: number }) => {
	const f = useCurrentFrame();
	return (
		<Overlay>
			{Array.from({ length: count }, (_, i) => {
				const x = ((random(`bd-${seed}-${i}`) * 1400 + f * (2.2 + i * 0.4)) % 1500) - 200;
				const yy = y + i * 46 + sin(f, 50, i) * 14;
				const flap = sin(f, 9, i * 2) * 12;
				return <path key={i} d={`M${x - 26} ${yy - flap} Q${x - 12} ${yy - 10} ${x} ${yy} Q${x + 12} ${yy - 10} ${x + 26} ${yy - flap}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
			})}
		</Overlay>
	);
};

/** Bunting (party flags) on a rope between two x positions, swaying gently. */
export const Bunting = ({ x0 = -200, x1 = 1280, y = 420, sag = 70, count = 14 }: { x0?: number; x1?: number; y?: number; sag?: number; count?: number }) => {
	const f = useCurrentFrame();
	const colors = ['#FF4B5C', '#FFD43B', '#2865E8', '#5EEA6A', '#FF8AC4'];
	const s = sag + sin(f, 70) * 8;
	const pt = (t: number) => ({ x: x0 + (x1 - x0) * t, y: y + 4 * s * t * (1 - t) });
	return (
		<Overlay>
			<path d={`M${x0} ${y} Q${(x0 + x1) / 2} ${y + 2 * s} ${x1} ${y}`} fill="none" stroke={INK} strokeWidth={5} />
			{Array.from({ length: count }, (_, i) => {
				const t = (i + 0.5) / count;
				const p = pt(t);
				const swing = sin(f, 40, i * 0.7) * 8;
				return <path key={i} d="M-26 0 L26 0 L0 52 Z" transform={`translate(${p.x} ${p.y}) rotate(${swing})`} fill={colors[i % colors.length]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
			})}
		</Overlay>
	);
};

/** Tree swaying in the wind (pivot at the trunk base). */
export const SwayTree = ({ x, y, s = 1, phase = 0 }: { x: number; y: number; s?: number; phase?: number }) => {
	const f = useCurrentFrame();
	return (
		<g transform={`translate(${x} ${y}) scale(${s}) rotate(${sin(f, 80, phase) * 2.5})`}>
			<rect x={-16} y={-140} width={32} height={140} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
			<circle cx={0} cy={-190} r={88} fill="#5FBF4A" stroke={INK} strokeWidth={OW} />
			<circle cx={-56} cy={-140} r={56} fill="#5FBF4A" stroke={INK} strokeWidth={OW} />
			<circle cx={56} cy={-140} r={56} fill="#5FBF4A" stroke={INK} strokeWidth={OW} />
			<circle cx={-24} cy={-214} r={30} fill="#7ED36A" />
		</g>
	);
};

/* ---------------- Roblox crowd ---------------- */

const CROWD_SPECS: CharacterSpec[] = [NOOB, MURID_BUDI, MURID_SINTA, MURID_DANI, BUILDERMAN];

/**
 * NPC players walking around in the background (Roblox world): each walks
 * left or right at its own speed and wraps around, a few stand and wave or
 * bounce. Feet between yMin and yMax (smaller = further away).
 */
export const Crowd = ({
	count = 7,
	yMin = 1160,
	yMax = 1250,
	unit = 0.36,
	seed = 1,
	mood = 'walk',
	tags = 2,
}: {
	count?: number;
	yMin?: number;
	yMax?: number;
	unit?: number;
	seed?: number;
	/** walk: mostly walking; party: mostly cheering / bouncing; stare: standing still, small sway. */
	mood?: 'walk' | 'party' | 'stare';
	/** How many crowd members get a small nametag. */
	tags?: number;
}) => {
	const f = useCurrentFrame();
	const NAMES = ['Noob123', 'ProBuilder', 'SintaXD', 'DaniGG', 'KakBos', 'TombolFan', 'RobuxHunter'];
	const people = Array.from({ length: count }, (_, i) => {
		const r = (k: string) => random(`crowd-${seed}-${i}-${k}`);
		const depth = r('d');
		return {
			i,
			spec: CROWD_SPECS[Math.floor(r('s') * CROWD_SPECS.length)],
			y: yMin + (yMax - yMin) * depth,
			u: unit * (0.8 + depth * 0.4),
			dir: r('dir') < 0.5 ? -1 : 1,
			speed: 1.4 + r('v') * 1.6,
			x0: r('x') * 1500,
			kind: mood === 'party' ? (r('k') < 0.5 ? 'cheer' : 'bounce') : mood === 'stare' ? 'stand' : r('k') < 0.7 ? 'walk' : r('k') < 0.85 ? 'wave' : 'bounce',
		};
	});
	// Far ones first.
	people.sort((a, b) => a.y - b.y);
	return (
		<>
			{people.map((p) => {
				const walking = p.kind === 'walk';
				const x = walking ? ((((p.x0 + p.dir * p.speed * f) % 1500) + 1500) % 1500) - 210 : 80 + ((p.x0 * 0.6) % 920);
				return (
					<Actor
						key={p.i}
						spec={p.spec}
						x={x}
						y={p.y}
						unit={p.u}
						seed={20 + p.i + seed * 7}
						anim={walking ? 'walk' : 'idle'}
						pose={p.kind === 'cheer' ? cheer : p.kind === 'bounce' ? bounce(18, 10 + (p.i % 3) * 2) : p.kind === 'wave' ? wave : undefined}
						expr="senang"
						nametag={p.i < tags ? NAMES[(p.i + seed) % NAMES.length] : undefined}
						enter={0}
					/>
				);
			})}
		</>
	);
};

/* ---------------- Home life ---------------- */

/** Steam curling up from the mug on the master HomeForeground (mug top ≈ (180, y − 100)). */
export const MugSteam = ({ y = 1640, x = 180 }: { y?: number; x?: number }) => {
	const f = useCurrentFrame();
	return (
		<Overlay>
			{[0, 1, 2].map((i) => {
				const t = ((f + i * 16) % 48) / 48;
				const yy = y - 110 - t * 120;
				const xx = x + (i - 1) * 18 + sin(f + i * 10, 30) * 10;
				const o = Math.min(1, t / 0.2) * (1 - t);
				return <path key={i} d={`M${xx} ${yy + 30} Q${xx + 14} ${yy + 15} ${xx} ${yy} Q${xx - 14} ${yy - 15} ${xx} ${yy - 30}`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={o * 0.9} />;
			})}
		</Overlay>
	);
};

/**
 * Life layer for the master living room (draw right after <HomeLivingRoom />):
 * clouds drifting and a bird crossing inside the window, curtains swaying,
 * a wall clock with a smoothly sweeping hand.
 */
export const LivingRoomLife = () => {
	const f = useCurrentFrame();
	const sw = 10 + sin(f, 70) * 8;
	const sw2 = 10 + sin(f, 70, 1.3) * 8;
	return (
		<Overlay>
			<defs>
				<clipPath id="ep8-window-clip">
					<rect x={642} y={152} width={356} height={318} />
				</clipPath>
			</defs>
			<g clipPath="url(#ep8-window-clip)">
				{[0, 1].map((i) => {
					const x = ((f * (0.5 + i * 0.3) + i * 260) % 640) + 520;
					return <Cloud key={i} x={x} y={220 + i * 90} s={0.42 + i * 0.1} />;
				})}
				{(() => {
					const bx = ((f * 2.4) % 700) + 520;
					const by = 260 + sin(f, 40) * 12;
					const fl = sin(f, 8) * 10;
					return <path d={`M${bx - 20} ${by - fl} Q${bx - 10} ${by - 8} ${bx} ${by} Q${bx + 10} ${by - 8} ${bx + 20} ${by - fl}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
				})()}
			</g>
			{/* Window frame lines again on top of the moving sky */}
			<line x1={820} y1={152} x2={820} y2={470} stroke={INK} strokeWidth={OW} />
			<line x1={642} y1={360} x2={998} y2={360} stroke={INK} strokeWidth={OW} />
			{/* Swaying curtains (cover the master ones, only ever wider) */}
			<path d={`M600 130 L${700 + sw * 0.3} 130 Q${690 + sw} 350 ${720 + sw * 1.4} 600 L600 600 Z`} fill="#F07B6A" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
			<path d={`M${940 - sw2 * 0.3} 130 L1040 130 L1040 600 L${920 - sw2 * 1.4} 600 Q${950 - sw2} 350 ${940 - sw2 * 0.3} 130 Z`} fill="#F07B6A" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
			<rect x={580} y={116} width={480} height={22} rx={10} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
			{/* Wall clock with a sweeping hand */}
			<g transform="translate(250 520)">
				<circle r={52} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
				{[0, 90, 180, 270].map((a) => (
					<line key={a} x1={0} y1={-40} x2={0} y2={-32} stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />
				))}
				<line x1={0} y1={0} x2={0} y2={-26} stroke={INK} strokeWidth={7} strokeLinecap="round" transform="rotate(-60)" />
				<line x1={0} y1={0} x2={0} y2={-38} stroke="#E63946" strokeWidth={4} strokeLinecap="round" transform={`rotate(${f * 6})`} />
				<circle r={6} fill={INK} />
			</g>
		</Overlay>
	);
};

/** Front edge of the sofa seat drawn over seated characters (hides their legs). */
export const SofaSeatFront = ({ x0 = -80, x1 = 1160, y = 1360 }: { x0?: number; x1?: number; y?: number }) => (
	<Overlay>
		<rect x={x0} y={y} width={x1 - x0} height={240} rx={34} fill="#7B6CD9" stroke={INK} strokeWidth={OW} />
		<rect x={x0 + 4} y={y + 150} width={x1 - x0 - 8} height={86} fill="#5E50B8" />
		<rect x={x0 + 30} y={y + 18} width={x1 - x0 - 60} height={18} rx={9} fill="#9A8DF0" />
		<rect x={x0} y={y} width={x1 - x0} height={240} rx={34} fill="none" stroke={INK} strokeWidth={OW} />
	</Overlay>
);

/**
 * Open laptop on a lap, screen showing the Roblox game (a tiny field with the
 * red button) and glowing. (x, y) = bottom center of the base.
 */
export const Laptop = ({ x, y, s = 1, glow = 1 }: { x: number; y: number; s?: number; glow?: number }) => {
	const f = useCurrentFrame();
	const pulse = 0.8 + 0.2 * sin(f, 30);
	return (
		<Overlay>
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<ellipse cx={0} cy={-120} rx={190 * pulse} ry={120 * pulse} fill="#7FDCD6" opacity={0.28 * glow} />
				<rect x={-130} y={-200} width={260} height={170} rx={16} fill="#2B2238" stroke={INK} strokeWidth={8} />
				<rect x={-114} y={-186} width={228} height={142} rx={8} fill="#9ED8FF" />
				<rect x={-114} y={-100} width={228} height={56} fill="#5FBF4A" />
				<ellipse cx={0} cy={-86} rx={34} ry={10} fill="#C99A62" />
				<path d={`M-20 ${-88} Q-20 ${-112 - sin(f, 20) * 3} 0 ${-114 - sin(f, 20) * 3} Q20 ${-112 - sin(f, 20) * 3} 20 ${-88} Z`} fill="#E63946" stroke={INK} strokeWidth={4} />
				<rect x={-60} y={-176} width={120} height={20} rx={10} fill="rgba(15,18,28,0.75)" />
				<text x={0} y={-161} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={16} fill="#FFD43B">
					ROBUX
				</text>
				<path d="M-170 0 L170 0 L140 -34 L-140 -34 Z" fill="#C4CCD8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
				<rect x={-40} y={-24} width={80} height={10} rx={5} fill="#9AA6B8" />
			</g>
		</Overlay>
	);
};

/** Newspaper held in front of the chest (Ayah reading), page fluttering. (x, y) = center. */
export const Newspaper = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => {
	const f = useCurrentFrame();
	const flutter = sin(f, 36) * 4;
	return (
		<Overlay>
			<g transform={`translate(${x} ${y}) scale(${s}) skewY(${flutter * 0.3})`}>
				<rect x={-170} y={-120} width={170} height={240} fill="#F4F4F0" stroke={INK} strokeWidth={7} />
				<rect x={0} y={-120} width={170} height={240} fill="#ECECE6" stroke={INK} strokeWidth={7} transform={`skewY(${flutter})`} />
				<text x={-150} y={-74} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={38} fill={INK}>
					KORAN
				</text>
				{[0, 1, 2, 3].map((i) => (
					<rect key={i} x={-150} y={-50 + i * 34} width={130} height={12} rx={6} fill="#9AA6B8" />
				))}
				<rect x={20} y={-96} width={130} height={80} fill="#7CC7B8" stroke={INK} strokeWidth={4} transform={`skewY(${flutter})`} />
			</g>
		</Overlay>
	);
};

/**
 * Complete living room with all its ambient life. `children` = the characters
 * (drawn between the room and the sofa front / coffee table).
 */
export const HomeScene = ({ children, table = true, sofaY = 1080, tableY = 1640 }: { children?: ReactNode; table?: boolean; sofaY?: number; tableY?: number }) => (
	<>
		<HomeLivingRoom sofaY={sofaY} />
		<LivingRoomLife />
		{children}
		{table ? (
			<>
				<HomeForeground y={tableY} mugText="#1" />
				<MugSteam y={tableY} />
			</>
		) : null}
	</>
);

/* ---------------- Transition into the game ---------------- */

/**
 * "Entering Roblox": the frame starts covered by blue blocks that shrink away
 * from the center (screen layer, first ~16 frames of a Roblox cut).
 */
export const BlockWipe = ({ at = 0, life = 16, color = '#2865E8' }: { at?: number; life?: number; color?: string }) => {
	const f = useCurrentFrame() - at;
	if (f < 0 || f > life + 2) return null;
	const size = 120;
	const cols = Math.ceil(W / size);
	const rows = Math.ceil(1920 / size);
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
				{Array.from({ length: cols * rows }, (_, k) => {
					const c = k % cols;
					const r = Math.floor(k / cols);
					const cx = c * size + size / 2;
					const cy = r * size + size / 2;
					const d = Math.hypot(cx - 540, cy - 960) / 1100;
					const p = interpolate(f, [d * (life - 8), d * (life - 8) + 8], [1, 0], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
					if (p <= 0) return null;
					const s = size * p + 1;
					return <rect key={k} x={cx - s / 2} y={cy - s / 2} width={s} height={s} fill={(r + c) % 2 ? color : '#4C7BE8'} />;
				})}
			</svg>
		</AbsoluteFill>
	);
};

/** Camera keys that end diving into a point (lx, ly) of the world, e.g. the laptop screen. */
export const diveKeys = (lx: number, ly: number, startZoom = 1.0) => (len: number) => {
	const zEnd = 3.4;
	const hold = Math.max(1, len - 14);
	return [
		{ frame: 0, zoom: startZoom, x: 0, y: 0 },
		{ frame: hold, zoom: startZoom + 0.1, x: (lx - 540) * 0.1, y: (ly - 960) * 0.1 },
		{ frame: len, zoom: zEnd, x: (lx - 540) * zEnd, y: (ly - 960) * zEnd },
	];
};
