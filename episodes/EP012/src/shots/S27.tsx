import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { ComicText, FONT, UI } from '../master';
import { ramp, useShot } from '../engine';
import { BUILDERMAN } from '../npc/temporary';
import { Actor } from '../rig/Actor';
import { bargain, laugh, typing } from '../rig/poses';
import { MarketStall, RobloxWorld } from '../sets/Ep12Sets';
import { ChatBubble, DominoCrown, Sparkles } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, LivingRoom, focus, quickZoom } from './ep12';
import { CutShot, feetFor } from './kit';

/**
 * Cues 42–43 — Rexlox: "HAHAHA!" / "Di pasar, di Roblox, Ibu sama-sama jago nawar!"
 * Rexlox bursts out laughing on the sofa (quick zoom), then a quick split
 * screen: top = Ibu bargaining for vegetables at the market (MarketStall),
 * bottom = Ibu bargaining for the Domino Crown in Roblox. Back to Rexlox
 * laughing for the end of the line.
 */
export const S27 = () => {
	const { len, c } = useShot();
	const c43 = c(43).s;
	const B = c43 + 100;
	return (
		<>
			<CutShot from={0} to={c43} keys={quickZoom(1.15, 1.5, 300, 960)} world={<RexLaugh />} screen={<Haha />} />
			<CutShot from={c43} to={B} keys={[{ frame: 0, zoom: 1, x: 0, y: 0 }]} world={<Split />} />
			<CutShot from={B} to={len} keys={focus(1.4, 1.5, 300, 960)} world={<RexLaugh />} />
		</>
	);
};

const RexLaugh = () => <LivingRoom night laptop={false} rex={{ x: 300, pose: laugh, expr: 'senang' }} ibu={{ sit: true, laptop: true, x: 760, pose: typing, expr: 'tekad' }} />;

const Haha = () => (
	<Overlay>
		<ComicText text="HAHAHA!" x={760} y={480} at={2} life={56} size={110} />
	</Overlay>
);

/** One half of the split screen: a 1080x1920 scene shifted by `dy`, clipped to its half, slowly pushing in. */
const Half = ({ top, dy, children }: { top: boolean; dy: number; children: ReactNode }) => {
	const f = useCurrentFrame();
	const s = 1 + ramp(f, 0, 100) * 0.05;
	return (
		<div style={{ position: 'absolute', left: 0, top: top ? 0 : 960, width: 1080, height: 960, overflow: 'hidden' }}>
			<div style={{ position: 'absolute', left: 0, top: top ? dy : dy - 960, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: '540px 960px' }}>{children}</div>
		</div>
	);
};

const Split = () => {
	const f = useCurrentFrame();
	const slide = ramp(f, 0, 8);
	return (
		<>
			{/* Top: market — visible world y 420..1380 */}
			<div style={{ position: 'absolute', inset: 0, transform: `translateX(${(1 - slide) * -1080}px)` }}>
				<Half top dy={-420}>
					<MarketStall />
					<Actor spec={BUILDERMAN} x={830} y={feetFor(0.95, 960)} unit={0.95} seed={33} expr="kaget" nametag="Pedagang" />
					<Ibu x={320} y={feetFor(1.0, 990)} unit={1.0} pose={bargain} expr="tekad" />
					<Overlay>
						<ChatBubble x={560} y={720} text="Rp5.000 AJA!" at={6} size={48} />
					</Overlay>
				</Half>
			</div>
			{/* Bottom: Roblox — visible world y 300..1260 */}
			<div style={{ position: 'absolute', inset: 0, transform: `translateX(${(1 - slide) * 1080}px)` }}>
				<Half top={false} dy={660}>
					<RobloxWorld crowd={6} seed={14}>
						<Ibu x={330} y={feetFor(1.0, 900)} unit={1.0} pose={bargain} expr="tekad" nametag={IBU_TAG} hat="duck" />
						<Overlay>
							<g transform={`translate(820 ${1150 + Math.sin(f / 9) * 6})`}>
								<DominoCrown s={0.6} t={f} />
							</g>
							<Sparkles x={820} y={1060} r={160} count={6} />
							<ChatBubble x={760} y={800} text="200 R$ AJA!" at={14} size={48} />
						</Overlay>
					</RobloxWorld>
				</Half>
			</div>
			<SplitLabels />
		</>
	);
};

const SplitLabels = () => (
	<Overlay>
		<rect x={0} y={950} width={1080} height={20} fill="#FFFFFF" stroke="#0F121C" strokeWidth={6} />
		<Tag x={40} y={60} text="DI PASAR" color="#2FA84F" />
		<Tag x={40} y={1800} text="DI ROBLOX" color="#2865E8" />
	</Overlay>
);

const Tag = ({ x, y, text, color }: { x: number; y: number; text: string; color: string }) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={0} y={0} width={60 + text.length * 34} height={84} rx={20} fill={color} stroke="#0F121C" strokeWidth={7} />
		<text x={30} y={58} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={52} fill="#FFFFFF" stroke="#0F121C" strokeWidth={7} paintOrder="stroke">
			{text}
		</text>
	</g>
);
