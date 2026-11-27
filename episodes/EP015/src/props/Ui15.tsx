import type { ReactNode } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, INK, UI } from '../master';
import { countdownAt } from '../story/beats';
import { Overlay } from './Overlay';

/**
 * EP015 screen UI (outside the camera). Every panel carries data-ui / data-rect,
 * read by scripts/check-tree.mjs and scripts/check-world.mjs: it must not touch
 * a face, a caption, an action point or the frame edge.
 */

/** Screen-UI wrapper: tags the panel's rectangle (frame px) for the collision checks. */
export const UiBox = ({ name, x, y, w, h, children }: { name: string; x: number; y: number; w: number; h: number; children: ReactNode }) => (
	<Overlay>
		<g data-ui={name} data-rect={`${x} ${y} ${w} ${h}`}>
			{children}
		</g>
	</Overlay>
);

/** Countdown area (own safe zone, top centre, clear of the caption band and the Shorts top bar). */
export const COUNTDOWN_RECT = { x: 400, y: 150, w: 280, h: 150 } as const;

/** Portal countdown: big number in a dark pill; pops on every change; red at 3, 2, 1. */
export const Countdown = () => {
	const g = useCurrentFrame();
	const { fps } = useVideoConfig();
	const n = countdownAt(g);
	if (n === null) return null;
	let changed = g;
	while (changed > 0 && countdownAt(changed - 1) === n) changed--;
	const pop = spring({ frame: g - changed, fps, config: { damping: 11, mass: 0.5 } });
	const k = 0.82 + 0.18 * pop;
	const r = COUNTDOWN_RECT;
	const danger = n <= 3;
	return (
		<UiBox name="countdown" x={r.x} y={r.y} w={r.w} h={r.h}>
			<g transform={`translate(${r.x + r.w / 2} ${r.y + r.h / 2}) scale(${k})`}>
				<rect x={-r.w / 2} y={-r.h / 2} width={r.w} height={r.h} rx={36} fill="rgba(15,18,28,0.82)" stroke={INK} strokeWidth={6} />
				<text x={0} y={-36} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.semibold} fontSize={26} fill="#9FF3FF">
					PORTAL TV
				</text>
				<text x={0} y={48} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={96} fill={danger ? '#FF4B5C' : '#FFFFFF'} stroke={INK} strokeWidth={8} paintOrder="stroke">
					{`00:${String(n).padStart(2, '0')}`}
				</text>
			</g>
		</UiBox>
	);
};

/** Small, faint REXLOX watermark (top left, away from captions, countdown and the Shorts buttons). */
export const WATERMARK_RECT = { x: 40, y: 96, w: 190, h: 44 } as const;
export const Watermark = ({ hideFrom = Infinity }: { hideFrom?: number }) => {
	const g = useCurrentFrame();
	const r = WATERMARK_RECT;
	// Gone while the official comments panel covers the top of the frame (CTA).
	if (g >= hideFrom) return null;
	return (
		<UiBox name="watermark" x={r.x} y={r.y} w={r.w} h={r.h}>
			<text x={r.x + 8} y={r.y + 34} fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={34} fill="#FFFFFF" opacity={0.42} stroke={INK} strokeWidth={3} strokeOpacity={0.25} paintOrder="stroke">
				REXLOX
			</text>
		</UiBox>
	);
};
