import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';

/**
 * EP012 props ("Bagaimana Jika IBU Kamu Ikut Main ROBLOX?!"). All flat SVG with
 * the REXLOX thick outline, drawn in code (no AI images, no 3D). Unless noted,
 * (x, y) is the visual center and the props live inside an <Overlay> (frame px).
 */

const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);
const LILITA = '"Lilita One", "Fredoka", "Arial Black", sans-serif';
const GOLD = '#FFC93C';
const GOLD_SHADE = '#E09A12';
const GOLD_LIGHT = '#FFF0A8';

/* ---------------- Golden key (the Day 1 → Day 4 mission) ---------------- */

/** Golden key, drawn upright with the bow on top. (0, 0) = center of the bit/shaft. */
export const GoldenKey = ({ s = 1, glow = 0, t = 0 }: { s?: number; glow?: number; t?: number }) => (
	<g transform={`scale(${s})`}>
		{glow > 0 ? <circle cx={0} cy={-40} r={130 + sin(t, 24) * 10} fill="#FFF3A6" opacity={0.45 * glow} /> : null}
		{/* Bow */}
		<circle cx={0} cy={-90} r={48} fill={GOLD} stroke={INK} strokeWidth={9} />
		<circle cx={0} cy={-90} r={20} fill="#7A5A10" stroke={INK} strokeWidth={6} />
		<path d="M-30 -118 Q-8 -132 18 -126" fill="none" stroke={GOLD_LIGHT} strokeWidth={8} strokeLinecap="round" />
		{/* Shaft */}
		<rect x={-13} y={-46} width={26} height={150} rx={8} fill={GOLD} stroke={INK} strokeWidth={9} />
		<rect x={4} y={-40} width={6} height={136} fill={GOLD_SHADE} />
		{/* Bit */}
		<path d="M13 54 H48 V74 H30 V88 H48 V104 H13 Z" fill={GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
	</g>
);

/**
 * Quest panel (screen layer, Roblox game style): "MISI" + a key silhouette with
 * a big "?" — the goal of the story without revealing where the key is.
 */
export const KeyQuest = ({ at = 0, x = 540, y = 360 }: { at?: number; x?: number; y?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 11, mass: 0.6 } });
	return (
		<g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * pop})`} opacity={Math.min(1, f / 4)}>
			<rect x={-330} y={-120} width={660} height={240} rx={34} fill="rgba(15,18,28,0.85)" stroke={INK} strokeWidth={8} />
			<rect x={-330} y={-120} width={660} height={62} rx={30} fill={GOLD} stroke={INK} strokeWidth={8} />
			<text x={0} y={-72} textAnchor="middle" fontFamily={LILITA} fontSize={46} fill={INK}>
				MISI REXLOX
			</text>
			<g transform={`translate(-210 30) rotate(${-20 + sin(f, 40) * 6})`}>
				<g opacity={0.35}>
					<GoldenKey s={0.55} />
				</g>
			</g>
			<text x={-210} y={70} textAnchor="middle" fontFamily={LILITA} fontSize={120} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">
				?
			</text>
			<text x={60} y={22} textAnchor="middle" fontFamily={LILITA} fontSize={58} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">
				CARI KUNCI
			</text>
			<text x={60} y={88} textAnchor="middle" fontFamily={LILITA} fontSize={64} fill={GOLD} stroke={INK} strokeWidth={8} paintOrder="stroke">
				EMAS!
			</text>
		</g>
	);
};

/** Twinkling sparkles around a point (golden glow, key reveal). */
export const Sparkles = ({ x, y, r = 220, count = 9, at = 0, color = '#FFF3A6' }: { x: number; y: number; r?: number; count?: number; at?: number; color?: string }) => {
	const frame = useCurrentFrame();
	const f = frame - at;
	if (f < 0) return null;
	return (
		<g>
			{Array.from({ length: count }, (_, i) => {
				const a = (i / count) * Math.PI * 2 + f / 60;
				const rr = r * (0.6 + 0.4 * ((i * 37) % 10) / 10);
				const tw = Math.max(0, sin(f + i * 7, 22));
				const sc = (0.4 + tw * 0.8) * Math.min(1, f / 8);
				return (
					<path
						key={i}
						transform={`translate(${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}) scale(${sc})`}
						d="M0 -34 Q6 -6 34 0 Q6 6 0 34 Q-6 6 -34 0 Q-6 -6 0 -34 Z"
						fill={color}
						stroke={INK}
						strokeWidth={5}
						strokeLinejoin="round"
					/>
				);
			})}
		</g>
	);
};

/* ---------------- Day 1: keyboard key ---------------- */

/** Keyboard keycap "W" with an arrow (screen helper). `pressed` 0..1 pushes it down. */
export const KeyCap = ({ x, y, label = 'W', pressed = 0, s = 1, at = 0 }: { x: number; y: number; label?: string; pressed?: number; s?: number; at?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 9, mass: 0.5 } });
	const d = pressed * 16;
	return (
		<g transform={`translate(${x} ${y}) scale(${s * pop})`}>
			<rect x={-110} y={-90} width={220} height={200} rx={32} fill="#9AA6B8" stroke={INK} strokeWidth={9} />
			<rect x={-110} y={-110 + d} width={220} height={190} rx={32} fill="#F4F6FA" stroke={INK} strokeWidth={9} />
			<text x={0} y={30 + d} textAnchor="middle" fontFamily={LILITA} fontSize={140} fill={INK}>
				{label}
			</text>
			{/* "forward" arrow */}
			<g transform={`translate(0 ${-200 - Math.abs(sin(f, 24)) * 20})`}>
				<path d="M0 -60 L56 0 L22 0 L22 50 L-22 50 L-22 0 L-56 0 Z" fill="#5EEA6A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			</g>
		</g>
	);
};

/* ---------------- Day 2: duck hat shop ---------------- */

/** Yellow duck hat (Roblox-style accessory). (0, 0) = bottom center (sits on a head). */
export const DuckHat = ({ s = 1, t = 0 }: { s?: number; t?: number }) => {
	const bob = sin(t, 30) * 3;
	return (
		<g transform={`scale(${s})`}>
			{/* Body */}
			<ellipse cx={0} cy={-46} rx={120} ry={56} fill="#FFD43B" stroke={INK} strokeWidth={9} />
			<path d="M-118 -50 Q-160 -90 -132 -112 Q-110 -80 -96 -76" fill="#FFD43B" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			<path d="M-60 -40 Q-10 -10 50 -44" fill="none" stroke="#E0A800" strokeWidth={8} strokeLinecap="round" />
			{/* Head */}
			<g transform={`translate(70 ${-118 + bob})`}>
				<circle r={52} fill="#FFD43B" stroke={INK} strokeWidth={9} />
				<circle cx={14} cy={-10} r={9} fill={INK} />
				<circle cx={17} cy={-13} r={3} fill="#FFFFFF" />
				<path d="M40 4 Q92 0 96 16 Q70 30 38 22 Z" fill="#FF8A2B" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			</g>
		</g>
	);
};

/** Price tag on a string. `text` e.g. "1.000 R$". (x, y) = tag center. */
export const BigPriceTag = ({ x, y, text, s = 1, rot = -6, color = '#FFF6C9', ink = INK }: { x: number; y: number; text: string; s?: number; rot?: number; color?: string; ink?: string }) => {
	const w = 70 + text.length * 40;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			<path d={`M${-w / 2} -60 H${w / 2 - 40} L${w / 2} 0 L${w / 2 - 40} 60 H${-w / 2} Z`} fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			<circle cx={w / 2 - 44} cy={0} r={10} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
			<text x={-20} y={22} textAnchor="middle" fontFamily={LILITA} fontSize={62} fill={ink}>
				{text}
			</text>
		</g>
	);
};

/**
 * PriceSwap: "1.000 R$" gets crossed out at `at`, then "200 R$" pops in green
 * underneath (the fictional bargain — not a real Marketplace feature).
 */
export const PriceSwap = ({ x, y, at, from = '1.000 R$', to = '200 R$', s = 1 }: { x: number; y: number; at: number; from?: string; to?: string; s?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	const strike = interpolate(f, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const pop = f >= 6 ? spring({ frame: f - 6, fps, config: { damping: 9, mass: 0.5 } }) : 0;
	const w = 70 + from.length * 40;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<g opacity={1 - 0.4 * strike}>
				<BigPriceTag x={0} y={0} text={from} />
				<line x1={-w / 2 + 10} y1={10} x2={-w / 2 + 10 + (w - 60) * strike} y2={-10} stroke="#E63946" strokeWidth={14} strokeLinecap="round" />
			</g>
			{pop > 0 ? (
				<g transform={`translate(0 150) scale(${pop})`}>
					<BigPriceTag x={0} y={0} text={to} rot={6} color="#5EEA6A" />
				</g>
			) : null}
		</g>
	);
};

/**
 * Roblox-style speech bubble above a character (in the world). Pops in at `at`.
 * `dots` = the silent "..." bubble with animated dots.
 */
export const ChatBubble = ({ x, y, text, at = 0, dots = false, size = 54, color = '#FFFFFF' }: { x: number; y: number; text?: string; at?: number; dots?: boolean; size?: number; color?: string }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 10, mass: 0.5 } });
	const label = dots ? '' : text ?? '';
	const w = dots ? 200 : Math.max(160, 60 + label.length * size * 0.56);
	const h = size + 56;
	return (
		<g transform={`translate(${x} ${y}) scale(${pop})`}>
			<rect x={-w / 2} y={-h - 26} width={w} height={h} rx={28} fill={color} stroke={INK} strokeWidth={7} />
			<path d="M-22 -30 L0 0 L22 -30 Z" fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<rect x={-26} y={-36} width={52} height={14} fill={color} />
			{dots
				? [0, 1, 2].map((i) => (
						<circle key={i} cx={-50 + i * 50} cy={-26 - h / 2 - Math.max(0, sin(f - i * 5, 24)) * 10} r={13} fill={INK} />
					))
				: (
						<text x={0} y={-26 - h / 2 + size * 0.36} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={size} fill={INK}>
							{label}
						</text>
					)}
		</g>
	);
};

/* ---------------- Day 3: sword ---------------- */

/** Roblox-style classic sword, horizontal, hilt on the left. (0, 0) = center. */
export const Sword = ({ s = 1, rot = 0 }: { s?: number; rot?: number }) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<path d="M-40 -16 H200 L240 0 L200 16 H-40 Z" fill="#DCE3EC" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		<line x1={-30} y1={0} x2={200} y2={0} stroke="#9AA6B8" strokeWidth={5} />
		<rect x={-58} y={-46} width={22} height={92} rx={8} fill={GOLD} stroke={INK} strokeWidth={7} />
		<rect x={-150} y={-13} width={94} height={26} rx={10} fill="#8A5A3A" stroke={INK} strokeWidth={7} />
		<circle cx={-160} cy={0} r={18} fill={GOLD} stroke={INK} strokeWidth={7} />
	</g>
);

/* ---------------- Day 4: carpet ---------------- */

/**
 * Patterned carpet on the floor (seen from the front, flat ellipse-ish rug).
 * `lift` 0..1 peels the right half up like Ibu lifting it; the golden key
 * underneath is revealed (`key`), with glow once lifted. (x, y) = rug center.
 */
export const Carpet = ({ x, y, w = 560, lift = 0, keyGlow = 0, t = 0 }: { x: number; y: number; w?: number; lift?: number; keyGlow?: number; t?: number }) => {
	const h = 120;
	const up = Math.max(0, Math.min(1, lift));
	return (
		<g transform={`translate(${x} ${y})`}>
			{/* Floor under the carpet, with the key */}
			{up > 0.05 ? (
				<g>
					<ellipse cx={w * 0.2} cy={0} rx={w * 0.26} ry={h * 0.42} fill="#9B6A3C" stroke={INK} strokeWidth={6} />
					<g transform={`translate(${w * 0.2} 8) rotate(-80) scale(${0.42 + keyGlow * 0.06})`}>
						<GoldenKey glow={keyGlow} t={t} />
					</g>
				</g>
			) : null}
			{/* Left half stays flat */}
			<path d={`M${-w / 2} ${-h / 2} H0 V${h / 2} H${-w / 2} Z`} fill="#C8364A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			<rect x={-w / 2 + 22} y={-h / 2 + 16} width={w / 2 - 22} height={h - 32} fill="none" stroke="#FFD43B" strokeWidth={8} />
			<path d={`M${-w / 4 - 30} 0 L${-w / 4} -30 L${-w / 4 + 30} 0 L${-w / 4} 30 Z`} fill="#FFD43B" stroke={INK} strokeWidth={5} />
			{/* Right half: peels up around x = 0 */}
			<g transform={`skewY(${-up * 32}) scale(${1 - up * 0.35} 1)`}>
				<path d={`M0 ${-h / 2} H${w / 2} V${h / 2} H0 Z`} fill={up > 0.5 ? '#8E2232' : '#C8364A'} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
				{up < 0.5 ? (
					<>
						<rect x={0} y={-h / 2 + 16} width={w / 2 - 22} height={h - 32} fill="none" stroke="#FFD43B" strokeWidth={8} />
						<path d={`M${w / 4 - 30} 0 L${w / 4} -30 L${w / 4 + 30} 0 L${w / 4} 30 Z`} fill="#FFD43B" stroke={INK} strokeWidth={5} />
					</>
				) : null}
				{/* Fringe */}
				{Array.from({ length: 6 }, (_, i) => (
					<line key={i} x1={w / 2} y1={-h / 2 + 12 + i * 19} x2={w / 2 + 22} y2={-h / 2 + 12 + i * 19} stroke="#FFD43B" strokeWidth={6} strokeLinecap="round" />
				))}
			</g>
			{Array.from({ length: 6 }, (_, i) => (
				<line key={i} x1={-w / 2} y1={-h / 2 + 12 + i * 19} x2={-w / 2 - 22} y2={-h / 2 + 12 + i * 19} stroke="#FFD43B" strokeWidth={6} strokeLinecap="round" />
			))}
		</g>
	);
};

/** Footprint step counter "1 · 2 · 3" (screen helper): step n lights up at frames[n]. */
export const StepCounter = ({ x, y, frames }: { x: number; y: number; frames: number[] }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	return (
		<g transform={`translate(${x} ${y})`}>
			{frames.map((at, i) => {
				const f = frame - at;
				const on = f >= 0;
				const pop = on ? spring({ frame: f, fps, config: { damping: 9, mass: 0.5 } }) : 0;
				return (
					<g key={i} transform={`translate(${(i - 1) * 190} 0) scale(${0.8 + 0.25 * pop})`}>
						<circle r={70} fill={on ? GOLD : 'rgba(15,18,28,0.55)'} stroke={INK} strokeWidth={8} />
						<text y={32} textAnchor="middle" fontFamily={LILITA} fontSize={96} fill={on ? INK : '#FFFFFF'}>
							{i + 1}
						</text>
					</g>
				);
			})}
		</g>
	);
};

/* ---------------- Ending: Ayah's work bag ---------------- */

/** Brown work briefcase. (0, 0) = handle top center (where the hand grips). */
export const Briefcase = ({ s = 1 }: { s?: number }) => (
	<g transform={`scale(${s})`}>
		<path d="M-34 0 V-6 Q-34 -26 -14 -26 H14 Q34 -26 34 -6 V0" fill="none" stroke={INK} strokeWidth={11} />
		<rect x={-110} y={0} width={220} height={150} rx={18} fill="#7A4B2E" stroke={INK} strokeWidth={9} />
		<rect x={-110} y={44} width={220} height={14} fill="#5E3720" />
		<rect x={-20} y={34} width={40} height={34} rx={6} fill={GOLD} stroke={INK} strokeWidth={6} />
		<rect x={-96} y={12} width={60} height={10} rx={5} fill="#A8714A" />
	</g>
);

/* ---------------- Ending: Domino Crown ---------------- */

/**
 * Domino Crown (Roblox limited hat, 2007 Domino Rally Building Contest prize:
 * a golden crown). Flat-vector stand-in drawn from the item description —
 * a golden crown whose band is a row of black/white domino tiles with pips,
 * sitting a little too tall (the "goofy" look). (0, 0) = bottom center.
 */
export const DominoCrown = ({ s = 1, t = 0, glow = 1 }: { s?: number; t?: number; glow?: number }) => {
	const pts = [-150, -75, 0, 75, 150];
	return (
		<g transform={`scale(${s})`}>
			{glow > 0 ? <ellipse cx={0} cy={-120} rx={260 + sin(t, 30) * 12} ry={190} fill="#FFF3A6" opacity={0.35 * glow} /> : null}
			{/* Golden crown body with five points */}
			<path
				d="M-180 0 L-180 -150 L-150 -230 L-112 -150 L-75 -260 L-38 -150 L0 -290 L38 -150 L75 -260 L112 -150 L150 -230 L180 -150 L180 0 Z"
				fill={GOLD}
				stroke={INK}
				strokeWidth={10}
				strokeLinejoin="round"
			/>
			<path d="M-150 -40 V-140 M-60 -40 V-160 M30 -40 V-160 M120 -40 V-140" stroke={GOLD_SHADE} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
			<path d="M-140 -168 L-150 -210 M-66 -170 L-75 -232" stroke={GOLD_LIGHT} strokeWidth={8} strokeLinecap="round" />
			{/* Point tips: white domino pips */}
			{pts.map((px, i) => {
				const tipY = [-230, -260, -290, -260, -230][i];
				return <circle key={px} cx={px} cy={tipY - 14} r={18} fill="#FFFFFF" stroke={INK} strokeWidth={7} />;
			})}
			{/* Domino band */}
			{Array.from({ length: 6 }, (_, i) => {
				const bx = -180 + i * 60;
				const pips = [[1], [0, 2], [0, 1, 2], [0, 2, 3, 5], [0, 1, 2, 3, 4], [0, 2, 3, 5, 1]][i];
				return (
					<g key={i} transform={`translate(${bx} -110)`}>
						<rect x={0} y={0} width={60} height={110} rx={8} fill={i % 2 ? '#FFFFFF' : '#181820'} stroke={INK} strokeWidth={7} />
						<line x1={6} y1={55} x2={54} y2={55} stroke={i % 2 ? INK : '#FFFFFF'} strokeWidth={4} />
						{pips.map((p) => (
							<circle key={p} cx={16 + (p % 3) * 14} cy={p < 3 ? 22 + (p % 2) * 6 : 80 + (p % 2) * 6} r={6} fill={i % 2 ? INK : '#FFFFFF'} />
						))}
					</g>
				);
			})}
			<rect x={-180} y={-118} width={360} height={14} fill={GOLD_SHADE} stroke={INK} strokeWidth={6} />
		</g>
	);
};

/** "RARE LIMITED" badge (green+gold like a collectible tag), wobbling. */
export const RareLimited = ({ x, y, at = 0, s = 1 }: { x: number; y: number; at?: number; s?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 9, mass: 0.5 } });
	return (
		<g transform={`translate(${x} ${y}) rotate(${-6 + sin(f, 30) * 2}) scale(${s * pop})`}>
			<rect x={-250} y={-62} width={500} height={124} rx={24} fill="#18A04E" stroke={INK} strokeWidth={9} />
			<rect x={-238} y={-50} width={476} height={22} rx={10} fill="#4CC774" />
			<text x={0} y={26} textAnchor="middle" fontFamily={LILITA} fontSize={72} fill={GOLD} stroke={INK} strokeWidth={9} paintOrder="stroke">
				RARE LIMITED
			</text>
		</g>
	);
};

/* ---------------- Punchline: market ---------------- */

/** Vegetable crate (cabbages, carrots or tomatoes). (0, 0) = crate bottom center. */
export const VeggieCrate = ({ kind, s = 1 }: { kind: 'cabbage' | 'carrot' | 'tomato'; s?: number }) => (
	<g transform={`scale(${s})`}>
		{kind === 'cabbage'
			? [-60, 0, 60].map((cx, i) => (
					<g key={i} transform={`translate(${cx} ${-118 - (i % 2) * 16})`}>
						<circle r={44} fill="#7ED36A" stroke={INK} strokeWidth={7} />
						<path d="M-26 -10 Q0 18 26 -10 M-18 -28 Q0 -6 18 -28" fill="none" stroke="#4EA83B" strokeWidth={6} />
					</g>
				))
			: kind === 'carrot'
				? [-70, -25, 20, 65].map((cx, i) => (
						<g key={i} transform={`translate(${cx} -110) rotate(${-20 + i * 12})`}>
							<path d="M-16 -40 L16 -40 L0 50 Z" fill="#FF8A2B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
							<path d="M-8 -40 L-16 -70 M0 -40 L0 -76 M8 -40 L16 -70" stroke="#4EA83B" strokeWidth={7} strokeLinecap="round" />
						</g>
					))
				: [-60, 0, 60, -30, 30].map((cx, i) => <circle key={i} cx={cx} cy={i < 3 ? -108 : -150} r={34} fill="#E63946" stroke={INK} strokeWidth={7} />)}
		<rect x={-110} y={-100} width={220} height={100} rx={8} fill="#C98A4B" stroke={INK} strokeWidth={8} />
		<line x1={-110} y1={-50} x2={110} y2={-50} stroke="#8A5A3A" strokeWidth={6} />
	</g>
);
