import type { ReactNode } from 'react';
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, OW, UI } from '../master';
import { Overlay } from './Overlay';

/**
 * EP014 props and UI ("Bagaimana Jika IBU GURU Kamu Ikut Main ROBLOX?!").
 * Two kinds, never mixed:
 *  - SVG parts (return <g>): use inside an <Overlay> / SetSvg.
 *  - Screen UI (return a full <Overlay>): use directly in a cut's `screen`.
 * Screen UI carries data-ui / data-rect, read by scripts/check-tree.mjs, which
 * fails when a panel touches a face, a caption or the frame edge.
 */
const sin = (f: number, period: number, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const LILITA = '"Lilita One", "Fredoka", "Arial Black", sans-serif';

/** Screen-UI wrapper: tags the panel's rectangle (frame px) for the collision check. */
export const UiBox = ({ name, x, y, w, h, children }: { name: string; x: number; y: number; w: number; h: number; children: ReactNode }) => (
	<Overlay>
		<g data-ui={name} data-rect={`${x} ${y} ${w} ${h}`}>
			{children}
		</g>
	</Overlay>
);

/* ---------------- Viewer comment (hook only) ---------------- */

/** First frame of the fade; the card is gone (not rendered) from `goneAt` on. */
const EXIT_FRAMES = 7;

/**
 * The viewer's comment as a dark-mode YouTube comment card. Visible from
 * frame 0 (no fade-in, only a tiny settle), gone at `goneAt`. Picture only:
 * no voice, no extra time.
 */
export const ViewerComment = ({ goneAt }: { goneAt: number }) => {
	const f = useCurrentFrame();
	if (f >= goneAt) return null;
	const out = interpolate(f, [goneAt - EXIT_FRAMES, goneAt - 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
	const settle = Math.max(0, 1 - f / 8) * 10;
	const icon = { fill: 'none', stroke: '#F1F1F1', strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
	return (
		<UiBox name="viewer-comment" x={50} y={120} w={980} h={270}>
			<g transform={`translate(50 ${120 - settle - out * 50})`} opacity={1 - out}>
				<rect x={0} y={0} width={980} height={270} rx={34} fill="#0F0F0F" stroke="#3A3A3A" strokeWidth={4} />
				{/* Avatar */}
				<circle cx={92} cy={92} r={54} fill="#7B4DFF" />
				<text x={92} y={114} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={62} fill="#FFFFFF">
					S
				</text>
				<text x={172} y={74} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={36} fill="#AAAAAA">
					@sparman123 · 1 menit yang lalu
				</text>
				<text x={172} y={138} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={49} fill="#F1F1F1">
					Bang coba guru ikut main roblox
				</text>
				{/* Like · dislike · reply */}
				<g transform="translate(190 206)">
					<path {...icon} d="M-14 -8 H-2 L8 -28 Q20 -28 18 -14 L16 -8 H30 Q38 -6 35 4 L30 18 Q28 24 20 24 H-14 Z" />
				</g>
				<g transform="translate(300 206) scale(1 -1)">
					<path {...icon} d="M-14 -8 H-2 L8 -28 Q20 -28 18 -14 L16 -8 H30 Q38 -6 35 4 L30 18 Q28 24 20 24 H-14 Z" />
				</g>
				<text x={390} y={218} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={34} fill="#F1F1F1">
					Balas
				</text>
			</g>
		</UiBox>
	);
};

/* ---------------- Obby ---------------- */

/** Studded Obby platform, top at y (goes down into the lava). */
export const Platform = ({ x0, x1, y, color = '#3FBF4F' }: { x0: number; x1: number; y: number; color?: string }) => {
	const n = Math.max(1, Math.floor((x1 - x0 - 30) / 90));
	return (
		<g>
			<rect x={x0} y={y} width={x1 - x0} height={360} rx={14} fill={color} stroke={INK} strokeWidth={OW} />
			<rect x={x0 + 6} y={y + 70} width={x1 - x0 - 12} height={280} fill="rgba(15,18,28,0.16)" />
			{Array.from({ length: n }, (_, i) => (
				<rect key={i} x={x0 + 24 + i * 90} y={y + 14} width={54} height={18} rx={9} fill="rgba(255,255,255,0.35)" />
			))}
		</g>
	);
};

/** Wooden sign on a post ("OBBY"), bottom of the post at (x, y). */
export const SignPost = ({ x, y, text, s = 1 }: { x: number; y: number; text: string; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${sin(x, 99)})`}>
		<rect x={-14} y={-250} width={28} height={250} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
		<rect x={-150} y={-390} width={300} height={150} rx={18} fill="#C98A4B" stroke={INK} strokeWidth={OW} />
		<text x={0} y={-284} textAnchor="middle" fontFamily={LILITA} fontSize={96} fill="#FFD43B" stroke={INK} strokeWidth={12} paintOrder="stroke">
			{text}
		</text>
	</g>
);

/** Lava drops dripping off a character who just climbed out, (x, y) = chest. */
export const LavaDrips = ({ x, y, w = 200 }: { x: number; y: number; w?: number }) => {
	const f = useCurrentFrame();
	return (
		<g>
			{Array.from({ length: 6 }, (_, i) => {
				const t = ((f + i * 9) % 34) / 34;
				const px = x + (random(`drip-${i}`) - 0.5) * w;
				return <path key={i} transform={`translate(${px} ${y + t * t * 280}) scale(${1 - t * 0.3})`} d="M0 -20 Q14 2 0 12 Q-14 2 0 -20 Z" fill="#FF8A2B" stroke="#7A1208" strokeWidth={4} opacity={1 - t * 0.6} />;
			})}
		</g>
	);
};

/* ---------------- School ---------------- */

/**
 * School that builds itself with `progress` 0..1: slab → brick walls rising →
 * windows and door popping in → roof dropping on → sign and flag. Base centre (x, y).
 */
export const SchoolBuild = ({ x, y, progress, s = 1 }: { x: number; y: number; progress: number; s?: number }) => {
	const f = useCurrentFrame();
	const p = clamp01(progress);
	const part = (a: number, b: number) => {
		const t = clamp01((p - a) / (b - a));
		return 1 - Math.pow(1 - t, 3);
	};
	const slab = part(0, 0.08);
	const wall = part(0.08, 0.5);
	const roof = part(0.66, 0.82);
	const sign = part(0.84, 1);
	const H = 340;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<rect x={-480 * slab} y={-24} width={960 * slab} height={34} rx={8} fill="#B9C3D2" stroke={INK} strokeWidth={OW} />
			{wall > 0 ? (
				<g>
					<rect x={-440} y={-24 - H * wall} width={880} height={H * wall} fill="#FF8A65" stroke={INK} strokeWidth={OW} />
					{Array.from({ length: 6 }, (_, r) =>
						(r + 1) * 56 < H * wall ? <line key={r} x1={-436} y1={-24 - (r + 1) * 56} x2={436} y2={-24 - (r + 1) * 56} stroke="#E06A45" strokeWidth={5} /> : null,
					)}
				</g>
			) : null}
			{/* Windows and door */}
			{[-340, -190, 190, 340].map((wx, i) => {
				const k = part(0.48 + i * 0.03, 0.58 + i * 0.03);
				return k > 0 ? (
					<g key={wx} transform={`translate(${wx} -210) scale(${k})`}>
						<rect x={-54} y={-64} width={108} height={128} rx={8} fill="#BFE6FF" stroke={INK} strokeWidth={6} />
						<line x1={0} y1={-64} x2={0} y2={64} stroke={INK} strokeWidth={5} />
					</g>
				) : null;
			})}
			{part(0.5, 0.62) > 0 ? (
				<g transform={`translate(0 -24) scale(1 ${part(0.5, 0.62)})`}>
					<rect x={-86} y={-230} width={172} height={230} fill="#3F2A2A" stroke={INK} strokeWidth={OW} />
					<rect x={-100} y={-244} width={200} height={20} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
				</g>
			) : null}
			{roof > 0 ? (
				<g transform={`translate(0 ${-24 - H - (1 - roof) * 520})`}>
					<path d="M-480 0 L-360 -130 H360 L480 0 Z" fill="#2F4FC0" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
					<path d="M-430 -28 H430" stroke="#4C7BE8" strokeWidth={10} />
				</g>
			) : null}
			{sign > 0 ? (
				<g transform={`translate(0 ${-24 - H - 60}) scale(${sign})`}>
					<rect x={-250} y={-62} width={500} height={124} rx={20} fill="#FFFFFF" stroke={INK} strokeWidth={OW} />
					<text y={32} textAnchor="middle" fontFamily={LILITA} fontSize={92} fill="#D7343F" stroke={INK} strokeWidth={6} paintOrder="stroke">
						SEKOLAH
					</text>
				</g>
			) : null}
			{sign > 0 ? (
				<g transform={`translate(390 ${-24 - H - 60}) scale(${sign})`}>
					<line x1={0} y1={60} x2={0} y2={-130} stroke={INK} strokeWidth={8} />
					<path d={`M4 -128 Q50 ${-124 + sin(f, 24) * 8} 100 -116 L100 -66 Q50 ${-74 + sin(f, 24) * 8} 4 -76 Z`} fill="#E63946" stroke={INK} strokeWidth={5} />
				</g>
			) : null}
			{/* Construction dust + flying bricks while the walls and roof go up */}
			{p > 0.02 && p < 0.86
				? Array.from({ length: 10 }, (_, i) => {
						const t = ((f + i * 5) % 26) / 26;
						const bx = (random(`brick-x-${i}`) - 0.5) * 900;
						return (
							<g key={i}>
								<rect x={bx - 22} y={-30 - Math.sin(t * Math.PI) * (160 + random(`brick-h-${i}`) * 220)} width={44} height={26} rx={4} fill="#FF8A65" stroke={INK} strokeWidth={4} transform={`rotate(${t * 180} ${bx} -60)`} />
								<circle cx={bx * 1.05} cy={-10 - t * 60} r={18 + t * 26} fill="#EADFC8" opacity={(1 - t) * 0.7} />
							</g>
						);
					})
				: null}
		</g>
	);
};

/** Exit door (classroom / school gate), bottom centre (x, y). */
export const ExitDoor = ({ x, y, open = 0 }: { x: number; y: number; open?: number }) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-110} y={-420} width={220} height={420} fill="#9ED8FF" stroke={INK} strokeWidth={OW} />
		<rect x={-110} y={-60} width={220} height={60} fill="#7ED36A" />
		<rect x={-110} y={-420} width={220 * (1 - open * 0.75)} height={420} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
		<rect x={-80} y={-500} width={160} height={60} rx={12} fill="#18A04E" stroke={INK} strokeWidth={6} />
		<text x={0} y={-456} textAnchor="middle" fontFamily={LILITA} fontSize={40} fill="#FFFFFF">
			KELUAR
		</text>
	</g>
);

/* ---------------- Screen UI panels ---------------- */

const usePopAt = (at: number, damping = 11) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	return frame < at ? -1 : spring({ frame: frame - at, fps, config: { damping, mass: 0.55, stiffness: 170 } });
};

/** "QUEST: KERJAKAN PR" quest tracker with a progress bar. */
export const QuestPanel = ({ at, y = 300, done = 0 }: { at: number; y?: number; done?: number }) => {
	const pop = usePopAt(at);
	if (pop < 0) return null;
	return (
		<UiBox name="quest" x={150} y={y - 95} w={780} h={190}>
			<g transform={`translate(540 ${y}) scale(${0.5 + 0.5 * pop})`}>
				<rect x={-390} y={-95} width={780} height={190} rx={32} fill="rgba(15,18,28,0.92)" stroke={INK} strokeWidth={8} />
				<rect x={-390} y={-95} width={150} height={190} rx={32} fill="#FFD43B" stroke={INK} strokeWidth={8} />
				<text x={-315} y={38} textAnchor="middle" fontFamily={LILITA} fontSize={120} fill={INK}>
					!
				</text>
				<text x={-210} y={-6} fontFamily={LILITA} fontSize={58} fill="#FFFFFF">
					QUEST: KERJAKAN PR
				</text>
				<rect x={-210} y={30} width={560} height={34} rx={17} fill="#2B2238" stroke={INK} strokeWidth={5} />
				<rect x={-206} y={34} width={Math.max(26, 552 * clamp01(done))} height={26} rx={13} fill="#5EEA6A" />
			</g>
		</UiBox>
	);
};

/** "NILAI: 100" report card (subscribe CTA, inside the school scene). */
export const GradeCard = ({ at, y = 300 }: { at: number; y?: number }) => {
	const pop = usePopAt(at, 9);
	if (pop < 0) return null;
	return (
		<UiBox name="grade" x={170} y={y - 130} w={740} h={260}>
			<g transform={`translate(540 ${y}) rotate(${(1 - Math.min(1, pop)) * -8}) scale(${0.4 + 0.6 * pop})`}>
				<rect x={-370} y={-130} width={740} height={260} rx={30} fill="#FFFDF2" stroke={INK} strokeWidth={10} />
				<rect x={-370} y={-130} width={740} height={70} rx={30} fill="#18A04E" stroke={INK} strokeWidth={8} />
				<text x={0} y={-78} textAnchor="middle" fontFamily={LILITA} fontSize={46} fill="#FFFFFF">
					NILAI SERATUS
				</text>
				<text x={-40} y={72} textAnchor="middle" fontFamily={LILITA} fontSize={122} fill="#E63946" stroke={INK} strokeWidth={8} paintOrder="stroke">
					NILAI: 100
				</text>
				<g transform="translate(310 40)">
					<circle r={44} fill="#5EEA6A" stroke={INK} strokeWidth={7} />
					<path d="M-20 0 L-6 16 L22 -18" fill="none" stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
				</g>
			</g>
		</UiBox>
	);
};

/** System chat notification. `emphasis` 0..1 makes ULANGAN DADAKAN pulse (Ibu Guru announces it). */
export const SystemPopup = ({ at, y = 310, emphasis = 0 }: { at: number; y?: number; emphasis?: number }) => {
	const f = useCurrentFrame();
	const pop = usePopAt(at, 10);
	if (pop < 0) return null;
	const pulse = 1 + emphasis * 0.04 * sin(f, 18);
	return (
		<UiBox name="system" x={40} y={y - 135} w={1000} h={270}>
			<g transform={`translate(540 ${y}) scale(${(0.5 + 0.5 * pop) * 0.97 * pulse})`}>
				<rect x={-490} y={-130} width={980} height={260} rx={34} fill="rgba(15,18,28,0.95)" stroke={emphasis > 0.5 ? '#FFD43B' : '#E63946'} strokeWidth={10} />
				<g transform={`translate(-400 -55) rotate(${sin(f, 12) * 12})`}>
					<path d="M-28 20 Q-28 -32 0 -34 Q28 -32 28 20 L36 30 H-36 Z" fill="#FFD43B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					<circle cy={38} r={9} fill="#FFD43B" stroke={INK} strokeWidth={5} />
				</g>
				<text x={-340} y={-38} fontFamily={LILITA} fontSize={60} fill="#FF6B6B">
					[SYSTEM]
				</text>
				<text x={0} y={44} textAnchor="middle" fontFamily={LILITA} fontSize={78} fill="#FFD43B" stroke={INK} strokeWidth={10} paintOrder="stroke">
					ULANGAN DADAKAN
				</text>
				<text x={0} y={112} textAnchor="middle" fontFamily={LILITA} fontSize={58} fill="#FFFFFF">
					BESOK!
				</text>
			</g>
		</UiBox>
	);
};

/** Closing CTA: a comment input where GURU is typed. Not an end screen: the chase keeps running behind it. */
export const CtaGuru = ({ at, y = 330 }: { at: number; y?: number }) => {
	const f = useCurrentFrame();
	const pop = usePopAt(at);
	if (pop < 0) return null;
	const typed = 'GURU'.slice(0, Math.max(0, Math.floor((f - at - 6) / 5)));
	return (
		<UiBox name="cta" x={120} y={y - 130} w={840} h={260}>
			<g transform={`translate(540 ${y}) scale(${0.5 + 0.5 * pop})`}>
				<rect x={-420} y={-130} width={840} height={260} rx={36} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
				<text x={0} y={-62} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={50} fill="#555E6B">
					Tulis di komentar:
				</text>
				<rect x={-370} y={-34} width={740} height={136} rx={30} fill="#F1F3F6" stroke={INK} strokeWidth={6} />
				<text x={0} y={72} textAnchor="middle" fontFamily={LILITA} fontSize={116} fill="#FFD43B" stroke={INK} strokeWidth={16} paintOrder="stroke">
					{typed}
					{Math.floor(f / 8) % 2 === 0 && typed.length < 4 ? '|' : ''}
				</text>
			</g>
		</UiBox>
	);
};
