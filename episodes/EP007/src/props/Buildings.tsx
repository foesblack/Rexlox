import { interpolate, random } from 'remotion';
import { FONT, INK, OW, UI } from '../master';

/**
 * EP007 buildings, drawn in Roblox blocky style: flat colors, one hard cel
 * shadow on the right, dark outline (bible §3). All are drawn in FRAME
 * coordinates inside an SVG overlay: (x, y) = bottom center on the ground,
 * `s` = scale.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
/** Pop-in scale for a part that appears at progress t (overshoot then settle). */
const popScale = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 0.4 + 0.6 * t + Math.sin(Math.PI * t) * 0.15);

type HouseLook = {
	w: number;
	h: number;
	rows: number;
	wall: string;
	wallShade: string;
	roof: string;
	roofShade: string;
	trim: string;
	stories: 1 | 2;
};

const LOOKS: Record<'basic' | 'mansion', HouseLook> = {
	basic: { w: 440, h: 290, rows: 5, wall: '#F3D9A4', wallShade: '#DDBA7C', roof: '#D7343F', roofShade: '#A82230', trim: '#8A5A3A', stories: 1 },
	mansion: { w: 640, h: 440, rows: 7, wall: '#FFFFFF', wallShade: '#D5DCE6', roof: '#2F4FC0', roofShade: '#213A96', trim: '#F2C14E', stories: 2 },
};

/**
 * House that is built step by step and can collapse.
 * progress: 0 → 1 = foundation, wall rows (block by block), windows + door, roof.
 * collapse: 0 → 1 = roof drops, both wall halves lean out and fall, rubble.
 */
export const House = ({
	x,
	y,
	s = 1,
	progress = 1,
	collapse = 0,
	variant = 'basic',
}: {
	x: number;
	y: number;
	s?: number;
	progress?: number;
	collapse?: number;
	variant?: 'basic' | 'mansion';
}) => {
	const L = LOOKS[variant];
	const { w, h, rows } = L;
	const rowH = h / rows;
	const blocksPerRow = variant === 'mansion' ? 8 : 6;
	const blockW = w / blocksPerRow;
	const foundation = seg(progress, 0, 0.12);
	const details = seg(progress, 0.58, 0.72);
	const roofT = seg(progress, 0.72, 1);

	// Collapse
	const roofDrop = interpolate(collapse, [0, 0.35, 0.6], [0, h * 0.55, h * 0.9], { extrapolateRight: 'clamp' });
	const roofTilt = interpolate(collapse, [0, 0.6], [0, 16], { extrapolateRight: 'clamp' });
	const lean = interpolate(collapse, [0.15, 0.7], [0, 38], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const wallsGone = interpolate(collapse, [0.55, 0.85], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const rubble = seg(collapse, 0.5, 0.8);

	const wallRow = (i: number, side: 'l' | 'r') => {
		const rowStart = 0.12 + (0.46 * i) / rows;
		return Array.from({ length: blocksPerRow / 2 }, (_, j) => {
			const col = side === 'l' ? j : blocksPerRow / 2 + j;
			const t = seg(progress, rowStart + (0.46 / rows) * (col / blocksPerRow), rowStart + (0.46 / rows) * (col / blocksPerRow) + 0.05);
			if (t <= 0) return null;
			const bx = -w / 2 + col * blockW;
			const by = -(i + 1) * rowH;
			const sc = Math.max(0.01, popScale(t));
			const isShade = col >= blocksPerRow - 1;
			return (
				<g key={`${i}-${col}`} transform={`translate(${bx + blockW / 2} ${by + rowH / 2}) scale(${sc}) translate(${-blockW / 2} ${-rowH / 2})`}>
					<rect x={0} y={0} width={blockW} height={rowH} fill={isShade ? L.wallShade : L.wall} stroke={INK} strokeWidth={4} />
				</g>
			);
		});
	};

	const windows =
		L.stories === 1
			? [
					[-w * 0.3, -h * 0.62],
					[w * 0.3, -h * 0.62],
				]
			: [
					[-w * 0.32, -h * 0.78],
					[0, -h * 0.78],
					[w * 0.32, -h * 0.78],
					[-w * 0.32, -h * 0.36],
					[w * 0.32, -h * 0.36],
				];

	const halfDetails = (side: 'l' | 'r') =>
		details > 0 ? (
			<g opacity={details}>
				{windows
					.filter(([wx]) => (side === 'l' ? wx < 0 : wx > 0) || (wx === 0 && side === 'l'))
					.map(([wx, wy], k) => (
						<g key={k} transform={`translate(${wx} ${wy})`}>
							<rect x={-44} y={-40} width={88} height={80} rx={6} fill="#9ED8FF" stroke={INK} strokeWidth={6} />
							<line x1={0} y1={-40} x2={0} y2={40} stroke={INK} strokeWidth={4} />
							<line x1={-44} y1={0} x2={44} y2={0} stroke={INK} strokeWidth={4} />
							<rect x={-36} y={-32} width={14} height={30} rx={4} fill="#D6F0FF" />
						</g>
					))}
				{side === 'l' ? (
					<g>
						<rect x={-50} y={-h * (L.stories === 1 ? 0.55 : 0.32)} width={100} height={h * (L.stories === 1 ? 0.55 : 0.32)} rx={8} fill={L.trim === '#F2C14E' ? '#8A5A3A' : '#9C5B34'} stroke={INK} strokeWidth={6} />
						<circle cx={30} cy={-h * (L.stories === 1 ? 0.27 : 0.16)} r={7} fill="#F2C14E" stroke={INK} strokeWidth={3} />
					</g>
				) : null}
				{L.stories === 2 && side === 'r' ? (
					<rect x={-w / 2} y={-h * 0.56} width={w} height={18} fill={L.trim} stroke={INK} strokeWidth={5} />
				) : null}
			</g>
		) : null;

	const roofW = w + 80;
	const roofH = L.stories === 1 ? 190 : 230;

	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			{/* Foundation */}
			{foundation > 0 && wallsGone > 0 ? (
				<rect x={(-w / 2 - 30) * foundation} y={-14} width={(w + 60) * foundation} height={28} fill="#9AA6B8" stroke={INK} strokeWidth={6} />
			) : null}
			{/* Left wall half */}
			<g transform={`rotate(${-lean} ${-w / 2} 0)`} opacity={wallsGone}>
				{Array.from({ length: rows }, (_, i) => wallRow(i, 'l'))}
				{halfDetails('l')}
			</g>
			{/* Right wall half */}
			<g transform={`rotate(${lean} ${w / 2} 0)`} opacity={wallsGone}>
				{Array.from({ length: rows }, (_, i) => wallRow(i, 'r'))}
				{halfDetails('r')}
			</g>
			{/* Roof (drops in from above while building; falls down when collapsing) */}
			{roofT > 0 ? (
				<g transform={`translate(0 ${-h - (1 - roofT) * 260 + roofDrop}) rotate(${roofTilt})`} opacity={Math.min(1, roofT * 2) * (1 - rubble * 0.9)}>
					<path d={`M${-roofW / 2} 0 L0 ${-roofH} L${roofW / 2} 0 Z`} fill={L.roof} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
					<path d={`M0 ${-roofH} L${roofW / 2} 0 L${roofW / 2 - 60} 0 L0 ${-roofH + 40} Z`} fill={L.roofShade} />
					{Array.from({ length: 3 }, (_, k) => (
						<line key={k} x1={-roofW / 2 + (k + 1) * 50} y1={-((k + 1) * 50 * roofH) / (roofW / 2)} x2={roofW / 2 - (k + 1) * 50} y2={-((k + 1) * 50 * roofH) / (roofW / 2)} stroke={L.roofShade} strokeWidth={6} />
					))}
					<path d={`M${-roofW / 2} 0 L0 ${-roofH} L${roofW / 2} 0 Z`} fill="none" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
					{variant === 'mansion' ? <circle cx={0} cy={-roofH * 0.45} r={34} fill={L.trim} stroke={INK} strokeWidth={6} /> : null}
				</g>
			) : null}
			{/* Rubble pile */}
			{rubble > 0
				? Array.from({ length: 14 }, (_, k) => {
						const rx = (random(`rub-x-${k}`) - 0.5) * w * 1.3;
						const ry = -random(`rub-y-${k}`) * 70 * rubble;
						const rot = (random(`rub-r-${k}`) - 0.5) * 80;
						const col = k % 4 === 0 ? L.roof : k % 3 === 0 ? L.wallShade : L.wall;
						return (
							<rect key={k} x={rx - 30} y={ry - 26} width={60} height={46} fill={col} stroke={INK} strokeWidth={5} transform={`rotate(${rot} ${rx} ${ry})`} opacity={rubble} />
						);
					})
				: null}
		</g>
	);
};

/** Generic shop with striped awning and a sign. */
export const Shop = ({ x, y, s = 1, label = 'TOKO' }: { x: number; y: number; s?: number; label?: string }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-220} y={-330} width={440} height={330} fill="#7FDCD6" stroke={INK} strokeWidth={OW} />
		<rect x={170} y={-326} width={46} height={322} fill="#5EB8B2" />
		<rect x={-180} y={-150} width={170} height={150} fill="#9ED8FF" stroke={INK} strokeWidth={6} />
		<rect x={30} y={-170} width={130} height={170} rx={6} fill="#9C5B34" stroke={INK} strokeWidth={6} />
		{Array.from({ length: 8 }, (_, k) => (
			<path key={k} d={`M${-240 + k * 60} -240 h60 v40 q-30 22 -60 0 Z`} fill={k % 2 ? '#FFFFFF' : '#D7343F'} stroke={INK} strokeWidth={5} />
		))}
		<rect x={-160} y={-320} width={320} height={64} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<text x={0} y={-274} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={46} fill="#D7343F">
			{label}
		</text>
	</g>
);

/** Generic castle: two towers, crenellated wall, gate and flags. */
export const Castle = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => {
	const stone = '#B8C0CC';
	const shade = '#8F99A8';
	const crenel = (cx: number, top: number, w: number) =>
		Array.from({ length: Math.floor(w / 40) }, (_, k) =>
			k % 2 === 0 ? <rect key={k} x={cx - w / 2 + k * 40} y={top - 34} width={40} height={36} fill={stone} stroke={INK} strokeWidth={5} /> : null,
		);
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<rect x={-200} y={-300} width={400} height={300} fill={stone} stroke={INK} strokeWidth={OW} />
			{crenel(0, -300, 400)}
			{[-1, 1].map((d) => (
				<g key={d}>
					<rect x={d * 230 - 80} y={-470} width={160} height={470} fill={stone} stroke={INK} strokeWidth={OW} />
					<rect x={d * 230 + 40} y={-466} width={36} height={462} fill={shade} />
					{crenel(d * 230, -470, 160)}
					<line x1={d * 230} y1={-504} x2={d * 230} y2={-620} stroke={INK} strokeWidth={8} />
					<path d={`M${d * 230} -620 L${d * 230 + 90} -592 L${d * 230} -564 Z`} fill="#D7343F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					<rect x={d * 230 - 24} y={-380} width={48} height={70} rx={24} fill="#2B2238" stroke={INK} strokeWidth={5} />
				</g>
			))}
			<path d="M-80 0 L-80 -130 Q0 -210 80 -130 L80 0 Z" fill="#6B4229" stroke={INK} strokeWidth={OW} />
			{[-50, -16, 18, 52].map((gx) => (
				<line key={gx} x1={gx} y1={-150} x2={gx} y2={0} stroke={INK} strokeWidth={5} />
			))}
		</g>
	);
};

/**
 * Skyscraper being built floor by floor, can lean (Pisa joke).
 * floors: number of finished floors (fractional = the next floor popping in).
 * lean: degrees, rotation around the bottom center.
 */
export const Skyscraper = ({
	x,
	y,
	s = 1,
	floors,
	total = 14,
	lean = 0,
	crane = true,
}: {
	x: number;
	y: number;
	s?: number;
	floors: number;
	total?: number;
	lean?: number;
	crane?: boolean;
}) => {
	const W = 320;
	const FH = 120;
	const done = Math.min(total, floors);
	return (
		<g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`}>
			{Array.from({ length: Math.ceil(done) }, (_, i) => {
				const t = Math.min(1, done - i);
				const yTop = -(i + 1) * FH;
				return (
					<g key={i} transform={`translate(0 ${(1 - t) * -160 + yTop + FH}) scale(1 ${0.4 + 0.6 * t}) translate(0 ${-(yTop + FH)})`} opacity={t}>
						<rect x={-W / 2} y={yTop} width={W} height={FH} fill="#5A7BEA" stroke={INK} strokeWidth={6} />
						<rect x={W / 2 - 50} y={yTop + 3} width={46} height={FH - 6} fill="#3F5FC8" />
						{[-100, -20, 60].map((wx) => (
							<rect key={wx} x={wx} y={yTop + 24} width={56} height={70} rx={5} fill="#BFE6FF" stroke={INK} strokeWidth={4} />
						))}
					</g>
				);
			})}
			{done >= total ? (
				<g>
					<rect x={-W / 2 - 10} y={-total * FH - 30} width={W + 20} height={34} fill="#2F4FC0" stroke={INK} strokeWidth={6} />
					<line x1={0} y1={-total * FH - 30} x2={0} y2={-total * FH - 170} stroke={INK} strokeWidth={10} />
					<path d={`M0 ${-total * FH - 170} L90 ${-total * FH - 145} L0 ${-total * FH - 120} Z`} fill="#FFD43B" stroke={INK} strokeWidth={5} />
				</g>
			) : null}
			{crane ? (
				<g transform={`translate(${W / 2 + 120} 0)`}>
					<rect x={-18} y={-Math.max(total, 4) * FH - 160} width={36} height={Math.max(total, 4) * FH + 160} fill="#FFC93C" stroke={INK} strokeWidth={6} />
					<rect x={-560} y={-Math.max(total, 4) * FH - 190} width={700} height={36} fill="#FFC93C" stroke={INK} strokeWidth={6} />
					<line x1={-420} y1={-Math.max(total, 4) * FH - 154} x2={-420} y2={-(done + 1.2) * FH} stroke={INK} strokeWidth={5} />
					<rect x={-470} y={-(done + 1.2) * FH} width={100} height={60} fill="#5A7BEA" stroke={INK} strokeWidth={5} />
				</g>
			) : null}
		</g>
	);
};

/** Generic leaning tower (the Pisa comparison): stacked white tiers with arches. */
export const LeaningTower = ({ x, y, s = 1, lean = 5 }: { x: number; y: number; s?: number; lean?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`}>
		{Array.from({ length: 7 }, (_, i) => {
			const w = i === 6 ? 120 : 170;
			const ty = -(i + 1) * 92;
			return (
				<g key={i}>
					<rect x={-w / 2} y={ty} width={w} height={92} fill="#FFF6E0" stroke={INK} strokeWidth={6} />
					<rect x={w / 2 - 30} y={ty + 3} width={26} height={86} fill="#E6D9B8" />
					{[-1, 0, 1].map((k) => (
						<path key={k} d={`M${k * 46 - 14} ${ty + 80} V${ty + 40} Q${k * 46} ${ty + 22} ${k * 46 + 14} ${ty + 40} V${ty + 80} Z`} fill="#D9C99E" stroke={INK} strokeWidth={4} />
					))}
					<rect x={-w / 2 - 8} y={ty - 6} width={w + 16} height={12} fill="#FFF6E0" stroke={INK} strokeWidth={4} />
				</g>
			);
		})}
	</g>
);

/** Small gift house with a ribbon and a "GRATIS" tag (subscribe CTA). */
export const GiftHouse = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<House x={0} y={0} s={0.55} progress={1} />
		<rect x={-14} y={-260} width={28} height={262} fill="#E5384B" stroke={INK} strokeWidth={5} />
		<rect x={-125} y={-104} width={250} height={26} fill="#E5384B" stroke={INK} strokeWidth={5} />
		<path d="M0 -262 Q-70 -330 -80 -270 Q-70 -230 0 -262 Q70 -330 80 -270 Q70 -230 0 -262 Z" fill="#FF6B7A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<g transform="translate(120 -150) rotate(12)">
			<line x1={-40} y1={-10} x2={0} y2={0} stroke={INK} strokeWidth={4} />
			<rect x={0} y={-36} width={170} height={72} rx={12} fill="#5EEA6A" stroke={INK} strokeWidth={6} />
			<text x={85} y={14} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={42} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">
				GRATIS
			</text>
		</g>
	</g>
);
