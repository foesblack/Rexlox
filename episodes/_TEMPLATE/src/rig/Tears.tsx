import type { ReactElement } from 'react';
import { useCurrentFrame } from 'remotion';
import { INK } from '../master';
import { CoinIcon } from '../props/Effects';

/**
 * EP011 tear system (reusable): tears forming, falling, crying loop, intense
 * crying, tear → Robux transformation, coin pop, coins flying to the wallet
 * or falling to the floor. Fully deterministic (frame-based, hashed "random").
 *
 * Origins come from the master face: the lower lid of each eye (face units
 * x 272 / 385, y ≈ 266), rotated with the head around the neck pivot
 * (330, 350) and moved with the body, torso and head offsets of the CURRENT
 * pose at the frame the drop was born — so tears always leave the eyes, even
 * when the head tilts, the body bounces or the character breathes.
 */

export type TearMode = 'form' | 'drip' | 'stream' | 'flood';

export type TearOptions = {
	mode: TearMode;
	/** First frame (cut-relative) tears appear. */
	at?: number;
	/** Last frame a new drop may be born. */
	until?: number;
	/** Tears turn into Robux coins mid-air. */
	robux?: boolean;
	/** What the coins do after the transformation. */
	coin?: 'fly' | 'fall';
	/** Floor (frame px) where falling coins/drops vanish. */
	floorY?: number;
	/** Where flying coins go (frame px), e.g. the wallet counter. */
	target?: { x: number; y: number };
};

/** Eye origins (frame px) for a given cut-relative frame. Provided by the Actor. */
export type EyeSpots = (frame: number) => { left: { x: number; y: number }; right: { x: number; y: number }; unit: number };

/** Face-unit eye spots and the neck pivot of the master rig. */
export const EYE_SPOTS = { left: { x: 272, y: 266 }, right: { x: 385, y: 266 }, pivot: { x: 330, y: 350 } };

/** Rotate a face-unit point around the neck pivot by deg (SVG clockwise). */
export const rotateAroundNeck = (p: { x: number; y: number }, deg: number) => {
	const r = (deg * Math.PI) / 180;
	const dx = p.x - EYE_SPOTS.pivot.x;
	const dy = p.y - EYE_SPOTS.pivot.y;
	return { x: EYE_SPOTS.pivot.x + dx * Math.cos(r) - dy * Math.sin(r), y: EYE_SPOTS.pivot.y + dx * Math.sin(r) + dy * Math.cos(r) };
};

/** Deterministic 0..1 hash. */
const hash = (a: number, b = 0) => {
	const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return v - Math.floor(v);
};

const PERIOD: Record<TearMode, number> = { form: 9999, drip: 22, stream: 6, flood: 2 };
const LIFE: Record<TearMode, number> = { form: 40, drip: 40, stream: 34, flood: 44 };

const Drop = ({ x, y, r, stretch = 1 }: { x: number; y: number; r: number; stretch?: number }) => (
	<path
		d={`M${x} ${y - r * 2.1 * stretch} Q${x + r * 1.3} ${y - r * 0.2} ${x} ${y + r} Q${x - r * 1.3} ${y - r * 0.2} ${x} ${y - r * 2.1 * stretch} Z`}
		fill="#7FD3F7"
		stroke={INK}
		strokeWidth={Math.max(3, r * 0.35)}
		strokeLinejoin="round"
	/>
);

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Draws all tears / coins for one character. Put it inside a full-frame SVG
 * (the Actor does this). Returns null outside the active window.
 */
export const TearLayer = ({ opts, eyes }: { opts: TearOptions; eyes: EyeSpots }) => {
	const frame = useCurrentFrame();
	const { mode, at = 0, until = 99999, robux = false, coin = 'fly', floorY = 2000, target = { x: 540, y: 300 } } = opts;
	if (frame < at) return null;
	const period = PERIOD[mode];
	const life = LIFE[mode];
	const items: ReactElement[] = [];
	const unitNow = eyes(frame).unit;

	// "form": a bead wells up under each eye, then drips once (the hook / the first tear).
	if (mode === 'form') {
		const f = frame - at;
		const e = eyes(frame);
		const grow = Math.min(1, f / 18);
		for (const side of ['left', 'right'] as const) {
			if (side === 'right' && f < 6) continue;
			const g = side === 'right' ? Math.min(1, (f - 6) / 18) : grow;
			if (f < 22 || (side === 'right' && f < 28)) {
				items.push(<Drop key={`form-${side}`} x={e[side].x} y={e[side].y + 6 * unitNow} r={(4 + 9 * g) * unitNow} stretch={0.6 + 0.4 * g} />);
			}
		}
	}

	const first = mode === 'form' ? at + 22 : at;
	const step = mode === 'form' ? 6 : period;
	const lastBirth = mode === 'form' ? at + 28 : Math.min(until, frame);
	for (let born = first, k = 0; born <= lastBirth; born += step, k++) {
		const a = frame - born;
		if (a < 0 || a > life) continue;
		const side: 'left' | 'right' = mode === 'flood' ? (k % 2 ? 'right' : 'left') : k % 2 ? 'right' : 'left';
		const sgn = side === 'left' ? -1 : 1;
		const o = eyes(born)[side];
		const u = eyes(born).unit;
		const h1 = hash(born, k);
		const h2 = hash(k, born + 7);
		// Trajectory
		let x: number;
		let y: number;
		if (mode === 'flood') {
			const vx = sgn * (7 + h1 * 9) * u;
			const vy = -(5 + h2 * 6) * u;
			x = o.x + vx * a;
			y = o.y + vy * a + 0.7 * u * a * a;
		} else {
			x = o.x + sgn * (0.4 + h1 * 0.6) * a * u;
			y = o.y + (2 + 0.45 * a * a) * u;
		}
		const tT = mode === 'flood' ? 5 : 9; // frames until the tear becomes a coin
		if (!robux || a < tT) {
			if (y < floorY) items.push(<Drop key={`d-${born}-${k}`} x={x} y={y} r={(mode === 'flood' ? 10 : 8 + h1 * 3) * u} stretch={1 + Math.min(0.6, a * 0.04)} />);
			continue;
		}
		// Tear → Robux: pop + sparkle at the transform point, then fly or fall.
		const ac = a - tT;
		const pop = ac < 4 ? 1.35 - 0.35 * (ac / 4) : 1;
		let cx = x;
		let cy = y;
		let alpha = 1;
		if (coin === 'fly') {
			const tx = mode === 'flood' ? x : x;
			const ty = y;
			const p = ease(Math.min(1, ac / 16));
			cx = tx + (target.x - tx) * p;
			cy = ty + (target.y - ty) * p - Math.sin(p * Math.PI) * 120 * u;
			alpha = ac > 16 ? 0 : 1;
		} else if (cy > floorY) {
			alpha = 0;
		}
		if (alpha <= 0) continue;
		if (ac < 6) {
			items.push(<circle key={`s-${born}-${k}`} cx={x} cy={y} r={(14 + ac * 8) * u} fill="none" stroke="#FFF3A6" strokeWidth={6 * (1 - ac / 6) + 1} />);
		}
		items.push(
			<g key={`c-${born}-${k}`} transform={`translate(${cx} ${cy}) scale(${pop})`}>
				<CoinIcon x={0} y={0} r={(mode === 'flood' ? 20 : 22) * u} spin={Math.cos((frame + k) / 3)} />
			</g>,
		);
	}
	return <g>{items}</g>;
};

/**
 * A pile / flood of Robux coins rising from the floor. `level` = height of the
 * pile above `floorY` in px (animate it to make the house fill up). Light
 * weight: one mound path + ~70 surface coins + a few rolling ones.
 */
export const CoinFlood = ({ level, floorY = 1700, seed = 1, wave = 1 }: { level: number; floorY?: number; seed?: number; wave?: number }) => {
	const frame = useCurrentFrame();
	if (level <= 2) return null;
	const top = floorY - level;
	const W = 1600;
	const x0 = -260;
	const surf = (x: number) => top + Math.sin((x + frame * 2 * wave) / 90 + seed) * 14 + Math.sin(x / 37 + seed * 3) * 8;
	let d = `M${x0} ${floorY + 600} L${x0} ${surf(x0)}`;
	for (let x = x0; x <= x0 + W; x += 40) d += ` L${x} ${surf(x)}`;
	d += ` L${x0 + W} ${floorY + 600} Z`;
	const coins: ReactElement[] = [];
	for (let i = 0; i < 70; i++) {
		const x = x0 + ((i * 23 + hash(i, seed) * 23) % 70) * (W / 70) + hash(seed, i) * 10;
		const depth = hash(i + 3, seed) * Math.min(level, 260);
		const y = surf(x) + depth + 6;
		if (y > floorY + 40) continue;
		coins.push(<CoinIcon key={i} x={x} y={y} r={22 + hash(i, 9) * 8} spin={0.4 + 0.6 * Math.abs(Math.cos(i + frame / 30))} />);
	}
	return (
		<g>
			<path d={d} fill="#F2B705" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			<path d={d} fill="#FFD43B" opacity={0.5} transform="translate(0 18)" />
			{coins}
		</g>
	);
};
