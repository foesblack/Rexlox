import type { ReactNode } from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import { FONT, OUTLINE, UI } from '../master';
import { usePop } from '../engine';

/**
 * EP006 props and screen UI, drawn in the master render style: flat color,
 * one hard cel shadow, dark outline (OUTLINE token), Fredoka text.
 */
const INK = OUTLINE.color;
const OW = OUTLINE.width;

/** Full-frame SVG overlay (1080x1920). */
export const Overlay = ({ children }: { children: ReactNode }) => (
	<AbsoluteFill style={{ pointerEvents: 'none' }}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			{children}
		</svg>
	</AbsoluteFill>
);

/** Outlined display text (same look as the master caption). */
export const PunchText = ({
	text,
	x,
	y,
	size,
	fill = '#FFFFFF',
	rotate = 0,
	scale = 1,
	opacity = 1,
}: {
	text: string;
	x: number;
	y: number;
	size: number;
	fill?: string;
	rotate?: number;
	scale?: number;
	opacity?: number;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
		<text
			y={size * 0.08}
			textAnchor="middle"
			fontFamily={UI.fontFamily}
			fontWeight={FONT.bold}
			fontSize={size}
			fill={INK}
			stroke={INK}
			strokeWidth={size * 0.15}
			strokeLinejoin="round"
			opacity={0.35}
		>
			{text}
		</text>
		<text
			textAnchor="middle"
			fontFamily={UI.fontFamily}
			fontWeight={FONT.bold}
			fontSize={size}
			fill={fill}
			stroke={INK}
			strokeWidth={size * 0.15}
			strokeLinejoin="round"
			paintOrder="stroke"
		>
			{text}
		</text>
	</g>
);

/** Text that pops in with a spring at a local frame. */
export const PopText = (props: Omit<Parameters<typeof PunchText>[0], 'scale'> & { at: number; until?: number }) => {
	const frame = useCurrentFrame();
	const pop = usePop(props.at, 9);
	if (frame < props.at || (props.until !== undefined && frame >= props.until)) return null;
	return <PunchText {...props} scale={0.3 + 0.7 * pop} />;
};

/** "HARI 1" badge at the top of the screen (screen layer). */
export const DayBadge = ({ day, at = 0 }: { day: number; at?: number }) => {
	const frame = useCurrentFrame();
	const pop = usePop(at, 10);
	if (frame < at) return null;
	// Slides in, holds ~1.5 s, then slides back up so it never covers the scene.
	const out = interpolate(frame, [at + 44, at + 54], [0, -320], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const slide = interpolate(pop, [0, 1], [-260, 0]) + out;
	return (
		<Overlay>
			<g transform={`translate(540 ${250 + slide}) rotate(${-3 + Math.sin(frame / 9) * 1.5})`}>
				<rect x={-250} y={-82} width={500} height={164} rx={36} fill={UI.panel.base} stroke={INK} strokeWidth={OW} />
				<rect x={-246} y={40} width={492} height={38} fill={UI.panel.shade} />
				<rect x={-250} y={-82} width={500} height={164} rx={36} fill="none" stroke={INK} strokeWidth={OW} />
				<rect x={-218} y={-60} width={140} height={14} rx={7} fill={UI.panel.highlight} />
				<PunchText text={`HARI ${day}`} x={0} y={36} size={104} fill={UI.statNumber} />
			</g>
		</Overlay>
	);
};

/** Magic smoke puff (character swap). progress 0..1. */
export const Poof = ({ x, y, progress, size = 1 }: { x: number; y: number; progress: number; size?: number }) => {
	if (progress <= 0 || progress >= 1) return null;
	const grow = interpolate(progress, [0, 0.35, 1], [0.2, 1.05, 1.2]);
	const fade = interpolate(progress, [0, 0.6, 1], [1, 1, 0]);
	const puffs = Array.from({ length: 9 }, (_, i) => {
		const a = (i / 9) * Math.PI * 2;
		return { cx: Math.cos(a) * 220, cy: Math.sin(a) * 260, r: 150 + random(`poof-${i}`) * 60 };
	});
	return (
		<g transform={`translate(${x} ${y}) scale(${grow * size})`} opacity={fade}>
			{puffs.map((p, i) => (
				<circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
			))}
			<circle r={300} fill="#FFFFFF" />
			{puffs.map((p, i) => (
				<circle key={`s${i}`} cx={p.cx * 0.6} cy={p.cy * 0.6 + 30} r={p.r * 0.5} fill="#E3EAF3" />
			))}
		</g>
	);
};

/** Comic speed lines around the frame edge (screen layer). */
export const SpeedLines = ({ intensity = 1, color = '#FFFFFF' }: { intensity?: number; color?: string }) => {
	const frame = useCurrentFrame();
	if (intensity <= 0) return null;
	const lines = Array.from({ length: 40 }, (_, i) => {
		const a = (i / 40) * Math.PI * 2 + random(`sl-a-${i}-${Math.floor(frame / 2)}`) * 0.08;
		const r0 = 620 + random(`sl-r-${i}-${Math.floor(frame / 2)}`) * 220;
		return { a, r0 };
	});
	return (
		<Overlay>
			<g transform="translate(540 960)" opacity={0.75 * intensity}>
				{lines.map(({ a, r0 }, i) => (
					<path
						key={i}
						d={`M${Math.cos(a) * r0} ${Math.sin(a) * r0 * 1.6} L${Math.cos(a + 0.025) * 1500} ${Math.sin(a + 0.025) * 2400} L${Math.cos(a - 0.025) * 1500} ${Math.sin(a - 0.025) * 2400} Z`}
						fill={color}
						stroke={INK}
						strokeWidth={3}
					/>
				))}
			</g>
		</Overlay>
	);
};

/** Exam paper "ULANGAN". */
export const ExamPaper = ({ x, y, rotate = 0, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) => (
	<g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
		<rect x={-130} y={-170} width={260} height={340} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
		<rect x={80} y={-166} width={46} height={332} fill="#E3EAF3" />
		<text y={-100} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={44} fill="#E5384B">
			ULANGAN
		</text>
		{[0, 1, 2, 3, 4].map((i) => (
			<line key={i} x1={-96} y1={-40 + i * 44} x2={70} y2={-40 + i * 44} stroke="#9AA6B8" strokeWidth={8} strokeLinecap="round" />
		))}
	</g>
);

/** Report card "RAPOR" with a grade. */
export const ReportCard = ({
	x,
	y,
	rotate = 0,
	scale = 1,
	grade,
	stamp = 0,
}: {
	x: number;
	y: number;
	rotate?: number;
	scale?: number;
	grade?: string;
	stamp?: number;
}) => (
	<g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
		<rect x={-170} y={-220} width={340} height={440} rx={14} fill="#2F4FC0" stroke={INK} strokeWidth={OW} />
		<rect x={-146} y={-150} width={292} height={346} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<text y={-170} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={52} fill="#FFD43B" stroke={INK} strokeWidth={8} paintOrder="stroke">
			RAPOR
		</text>
		{[0, 1, 2].map((i) => (
			<g key={i}>
				<line x1={-116} y1={-96 + i * 56} x2={30} y2={-96 + i * 56} stroke="#9AA6B8" strokeWidth={10} strokeLinecap="round" />
				<rect x={60} y={-118 + i * 56} width={56} height={40} rx={6} fill="#FFD9DE" stroke="#E5384B" strokeWidth={5} />
			</g>
		))}
		{grade && stamp > 0 ? (
			<g transform={`translate(0 120) rotate(-12) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`} opacity={Math.min(1, stamp * 1.5)}>
				<circle r={86} fill="none" stroke="#E5384B" strokeWidth={14} />
				<text y={36} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={104} fill="#E5384B">
					{grade}
				</text>
			</g>
		) : null}
	</g>
);

/** Rule poster on a board. */
export const RulePoster = ({ x, y, scale = 1, lines, title }: { x: number; y: number; scale?: number; title: string; lines: { text: string; color?: string }[] }) => (
	<g transform={`translate(${x} ${y}) scale(${scale})`}>
		<rect x={-330} y={-230} width={660} height={460} rx={18} fill="#FFF6C9" stroke={INK} strokeWidth={OW} />
		<rect x={-326} y={176} width={652} height={50} fill="#F1E3A0" />
		<rect x={-330} y={-230} width={660} height={460} rx={18} fill="none" stroke={INK} strokeWidth={OW} />
		<circle cx={0} cy={-210} r={16} fill="#E5384B" stroke={INK} strokeWidth={5} />
		<text y={-130} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={62} fill="#2F4FC0">
			{title}
		</text>
		{lines.map((l, i) => (
			<text key={i} y={-30 + i * 90} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={68} fill={l.color ?? INK}>
				{l.text}
			</text>
		))}
	</g>
);

/** Classroom door that swings open (open 0..1). */
export const Door = ({ x, y, open }: { x: number; y: number; open: number }) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-170} y={-760} width={340} height={760} fill="#2B2238" stroke={INK} strokeWidth={OW} />
		<g transform={`translate(-170 0) scale(${1 - open * 0.8} 1)`}>
			<rect x={0} y={-760} width={340} height={760} fill="#9C5B34" stroke={INK} strokeWidth={OW} />
			<rect x={40} y={-700} width={260} height={280} rx={8} fill="#B87444" stroke={INK} strokeWidth={5} />
			<circle cx={300} cy={-380} r={16} fill="#F2C14E" stroke={INK} strokeWidth={5} />
		</g>
	</g>
);

/** Fence bars rising from the ground (height in px above groundY). */
export const Fence = ({ groundY, height, x0 = -400, x1 = 1480, gap = 110 }: { groundY: number; height: number; x0?: number; x1?: number; gap?: number }) => {
	const bars = Math.ceil((x1 - x0) / gap);
	const top = groundY - height;
	return (
		<g>
			{Array.from({ length: bars }, (_, i) => {
				const x = x0 + i * gap;
				return (
					<g key={i}>
						<rect x={x - 22} y={top} width={44} height={height + 10} fill="#8C96A6" stroke={INK} strokeWidth={OW} />
						<rect x={x + 6} y={top + 6} width={12} height={height} fill="#6E7888" />
						<path d={`M${x - 30} ${top + 4} L${x} ${top - 60} L${x + 30} ${top + 4} Z`} fill="#AAB4C2" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
					</g>
				);
			})}
			{[0.25, 0.55, 0.85].map((t) =>
				height * t > 40 ? (
					<rect key={t} x={x0 - 40} y={groundY - height * t} width={x1 - x0 + 80} height={36} fill="#7A8494" stroke={INK} strokeWidth={OW} />
				) : null,
			)}
		</g>
	);
};

/** "Ayah bergabung ke server" join toast (screen layer). */
export const JoinToast = ({ at, text }: { at: number; text: string }) => {
	const frame = useCurrentFrame();
	const pop = usePop(at, 12);
	if (frame < at) return null;
	const y = interpolate(pop, [0, 1], [-200, 470]);
	return (
		<Overlay>
			<g transform={`translate(540 ${y})`}>
				<rect x={-430} y={-70} width={860} height={140} rx={28} fill="rgba(15, 18, 28, 0.85)" stroke={INK} strokeWidth={OW} />
				<circle cx={-350} cy={0} r={42} fill="#18A04E" stroke="#FFFFFF" strokeWidth={6} />
				<path d="M-370 0 L-354 16 L-328 -14" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
				<text x={-285} y={18} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={50} fill="#FFFFFF">
					{text}
				</text>
			</g>
		</Overlay>
	);
};

/** Generic subscribe button gag (no platform logo). */
export const SubscribeButton = ({ x, y, pressed, scale = 1 }: { x: number; y: number; pressed: number; scale?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${scale})`}>
		<rect x={-300} y={-80 + 14} width={600} height={160} rx={80} fill="#9E1F2C" stroke={INK} strokeWidth={OW} />
		<g transform={`translate(0 ${pressed * 12})`}>
			<rect x={-300} y={-80} width={600} height={160} rx={80} fill={pressed > 0.5 ? '#6C7480' : '#E5384B'} stroke={INK} strokeWidth={OW} />
			<rect x={-250} y={-60} width={200} height={20} rx={10} fill="#FFFFFF" opacity={0.35} />
			<text y={24} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={70} fill="#FFFFFF">
				{pressed > 0.5 ? 'SUBSCRIBED' : 'SUBSCRIBE'}
			</text>
		</g>
	</g>
);

/** Comment bubble with typed text (screen layer). */
export const CommentBubble = ({ at, text, x = 540, y = 330 }: { at: number; text: string; x?: number; y?: number }) => {
	const frame = useCurrentFrame();
	const pop = usePop(at, 11);
	if (frame < at) return null;
	const chars = Math.min(text.length, Math.max(0, Math.floor((frame - at - 6) / 3)));
	const caret = Math.floor(frame / 8) % 2 === 0 ? '|' : ' ';
	return (
		<Overlay>
			<g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * pop})`}>
				<path
					d="M-400 -120 H400 Q440 -120 440 -80 V80 Q440 120 400 120 H-180 L-260 200 L-250 120 H-400 Q-440 120 -440 80 V-80 Q-440 -120 -400 -120 Z"
					fill="#FFFFFF"
					stroke={INK}
					strokeWidth={OW}
					strokeLinejoin="round"
				/>
				<circle cx={-340} cy={0} r={52} fill="#2865E8" stroke={INK} strokeWidth={6} />
				<rect x={-362} y={-26} width={44} height={40} rx={8} fill="#F8D038" stroke={INK} strokeWidth={5} />
				<text x={-260} y={24} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={76} fill={INK}>
					{text.slice(0, chars)}
					{caret}
				</text>
			</g>
		</Overlay>
	);
};

/** Flying object along an arc: progress 0..1 from (x0,y0) to (x1,y1). */
export const arc = (p: number, x0: number, y0: number, x1: number, y1: number, lift = 300) => ({
	x: x0 + (x1 - x0) * p,
	y: y0 + (y1 - y0) * p - Math.sin(Math.PI * p) * lift,
});

/** Whiteboard writing as plain SVG (for the Classroom `board` slot, which is inside the set's SVG). */
export const BoardWords = ({ lines, size = 120 }: { lines: { text: string; color?: string }[]; size?: number }) => (
	<g>
		{lines.map((l, i) => (
			<text
				key={i}
				x={540}
				y={560 + (i - (lines.length - 1) / 2) * size * 1.15 + size * 0.35}
				textAnchor="middle"
				fontFamily={UI.fontFamily}
				fontWeight={FONT.bold}
				fontSize={size}
				fill={l.color ?? '#2F4FC0'}
			>
				{l.text}
			</text>
		))}
	</g>
);
