import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
const UI = { ink: '#0f121c', fontFamily: 'Fredoka' };
const FONT = { bold: 700, semibold: 600 };

/**
 * CommentsPanel (SCENE_STYLE.md §0.9): the ending call-to-action as an app-style
 * comments list sliding down from the top: title + count, 3–4 comments with a
 * blocky avatar, name, text and a heart with a like count; the first comment
 * can be pinned. Names and texts must be our own (not from other videos).
 * Screen layer. No end screen: the video still ends when the narration ends.
 */
export type CommentItem = {
	user: string;
	text: string;
	likes: string;
	/** Avatar colors: head, body. */
	avatar?: { head: string; body: string };
	pinned?: boolean;
};

export type CommentsPanelProps = {
	comments: CommentItem[];
	/** Header count text, e.g. "24,6 rb". */
	count?: string;
	at?: number;
	/** Frames between comments appearing. */
	stagger?: number;
};

const INK = UI.ink;

const Heart = ({ x, y }: { x: number; y: number }) => (
	<path
		transform={`translate(${x} ${y}) scale(0.9)`}
		d="M0 18 C-26 2 -22 -20 -8 -20 C-3 -20 0 -15 0 -12 C0 -15 3 -20 8 -20 C22 -20 26 2 0 18 Z"
		fill="#FF4B5C"
		stroke={INK}
		strokeWidth={4}
		strokeLinejoin="round"
	/>
);

export const CommentsPanel = ({ comments, count = '', at = 0, stagger = 8 }: CommentsPanelProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const f = frame - at;
	if (f < 0) return null;
	const slide = spring({ frame: f, fps, config: { damping: 14, mass: 0.7 } });
	const rowH = 132;
	const W = 960;
	const H = 110 + comments.length * rowH + 100;
	const x0 = (1080 - W) / 2;
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
				<g transform={`translate(${x0} ${interpolate(slide, [0, 1], [-H - 40, 60])})`}>
					<rect x={0} y={0} width={W} height={H} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
					<text x={40} y={74} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={48} fill={INK}>
						Komentar
						<tspan fill="#6C7480" fontWeight={FONT.semibold} fontSize={38}>
							{count ? `  ${count}` : ''}
						</tspan>
					</text>
					<line x1={0} y1={104} x2={W} y2={104} stroke="#E3E8EF" strokeWidth={4} />
					{comments.map((c, i) => {
						const p = spring({ frame: f - 8 - i * stagger, fps, config: { damping: 12 } });
						if (f - 8 - i * stagger < 0) return null;
						const y = 110 + i * rowH;
						const av = c.avatar ?? { head: '#F8D038', body: '#2865E8' };
						return (
							<g key={i} transform={`translate(${(1 - p) * 60} ${y})`} opacity={Math.min(1, p * 1.5)}>
								<circle cx={80} cy={64} r={44} fill="#EEF2F6" stroke={INK} strokeWidth={5} />
								<rect x={62} y={34} width={36} height={32} rx={7} fill={av.head} stroke={INK} strokeWidth={4} />
								<rect x={56} y={66} width={48} height={28} rx={7} fill={av.body} stroke={INK} strokeWidth={4} />
								{c.pinned ? (
									<text x={146} y={34} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={26} fill="#6C7480">
										Disematkan
									</text>
								) : null}
								<text x={146} y={c.pinned ? 66 : 50} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={32} fill="#6C7480">
									@{c.user}
								</text>
								<text x={146} y={c.pinned ? 112 : 100} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={46} fill={INK}>
									{c.text}
								</text>
								<Heart x={W - 80} y={52} />
								<text x={W - 80} y={104} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={28} fill="#6C7480">
									{c.likes}
								</text>
							</g>
						);
					})}
					<g transform={`translate(30 ${H - 86})`}>
						<rect x={0} y={0} width={W - 60} height={64} rx={32} fill="#EEF2F6" />
						<text x={30} y={43} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={30} fill="#9AA6B8">
							Tambahkan komentar...
						</text>
					</g>
				</g>
			</svg>
		</AbsoluteFill>
	);
};
