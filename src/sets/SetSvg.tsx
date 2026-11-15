import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { OUTLINE, SCENE } from '../style/tokens';

/**
 * Shared helpers for the style v2 sets (SCENE_STYLE.md §0.3).
 * Sets are drawn PAD px larger than the frame on every side so camera zoom,
 * pan and shake never show an edge. Flat colors + dark outline (bible §3).
 */
export const PAD = 400;
export const W = 1080;
export const H = 1920;
export const INK = OUTLINE.color;
export const OW = OUTLINE.width;

export const SetSvg = ({ children, pad = PAD }: { children: ReactNode; pad?: number }) => (
	<AbsoluteFill style={{ pointerEvents: 'none' }}>
		<svg
			width={W + pad * 2}
			height={H + pad * 2}
			viewBox={`${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}`}
			style={{ position: 'absolute', left: -pad, top: -pad }}
		>
			{children}
		</svg>
	</AbsoluteFill>
);

export const Sky = ({ id, top = -PAD * 3, bottom }: { id: string; top?: number; bottom: number }) => (
	<>
		<defs>
			<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={SCENE.sky.top} />
				<stop offset="1" stopColor={SCENE.sky.bottom} />
			</linearGradient>
		</defs>
		<rect x={-PAD} y={top} width={W + PAD * 2} height={bottom - top} fill={`url(#${id})`} />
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

export const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-16} y={-70} width={32} height={80} fill="#8A5A3A" stroke={INK} strokeWidth={6} />
		<circle cx={0} cy={-120} r={80} fill="#4EA83B" stroke={INK} strokeWidth={OW} />
		<path d="M40 -170 A80 80 0 0 1 60 -70 L20 -100 Z" fill="#3B8A2C" />
		<circle cx={0} cy={-120} r={80} fill="none" stroke={INK} strokeWidth={OW} />
	</g>
);
