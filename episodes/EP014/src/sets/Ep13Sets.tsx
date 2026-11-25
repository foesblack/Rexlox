import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { Cloud, FONT, INK, OW, PAD, SetSvg, UI } from '../master';
import { Overlay } from '../props/Overlay';
import { BedPlatform, ChairPlatform, LavaFloor } from '../props/Ep13Props';

/**
 * EP013 house — ONE geography for the whole episode (brief §7):
 *   KAMAR (bed · chair · door, low back window to the yard)
 *   → KORIDOR (study desk) → RUANG TAMU (moving sofas) → DAPUR (safe floor,
 *   dining table, back door to the yard). Lava covers only the inside floors.
 * Floor / lava surface y = 1450 in every room; platform tops are listed in
 * PLATFORM so the jumps land exactly on them. Everything keeps moving
 * (clouds, curtains, lamp, clock, lava). Frames are cut-relative.
 */
const W = 1080;
const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);
const LILITA = '"Lilita One", "Fredoka", "Arial Black", sans-serif';

export const FLOOR = 1450;

/** Platform tops (feet y) and centres, shared by sets and shots. */
export const PLATFORM = {
	bed: { x: 190, y: 1190 },
	chair: { x: 640, y: 1262 },
	bedroomDoor: { x: 960, y: 1420 },
	corridorStart: { x: 120, y: 1420 },
	desk: { x: 540, y: 1224 },
	corridorEnd: { x: 950, y: 1420 },
	kitchen: { x: 940, y: 1400 },
	livingStart: { x: 40, y: 1420 },
} as const;

/** x where the safe kitchen floor starts in the living-room shots (Day 4). */
export const KITCHEN_X0 = 820;

/** A wooden threshold step sticking out of the lava (safe spot at a doorway). Top at y. */
export const DoorStep = ({ x0, x1, y }: { x0: number; x1: number; y: number }) => (
	<g>
		<rect x={x0} y={y} width={x1 - x0} height={80} rx={10} fill="#B07A50" stroke={INK} strokeWidth={OW} />
		<rect x={x0 + 10} y={y + 8} width={x1 - x0 - 20} height={14} rx={7} fill="#D79A60" />
	</g>
);

/* ---------------- KAMAR ---------------- */

/**
 * Rexlox's bedroom. `lava` 0..1 turns the floor into lava from the centre
 * (hook). The low window on the back wall is just decoration here — it only
 * becomes important at the punchline.
 */
export const LavaBedroom = ({ lava = 1, children, blanket = true }: { lava?: number; children?: ReactNode; blanket?: boolean }) => {
	const f = useCurrentFrame();
	return (
		<>
			<SetSvg>
				<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={FLOOR + PAD * 3} fill="#CFE3FF" />
				<rect x={-PAD} y={FLOOR - 260} width={W + PAD * 2} height={260} fill="#B4CDF2" />
				<rect x={-PAD} y={FLOOR - 276} width={W + PAD * 2} height={18} fill="#F4D49A" stroke={INK} strokeWidth={5} />
				{/* Low window (yard outside) */}
				<defs>
					<clipPath id="ep13-bed-window">
						<rect x={360} y={760} width={300} height={330} />
					</clipPath>
				</defs>
				<rect x={350} y={750} width={320} height={350} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
				<g clipPath="url(#ep13-bed-window)">
					<rect x={360} y={760} width={300} height={330} fill="#9ED8FF" />
					<Cloud x={360 + ((f * 0.7) % 420)} y={840} s={0.4} />
					<rect x={360} y={1010} width={300} height={80} fill="#7ED36A" />
				</g>
				<line x1={510} y1={760} x2={510} y2={1090} stroke={INK} strokeWidth={OW} />
				<path d={`M330 720 L410 720 Q${400 + sin(f, 70) * 8} 900 ${420 + sin(f, 70) * 10} 1110 L330 1110 Z`} fill="#2865E8" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
				<path d={`M610 720 L690 720 L690 1110 L${600 - sin(f, 70, 1) * 10} 1110 Q${620 - sin(f, 70, 1) * 8} 900 610 720 Z`} fill="#2865E8" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
				<rect x={320} y={708} width={380} height={18} rx={8} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
				{/* Poster */}
				<g transform="translate(150 520) rotate(-4)">
					<rect x={-100} y={-120} width={200} height={240} rx={10} fill="#2865E8" stroke={INK} strokeWidth={OW} />
					<text x={0} y={56} textAnchor="middle" fontFamily={LILITA} fontSize={160} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">
						R
					</text>
				</g>
				{/* Bedroom door (to the corridor) */}
				<rect x={860} y={830} width={220} height={FLOOR - 830} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
				<rect x={890} y={870} width={160} height={220} rx={8} fill="#A8714A" />
				<circle cx={890} cy={1160} r={14} fill="#FFD43B" stroke={INK} strokeWidth={5} />
				{/* Floor (before it turns into lava) */}
				<rect x={-PAD} y={FLOOR} width={W + PAD * 2} height={2400} fill="#D9A066" />
				{Array.from({ length: 10 }, (_, i) => (
					<line key={i} x1={-PAD + i * 190} y1={FLOOR} x2={-PAD + i * 190 - 80} y2={FLOOR + 600} stroke="#C08850" strokeWidth={5} />
				))}
				<line x1={-PAD} y1={FLOOR} x2={W + PAD} y2={FLOOR} stroke={INK} strokeWidth={OW} />
			</SetSvg>
			<Overlay>
				<BedPlatform x0={-60} x1={430} y={PLATFORM.bed.y} blanket={blanket} />
				<ChairPlatform x={PLATFORM.chair.x} y={PLATFORM.chair.y} />
				<DoorStep x0={850} x1={1120} y={PLATFORM.bedroomDoor.y} />
				<LavaFloor y={FLOOR} reveal={lava} cx={560} />
			</Overlay>
			{children}
		</>
	);
};

/* ---------------- KORIDOR ---------------- */

/** Corridor with the study corner: bookshelf, pictures, the bedroom doorway (left) and the living-room doorway (right). */
export const StudyCorridor = ({ children, desk }: { children?: ReactNode; desk?: ReactNode }) => {
	const f = useCurrentFrame();
	return (
		<>
			<SetSvg>
				<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={FLOOR + PAD * 3} fill="#F6E3C0" />
				<rect x={-PAD} y={FLOOR - 260} width={W + PAD * 2} height={260} fill="#E9CF9F" />
				<rect x={-PAD} y={FLOOR - 276} width={W + PAD * 2} height={18} fill="#F4D49A" stroke={INK} strokeWidth={5} />
				{/* Doorways */}
				<rect x={-PAD} y={830} width={PAD + 220} height={FLOOR - 830} fill="#CFE3FF" stroke={INK} strokeWidth={OW} />
				<rect x={880} y={830} width={PAD + 200} height={FLOOR - 830} fill="#FBE3B8" stroke={INK} strokeWidth={OW} />
				<g transform="translate(980 790)">
					<rect x={-130} y={-40} width={260} height={70} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
					<text y={10} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={34} fill={INK}>
						RUANG TAMU
					</text>
				</g>
				{/* Bookshelf */}
				<rect x={330} y={520} width={420} height={280} fill="#B07A50" stroke={INK} strokeWidth={OW} />
				{[600, 690].map((sy) => (
					<rect key={sy} x={340} y={sy} width={400} height={14} fill="#8A5A3A" />
				))}
				{Array.from({ length: 12 }, (_, i) => (
					<rect key={i} x={350 + (i % 6) * 64} y={i < 6 ? 540 : 628} width={44} height={58} fill={['#E63946', '#2865E8', '#5EEA6A', '#FFD43B', '#9A8DF0', '#FF8AC4'][i % 6]} stroke={INK} strokeWidth={3} />
				))}
				{/* Clock */}
				<g transform="translate(540 380)">
					<circle r={56} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
					<line x1={0} y1={0} x2={0} y2={-40} stroke="#E63946" strokeWidth={5} strokeLinecap="round" transform={`rotate(${f * 6})`} />
					<line x1={0} y1={0} x2={22} y2={0} stroke={INK} strokeWidth={7} strokeLinecap="round" />
				</g>
				<rect x={-PAD} y={FLOOR} width={W + PAD * 2} height={2400} fill="#C98A4B" />
			</SetSvg>
			<Overlay>
				{desk}
				<DoorStep x0={-200} x1={230} y={PLATFORM.corridorStart.y} />
				<DoorStep x0={840} x1={1260} y={PLATFORM.corridorEnd.y} />
				<LavaFloor y={FLOOR} />
			</Overlay>
			{children}
		</>
	);
};

/* ---------------- RUANG TAMU ---------------- */

/** Living-room walls (window with clouds, picture, lamp, TV) — the floor is lava. `kitchen` shows the safe kitchen floor at the right. */
export const LivingLava = ({ children, platforms, kitchen = false }: { children?: ReactNode; platforms?: ReactNode; kitchen?: boolean }) => {
	const f = useCurrentFrame();
	return (
		<>
			<SetSvg>
				<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={FLOOR + PAD * 3} fill="#FBE3B8" />
				<rect x={-PAD} y={FLOOR - 300} width={W + PAD * 2} height={300} fill="#F2CE8E" />
				<rect x={-PAD} y={FLOOR - 316} width={W + PAD * 2} height={18} fill="#F4D49A" stroke={INK} strokeWidth={5} />
				{/* Window */}
				<rect x={120} y={430} width={360} height={340} rx={10} fill="#9ED8FF" stroke={INK} strokeWidth={OW} />
				<defs>
					<clipPath id="ep13-living-window">
						<rect x={126} y={436} width={348} height={328} />
					</clipPath>
				</defs>
				<g clipPath="url(#ep13-living-window)">
					<Cloud x={80 + ((f * 0.6) % 480)} y={540} s={0.45} />
				</g>
				<line x1={300} y1={430} x2={300} y2={770} stroke={INK} strokeWidth={OW} />
				{/* Picture + lamp */}
				<rect x={600} y={480} width={200} height={150} rx={8} fill="#FFD43B" stroke={INK} strokeWidth={OW} />
				<path d="M620 610 L680 540 L730 590 L770 560 L780 610 Z" fill="#5EEA6A" stroke={INK} strokeWidth={4} />
				<g transform={`translate(920 300) rotate(${sin(f, 80) * 3})`}>
					<line x1={0} y1={-400} x2={0} y2={0} stroke={INK} strokeWidth={5} />
					<path d="M-70 60 L-40 0 L40 0 L70 60 Z" fill="#FF8A65" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
				</g>
				{/* Kitchen doorway at the right */}
				<rect x={kitchen ? KITCHEN_X0 : 1180} y={800} width={700} height={FLOOR - 800} fill="#FFF3D6" stroke={INK} strokeWidth={OW} />
				{kitchen ? (
					<g transform="translate(1000 760)">
						<rect x={-110} y={-40} width={220} height={70} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
						<text y={10} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={36} fill={INK}>
							DAPUR
						</text>
					</g>
				) : null}
				<rect x={-PAD} y={FLOOR} width={W + PAD * 2} height={2400} fill="#C98A4B" />
			</SetSvg>
			<Overlay>
				{kitchen ? <KitchenFloor x0={KITCHEN_X0} x1={1500} y={PLATFORM.kitchen.y} /> : null}
				<DoorStep x0={-300} x1={150} y={PLATFORM.livingStart.y} />
				{platforms}
				<LavaFloor y={FLOOR} x1={kitchen ? KITCHEN_X0 : 1500} />
			</Overlay>
			{children}
		</>
	);
};

/** The safe kitchen floor (checker tiles), top at y — the finish line of the Obby. */
export const KitchenFloor = ({ x0, x1, y }: { x0: number; x1: number; y: number }) => (
	<g>
		<rect x={x0} y={y} width={x1 - x0} height={700} fill="#F4F1EA" stroke={INK} strokeWidth={OW} />
		{Array.from({ length: Math.ceil((x1 - x0) / 90) * 7 }, (_, i) => {
			const c = i % Math.ceil((x1 - x0) / 90);
			const r = Math.floor(i / Math.ceil((x1 - x0) / 90));
			return (c + r) % 2 ? <rect key={i} x={x0 + c * 90} y={y + r * 90} width={90} height={90} fill="#DCE3EC" /> : null;
		})}
		<line x1={x0} y1={y} x2={x1} y2={y} stroke={INK} strokeWidth={OW} />
	</g>
);

/* ---------------- DAPUR ---------------- */

/**
 * Kitchen (safe, no lava): tiles, counter with a pan, fridge, window and the
 * back door to the yard (far right). Wide set: x −400…1480 so the camera can
 * pan from Rexlox (left) to Ayah at the dining table (right).
 */
export const Kitchen = ({ children }: { children?: ReactNode }) => {
	const f = useCurrentFrame();
	return (
		<>
			<SetSvg>
				<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={FLOOR + PAD * 3} fill="#FFF3D6" />
				{/* Tile band */}
				{Array.from({ length: 22 }, (_, i) =>
					[0, 1, 2].map((r) => <rect key={`${i}-${r}`} x={-PAD + i * 90} y={900 + r * 90} width={88} height={88} fill={(i + r) % 2 ? '#BFE6FF' : '#FFFFFF'} stroke="#9ED8FF" strokeWidth={2} />),
				)}
				{/* Counter + stove + pan with sizzle */}
				<rect x={-PAD} y={1150} width={PAD + 520} height={300} fill="#B07A50" stroke={INK} strokeWidth={OW} />
				<rect x={-PAD} y={1130} width={PAD + 540} height={30} fill="#DCE3EC" stroke={INK} strokeWidth={5} />
				<ellipse cx={300} cy={1120} rx={80} ry={18} fill="#2B2238" stroke={INK} strokeWidth={5} />
				<rect x={370} y={1110} width={110} height={16} rx={8} fill="#2B2238" />
				{[0, 1, 2].map((i) => {
					const tt = ((f + i * 12) % 36) / 36;
					return <path key={i} d={`M${270 + i * 30} ${1100 - tt * 80} q10 -12 0 -24`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={(1 - tt) * 0.8} />;
				})}
				{/* Window */}
				<rect x={-200} y={560} width={300} height={260} rx={10} fill="#9ED8FF" stroke={INK} strokeWidth={OW} />
				<line x1={-50} y1={560} x2={-50} y2={820} stroke={INK} strokeWidth={OW} />
				{/* Fridge */}
				<rect x={560} y={680} width={200} height={FLOOR - 680} rx={16} fill="#E9EEF5" stroke={INK} strokeWidth={OW} />
				<line x1={560} y1={900} x2={760} y2={900} stroke={INK} strokeWidth={6} />
				<rect x={730} y={740} width={12} height={110} rx={6} fill="#9AA6B8" />
				{/* Back door to the yard */}
				<rect x={1240} y={820} width={220} height={FLOOR - 820} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
				<rect x={1270} y={860} width={160} height={180} rx={8} fill="#9ED8FF" stroke={INK} strokeWidth={5} />
				<circle cx={1270} cy={1150} r={14} fill="#FFD43B" stroke={INK} strokeWidth={5} />
				{/* Wall clock */}
				<g transform="translate(980 520)">
					<circle r={56} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
					<line x1={0} y1={0} x2={0} y2={-40} stroke="#E63946" strokeWidth={5} strokeLinecap="round" transform={`rotate(${f * 6})`} />
				</g>
			</SetSvg>
			<Overlay>
				<KitchenFloor x0={-PAD} x1={W + PAD} y={FLOOR} />
			</Overlay>
			{children}
		</>
	);
};
