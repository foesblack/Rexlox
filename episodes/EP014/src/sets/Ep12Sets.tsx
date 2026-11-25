import type { ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { Cloud, FONT, INK, OW, PAD, RobloxPlaza, SetSvg, UI } from '../master';
import { Bunting, Crowd, DriftClouds } from './Ambient';
import { Overlay } from '../props/Overlay';
import { DuckHat, VeggieCrate } from '../props/Ep12Props';

/**
 * EP012 sets. Everything keeps moving (SCENE_STYLE.md §0.14): drifting
 * clouds, bunting, swaying lamps, NPC crowds, flickering stars.
 * Frames are cut-relative.
 */

const W = 1080;
const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);
const LILITA = '"Lilita One", "Fredoka", "Arial Black", sans-serif';

/* ---------------- Roblox park (Day 1, Day 3) ---------------- */

/**
 * A tree that sways in the wind and shakes hard after `bumpAt` (Ibu walks
 * into it), with a few leaves falling. (x, y) = trunk base, frame px.
 */
export const BumpTree = ({ x, y, s = 1, bumpAt = -999 }: { x: number; y: number; s?: number; bumpAt?: number }) => {
	const f = useCurrentFrame();
	const since = f - bumpAt;
	const shake = since >= 0 ? Math.sin(since / 2.2) * 9 * Math.exp(-since / 14) : 0;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<g transform={`rotate(${sin(f, 80) * 2 + shake})`}>
				<rect x={-26} y={-230} width={52} height={230} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
				<rect x={4} y={-226} width={16} height={222} fill="#6E4428" />
				<circle cx={0} cy={-300} r={140} fill="#4EA83B" stroke={INK} strokeWidth={OW} />
				<circle cx={-96} cy={-220} r={86} fill="#4EA83B" stroke={INK} strokeWidth={OW} />
				<circle cx={96} cy={-220} r={86} fill="#4EA83B" stroke={INK} strokeWidth={OW} />
				<circle cx={-40} cy={-350} r={46} fill="#7ED36A" />
			</g>
			{since >= 0
				? [0, 1, 2, 3, 4].map((i) => {
						const t = since - i * 3;
						if (t < 0 || t > 40) return null;
						return (
							<ellipse
								key={i}
								cx={(i - 2) * 70 + Math.sin(t / 5 + i) * 30}
								cy={-300 + t * 7}
								rx={18}
								ry={10}
								fill="#5FBF4A"
								stroke={INK}
								strokeWidth={4}
								transform={`rotate(${t * 9} ${(i - 2) * 70} ${-300 + t * 7})`}
								opacity={1 - t / 40}
							/>
						);
					})
				: null}
		</g>
	);
};

/** The Roblox world: master plaza + drifting clouds + bunting + NPC crowd walking behind. */
export const RobloxWorld = ({ crowd = 6, seed = 1, mood = 'walk', children }: { crowd?: number; seed?: number; mood?: 'walk' | 'party' | 'stare'; children?: ReactNode }) => (
	<>
		<RobloxPlaza
			buildings={[
				{ label: 'TOKO TOPI', color: '#FF8A65', roof: '#D7343F' },
				{ label: 'OBBY', color: '#4C7BE8', roof: '#2F4FC0' },
				{ label: 'ARENA', color: '#FFD43B', roof: '#E0A800' },
			]}
		/>
		<DriftClouds y={180} count={3} speed={0.5} seed={seed} scale={0.6} />
		<Bunting y={560} sag={50} />
		{crowd > 0 ? <Crowd count={crowd} yMin={760} yMax={900} unit={0.32} seed={seed} mood={mood} tags={2} /> : null}
		{children}
	</>
);

/* ---------------- Day 2: hat shop ---------------- */

/**
 * Roblox hat shop: teal walls, shelves with hats (swinging lamps), a counter
 * at the right. Counter top y = 1180, floor line y = 1300.
 */
export const HatShop = ({ counter = true }: { counter?: boolean }) => {
	const f = useCurrentFrame();
	const hatColors = ['#E63946', '#2865E8', '#5EEA6A', '#FF8AC4', '#9B5DE5', '#FF8A2B'];
	return (
		<SetSvg>
			<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={1300 + PAD * 3} fill="#4FB7A8" />
			{Array.from({ length: 14 }, (_, i) => (
				<rect key={i} x={-PAD + i * 140} y={-PAD * 3} width={70} height={1300 + PAD * 3} fill="#45A698" />
			))}
			{/* Sign */}
			<g transform="translate(540 150)">
				<rect x={-280} y={-66} width={560} height={132} rx={26} fill="#FFD43B" stroke={INK} strokeWidth={OW} />
				<text y={30} textAnchor="middle" fontFamily={LILITA} fontSize={88} fill="#D7343F" stroke={INK} strokeWidth={6} paintOrder="stroke">
					TOKO TOPI
				</text>
			</g>
			{/* Hanging lamps */}
			{[160, 920].map((x, i) => (
				<g key={x} transform={`translate(${x} -40) rotate(${sin(f, 70, i) * 3})`}>
					<line x1={0} y1={0} x2={0} y2={140} stroke={INK} strokeWidth={5} />
					<path d="M-56 200 L-32 140 L32 140 L56 200 Z" fill="#FFD43B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					<ellipse cx={0} cy={230} rx={100} ry={36} fill="#FFF3A6" opacity={0.25} />
				</g>
			))}
			{/* Shelves of simple hats (caps and top hats) */}
			{[480, 760].map((sy, r) => (
				<g key={sy}>
					<rect x={-PAD + 40} y={sy} width={W + PAD * 2 - 80} height={24} fill="#B07A50" stroke={INK} strokeWidth={5} />
					{Array.from({ length: 6 }, (_, i) => {
						const hx = 70 + i * 190;
						const c = hatColors[(i + r * 2) % hatColors.length];
						return (i + r) % 2 ? (
							<g key={i} transform={`translate(${hx} ${sy})`}>
								<rect x={-44} y={-90} width={88} height={84} rx={6} fill={c} stroke={INK} strokeWidth={6} />
								<rect x={-70} y={-12} width={140} height={14} rx={7} fill={c} stroke={INK} strokeWidth={6} />
							</g>
						) : (
							<g key={i} transform={`translate(${hx} ${sy})`}>
								<path d="M-56 0 Q-56 -76 0 -76 Q56 -76 56 0 Z" fill={c} stroke={INK} strokeWidth={6} />
								<path d="M30 -4 L98 -4 Q98 6 30 6 Z" fill={c} stroke={INK} strokeWidth={6} />
							</g>
						);
					})}
				</g>
			))}
			{/* Floor */}
			<rect x={-PAD} y={1300} width={W + PAD * 2} height={2400} fill="#2F7F75" />
			{Array.from({ length: 10 }, (_, i) => (
				<line key={i} x1={-PAD} y1={1360 + i * 110} x2={W + PAD} y2={1360 + i * 110} stroke="#3C9187" strokeWidth={6} />
			))}
			<line x1={-PAD} y1={1300} x2={W + PAD} y2={1300} stroke={INK} strokeWidth={OW} />
			{counter ? (
				<>
					<rect x={600} y={1180} width={720} height={280} rx={20} fill="#B07A50" stroke={INK} strokeWidth={OW} />
					<rect x={600} y={1180} width={720} height={30} fill="#D79A60" stroke={INK} strokeWidth={5} />
				</>
			) : null}
		</SetSvg>
	);
};

/** Shop counter drawn in front of the shopkeeper (top y = 1180). */
export const ShopCounter = () => (
	<SetSvg>
		<rect x={620} y={1180} width={720} height={300} rx={20} fill="#B07A50" stroke={INK} strokeWidth={OW} />
		<rect x={620} y={1180} width={720} height={30} fill="#D79A60" stroke={INK} strokeWidth={5} />
		<rect x={660} y={1250} width={300} height={120} rx={14} fill="#8A5A3A" />
		<text x={810} y={1330} textAnchor="middle" fontFamily={LILITA} fontSize={60} fill="#FFD43B">
			KASIR
		</text>
	</SetSvg>
);

/** The duck hat on its display stand (glowing a bit). (x, y) = stand bottom. */
export const DuckDisplay = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => {
	const f = useCurrentFrame();
	return (
		<Overlay>
			<g transform={`translate(${x} ${y}) scale(${s})`}>
				<ellipse cx={0} cy={-200} rx={210} ry={150} fill="#FFF3A6" opacity={0.3 + sin(f, 30) * 0.08} />
				<rect x={-26} y={-120} width={52} height={120} fill="#DCE3EC" stroke={INK} strokeWidth={7} />
				<rect x={-110} y={-140} width={220} height={30} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
				<g transform={`translate(0 ${-140 + sin(f, 40) * 6})`}>
					<DuckHat s={0.9} t={f} />
				</g>
			</g>
		</Overlay>
	);
};

/* ---------------- Day 4: Roblox house interior ---------------- */

/**
 * Wooden Roblox house: plank walls, a window with drifting clouds, crates
 * and a ticking clock. Floor line y = `floorY`. The carpet is drawn by the shot.
 */
export const RobloxHouse = ({ floorY = 1300 }: { floorY?: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			<SetSvg>
				<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={floorY + PAD * 3} fill="#D9A066" />
				{Array.from({ length: 20 }, (_, i) => (
					<line key={i} x1={-PAD} y1={-PAD + i * 100} x2={W + PAD} y2={-PAD + i * 100} stroke="#C08850" strokeWidth={6} />
				))}
				{/* Window */}
				<rect x={640} y={260} width={320} height={300} fill="#9ED8FF" stroke={INK} strokeWidth={OW} />
				<g clipPath="url(#ep12-house-window)">
					<Cloud x={640 + ((f * 0.8) % 480) - 80} y={360} s={0.45} />
					<Cloud x={640 + ((f * 0.5 + 240) % 480) - 80} y={470} s={0.35} />
				</g>
				<defs>
					<clipPath id="ep12-house-window">
						<rect x={640} y={260} width={320} height={300} />
					</clipPath>
				</defs>
				<line x1={800} y1={260} x2={800} y2={560} stroke={INK} strokeWidth={OW} />
				<line x1={640} y1={410} x2={960} y2={410} stroke={INK} strokeWidth={OW} />
				{/* Clock */}
				<g transform="translate(240 380)">
					<circle r={64} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
					<line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={8} strokeLinecap="round" transform="rotate(50)" />
					<line x1={0} y1={0} x2={0} y2={-48} stroke="#E63946" strokeWidth={5} strokeLinecap="round" transform={`rotate(${f * 6})`} />
					<circle r={7} fill={INK} />
				</g>
				{/* Crates (searched, lids open) */}
				{[
					[60, floorY - 10, 1],
					[200, floorY - 10, 0.8],
					[120, floorY - 150, 0.7],
				].map(([cx, cy, s], i) => (
					<g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
						<rect x={-90} y={-160} width={180} height={160} fill="#B07A50" stroke={INK} strokeWidth={OW} />
						<path d="M-90 -160 L90 0 M90 -160 L-90 0" stroke="#8A5A3A" strokeWidth={8} />
						<rect x={-96} y={-196} width={192} height={30} fill="#C98A4B" stroke={INK} strokeWidth={6} transform={`rotate(${-18 + i * 9} -96 -166)`} />
					</g>
				))}
				{/* Floor */}
				<rect x={-PAD} y={floorY} width={W + PAD * 2} height={2400} fill="#A8714A" />
				{Array.from({ length: 12 }, (_, i) => (
					<line key={i} x1={-PAD} y1={floorY + 70 + i * 90} x2={W + PAD} y2={floorY + 70 + i * 90} stroke="#8A5A3A" strokeWidth={6} />
				))}
				<line x1={-PAD} y1={floorY} x2={W + PAD} y2={floorY} stroke={INK} strokeWidth={OW} />
			</SetSvg>
		</>
	);
};

/* ---------------- Ending: night ---------------- */

/** Night over the real home (draw after the set, before the characters): dark-blue tint + lamp glow. */
export const NightTint = ({ glowX = 540, glowY = 700 }: { glowX?: number; glowY?: number }) => {
	const f = useCurrentFrame();
	return (
		<Overlay>
			<defs>
				<radialGradient id="ep12-lamp" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#FFE7A0" stopOpacity={0.35} />
					<stop offset="1" stopColor="#FFE7A0" stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect x={-400} y={-400} width={1880} height={2720} fill="#1B2350" opacity={0.42} />
			<ellipse cx={glowX} cy={glowY} rx={620 + sin(f, 50) * 10} ry={700} fill="url(#ep12-lamp)" />
		</Overlay>
	);
};

/** Night sky in the master living-room window (moon + twinkling stars). */
export const NightWindow = () => {
	const f = useCurrentFrame();
	return (
		<Overlay>
			<rect x={642} y={152} width={356} height={318} fill="#141A3C" />
			<circle cx={900} cy={230} r={44} fill="#FFF3C4" stroke={INK} strokeWidth={6} />
			<circle cx={920} cy={216} r={36} fill="#141A3C" />
			{[
				[690, 200],
				[760, 300],
				[700, 420],
				[860, 400],
				[960, 330],
			].map(([x, y], i) => (
				<circle key={i} cx={x} cy={y} r={5 + Math.max(0, sin(f + i * 9, 30)) * 4} fill="#FFFFFF" />
			))}
			<line x1={820} y1={152} x2={820} y2={470} stroke={INK} strokeWidth={OW} />
			<line x1={642} y1={360} x2={998} y2={360} stroke={INK} strokeWidth={OW} />
			<rect x={642} y={152} width={356} height={318} fill="none" stroke={INK} strokeWidth={OW} />
		</Overlay>
	);
};

/* ---------------- Punchline: traditional market ---------------- */

/** Traditional market stall (pasar): striped awning, vegetable crates, hanging price signs. Counter top y = 1260. */
export const MarketStall = () => {
	const f = useCurrentFrame();
	return (
		<>
			<SetSvg>
				<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={1500 + PAD * 3} fill="#FCE3B0" />
				<rect x={-PAD} y={1500} width={W + PAD * 2} height={2400} fill="#B9A58A" />
				<line x1={-PAD} y1={1500} x2={W + PAD} y2={1500} stroke={INK} strokeWidth={OW} />
				{/* Awning (swaying scallops) */}
				<rect x={-PAD} y={180} width={W + PAD * 2} height={140} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
				{Array.from({ length: 12 }, (_, i) => (
					<rect key={i} x={-PAD + i * 160} y={180} width={80} height={140} fill="#2FA84F" />
				))}
				{Array.from({ length: 12 }, (_, i) => {
					const x = -PAD + i * 160;
					const dy = sin(f, 40, i) * 4;
					return <path key={`s${i}`} d={`M${x} 320 Q${x + 40} ${380 + dy} ${x + 80} 320 Q${x + 120} ${380 - dy} ${x + 160} 320`} fill="#FFFFFF" stroke={INK} strokeWidth={6} />;
				})}
				<rect x={-PAD} y={180} width={W + PAD * 2} height={140} fill="none" stroke={INK} strokeWidth={OW} />
				<g transform="translate(540 250)">
					<rect x={-200} y={-50} width={400} height={100} rx={20} fill="#FFD43B" stroke={INK} strokeWidth={6} />
					<text y={28} textAnchor="middle" fontFamily={LILITA} fontSize={70} fill="#D7343F">
						PASAR
					</text>
				</g>
				{/* Counter */}
				<rect x={-PAD} y={1260} width={W + PAD * 2} height={260} fill="#C98A4B" stroke={INK} strokeWidth={OW} />
				<rect x={-PAD} y={1260} width={W + PAD * 2} height={28} fill="#E0A86A" stroke={INK} strokeWidth={5} />
			</SetSvg>
			<Overlay>
				<g transform="translate(200 1270)">
					<VeggieCrate kind="cabbage" />
				</g>
				<g transform="translate(540 1270)">
					<VeggieCrate kind="carrot" />
				</g>
				<g transform="translate(880 1270)">
					<VeggieCrate kind="tomato" />
				</g>
				{/* Hanging price sign */}
				<g transform={`translate(860 470) rotate(${sin(f, 50) * 4})`}>
					<line x1={0} y1={-90} x2={0} y2={-40} stroke={INK} strokeWidth={5} />
					<rect x={-120} y={-40} width={240} height={90} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
					<text y={22} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={50} fill={INK}>
						Rp10.000
					</text>
				</g>
			</Overlay>
		</>
	);
};

/* ---------------- Transition ---------------- */

/**
 * Blue blocks growing from the center until they cover the frame (the reverse
 * of BlockWipe): end of a home cut, the next Roblox cut starts with BlockWipe.
 * Screen layer. Fully covered at `at + life`.
 */
export const BlockCover = ({ at = 0, life = 8, color = '#2865E8' }: { at?: number; life?: number; color?: string }) => {
	const f = useCurrentFrame() - at;
	if (f < 0) return null;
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
					const p = interpolate(f, [d * life * 0.5, d * life * 0.5 + life * 0.5], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
					if (p <= 0) return null;
					const s = size * p + 1;
					return <rect key={k} x={cx - s / 2} y={cy - s / 2} width={s} height={s} fill={(r + c) % 2 ? color : '#4C7BE8'} />;
				})}
			</svg>
		</AbsoluteFill>
	);
};
