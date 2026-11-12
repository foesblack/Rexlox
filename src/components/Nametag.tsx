import { REXLOX_ANCHORS, REXLOX_VIEW } from '../characters/Rexlox';
import type { RexloxPose } from '../characters/rexloxPoses';
import { FONT, UI } from '../style/tokens';

/** Where a <Rexlox height={h} /> is placed in the frame (top-left of its SVG box). */
export type RexloxPlacement = { left: number; top: number; height: number };

/** Converts a Rexlox viewBox point to frame pixels for a given placement. */
export const rexloxToFrame = (place: RexloxPlacement, p: { x: number; y: number }) => {
	const s = place.height / REXLOX_VIEW.h;
	return { x: place.left + (p.x - REXLOX_VIEW.x) * s, y: place.top + (p.y - REXLOX_VIEW.y) * s };
};

/** Top of Rexlox's hair in frame pixels, following the rig's body and head offsets. */
export const rexloxHeadTop = (place: RexloxPlacement, pose?: RexloxPose) => {
	const s = place.height / REXLOX_VIEW.h;
	const p = rexloxToFrame(place, REXLOX_ANCHORS.hairTop);
	if (!pose) return p;
	return { x: p.x + pose.bodyX * s, y: p.y + (pose.bodyY + pose.torsoY + pose.headY) * s };
};

export type NametagProps = {
	text: string;
	/** Bottom-center anchor of the tag (e.g. from rexloxHeadTop). */
	x: number;
	y: number;
	/** Gap above the anchor in px. */
	gap?: number;
	fontSize?: number;
};

/** Roblox-style name label: dark translucent rounded pill with white bold text. */
export const Nametag = ({ text, x, y, gap = 28, fontSize = 46 }: NametagProps) => {
	const padX = fontSize * 0.55;
	const h = fontSize * 1.45;
	const w = text.length * fontSize * 0.6 + padX * 2;
	return (
		<svg
			width={1080}
			height={1920}
			viewBox="0 0 1080 1920"
			style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
		>
			<g transform={`translate(${x} ${y - gap - h / 2})`}>
				<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={UI.nametag.fill} />
				<text
					y={fontSize * 0.36}
					textAnchor="middle"
					fontFamily={UI.fontFamily}
					fontWeight={FONT.semibold}
					fontSize={fontSize}
					fill={UI.nametag.text}
				>
					{text}
				</text>
			</g>
		</svg>
	);
};
