import { useCurrentFrame } from 'remotion';
import { Cloud, FONT, INK, OW, PAD, SetSvg, Sky, UI } from '../master';
import { SwayTree } from './Ambient';

/**
 * EP009 locations — real world in the REXLOX cartoon R6 style (the brief:
 * no Roblox map). Same SVG system, outline tokens, flat colors and one-step
 * shade as the master sets. Everything is alive (SCENE_STYLE.md §0.14):
 * clouds drift, trees sway, signs blink, the flag waves.
 * Drawn PAD px beyond the frame so camera moves never show an edge.
 */
const W = 1080;
const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);

export type TimeOfDay = 'pagi' | 'sore';

/** Sky tint over the master sky: warm late afternoon ("sore") or plain morning ("pagi"). */
const SkyTint = ({ time, bottom }: { time: TimeOfDay; bottom: number }) =>
	time === 'sore' ? <rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={bottom + PAD * 3} fill="#FFB36B" opacity={0.28} /> : null;

const House = ({ x, y, w, h, wall, roof }: { x: number; y: number; w: number; h: number; wall: string; roof: string }) => (
	<g>
		<rect x={x} y={y - h} width={w} height={h} fill={wall} stroke={INK} strokeWidth={OW} />
		<path d={`M${x - 20} ${y - h} L${x + w / 2} ${y - h - 90} L${x + w + 20} ${y - h} Z`} fill={roof} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
		<rect x={x + 24} y={y - h + 40} width={56} height={56} fill="#BFE6F7" stroke={INK} strokeWidth={5} />
		<rect x={x + w - 80} y={y - h + 40} width={56} height={56} fill="#BFE6F7" stroke={INK} strokeWidth={5} />
	</g>
);

/** Street lamp (light pulses softly in the evening). */
const Lamp = ({ x, y, on }: { x: number; y: number; on: boolean }) => {
	const f = useCurrentFrame();
	return (
		<g transform={`translate(${x} ${y})`}>
			<rect x={-8} y={-420} width={16} height={420} fill="#4C5566" stroke={INK} strokeWidth={5} />
			<rect x={-40} y={-460} width={80} height={46} rx={14} fill="#4C5566" stroke={INK} strokeWidth={5} />
			{on ? <ellipse cx={0} cy={-400} rx={70} ry={40} fill="#FFE066" opacity={0.25 + 0.1 * sin(f, 40)} /> : null}
			<rect x={-26} y={-420} width={52} height={14} rx={6} fill={on ? '#FFE066' : '#DCE3EC'} />
		</g>
	);
};

/**
 * Real-world street: sidewalk, houses, trees, lamps. Sidewalk front edge =
 * `ground` (characters stand on it). `time` tints the sky.
 */
export const Street = ({ ground = 1380, time = 'sore' }: { ground?: number; time?: TimeOfDay }) => {
	const f = useCurrentFrame();
	const drift = (x0: number, speed: number) => ((((x0 + f * speed) % 1900) + 1900) % 1900) - 450;
	return (
		<SetSvg>
			<Sky id={`ep9-street-sky-${time}`} bottom={ground - 300} />
			<SkyTint time={time} bottom={ground - 300} />
			{time === 'sore' ? <circle cx={860} cy={420} r={90} fill="#FFB347" stroke={INK} strokeWidth={6} opacity={0.9} /> : <circle cx={200} cy={250} r={80} fill="#FFE066" stroke={INK} strokeWidth={6} />}
			<Cloud x={drift(150, 0.5)} y={220} s={0.8} />
			<Cloud x={drift(900, 0.35)} y={120} s={0.65} />
			<Cloud x={drift(1450, 0.6)} y={320} s={0.55} />
			{/* Houses */}
			<House x={-360} y={ground - 260} w={300} h={360} wall="#FFD43B" roof="#D7343F" />
			<House x={-20} y={ground - 260} w={260} h={300} wall="#9ED8FF" roof="#2F4FC0" />
			<House x={830} y={ground - 260} w={280} h={330} wall="#FF8AC4" roof="#7A4B2E" />
			<House x={1150} y={ground - 260} w={300} h={380} wall="#8FD07A" roof="#2F7A3A" />
			<SwayTree x={300} y={ground - 260} s={0.9} />
			<SwayTree x={780} y={ground - 262} s={0.75} phase={1.4} />
			{/* Fence line behind the sidewalk */}
			<rect x={-PAD} y={ground - 300} width={W + PAD * 2} height={40} fill="#B07A50" stroke={INK} strokeWidth={5} />
			{/* Sidewalk + road */}
			<rect x={-PAD} y={ground - 260} width={W + PAD * 2} height={260} fill="#DCE3EC" stroke={INK} strokeWidth={OW} />
			{Array.from({ length: 12 }, (_, i) => (
				<line key={i} x1={-PAD + i * 180} y1={ground - 260} x2={-PAD + i * 180 - 40} y2={ground} stroke="#C4CCD8" strokeWidth={5} />
			))}
			<rect x={-PAD} y={ground} width={W + PAD * 2} height={40} fill="#9AA6B8" stroke={INK} strokeWidth={OW} />
			<rect x={-PAD} y={ground + 40} width={W + PAD * 2} height={2400} fill="#4C5566" />
			{Array.from({ length: 10 }, (_, i) => (
				<rect key={i} x={-PAD + i * 200} y={ground + 220} width={120} height={18} rx={9} fill="#FFFFFF" />
			))}
			<Lamp x={140} y={ground - 40} on={time === 'sore'} />
			<Lamp x={960} y={ground - 40} on={time === 'sore'} />
		</SetSvg>
	);
};

/* ---------------- The mysterious shop ---------------- */


/** Tiny "1 R$" price tag. */
export const PriceTag = ({ x, y, s = 1, rot = -8, text = '1 R$' }: { x: number; y: number; s?: number; rot?: number; text?: string }) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-46 -26 L34 -26 L54 0 L34 26 L-46 26 Z" fill="#5EEA6A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<circle cx={36} cy={0} r={6} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
		<text x={-6} y={11} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={30} fill={INK}>
			{text}
		</text>
	</g>
);

/** Display items (expensive stuff) drawn small: sneakers, watch, crown, TV, diamond, car toy. */
export const ShopItem = ({ kind, x, y, s = 1 }: { kind: 'sneakers' | 'watch' | 'crown' | 'tv' | 'diamond' | 'car' | 'gift'; x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{kind === 'sneakers' ? (
			<>
				<path d="M-70 0 L-70 -40 Q-40 -60 -10 -40 L40 -24 Q70 -18 70 0 Z" fill="#FFD43B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
				<rect x={-74} y={-6} width={148} height={16} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
				<path d="M-40 -42 L-10 -30 M-30 -50 L0 -36" stroke="#E63946" strokeWidth={6} strokeLinecap="round" />
			</>
		) : kind === 'watch' ? (
			<>
				<rect x={-16} y={-70} width={32} height={140} rx={10} fill="#B07A50" stroke={INK} strokeWidth={5} />
				<circle r={40} fill="#FFD43B" stroke={INK} strokeWidth={6} />
				<circle r={28} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
				<path d="M0 0 L0 -18 M0 0 L12 6" stroke={INK} strokeWidth={4} strokeLinecap="round" />
			</>
		) : kind === 'crown' ? (
			<path d="M-60 20 L-60 -30 L-30 0 L0 -50 L30 0 L60 -30 L60 20 Z" fill="#FFD43B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		) : kind === 'tv' ? (
			<>
				<rect x={-80} y={-60} width={160} height={110} rx={10} fill="#2B2238" stroke={INK} strokeWidth={6} />
				<rect x={-66} y={-48} width={132} height={86} rx={6} fill="#7FDCD6" />
				<rect x={-20} y={50} width={40} height={16} fill="#4C5566" stroke={INK} strokeWidth={4} />
			</>
		) : kind === 'diamond' ? (
			<path d="M-46 -20 L-24 -46 L24 -46 L46 -20 L0 40 Z" fill="#9ED8FF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		) : kind === 'car' ? (
			<>
				<path d="M-80 10 L-70 -20 L-30 -40 L30 -40 L60 -20 L80 10 Z" fill="#E63946" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
				<circle cx={-45} cy={14} r={16} fill="#2B2238" stroke={INK} strokeWidth={5} />
				<circle cx={45} cy={14} r={16} fill="#2B2238" stroke={INK} strokeWidth={5} />
			</>
		) : (
			<>
				<rect x={-60} y={-50} width={120} height={100} rx={10} fill="#E63946" stroke={INK} strokeWidth={6} />
				<rect x={-12} y={-50} width={24} height={100} fill="#FFD43B" stroke={INK} strokeWidth={4} />
				<path d="M0 -50 Q-40 -90 -30 -54 M0 -50 Q40 -90 30 -54" fill="none" stroke="#FFD43B" strokeWidth={10} strokeLinecap="round" />
			</>
		)}
	</g>
);

/** Sparkle star. */
const Twinkle = ({ x, y, r, t }: { x: number; y: number; r: number; t: number }) => {
	const s = r * (0.5 + 0.5 * Math.abs(Math.sin(t)));
	return <path d={`M${x} ${y - s} Q${x + s * 0.2} ${y - s * 0.2} ${x + s} ${y} Q${x + s * 0.2} ${y + s * 0.2} ${x} ${y + s} Q${x - s * 0.2} ${y + s * 0.2} ${x - s} ${y} Q${x - s * 0.2} ${y - s * 0.2} ${x} ${y - s} Z`} fill="#FFF3A6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
};

/**
 * The mysterious shop front on the street: purple facade, big blinking sign
 * "TOKO MISTERIUS", banner "SEMUA BARANG 1 ROBUX!", display window full of
 * expensive things with 1 R$ tags, door with a swinging BUKA sign.
 * Shop spans x 140..940; its floor = `ground` (the sidewalk).
 * `banner` 0..1 pops the banner in (hook / cue 5).
 */
export const ShopFront = ({ ground = 1380, time = 'sore', banner = 1 }: { ground?: number; time?: TimeOfDay; banner?: number }) => {
	const f = useCurrentFrame();
	const top = ground - 1000;
	const blink = (i: number) => (Math.floor(f / 6 + i) % 3 === 0 ? '#FFF3A6' : '#FFD43B');
	const b = Math.max(0, Math.min(1, banner));
	return (
		<>
			<Street ground={ground} time={time} />
			<SetSvg>
				{/* Mysterious glow */}
				<ellipse cx={540} cy={top + 500} rx={620 + sin(f, 50) * 20} ry={560} fill="#9A8DF0" opacity={0.22} />
				{/* Facade */}
				<rect x={140} y={top} width={800} height={1000 - 260} fill="#6E4BC9" stroke={INK} strokeWidth={OW} />
				<rect x={140} y={top} width={800} height={60} fill="#5638A8" />
				{/* Striped awning */}
				<g>
					{Array.from({ length: 8 }, (_, i) => (
						<path key={i} d={`M${140 + i * 100} ${top + 230} h100 v40 q-50 ${36 + sin(f, 60, i) * 4} -100 0 Z`} fill={i % 2 ? '#FFFFFF' : '#E63946'} stroke={INK} strokeWidth={5} />
					))}
				</g>
				{/* Sign with bulbs */}
				<rect x={180} y={top + 70} width={720} height={150} rx={24} fill="#2B2238" stroke={INK} strokeWidth={OW} />
				{Array.from({ length: 14 }, (_, i) => (
					<circle key={i} cx={210 + i * 51} cy={top + 86} r={9} fill={blink(i)} stroke={INK} strokeWidth={3} />
				))}
				{Array.from({ length: 14 }, (_, i) => (
					<circle key={`b${i}`} cx={210 + i * 51} cy={top + 204} r={9} fill={blink(i + 1)} stroke={INK} strokeWidth={3} />
				))}
				<text x={540} y={top + 172} textAnchor="middle" fontFamily='"Lilita One", "Fredoka", sans-serif' fontSize={82} fill="#FFD43B" stroke={INK} strokeWidth={10} paintOrder="stroke">
					TOKO MISTERIUS
				</text>
				{/* Display window */}
				<rect x={190} y={top + 320} width={470} height={380} rx={16} fill="#BFE6F7" stroke={INK} strokeWidth={OW} />
				<rect x={190} y={top + 560} width={470} height={18} fill="#B07A50" stroke={INK} strokeWidth={4} />
				<ShopItem kind="crown" x={290} y={top + 420} s={0.9} />
				<ShopItem kind="tv" x={500} y={top + 430} s={0.8} />
				<ShopItem kind="sneakers" x={300} y={top + 540} s={0.9} />
				<ShopItem kind="watch" x={520} y={top + 520} s={0.6} />
				<ShopItem kind="diamond" x={420} y={top + 650} s={0.8} />
				<ShopItem kind="car" x={580} y={top + 660} s={0.7} />
				<PriceTag x={340} y={top + 380} s={0.8} />
				<PriceTag x={600} y={top + 380} s={0.8} rot={6} />
				<PriceTag x={250} y={top + 620} s={0.8} rot={4} />
				<PriceTag x={500} y={top + 600} s={0.8} rot={-4} />
				<Twinkle x={230} y={top + 350} r={20} t={f / 7} />
				<Twinkle x={620} y={top + 470} r={18} t={f / 6 + 2} />
				<Twinkle x={460} y={top + 690} r={16} t={f / 8 + 4} />
				{/* Door + swinging BUKA sign */}
				<rect x={700} y={top + 330} width={200} height={410} rx={10} fill="#3F2A80" stroke={INK} strokeWidth={OW} />
				<rect x={724} y={top + 360} width={152} height={170} rx={8} fill="#BFE6F7" stroke={INK} strokeWidth={5} />
				<circle cx={870} cy={top + 560} r={12} fill="#FFD43B" stroke={INK} strokeWidth={4} />
				<g transform={`translate(800 ${top + 400}) rotate(${sin(f, 46) * 6})`}>
					<line x1={-30} y1={-30} x2={0} y2={-56} stroke={INK} strokeWidth={4} />
					<line x1={30} y1={-30} x2={0} y2={-56} stroke={INK} strokeWidth={4} />
					<rect x={-56} y={-30} width={112} height={50} rx={8} fill="#5EEA6A" stroke={INK} strokeWidth={5} />
					<text x={0} y={6} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={30} fill={INK}>
						BUKA
					</text>
				</g>
				{/* Banner: SEMUA BARANG 1 ROBUX! */}
				{b > 0 ? (
					<g transform={`translate(540 ${top + 280}) scale(${0.3 + 0.7 * b}) rotate(${-3 + sin(f, 30) * 1.2})`} opacity={Math.min(1, b * 2)}>
						<rect x={-380} y={-54} width={760} height={108} rx={20} fill="#E63946" stroke={INK} strokeWidth={OW} />
						<text x={0} y={22} textAnchor="middle" fontFamily='"Lilita One", "Fredoka", sans-serif' fontSize={66} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke">
							SEMUA BARANG 1 ROBUX!
						</text>
					</g>
				) : null}
			</SetSvg>
		</>
	);
};

/**
 * Inside the shop: purple walls, shelves full of things with 1 R$ tags, the
 * magic cash register on the counter (screen shows `screen`). Counter top y = 1300.
 */
export const ShopInterior = ({ screen = '1 R$', flash = 0 }: { screen?: string; flash?: number }) => {
	const f = useCurrentFrame();
	const kinds = ['crown', 'tv', 'diamond', 'watch', 'gift', 'sneakers'] as const;
	return (
		<SetSvg>
			<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={1300 + PAD * 3} fill="#7B5BD6" />
			{Array.from({ length: 14 }, (_, i) => (
				<rect key={i} x={-PAD + i * 140} y={-PAD * 3} width={70} height={1300 + PAD * 3} fill="#6E4BC9" />
			))}
			{/* Hanging lamps swinging */}
			{[200, 540, 880].map((x, i) => (
				<g key={x} transform={`translate(${x} -40) rotate(${sin(f, 70, i) * 3})`}>
					<line x1={0} y1={0} x2={0} y2={150} stroke={INK} strokeWidth={5} />
					<path d="M-60 210 L-34 150 L34 150 L60 210 Z" fill="#FFD43B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					<ellipse cx={0} cy={240} rx={110} ry={40} fill="#FFF3A6" opacity={0.25} />
				</g>
			))}
			{/* Shelves */}
			{[420, 720].map((sy, r) => (
				<g key={sy}>
					<rect x={-PAD + 40} y={sy} width={W + PAD * 2 - 80} height={24} fill="#B07A50" stroke={INK} strokeWidth={5} />
					{Array.from({ length: 6 }, (_, i) => (
						<g key={i}>
							<ShopItem kind={kinds[(i + r * 3) % kinds.length]} x={60 + i * 200} y={sy - 60} s={0.75} />
							<PriceTag x={110 + i * 200} y={sy - 110} s={0.6} rot={(i % 2 ? 1 : -1) * 8} />
						</g>
					))}
				</g>
			))}
			{/* Floor */}
			<rect x={-PAD} y={1300} width={W + PAD * 2} height={2400} fill="#3F2A80" />
			{Array.from({ length: 10 }, (_, i) => (
				<line key={i} x1={-PAD} y1={1360 + i * 110} x2={W + PAD} y2={1360 + i * 110} stroke="#5638A8" strokeWidth={6} />
			))}
			<line x1={-PAD} y1={1300} x2={W + PAD} y2={1300} stroke={INK} strokeWidth={OW} />
			{/* Counter + magic register */}
			<rect x={560} y={1060} width={560} height={260} rx={20} fill="#B07A50" stroke={INK} strokeWidth={OW} />
			<rect x={560} y={1060} width={560} height={30} fill="#D79A60" stroke={INK} strokeWidth={5} />
			<g transform="translate(830 1060)">
				<rect x={-130} y={-200} width={260} height={200} rx={18} fill="#2B2238" stroke={INK} strokeWidth={OW} />
				<rect x={-104} y={-176} width={208} height={100} rx={10} fill={flash > 0 ? '#FFF3A6' : '#7FDCD6'} stroke={INK} strokeWidth={5} />
				<text x={0} y={-108} textAnchor="middle" fontFamily='"Lilita One", "Fredoka", sans-serif' fontSize={52} fill={INK}>
					{screen}
				</text>
				{Array.from({ length: 6 }, (_, i) => (
					<rect key={i} x={-96 + (i % 3) * 66} y={-62 + Math.floor(i / 3) * 30} width={56} height={22} rx={6} fill={i === 5 ? '#5EEA6A' : '#DCE3EC'} stroke={INK} strokeWidth={3} />
				))}
				<text x={0} y={-212} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={34} fill="#FFD43B" stroke={INK} strokeWidth={6} paintOrder="stroke">
					KASIR AJAIB
				</text>
			</g>
		</SetSvg>
	);
};

/* ---------------- School ---------------- */

/**
 * School front yard: building with "SEKOLAH" sign, gate, waving flag, yard.
 * Yard front = `ground`. `sold` shows a "MILIK REXLOX" banner across the building (Day 4).
 */
export const SchoolFront = ({ ground = 1420, time = 'pagi', owned = false }: { ground?: number; time?: TimeOfDay; owned?: boolean }) => {
	const f = useCurrentFrame();
	const drift = (x0: number, speed: number) => ((((x0 + f * speed) % 1900) + 1900) % 1900) - 450;
	const base = ground - 300;
	return (
		<SetSvg>
			<Sky id={`ep9-school-sky-${time}`} bottom={base} />
			<SkyTint time={time} bottom={base} />
			<Cloud x={drift(200, 0.45)} y={180} s={0.8} />
			<Cloud x={drift(1000, 0.3)} y={90} s={0.6} />
			<SchoolBuilding x={540} y={base} s={1} owned={owned} />
			{/* Flag pole + waving flag */}
			<g transform={`translate(80 ${base})`}>
				<rect x={-8} y={-640} width={16} height={640} fill="#DCE3EC" stroke={INK} strokeWidth={5} />
				<path d={`M8 -630 Q60 ${-650 + sin(f, 24) * 14} 120 -630 Q170 ${-612 + sin(f, 24, 1) * 14} 200 -620 L200 -560 Q170 ${-552 + sin(f, 24, 1) * 14} 120 -570 Q60 ${-590 + sin(f, 24) * 14} 8 -570 Z`} fill="#E63946" stroke={INK} strokeWidth={5} />
				<path d={`M8 -600 Q60 ${-620 + sin(f, 24) * 14} 120 -600 Q170 ${-582 + sin(f, 24, 1) * 14} 200 -590 L200 -560 Q170 ${-552 + sin(f, 24, 1) * 14} 120 -570 Q60 ${-590 + sin(f, 24) * 14} 8 -570 Z`} fill="#FFFFFF" />
			</g>
			<SwayTree x={1040} y={base} s={1.0} phase={0.6} />
			{/* Yard */}
			<rect x={-PAD} y={base} width={W + PAD * 2} height={2400} fill="#D9C08A" stroke={INK} strokeWidth={OW} />
			{Array.from({ length: 9 }, (_, i) => (
				<line key={i} x1={-PAD} y1={base + 60 + i * 90} x2={W + PAD} y2={base + 60 + i * 90} stroke="#C9AE76" strokeWidth={5} />
			))}
			{/* Gate posts */}
			{[-60, 1140].map((gx) => (
				<rect key={gx} x={gx - 30} y={ground - 380} width={60} height={380} fill="#B07A50" stroke={INK} strokeWidth={OW} />
			))}
		</SetSvg>
	);
};

/** School building (bottom center = (x, y)), with optional SOLD-to-Rexlox banner. */
export const SchoolBuilding = ({ x, y, s = 1, owned = false }: { x: number; y: number; s?: number; owned?: boolean }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-430} y={-560} width={860} height={560} fill="#F6E3C0" stroke={INK} strokeWidth={OW} />
		<path d="M-470 -560 L0 -760 L470 -560 Z" fill="#D7343F" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
		<rect x={-150} y={-700} width={300} height={70} rx={14} fill="#2F4FC0" stroke={INK} strokeWidth={6} />
		<text x={0} y={-650} textAnchor="middle" fontFamily='"Lilita One", "Fredoka", sans-serif' fontSize={52} fill="#FFFFFF">
			SEKOLAH
		</text>
		{[-1, 1].flatMap((side) =>
			[0, 1].map((row) => [0, 1].map((col) => <rect key={`${side}${row}${col}`} x={side * (160 + col * 140) - 50} y={-500 + row * 200} width={100} height={110} fill="#BFE6F7" stroke={INK} strokeWidth={5} />)),
		)}
		<rect x={-80} y={-220} width={160} height={220} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
		<line x1={0} y1={-220} x2={0} y2={0} stroke={INK} strokeWidth={5} />
		{owned ? (
			<g transform="translate(0 -440) rotate(-4)">
				<rect x={-330} y={-46} width={660} height={92} rx={18} fill="#5EEA6A" stroke={INK} strokeWidth={OW} />
				<text x={0} y={18} textAnchor="middle" fontFamily='"Lilita One", "Fredoka", sans-serif' fontSize={54} fill={INK}>
					MILIK REXLOX!
				</text>
			</g>
		) : null}
	</g>
);

/* ---------------- Classroom life ---------------- */

/**
 * Life layer over the master <Classroom />: the clock's red second hand
 * sweeps, the plant sways a little, dust motes float in the light.
 */
export const ClassroomLife = () => {
	const f = useCurrentFrame();
	return (
		<SetSvg>
			<g transform="translate(940 170)">
				<line x1={0} y1={0} x2={0} y2={-58} stroke="#E5384B" strokeWidth={4} strokeLinecap="round" transform={`rotate(${f * 6})`} />
			</g>
			{Array.from({ length: 8 }, (_, i) => {
				const x = ((i * 137 + f * (0.4 + (i % 3) * 0.2)) % 1100) - 10;
				const y = 300 + ((i * 211) % 700) + sin(f, 60, i) * 20;
				return <circle key={i} cx={x} cy={y} r={4 + (i % 3)} fill="#FFFFFF" opacity={0.45} />;
			})}
		</SetSvg>
	);
};

/** Row of student desks (front view) that hides the seated students' legs. Desk tops at y. */
export const DeskRow = ({ y = 1400, xs = [180, 540, 900], w = 300 }: { y?: number; xs?: number[]; w?: number }) => (
	<SetSvg>
		{xs.map((x) => (
			<g key={x}>
				<rect x={x - w / 2} y={y} width={w} height={36} rx={10} fill="#C98A4B" stroke={INK} strokeWidth={OW} />
				<rect x={x - w / 2 + 16} y={y + 36} width={w - 32} height={190} fill="#A86D3E" stroke={INK} strokeWidth={OW} />
				<rect x={x - w / 2 + 30} y={y - 14} width={110} height={16} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
			</g>
		))}
	</SetSvg>
);
