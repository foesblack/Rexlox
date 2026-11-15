import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT, OUTLINE, SCENE, UI } from '../master';

/**
 * EP006 sets: flat colors, one hard cel shadow, thick dark outline
 * (bible §3 / SCENE_STYLE.md). Drawn 400 px larger than the frame on every
 * side so camera zoom, pan and shake never show an edge.
 */
const PAD = 400;
const W = 1080;
const H = 1920;
const INK = OUTLINE.color;
const OW = OUTLINE.width;

export const SetSvg = ({ children }: { children: ReactNode }) => (
	<AbsoluteFill>
		<svg
			width={W + PAD * 2}
			height={H + PAD * 2}
			viewBox={`${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2}`}
			style={{ position: 'absolute', left: -PAD, top: -PAD }}
		>
			{children}
		</svg>
	</AbsoluteFill>
);

const Sky = ({ id, bottom = 1400 }: { id: string; bottom?: number }) => (
	<>
		<defs>
			<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={SCENE.sky.top} />
				<stop offset="1" stopColor={SCENE.sky.bottom} />
			</linearGradient>
		</defs>
		<rect x={-PAD} y={-PAD * 3} width={W + PAD * 2} height={bottom + PAD * 3} fill={`url(#${id})`} />
	</>
);

export const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path
			d="M-120 30 Q-130 -20 -80 -24 Q-70 -70 -20 -64 Q10 -100 60 -70 Q120 -80 120 -20 Q160 -10 140 30 Z"
			fill="#FFFFFF"
			stroke={INK}
			strokeWidth={OW}
			strokeLinejoin="round"
		/>
		<path d="M-110 24 H130" stroke="#DCEBFA" strokeWidth={12} strokeLinecap="round" />
	</g>
);

const Floor = ({ y, base, line, plank = 0 }: { y: number; base: string; line: string; plank?: number }) => (
	<>
		<rect x={-PAD} y={y} width={W + PAD * 2} height={H - y + PAD} fill={base} />
		{plank > 0
			? Array.from({ length: 8 }, (_, i) => (
					<line key={i} x1={-PAD} y1={y + 70 + i * plank} x2={W + PAD} y2={y + 70 + i * plank} stroke={line} strokeWidth={6} />
				))
			: null}
		<line x1={-PAD} y1={y} x2={W + PAD} y2={y} stroke={INK} strokeWidth={OW} />
	</>
);

/** Living room (hook shot). */
export const HomeSet = () => (
	<SetSvg>
		<rect x={-PAD} y={-PAD} width={W + PAD * 2} height={1300 + PAD} fill="#FFE3B3" />
		{Array.from({ length: 14 }, (_, i) => (
			<rect key={i} x={-PAD + i * 140} y={-PAD} width={60} height={1300 + PAD} fill="#FFD99B" />
		))}
		{/* Window with sky */}
		<rect x={90} y={260} width={380} height={460} rx={12} fill="#9ED8FF" stroke={INK} strokeWidth={OW} />
		<Cloud x={250} y={420} s={0.6} />
		<line x1={280} y1={262} x2={280} y2={718} stroke={INK} strokeWidth={OW} />
		<line x1={92} y1={490} x2={468} y2={490} stroke={INK} strokeWidth={OW} />
		<rect x={70} y={712} width={420} height={34} rx={8} fill="#E8A55A" stroke={INK} strokeWidth={OW} />
		{/* Picture frame */}
		<rect x={640} y={320} width={300} height={220} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
		<rect x={668} y={348} width={244} height={164} fill="#7CCB5B" stroke={INK} strokeWidth={5} />
		<path d="M668 512 L740 420 L800 480 L850 430 L912 512 Z" fill="#4EA83B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<Floor y={1300} base="#D9A066" line="#C48A50" plank={110} />
		<ellipse cx={540} cy={1560} rx={560} ry={120} fill="#E35D6A" stroke={INK} strokeWidth={OW} />
		<ellipse cx={540} cy={1560} rx={460} ry={84} fill="none" stroke="#F58C95" strokeWidth={10} />
	</SetSvg>
);

/** School building in Brookhaven-style town. */
export const SchoolExterior = ({ sign = 'SEKOLAH' }: { sign?: string }) => (
	<SetSvg>
		<Sky id="ep6-sky-school" bottom={1360} />
		<Cloud x={170} y={200} s={0.9} />
		<Cloud x={880} y={320} s={0.7} />
		<Cloud x={560} y={-120} s={0.8} />
		{/* Roof */}
		<path d="M40 660 L180 500 L900 500 L1040 660 Z" fill="#E8574A" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
		<path d="M40 660 L1040 660 L1010 625 L70 625 Z" fill="#BF3F34" />
		{/* Walls */}
		<rect x={80} y={660} width={920} height={700} fill="#FFF1D0" stroke={INK} strokeWidth={OW} />
		<rect x={900} y={664} width={96} height={692} fill="#F0DBAE" />
		{/* Windows */}
		{[0, 1].map((r) =>
			[0, 1, 2, 3].map((c) =>
				c === 1 || c === 2 ? null : (
					<g key={`${r}-${c}`}>
						<rect x={140 + c * 210} y={760 + r * 260} width={170} height={170} rx={10} fill="#8FD3FF" stroke={INK} strokeWidth={OW} />
						<line x1={225 + c * 210} y1={762 + r * 260} x2={225 + c * 210} y2={928 + r * 260} stroke={INK} strokeWidth={5} />
						<rect x={152 + c * 210} y={772 + r * 260} width={22} height={70} rx={8} fill="#D6F0FF" />
					</g>
				),
			),
		)}
		{/* Door */}
		<rect x={420} y={1040} width={240} height={320} rx={12} fill="#9C5B34" stroke={INK} strokeWidth={OW} />
		<line x1={540} y1={1044} x2={540} y2={1356} stroke={INK} strokeWidth={5} />
		<circle cx={515} cy={1210} r={9} fill="#F2C14E" stroke={INK} strokeWidth={4} />
		<circle cx={565} cy={1210} r={9} fill="#F2C14E" stroke={INK} strokeWidth={4} />
		{/* Sign */}
		<rect x={300} y={790} width={480} height={190} rx={22} fill="#2F4FC0" stroke={INK} strokeWidth={OW} />
		<rect x={300} y={940} width={480} height={40} rx={0} fill="#213A96" />
		<rect x={300} y={790} width={480} height={190} rx={22} fill="none" stroke={INK} strokeWidth={OW} />
		<text x={540} y={880} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={78} fill="#FFFFFF">
			{sign}
		</text>
		<text x={540} y={936} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={42} fill="#FFD43B">
			BROOKHAVEN
		</text>
		{/* Ground */}
		<rect x={-PAD} y={1360} width={W + PAD * 2} height={H - 1360 + PAD} fill="#7CCB5B" />
		<rect x={-PAD} y={1360} width={W + PAD * 2} height={40} fill="#62B046" />
		<line x1={-PAD} y1={1360} x2={W + PAD} y2={1360} stroke={INK} strokeWidth={OW} />
		<path d="M420 1360 L660 1360 L780 2400 L300 2400 Z" fill={SCENE.floor.base} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
	</SetSvg>
);

/** Classroom: wall, whiteboard (content slot), clock, wooden floor. */
export const Classroom = ({ board, clock = true }: { board?: ReactNode; clock?: boolean }) => (
	<SetSvg>
		<rect x={-PAD} y={-PAD} width={W + PAD * 2} height={1260 + PAD} fill="#CFEBD9" />
		<rect x={-PAD} y={1000} width={W + PAD * 2} height={260} fill="#A8D8BC" />
		<line x1={-PAD} y1={1000} x2={W + PAD} y2={1000} stroke={INK} strokeWidth={5} />
		{/* Whiteboard */}
		<rect x={110} y={290} width={860} height={500} rx={16} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
		<rect x={136} y={316} width={808} height={448} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<rect x={900} y={320} width={40} height={440} fill="#EEF2F6" />
		<rect x={160} y={790} width={760} height={26} rx={8} fill="#B07A50" stroke={INK} strokeWidth={5} />
		<g transform="translate(0 0)">{board}</g>
		{/* Clock */}
		{clock ? (
			<g transform="translate(940 170)">
				<circle r={72} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
				<line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={8} strokeLinecap="round" />
				<line x1={0} y1={0} x2={34} y2={12} stroke={INK} strokeWidth={8} strokeLinecap="round" />
				<circle r={8} fill="#E5384B" />
			</g>
		) : null}
		<Floor y={1260} base="#E9CFA0" line="#D4B47E" plank={120} />
	</SetSvg>
);

/** Classroom side wall with a big window to the schoolyard. */
export const WindowWall = ({ open = 0 }: { open?: number }) => (
	<SetSvg>
		<defs>
			<clipPath id="ep6-window-clip">
				<rect x={150} y={260} width={780} height={900} rx={14} />
			</clipPath>
		</defs>
		<rect x={-PAD} y={-PAD} width={W + PAD * 2} height={1260 + PAD} fill="#CFEBD9" />
		<g clipPath="url(#ep6-window-clip)">
			<Sky id="ep6-sky-window" bottom={1000} />
			<Cloud x={360} y={420} s={0.8} />
			<rect x={100} y={1000} width={900} height={200} fill="#7CCB5B" />
			<circle cx={780} cy={930} r={110} fill="#4EA83B" stroke={INK} strokeWidth={OW} />
			<rect x={765} y={980} width={30} height={60} fill="#8A5A3A" stroke={INK} strokeWidth={5} />
		</g>
		<rect x={150} y={260} width={780} height={900} rx={14} fill="none" stroke={INK} strokeWidth={OW} />
		{/* Two sashes slide open */}
		<rect x={150 - open * 300} y={260} width={390} height={900} fill="#BFE6FF" opacity={0.35} stroke={INK} strokeWidth={10} />
		<rect x={540 + open * 300} y={260} width={390} height={900} fill="#BFE6FF" opacity={0.35} stroke={INK} strokeWidth={10} />
		<rect x={120} y={1150} width={840} height={40} rx={8} fill="#B07A50" stroke={INK} strokeWidth={OW} />
		<Floor y={1260} base="#E9CFA0" line="#D4B47E" plank={120} />
	</SetSvg>
);

/** Row of school desks in the foreground (hides the legs of sitting students). */
export const Desks = ({ xs, y = 1380, w = 300 }: { xs: number[]; y?: number; w?: number }) => (
	<SetSvg>
		{xs.map((x) => (
			<g key={x}>
				<rect x={x - w / 2} y={y} width={w} height={46} rx={8} fill="#C98A4B" stroke={INK} strokeWidth={OW} />
				<rect x={x - w / 2 + 10} y={y + 30} width={w - 20} height={16} fill="#A86D3E" />
				<rect x={x - w / 2 + 14} y={y + 44} width={w - 28} height={260} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
				<rect x={x + w / 2 - 50} y={y + 50} width={22} height={250} fill="#6E4529" />
			</g>
		))}
	</SetSvg>
);
