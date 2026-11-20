import type { ReactElement, ReactNode } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';

/**
 * Longform props, drawn in 4K world/screen pixels (flat colors, thick
 * outline, one-step shade). Everything is code-drawn.
 */

const LILITA = '"Lilita One", "Fredoka", sans-serif';
const OW = 12;
const sin = (f: number, p: number, ph = 0) => Math.sin((f / p) * Math.PI * 2 + ph);

/* ---------------- ADMIN panel (screen layer) ---------------- */

export type PanelRow = { cmd: string; state?: 'on' | 'off' | 'warn' | 'queue' | 'locked'; note?: string };
export type PanelMode = 'normal' | 'warning' | 'error' | 'confirm' | 'gone';

/**
 * The fictional ADMIN panel Ayah got as a first-player prize (not a platform
 * admin). Rows show commands and their state; `big` = a highlighted line;
 * `buttons` = big choice buttons; `queue` = queued commands fill the panel.
 * (x, y) = top-left in screen px, `s` scale, `at` pop-in frame.
 */
export const AdminPanel = ({
	x = 2560,
	y = 220,
	s = 1,
	at = 0,
	title = 'PANEL ADMIN — 24 JAM',
	rows = [],
	big,
	bigTone = 'info',
	buttons,
	pick,
	queue = 0,
	mode = 'normal',
	press = 0,
}: {
	x?: number;
	y?: number;
	s?: number;
	at?: number;
	title?: string;
	rows?: PanelRow[];
	big?: string;
	bigTone?: 'info' | 'danger' | 'ok';
	buttons?: { label: string; tone: 'ok' | 'danger' | 'neutral' }[];
	pick?: number;
	queue?: number;
	mode?: PanelMode;
	press?: number;
}) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0 || mode === 'gone') return null;
	const pop = spring({ frame: f, fps, config: { damping: 13, mass: 0.6 } });
	const w = 1120;
	const rowH = 96;
	const qRows = Math.min(9, Math.floor(queue));
	const h = 170 + rows.length * rowH + (big ? 150 : 0) + (buttons ? 190 : 0) + qRows * 64 + 40;
	const header = mode === 'error' ? '#E63946' : mode === 'warning' ? '#FF8A1E' : mode === 'confirm' ? '#2F4FC0' : '#1F9E4A';
	const flash = mode === 'error' ? 0.5 + 0.5 * Math.abs(sin(f, 24)) : 1;
	let cy = 170;
	return (
		<g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * pop)})`} opacity={Math.min(1, f / 5)}>
			<rect x={14} y={18} width={w} height={h} rx={44} fill="#000" opacity={0.25} />
			<rect x={0} y={0} width={w} height={h} rx={44} fill="rgba(18,22,34,0.95)" stroke={INK} strokeWidth={OW} />
			<path d={`M0 44 Q0 0 44 0 H${w - 44} Q${w} 0 ${w} 44 V120 H0 Z`} fill={header} opacity={flash} stroke={INK} strokeWidth={OW} />
			{/* Shield icon */}
			<g transform="translate(70 60)">
				<path d="M0 -36 L30 -24 L26 14 Q14 34 0 40 Q-14 34 -26 14 L-30 -24 Z" fill="#FFD43B" stroke={INK} strokeWidth={7} />
				<text x={0} y={14} textAnchor="middle" fontFamily={LILITA} fontSize={36} fill={INK}>
					A
				</text>
			</g>
			<text x={130} y={80} fontFamily={LILITA} fontSize={58} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">
				{title}
			</text>
			{rows.map((r, i) => {
				const yy = cy + i * rowH;
				const col = r.state === 'on' ? '#5EEA6A' : r.state === 'off' ? '#FF4B5C' : r.state === 'warn' ? '#FFB347' : r.state === 'locked' ? '#9AA6B8' : '#7FDCD6';
				return (
					<g key={i}>
						<rect x={30} y={yy} width={w - 60} height={rowH - 16} rx={20} fill="rgba(255,255,255,0.07)" />
						<text x={60} y={yy + 56} fontFamily="Consolas, 'Courier New', monospace" fontWeight={700} fontSize={50} fill="#E6EDF7">
							{r.cmd}
						</text>
						{r.state ? (
							<g transform={`translate(${w - 210} ${yy + 12})`}>
								<rect x={0} y={0} width={160} height={58} rx={29} fill={col} stroke={INK} strokeWidth={6} />
								<text x={80} y={42} textAnchor="middle" fontFamily={LILITA} fontSize={36} fill={INK}>
									{r.state === 'on' ? 'ON' : r.state === 'off' ? 'OFF' : r.state === 'warn' ? '!' : r.state === 'locked' ? 'KUNCI' : 'ANTRE'}
								</text>
							</g>
						) : null}
						{r.note ? (
							<text x={60} y={yy + 92} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={28} fill="#9AA6B8">
								{r.note}
							</text>
						) : null}
					</g>
				);
			})}
			{(() => {
				cy += rows.length * rowH;
				const parts: ReactElement[] = [];
				if (big) {
					const col = bigTone === 'danger' ? '#FF4B5C' : bigTone === 'ok' ? '#5EEA6A' : '#FFD43B';
					parts.push(
						<g key="big">
							<rect x={30} y={cy + 10} width={w - 60} height={120} rx={24} fill={col} opacity={0.18} stroke={col} strokeWidth={6} />
							<text x={w / 2} y={cy + 90} textAnchor="middle" fontFamily={LILITA} fontSize={58} fill={col} stroke={INK} strokeWidth={7} paintOrder="stroke">
								{big}
							</text>
						</g>,
					);
					cy += 150;
				}
				for (let q = 0; q < qRows; q++) {
					parts.push(
						<g key={`q${q}`} transform={`translate(30 ${cy + q * 64})`} opacity={Math.min(1, queue - q)}>
							<rect x={0} y={0} width={w - 60} height={54} rx={14} fill="#E63946" opacity={0.85} />
							<text x={24} y={40} fontFamily="Consolas, 'Courier New', monospace" fontWeight={700} fontSize={36} fill="#FFFFFF">
								{['/clean stop', '/spawn meja', '/gate open', '/freeze', '/clean stop', '/gate lock', '/spawn meja', '/undo', '/freeze'][q]} — ANTRE
							</text>
						</g>,
					);
				}
				cy += qRows * 64;
				if (buttons) {
					const bw = (w - 90) / buttons.length;
					buttons.forEach((b, i) => {
						const col = b.tone === 'danger' ? '#E63946' : b.tone === 'ok' ? '#3FBF4F' : '#4C7BE8';
						const pressed = pick === i ? press : 0;
						parts.push(
							<g key={`b${i}`} transform={`translate(${30 + i * (bw + 30)} ${cy + 20}) translate(${bw / 2} 70) scale(${1 - 0.1 * pressed}) translate(${-bw / 2} -70)`}>
								<rect x={0} y={0} width={bw} height={140} rx={30} fill={col} stroke={INK} strokeWidth={OW} />
								{pick === i ? <rect x={-14} y={-14} width={bw + 28} height={168} rx={40} fill="none" stroke="#FFD43B" strokeWidth={10} opacity={0.6 + 0.4 * Math.abs(sin(f, 20))} /> : null}
								<text x={bw / 2} y={88} textAnchor="middle" fontFamily={LILITA} fontSize={46} fill="#FFFFFF" stroke={INK} strokeWidth={7} paintOrder="stroke">
									{b.label}
								</text>
							</g>,
						);
					});
				}
				return parts;
			})()}
		</g>
	);
};

/* ---------------- World props ---------------- */

const BOOK_COLORS = ['#E63946', '#2865E8', '#3FBF4F', '#FFD43B', '#9A8DF0', '#FF8A1E'];

/** One homework book (closed), lying flat. (x, y) = bottom center. */
export const Book = ({ x, y, s = 1, color = 0, rot = 0 }: { x: number; y: number; s?: number; color?: number; rot?: number }) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-110} y={-56} width={220} height={56} rx={8} fill={BOOK_COLORS[color % BOOK_COLORS.length]} stroke={INK} strokeWidth={9} />
		<rect x={-100} y={-44} width={180} height={12} rx={6} fill="#FFFFFF" opacity={0.85} />
		<text x={-10} y={-10} textAnchor="middle" fontFamily={LILITA} fontSize={26} fill="#FFFFFF" stroke={INK} strokeWidth={4} paintOrder="stroke">
			PR
		</text>
	</g>
);

/**
 * A staircase of homework books: column c is (c + 1) × stepH tall, filled with
 * stacked books that drop in one by one (progress 0..1). (x, y) = bottom-left.
 * stairTop(x) gives the walkable height so characters can climb it.
 */
export const BookStairs = ({ x, y, progress, steps = 6, stepW = 100, stepH = 120 }: { x: number; y: number; progress: number; steps?: number; stepW?: number; stepH?: number }) => {
	const bookH = 56 * (stepW / 220) * 1.9;
	const cols = Array.from({ length: steps }, (_, c) => Math.max(1, Math.round(((c + 1) * stepH) / bookH)));
	const total = cols.reduce((a, b) => a + b, 0);
	const shown = progress * total;
	const items: ReactElement[] = [];
	let k = 0;
	cols.forEach((n, c) => {
		for (let r = 0; r < n; r++) {
			const t = Math.max(0, Math.min(1, shown - k));
			k++;
			if (t <= 0) continue;
			items.push(
				<g key={`${c}-${r}`} transform={`translate(0 ${(1 - t) * -300})`} opacity={t}>
					<Book x={x + c * stepW + stepW / 2} y={y - r * bookH} s={(stepW / 220) * 1.9} color={c * 3 + r} rot={(r % 2 ? 2 : -2)} />
				</g>,
			);
		}
	});
	return <g>{items}</g>;
};

/** Walkable top of BookStairs at world x (0 outside). */
export const stairTop = (wx: number, x: number, steps = 6, stepW = 100, stepH = 120) => {
	const c = Math.floor((wx - x) / stepW);
	if (c < 0 || c >= steps) return 0;
	return (c + 1) * stepH;
};

/** A table laid across the chasm as a plank bridge, wobbling. (x0..x1) span at ground y. */
export const TablePlank = ({ x0, x1, y, tilt = 0 }: { x0: number; x1: number; y: number; tilt?: number }) => (
	<g transform={`rotate(${tilt} ${(x0 + x1) / 2} ${y})`}>
		<rect x={x0 - 40} y={y - 50} width={x1 - x0 + 80} height={60} rx={14} fill="#C98A4B" stroke={INK} strokeWidth={OW} />
		<rect x={x0 - 36} y={y - 20} width={x1 - x0 + 72} height={22} fill="#A86D3E" />
		{[x0 + 30, x1 - 70].map((lx) => (
			<rect key={lx} x={lx} y={y + 10} width={40} height={140} fill="#8A5A3A" stroke={INK} strokeWidth={8} transform={`rotate(-80 ${lx + 20} ${y + 10})`} />
		))}
	</g>
);

/** Tablet device (front), screen content as children (1000×640 units, scaled). (x, y) = center. */
export const Tablet = ({ x, y, s = 1, children }: { x: number; y: number; s?: number; children?: ReactNode }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-560} y={-370} width={1120} height={740} rx={60} fill="#2B2238" stroke={INK} strokeWidth={16} />
		<defs>
			<clipPath id="lf-tablet-screen">
				<rect x={-500} y={-320} width={1000} height={640} rx={16} />
			</clipPath>
		</defs>
		<g clipPath="url(#lf-tablet-screen)">{children}</g>
		<circle cx={530} cy={0} r={14} fill="#4C5566" />
	</g>
);

/** A small house built block by block in normal build mode (S10). (x, y) = bottom-left; progress 0..1. */
export const BuildHouse = ({ x, y, progress }: { x: number; y: number; progress: number }) => {
	const blocks: ReactElement[] = [];
	const cols = 8;
	const rows = 5;
	const total = cols * rows + 2;
	const shown = progress * total;
	let k = 0;
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const t = Math.max(0, Math.min(1, shown - k));
			k++;
			if (t <= 0) continue;
			const isWindow = r === 2 && (c === 2 || c === 5);
			blocks.push(
				<rect key={`${r}-${c}`} x={x + c * 140} y={y - (r + 1) * 140 - (1 - t) * 260} width={140} height={140} fill={isWindow ? (c === 5 ? '#4C9BFF' : '#FFE9A8') : '#FFF3D6'} stroke={INK} strokeWidth={8} opacity={t} />,
			);
		}
	}
	const roof = Math.max(0, Math.min(1, shown - k));
	if (roof > 0) blocks.push(<path key="roof" d={`M${x - 60} ${y - rows * 140} L${x + cols * 70} ${y - rows * 140 - 380} L${x + cols * 140 + 60} ${y - rows * 140} Z`} fill="#7A4B2E" stroke={INK} strokeWidth={OW} opacity={roof} />);
	return <g>{blocks}</g>;
};

/** A school table (meja), front view. (x, y) = bottom center of the legs. `tilt` wobbles it. */
export const Table = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt} 0 -260)`}>
		<rect x={-300} y={-300} width={600} height={60} rx={14} fill="#C98A4B" stroke={INK} strokeWidth={OW} />
		<rect x={-296} y={-262} width={592} height={20} fill="#A86D3E" />
		<rect x={-270} y={-240} width={40} height={240} fill="#8A5A3A" stroke={INK} strokeWidth={9} />
		<rect x={230} y={-240} width={40} height={240} fill="#8A5A3A" stroke={INK} strokeWidth={9} />
		<rect x={-250} y={-120} width={500} height={24} fill="#8A5A3A" stroke={INK} strokeWidth={7} />
	</g>
);

/**
 * The automatic cleaner: a blocky broom robot (own design). (x, y) = ground
 * point; `dir` faces left/right; `t` animates bristles and eyes; `alarm` turns its light red.
 */
export const Broom = ({ x, y, s = 1, dir = 1, t = 0, alarm = true, frozen = false }: { x: number; y: number; s?: number; dir?: 1 | -1; t?: number; alarm?: boolean; frozen?: boolean }) => {
	const bob = frozen ? 0 : Math.abs(sin(t, 10)) * 18;
	const sweep = frozen ? 0 : sin(t, 8) * 14;
	return (
		<g transform={`translate(${x} ${y - bob}) scale(${dir * s} ${s})`}>
			<ellipse cx={0} cy={bob + 6} rx={260} ry={34} fill="#000" opacity={0.18} />
			{/* bristles */}
			<g transform={`rotate(${sweep} 0 -120)`}>
				<path d="M-230 -120 L230 -120 L270 0 L-270 0 Z" fill="#FFD43B" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
				{Array.from({ length: 9 }, (_, i) => (
					<line key={i} x1={-200 + i * 50} y1={-110} x2={-230 + i * 58} y2={-6} stroke="#E0A800" strokeWidth={8} />
				))}
			</g>
			{/* body */}
			<rect x={-150} y={-330} width={300} height={220} rx={30} fill="#9AA6B8" stroke={INK} strokeWidth={OW} />
			<rect x={-110} y={-290} width={220} height={110} rx={20} fill="#2B2238" />
			<circle cx={-50} cy={-236} r={26} fill={alarm ? '#FF4B5C' : '#7FDCD6'} />
			<circle cx={50} cy={-236} r={26} fill={alarm ? '#FF4B5C' : '#7FDCD6'} />
			<rect x={-14} y={-560} width={28} height={240} fill="#B07A50" stroke={INK} strokeWidth={9} />
			<circle cx={0} cy={-570} r={30} fill={alarm ? (Math.floor(t / 6) % 2 ? '#FF4B5C' : '#FFD43B') : '#5EEA6A'} stroke={INK} strokeWidth={9} />
		</g>
	);
};

/** The obby gate, locked with a homework sign while `locked`. (x, y) = bottom center. */
export const Gate = ({ x, y, locked = 0, s = 1 }: { x: number; y: number; locked?: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-380} y={-760} width={120} height={760} fill="#DCE3EC" stroke={INK} strokeWidth={OW} />
		<rect x={260} y={-760} width={120} height={760} fill="#DCE3EC" stroke={INK} strokeWidth={OW} />
		<rect x={-400} y={-820} width={800} height={90} rx={20} fill="#2F4FC0" stroke={INK} strokeWidth={OW} />
		<text x={0} y={-756} textAnchor="middle" fontFamily={LILITA} fontSize={60} fill="#FFFFFF">
			OBBY
		</text>
		{locked > 0 ? (
			<g opacity={locked} transform={`translate(0 ${(1 - locked) * -200})`}>
				{Array.from({ length: 6 }, (_, i) => (
					<rect key={i} x={-250 + i * 96} y={-720} width={26} height={720} fill="#4C5566" stroke={INK} strokeWidth={7} />
				))}
				<g transform="translate(0 -420)">
					<rect x={-230} y={-110} width={460} height={220} rx={24} fill="#FFFDF2" stroke={INK} strokeWidth={OW} />
					<text x={0} y={-30} textAnchor="middle" fontFamily={LILITA} fontSize={56} fill="#E63946">
						TERKUNCI
					</text>
					<text x={0} y={50} textAnchor="middle" fontFamily={LILITA} fontSize={48} fill={INK}>
						JAWAB 50 SOAL
					</text>
				</g>
			</g>
		) : null}
	</g>
);

/** The admin post across the chasm, with the physical RESET button. (x, y) = bottom center. */
export const ResetPost = ({ x, y, glow = 1, pressed = 0, t = 0 }: { x: number; y: number; glow?: number; pressed?: number; t?: number }) => (
	<g transform={`translate(${x} ${y})`}>
		<ellipse cx={0} cy={-420} rx={300 + sin(t, 30) * 20} ry={220} fill="#FF4B5C" opacity={0.12 * glow} />
		<rect x={-170} y={-380} width={340} height={380} rx={20} fill="#6E7888" stroke={INK} strokeWidth={OW} />
		<rect x={-200} y={-420} width={400} height={60} rx={20} fill="#9AA6B8" stroke={INK} strokeWidth={OW} />
		<g transform={`translate(0 ${-420 + pressed * 24})`}>
			<ellipse cx={0} cy={0} rx={130} ry={40} fill="#B0202C" stroke={INK} strokeWidth={OW} />
			<path d={`M-120 0 Q-120 ${-110 + pressed * 50} 0 ${-118 + pressed * 50} Q120 ${-110 + pressed * 50} 120 0 Z`} fill="#E63946" stroke={INK} strokeWidth={OW} />
		</g>
		<rect x={-200} y={-640} width={400} height={110} rx={20} fill="#2B2238" stroke={INK} strokeWidth={OW} />
		<text x={0} y={-566} textAnchor="middle" fontFamily={LILITA} fontSize={60} fill="#FFD43B">
			RESET SESI
		</text>
		<rect x={-12} y={-530} width={24} height={110} fill="#4C5566" />
	</g>
);

/** Floating glass box where swept players wait ("RUANG TUNGGU"). (x, y) = top-left. */
export const WaitingRoom = ({ x, y, w = 900, h = 520, show = 1 }: { x: number; y: number; w?: number; h?: number; show?: number }) =>
	show <= 0 ? null : (
		<g opacity={show}>
			<rect x={x} y={y} width={w} height={h} rx={40} fill="#BFE6F7" opacity={0.5} stroke={INK} strokeWidth={OW} />
			<rect x={x + 40} y={y - 70} width={w - 80} height={100} rx={24} fill="#2F4FC0" stroke={INK} strokeWidth={OW} />
			<text x={x + w / 2} y={y + 2} textAnchor="middle" fontFamily={LILITA} fontSize={64} fill="#FFFFFF">
				RUANG TUNGGU
			</text>
		</g>
	);

/** The huge block "bridge" (way too big). (x, y) = bottom-left; `grow` 0..1. */
export const GiantBridge = ({ x, y, grow }: { x: number; y: number; grow: number }) =>
	grow <= 0 ? null : (
		<g transform={`translate(${x} ${y}) scale(1 ${grow})`}>
			<rect x={0} y={-1100} width={2600} height={1100} fill="#A6A6B8" stroke={INK} strokeWidth={OW} />
			{Array.from({ length: 6 }, (_, r) => (
				<line key={r} x1={0} y1={-180 * (r + 1)} x2={2600} y2={-180 * (r + 1)} stroke="#7E7E92" strokeWidth={10} />
			))}
			{Array.from({ length: 13 }, (_, c) => (
				<line key={`c${c}`} x1={200 * (c + 1)} y1={-1100} x2={200 * (c + 1)} y2={0} stroke="#7E7E92" strokeWidth={8} />
			))}
		</g>
	);

/** Newspaper on the porch chair. */
export const Newspaper = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(-6)`}>
		<rect x={-120} y={-80} width={240} height={160} fill="#F4F4F0" stroke={INK} strokeWidth={8} />
		<text x={-96} y={-36} fontFamily={LILITA} fontSize={40} fill={INK}>
			KORAN
		</text>
		{[0, 1, 2].map((i) => (
			<rect key={i} x={-96} y={-14 + i * 30} width={150} height={12} rx={6} fill="#9AA6B8" />
		))}
	</g>
);

/** Tablet screen content (Day of the flashback): a tiny obby with red floor, or the prize choice. Centered, 1000×640. */
export const TabletGame = ({ mode, t, fall = 0, pick = -1, press = 0 }: { mode: 'obby' | 'prize'; t: number; fall?: number; pick?: number; press?: number }) => (
	<g>
		<rect x={-500} y={-320} width={1000} height={640} fill="#9ED8FF" />
		{mode === 'obby' ? (
			<g>
				<rect x={-500} y={140} width={1000} height={180} fill="#5FBF4A" />
				<rect x={-160} y={140} width={300} height={40} fill="#E63946" stroke={INK} strokeWidth={6} />
				<text x={-10} y={230} textAnchor="middle" fontFamily={LILITA} fontSize={34} fill="#E63946">
					JANGAN INJAK!
				</text>
				{/* Ayah's tiny avatar walking onto the red floor and dropping */}
				<g transform={`translate(${-380 + Math.min(1, t / 40) * 360} ${140 - (fall > 0 ? -fall * 260 : 0)})`} opacity={1 - Math.max(0, fall - 0.7) / 0.3}>
					<rect x={-26} y={-120} width={52} height={52} rx={8} fill="#F8D038" stroke={INK} strokeWidth={5} />
					<rect x={-30} y={-68} width={60} height={50} fill="#18A04E" stroke={INK} strokeWidth={5} />
					<rect x={-26} y={-18} width={52} height={18} fill="#7A4B2E" stroke={INK} strokeWidth={5} />
				</g>
				{fall > 0.2 ? (
					<text x={0} y={-160} textAnchor="middle" fontFamily={LILITA} fontSize={90} fill="#E63946" stroke={INK} strokeWidth={10} paintOrder="stroke">
						JATUH!
					</text>
				) : null}
			</g>
		) : (
			<g>
				<text x={0} y={-220} textAnchor="middle" fontFamily={LILITA} fontSize={64} fill={INK}>
					HADIAH PEMAIN PERTAMA
				</text>
				{[0, 1].map((i) => (
					<g key={i} transform={`translate(${i === 0 ? -240 : 240} 40) scale(${pick === i ? 1 - 0.08 * press : 1})`}>
						<rect x={-200} y={-170} width={400} height={340} rx={30} fill={i === 0 ? '#FFF3A6' : '#2B2238'} stroke={pick === i ? '#FFD43B' : INK} strokeWidth={pick === i ? 18 : 10} />
						{i === 0 ? <DuckHat x={0} y={10} s={1.1} /> : <text x={0} y={30} textAnchor="middle" fontFamily={LILITA} fontSize={70} fill="#5EEA6A">ADMIN</text>}
						<text x={0} y={140} textAnchor="middle" fontFamily={LILITA} fontSize={40} fill={i === 0 ? INK : '#FFFFFF'}>
							{i === 0 ? 'TOPI BEBEK' : '24 JAM'}
						</text>
					</g>
				))}
			</g>
		)}
	</g>
);

/** Duck hat (the prize Ayah did NOT pick). */
export const DuckHat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={20} rx={110} ry={50} fill="#FFD43B" stroke={INK} strokeWidth={8} />
		<circle cx={30} cy={-50} r={56} fill="#FFD43B" stroke={INK} strokeWidth={8} />
		<path d="M80 -50 L140 -36 L80 -24 Z" fill="#FF8A1E" stroke={INK} strokeWidth={6} />
		<circle cx={46} cy={-62} r={9} fill={INK} />
	</g>
);
