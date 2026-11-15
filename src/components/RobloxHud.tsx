import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, UI } from '../style/tokens';

/**
 * RobloxHud (SCENE_STYLE.md §0.6): game-style screen overlay for shots inside
 * the game world. Generic shapes only, no platform logos:
 * - two rounded buttons at the top left (menu, chat);
 * - a "Pemain" pill with a player icon and count at the top right;
 * - optional chat box under the buttons (messages appear at their frame) with a typing line;
 * - optional player list under the pill.
 * Screen layer: not moved by the camera.
 */

export type ChatMessage = { user: string; color: string; text: string; at: number };

export type RobloxHudProps = {
	players?: number;
	/** Frame at which the player count goes up by one (someone joins). */
	joinAt?: number;
	chat?: ChatMessage[];
	/** Text typed into the chat input line, starting at `at`. */
	typing?: { text: string; at: number };
	playerList?: string[];
};

export const HUD_PANEL = 'rgba(15, 18, 28, 0.78)';

const Button = ({ x, y, icon }: { x: number; y: number; icon: 'menu' | 'chat' }) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-36} y={-36} width={72} height={72} rx={16} fill={HUD_PANEL} />
		{icon === 'menu' ? (
			[-14, 0, 14].map((dy) => <rect key={dy} x={-18} y={dy - 3} width={36} height={6} rx={3} fill="#FFFFFF" />)
		) : (
			<path d="M-18 -14 H18 Q22 -14 22 -10 V8 Q22 12 18 12 H-4 L-14 20 L-12 12 H-18 Q-22 12 -22 8 V-10 Q-22 -14 -18 -14 Z" fill="#FFFFFF" />
		)}
	</g>
);

const PlayerIcon = ({ x, y }: { x: number; y: number }) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-9} y={-16} width={18} height={14} rx={4} fill="#FFFFFF" />
		<rect x={-13} y={0} width={26} height={16} rx={5} fill="#FFFFFF" />
	</g>
);

export const RobloxHud = ({ players, joinAt, chat, typing, playerList }: RobloxHudProps) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const joined = joinAt !== undefined && frame >= joinAt;
	const count = players !== undefined ? players + (joined ? 1 : 0) : undefined;
	const bump = joined ? spring({ frame: frame - (joinAt ?? 0), fps, config: { damping: 8, mass: 0.4 } }) : 0;
	const bumpScale = joined ? 1 + 0.3 * Math.sin(Math.PI * Math.min(1, bump)) : 1;
	const visible = (chat ?? []).filter((m) => frame >= m.at).slice(-4);
	const chatH = 30 + visible.length * 52 + (typing && frame >= typing.at ? 76 : 0);
	return (
		<AbsoluteFill style={{ pointerEvents: 'none' }}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
				<Button x={70} y={84} icon="menu" />
				<Button x={158} y={84} icon="chat" />
				{count !== undefined ? (
					<g transform="translate(890 84)">
						<rect x={-150} y={-36} width={300} height={72} rx={22} fill={HUD_PANEL} />
						<text x={-128} y={13} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={36} fill="#FFFFFF">
							Pemain
						</text>
						<g transform={`translate(78 0) scale(${bumpScale})`}>
							<rect x={-50} y={-26} width={112} height={52} rx={16} fill="rgba(255,255,255,0.16)" />
							<PlayerIcon x={-26} y={0} />
							<text x={0} y={13} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={36} fill="#FFFFFF">
								{count}
							</text>
						</g>
					</g>
				) : null}
				{playerList && playerList.length > 0 ? (
					<g transform="translate(740 134)">
						<rect x={0} y={0} width={300} height={24 + playerList.length * 44} rx={18} fill={HUD_PANEL} />
						{playerList.map((n, i) => (
							<text key={n} x={22} y={48 + i * 44} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={32} fill={i === 0 ? '#FFD43B' : '#FFFFFF'}>
								{n}
							</text>
						))}
					</g>
				) : null}
				{visible.length > 0 || (typing && frame >= typing.at) ? (
					<g transform="translate(34 136)">
						<rect x={0} y={0} width={680} height={chatH} rx={22} fill={HUD_PANEL} />
						{visible.map((m, i) => (
							<text
								key={`${m.user}-${m.at}`}
								x={24}
								y={52 + i * 52}
								opacity={interpolate(frame - m.at, [0, 6], [0, 1], { extrapolateRight: 'clamp' })}
								fontFamily={UI.fontFamily}
								fontWeight={FONT.bold}
								fontSize={34}
							>
								<tspan fill={m.color}>{m.user}:</tspan>
								<tspan fill="#FFFFFF"> {m.text}</tspan>
							</text>
						))}
						{typing && frame >= typing.at ? (
							<g transform={`translate(16 ${18 + visible.length * 52})`}>
								<rect x={0} y={0} width={648} height={58} rx={16} fill="#FFFFFF" stroke={UI.ink} strokeWidth={4} />
								<text x={20} y={40} fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={32} fill={UI.ink}>
									{typing.text.slice(0, Math.max(0, Math.floor((frame - typing.at) / 2)))}
									{Math.floor(frame / 8) % 2 === 0 ? '|' : ''}
								</text>
							</g>
						) : null}
					</g>
				) : null}
			</svg>
		</AbsoluteFill>
	);
};
