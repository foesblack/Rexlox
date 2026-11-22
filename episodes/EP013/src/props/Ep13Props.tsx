import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';

/**
 * EP013 props ("Bagaimana Jika KAMAR Kamu Berubah Jadi OBBY Roblox?!").
 * Flat SVG with the REXLOX outline, drawn in code. Everything animates from the
 * Remotion frame only (random() is seeded, so every render is identical).
 * Coordinates are frame px inside an <Overlay> unless noted.
 */

const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);
const LILITA = '"Lilita One", "Fredoka", "Arial Black", sans-serif';
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* ---------------- Lava ---------------- */

/**
 * Animated lava floor from `y` down: rolling wavy surface, crust plates
 * drifting, bubbles that swell and pop, embers rising and a warm glow above
 * the surface. `reveal` 0..1 grows the lava out of the floor from `cx`
 * (hook transition); 1 = full floor.
 */
export const LavaFloor = ({ y, reveal = 1, cx = 540, x0 = -420, x1 = 1500, glow = 1 }: { y: number; reveal?: number; cx?: number; x0?: number; x1?: number; glow?: number }) => {
	const f = useCurrentFrame();
	const r = clamp01(reveal);
	if (r <= 0) return null;
	const span = x1 - x0;
	const surf = (x: number) => y + sin(x + f * 2.2, 140) * 7 + sin(x - f * 1.4, 63, 1) * 4;
	const pts: string[] = [];
	for (let x = x0; x <= x1; x += 30) pts.push(`${x},${surf(x).toFixed(1)}`);
	const half = (span / 2) * r + 40;
	const id = `lava-clip-${Math.round(y)}-${Math.round(cx)}`;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFB01F" />
					<stop offset="0.25" stopColor="#FF6A1A" />
					<stop offset="1" stopColor="#C21E12" />
				</linearGradient>
				<linearGradient id={`${id}-glow`} x1="0" y1="1" x2="0" y2="0">
					<stop offset="0" stopColor="#FF8A2B" stopOpacity={0.55 * glow} />
					<stop offset="1" stopColor="#FF8A2B" stopOpacity={0} />
				</linearGradient>
				<clipPath id={id}>
					<rect x={cx - half} y={y - 400} width={half * 2} height={2400} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id})`}>
				{/* Warm glow on the room above the surface */}
				<rect x={x0} y={y - 330} width={span} height={330} fill={`url(#${id}-glow)`} />
				<path d={`M${x0},${y + 1600} L${pts.join(' L')} L${x1},${y + 1600} Z`} fill={`url(#${id}-g)`} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
				{/* Surface highlight band */}
				<path d={`M${pts.join(' L')}`} transform="translate(0 14)" fill="none" stroke="#FFE066" strokeWidth={10} strokeLinecap="round" opacity={0.75} />
				{/* Drifting darker crust plates */}
				{Array.from({ length: 9 }, (_, i) => {
					const px = x0 + ((random(`crust-x-${i}`) * span + f * (0.6 + random(`crust-v-${i}`) * 0.8)) % span);
					const py = y + 70 + random(`crust-y-${i}`) * 420;
					const w = 90 + random(`crust-w-${i}`) * 120;
					return <ellipse key={i} cx={px} cy={py} rx={w / 2} ry={18 + (py - y) * 0.03} fill="#A3180E" opacity={0.55} />;
				})}
				{/* Bubbles: swell then pop (deterministic cycle per bubble) */}
				{Array.from({ length: 12 }, (_, i) => {
					const period = 38 + Math.floor(random(`bub-p-${i}`) * 30);
					const t = ((f + Math.floor(random(`bub-o-${i}`) * period)) % period) / period;
					const bx = x0 + 60 + random(`bub-x-${i}`) * (span - 120);
					const by = surf(bx) + 6 + random(`bub-y-${i}`) * 260;
					const rr = (10 + random(`bub-r-${i}`) * 22) * (t < 0.85 ? t / 0.85 : 1);
					if (t >= 0.85) {
						const k = (t - 0.85) / 0.15;
						return <circle key={i} cx={bx} cy={by} r={rr * (1 + k)} fill="none" stroke="#FFE066" strokeWidth={6 * (1 - k)} opacity={1 - k} />;
					}
					return <circle key={i} cx={bx} cy={by} r={rr} fill="#FF9A2B" stroke="#7A1208" strokeWidth={4} />;
				})}
				{/* Embers rising */}
				{Array.from({ length: 14 }, (_, i) => {
					const period = 50 + Math.floor(random(`emb-p-${i}`) * 40);
					const t = ((f + Math.floor(random(`emb-o-${i}`) * period)) % period) / period;
					const ex = x0 + random(`emb-x-${i}`) * span + sin(f + i * 9, 40) * 12;
					const ey = y - t * 260;
					return <rect key={i} x={ex - 5} y={ey - 5} width={10} height={10} fill="#FFD43B" opacity={(1 - t) * 0.9} transform={`rotate(${f * 4 + i * 20} ${ex} ${ey})`} />;
				})}
			</g>
		</g>
	);
};

/** Lava droplets splashing up from (x, y) at local frame `at` (desk falling in, near miss). */
export const LavaSplash = ({ x, y, at, size = 1, count = 10 }: { x: number; y: number; at: number; size?: number; count?: number }) => {
	const f = useCurrentFrame() - at;
	if (f < 0 || f > 34) return null;
	return (
		<g>
			{Array.from({ length: count }, (_, i) => {
				const a = -Math.PI / 2 + (random(`spl-a-${i}`) - 0.5) * 2.2;
				const v = (14 + random(`spl-v-${i}`) * 16) * size;
				const px = x + Math.cos(a) * v * f;
				const py = y + Math.sin(a) * v * f + 0.9 * f * f;
				const rr = (10 + random(`spl-r-${i}`) * 12) * size * (1 - f / 40);
				return <circle key={i} cx={px} cy={py} r={Math.max(0, rr)} fill="#FF8A2B" stroke="#7A1208" strokeWidth={4} />;
			})}
		</g>
	);
};

/* ---------------- Platforms (top surface = y) ---------------- */

/** Bed seen from the front: mattress top at y, blanket, wooden frame and legs sinking into the lava. */
export const BedPlatform = ({ x0, x1, y, blanket = true }: { x0: number; x1: number; y: number; blanket?: boolean }) => (
	<g>
		<rect x={x0} y={y + 70} width={x1 - x0} height={160} fill="#B07A50" stroke={INK} strokeWidth={8} />
		{[x0 + 40, x1 - 80].map((lx) => (
			<rect key={lx} x={lx} y={y + 220} width={40} height={140} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
		))}
		<rect x={x0 - 10} y={y} width={x1 - x0 + 20} height={84} rx={26} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
		{blanket ? <rect x={x0 + (x1 - x0) * 0.35} y={y - 6} width={(x1 - x0) * 0.68} height={92} rx={26} fill="#FF8A65" stroke={INK} strokeWidth={8} /> : null}
	</g>
);

/** Wooden chair (front), seat top at y, centred on x. */
export const ChairPlatform = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-90} y={-230} width={180} height={150} rx={18} fill="#C98A4B" stroke={INK} strokeWidth={8} />
		<rect x={-60} y={-200} width={120} height={20} rx={8} fill="#D79A60" />
		{[-80, 60].map((lx) => (
			<rect key={lx} x={lx} y={-90} width={22} height={100} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
		))}
		<rect x={-110} y={0} width={220} height={40} rx={10} fill="#D79A60" stroke={INK} strokeWidth={8} />
		{[-96, 70].map((lx) => (
			<rect key={lx} x={lx} y={40} width={26} height={170} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
		))}
	</g>
);

/**
 * Study desk, top at y, centred on x (360 wide). `wobble` 0..1 shakes the legs
 * (it's giving way), `collapse` 0..1 breaks it: the left legs snap, the top
 * tilts and everything sinks into the lava (pieces stay one drawing — no parts
 * of the character are involved).
 */
export const StudyDesk = ({ x, y, wobble = 0, collapse = 0 }: { x: number; y: number; wobble?: number; collapse?: number }) => {
	const f = useCurrentFrame();
	const c = clamp01(collapse);
	const shake = wobble * sin(f, 7) * 3 * (1 - c);
	const tilt = -28 * c;
	const drop = 260 * c * c;
	return (
		<g transform={`translate(${x + shake} ${y + drop}) rotate(${tilt} -180 0)`} opacity={1 - Math.max(0, c - 0.85) / 0.15}>
			{/* Legs: left one snaps in two at c > 0.1 */}
			<g transform={`rotate(${c > 0.1 ? -35 * c : 0} -150 40)`}>
				<rect x={-166} y={30} width={30} height={c > 0.1 ? 90 : 190} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
			</g>
			{c > 0.1 ? <rect x={-176 - 60 * c} y={150 + 80 * c} width={30} height={90} fill="#8A5A3A" stroke={INK} strokeWidth={6} transform={`rotate(${70 * c} -160 190)`} /> : null}
			<rect x={136} y={30} width={30} height={190} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
			{/* Drawer block */}
			<rect x={40} y={30} width={110} height={120} fill="#B07A50" stroke={INK} strokeWidth={6} />
			<rect x={80} y={80} width={30} height={10} rx={5} fill={INK} />
			{/* Top + books + lamp */}
			<rect x={-190} y={0} width={380} height={36} rx={8} fill="#C98A4B" stroke={INK} strokeWidth={8} />
			<rect x={-150} y={-70} width={40} height={70} fill="#2865E8" stroke={INK} strokeWidth={5} />
			<rect x={-108} y={-60} width={36} height={60} fill="#E63946" stroke={INK} strokeWidth={5} />
			<rect x={-70} y={-54} width={34} height={54} fill="#5EEA6A" stroke={INK} strokeWidth={5} />
			<g transform="translate(120 0)">
				<rect x={-30} y={-12} width={60} height={12} fill="#4C5566" stroke={INK} strokeWidth={4} />
				<line x1={0} y1={-12} x2={-24} y2={-90} stroke={INK} strokeWidth={8} />
				<path d="M-60 -110 L-10 -110 L0 -80 L-70 -80 Z" fill="#FFD43B" stroke={INK} strokeWidth={5} />
			</g>
			{/* Crack line while it gives way */}
			{wobble > 0 && c < 0.1 ? <path d="M-150 34 l10 30 l-14 24 l12 30" fill="none" stroke={INK} strokeWidth={5} opacity={wobble} /> : null}
		</g>
	);
};

/** A sofa floating on the lava (moving platform), seat top at y, centred on x, rocking with `t`. */
export const MovingSofa = ({ x, y, t, color = '#7B6CD9', s = 1, rock = 1 }: { x: number; y: number; t: number; color?: string; s?: number; rock?: number }) => {
	const tilt = sin(t, 56) * 2.2 * rock;
	const bob = sin(t, 40) * 6 * rock;
	return (
		<g transform={`translate(${x} ${y + bob}) rotate(${tilt}) scale(${s})`}>
			<rect x={-200} y={-150} width={400} height={130} rx={36} fill={color} stroke={INK} strokeWidth={8} />
			<rect x={-180} y={-138} width={360} height={20} rx={10} fill="#FFFFFF" opacity={0.25} />
			<rect x={-230} y={-60} width={60} height={150} rx={24} fill={color} stroke={INK} strokeWidth={8} />
			<rect x={170} y={-60} width={60} height={150} rx={24} fill={color} stroke={INK} strokeWidth={8} />
			<rect x={-180} y={0} width={360} height={70} rx={20} fill={color} stroke={INK} strokeWidth={8} />
			<rect x={-176} y={44} width={352} height={22} fill="#000000" opacity={0.15} />
			{/* Lava ring where it floats */}
			<ellipse cx={0} cy={110} rx={250} ry={22} fill="#FFE066" opacity={0.55} />
		</g>
	);
};

/** Direction arrow over a moving platform (shows where the sofa slides before the jump). */
export const MoveArrow = ({ x, y, dir = 1, at = 0 }: { x: number; y: number; dir?: 1 | -1; at?: number }) => {
	const f = useCurrentFrame() - at;
	if (f < 0) return null;
	const o = Math.min(1, f / 6);
	const dx = sin(f, 24) * 12 * dir;
	return (
		<g transform={`translate(${x + dx} ${y}) scale(${dir} 1)`} opacity={o}>
			<path d="M-70 -24 H20 V-56 L80 0 L20 56 V24 H-70 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		</g>
	);
};

/* ---------------- Checkpoint ---------------- */

/** Obby checkpoint pad with a flag (green), pops up at `at`; `active` lights it. Base centre (x, y). */
export const CheckpointFlag = ({ x, y, at = 0, active = 0 }: { x: number; y: number; at?: number; active?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 10, mass: 0.5 } });
	const wave = sin(frame, 20) * 6;
	return (
		<g transform={`translate(${x} ${y}) scale(${pop})`}>
			{active > 0 ? <ellipse cx={0} cy={-120} rx={150 * (0.8 + 0.2 * active)} ry={170} fill="#5EEA6A" opacity={0.25 * active} /> : null}
			<ellipse cx={0} cy={0} rx={110} ry={26} fill={active > 0.5 ? '#5EEA6A' : '#9AA6B8'} stroke={INK} strokeWidth={7} />
			<rect x={-8} y={-260} width={16} height={260} fill="#DCE3EC" stroke={INK} strokeWidth={6} />
			<path d={`M8 -256 Q60 ${-250 + wave} 118 -236 Q60 ${-216 - wave} 8 -196 Z`} fill="#18A04E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M40 -232 l12 12 l24 -26" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
		</g>
	);
};

/* ---------------- Kitchen / ending ---------------- */

/** Dining table (front) with breakfast: toast, fried egg, glass of milk, steaming mug. Top at y, centred on x. */
export const DiningTable = ({ x, y, bite = 0 }: { x: number; y: number; bite?: number }) => {
	const f = useCurrentFrame();
	return (
		<g transform={`translate(${x} ${y})`}>
			{/* Plate with egg + toast (toast shrinks as Ayah eats) */}
			<ellipse cx={-120} cy={-10} rx={110} ry={26} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
			<ellipse cx={-150} cy={-20} rx={46} ry={16} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
			<circle cx={-150} cy={-22} r={13} fill="#FFC93C" />
			<rect x={-110} y={-44} width={70 * (1 - 0.5 * bite)} height={30} rx={8} fill="#D79A60" stroke={INK} strokeWidth={4} />
			{/* Glass of milk */}
			<rect x={40} y={-90} width={50} height={86} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
			{/* Mug + steam */}
			<rect x={120} y={-70} width={66} height={66} rx={10} fill="#E63946" stroke={INK} strokeWidth={5} />
			{[0, 1].map((i) => {
				const tt = ((f + i * 20) % 40) / 40;
				return <path key={i} d={`M${145 + i * 16} ${-80 - tt * 70} q10 -14 0 -28`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={(1 - tt) * 0.9} />;
			})}
			{/* Table top + front */}
			<rect x={-330} y={0} width={660} height={34} rx={10} fill="#C98A4B" stroke={INK} strokeWidth={8} />
			<rect x={-310} y={34} width={620} height={260} fill="#B07A50" stroke={INK} strokeWidth={8} />
			<rect x={-310} y={34} width={620} height={30} fill="#8A5A3A" />
		</g>
	);
};

/* ---------------- Shortcut reveal ---------------- */

/**
 * House floor plan seen from above (Ayah's explanation): the four inside rooms
 * full of lava (KAMAR → KORIDOR → RUANG TAMU → DAPUR is the Obby route), the safe
 * back yard behind the house, the low bedroom window and the back door. The
 * shortcut path (window → yard → back door → kitchen) draws itself over
 * `progress` 0..1 with a small runner on it; `obby` 0..1 shows the long route
 * Rexlox took (dashed red). Centred on (x, y).
 */
export const ShortcutMap = ({ x, y, progress, obby = 1, s = 1 }: { x: number; y: number; progress: number; obby?: number; s?: number }) => {
	const f = useCurrentFrame();
	const rooms = [
		{ label: 'KAMAR', x: -420, w: 200 },
		{ label: 'KORIDOR', x: -210, w: 200 },
		{ label: 'RUANG TAMU', x: 0, w: 220 },
		{ label: 'DAPUR', x: 230, w: 190 },
	];
	// Shortcut: kamar window (top wall) → yard → back door (top wall of dapur) → into dapur.
	const path: [number, number][] = [
		[-320, 40],
		[-320, -150],
		[-320, -250],
		[325, -250],
		[325, -150],
		[325, 40],
	];
	const segs = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
	const total = segs.reduce((a, b) => a + b, 0);
	let left = clamp01(progress) * total;
	const drawn: [number, number][] = [path[0]];
	for (let i = 0; i < segs.length && left > 0; i++) {
		const k = Math.min(1, left / segs[i]);
		const a = path[i];
		const b = path[i + 1];
		drawn.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
		left -= segs[i];
	}
	const tip = drawn[drawn.length - 1];
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{/* Back yard (safe grass) behind the house */}
			<rect x={-470} y={-330} width={940} height={150} rx={24} fill="#7ED36A" stroke={INK} strokeWidth={8} />
			{[-380, -160, 80, 300].map((tx) => (
				<circle key={tx} cx={tx} cy={-292} r={26} fill="#4EA83B" stroke={INK} strokeWidth={5} />
			))}
			<text x={0} y={-282} textAnchor="middle" fontFamily={LILITA} fontSize={44} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">
				HALAMAN BELAKANG (AMAN)
			</text>
			{/* House outline + rooms full of lava */}
			<rect x={-440} y={-170} width={880} height={330} rx={12} fill="#F6E3C0" stroke={INK} strokeWidth={10} />
			{rooms.map((r, i) => (
				<g key={r.label}>
					<rect x={r.x} y={-150} width={r.w} height={290} fill={i === 3 ? '#F4F1EA' : '#FF6A1A'} opacity={i === 3 ? 1 : 0.85 + 0.15 * sin(f + i * 10, 30)} stroke={INK} strokeWidth={5} />
					<text x={r.x + r.w / 2} y={120} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={30} fill={i === 3 ? INK : '#FFFFFF'} stroke={i === 3 ? 'none' : INK} strokeWidth={6} paintOrder="stroke">
						{r.label}
					</text>
				</g>
			))}
			{/* Window (kamar, back wall) and back door (dapur, back wall) */}
			<rect x={-370} y={-182} width={100} height={26} fill="#9ED8FF" stroke={INK} strokeWidth={6} />
			<text x={-320} y={-196} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={26} fill={INK}>
				JENDELA
			</text>
			<rect x={285} y={-184} width={80} height={30} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
			<text x={325} y={-196} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={26} fill={INK}>
				PINTU BELAKANG
			</text>
			{/* Rexlox's long Obby route (dashed red) */}
			<path d="M-320 40 L-110 40 L110 40 L325 40" fill="none" stroke="#C21E12" strokeWidth={10} strokeDasharray="22 16" strokeLinecap="round" opacity={0.85 * obby} />
			{/* Shortcut (green, drawing itself) */}
			<polyline points={drawn.map((p) => p.join(',')).join(' ')} fill="none" stroke="#18A04E" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
			<polyline points={drawn.map((p) => p.join(',')).join(' ')} fill="none" stroke="#5EEA6A" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
			{progress > 0 ? (
				<g transform={`translate(${tip[0]} ${tip[1] - 8})`}>
					<rect x={-18} y={-46} width={36} height={36} rx={6} fill="#F8D038" stroke={INK} strokeWidth={4} />
					<rect x={-20} y={-12} width={40} height={30} rx={6} fill="#2865E8" stroke={INK} strokeWidth={4} />
				</g>
			) : null}
		</g>
	);
};

/** "OBBY COMPLETE!" game banner with a burst of stars, slamming in at `at`. Screen layer (centre x, y). */
export const ObbyComplete = ({ at, x = 540, y = 520 }: { at: number; x?: number; y?: number }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const pop = spring({ frame: f, fps, config: { damping: 9, mass: 0.6, stiffness: 180 } });
	const sc = interpolate(pop, [0, 1], [2.2, 1]);
	return (
		<g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, f / 3)}>
			{Array.from({ length: 12 }, (_, i) => {
				const a = (i / 12) * Math.PI * 2 + f / 40;
				const rr = 330 + sin(f + i * 7, 20) * 20;
				return <path key={i} transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr * 0.55}) scale(0.7)`} d="M0 -26 L8 -8 L27 -6 L12 6 L17 25 L0 15 L-17 25 L-12 6 L-27 -6 L-8 -8 Z" fill="#FFD43B" stroke={INK} strokeWidth={5} />;
			})}
			<rect x={-400} y={-110} width={800} height={220} rx={40} fill="#18A04E" stroke={INK} strokeWidth={12} />
			<rect x={-380} y={-96} width={760} height={40} rx={20} fill="#4CC774" />
			<text x={0} y={-6} textAnchor="middle" fontFamily={LILITA} fontSize={110} fill="#FFD43B" stroke={INK} strokeWidth={14} paintOrder="stroke">
				OBBY
			</text>
			<text x={0} y={88} textAnchor="middle" fontFamily={LILITA} fontSize={92} fill="#FFFFFF" stroke={INK} strokeWidth={12} paintOrder="stroke">
				COMPLETE!
			</text>
		</g>
	);
};
