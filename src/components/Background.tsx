import { AbsoluteFill } from 'remotion';
import { OUTLINE, SCENE } from '../style/tokens';

export type BackgroundProps = {
	/** y of the floor's back edge in the 1080x1920 frame. */
	floorY?: number;
	/** Center of the soft floor shadow (usually under the character). */
	shadowX?: number;
	shadowY?: number;
};

/**
 * Simple scene background: vertical sky gradient and a flat floor with a soft
 * shadow band at its back edge and a soft pool of shade under the character.
 * Drawn larger than the frame so camera zoom/pan/shake never shows an edge.
 */
export const Background = ({ floorY = 1300, shadowX = 540, shadowY = 1480 }: BackgroundProps) => {
	const pad = 400;
	return (
		<AbsoluteFill>
			<svg
				width={1080 + pad * 2}
				height={1920 + pad * 2}
				viewBox={`${-pad} ${-pad} ${1080 + pad * 2} ${1920 + pad * 2}`}
				style={{ position: 'absolute', left: -pad, top: -pad }}
			>
				<defs>
					<linearGradient id="rx-bg-sky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={SCENE.sky.top} />
						<stop offset="1" stopColor={SCENE.sky.bottom} />
					</linearGradient>
					<linearGradient id="rx-bg-floor-edge" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={SCENE.floor.shade} stopOpacity={1} />
						<stop offset="1" stopColor={SCENE.floor.shade} stopOpacity={0} />
					</linearGradient>
					<radialGradient id="rx-bg-pool" cx="0.5" cy="0.5" r="0.5">
						<stop offset="0" stopColor={SCENE.floor.shade} stopOpacity={0.75} />
						<stop offset="1" stopColor={SCENE.floor.shade} stopOpacity={0} />
					</radialGradient>
				</defs>
				{/* Sky */}
				<rect x={-pad} y={-pad} width={1080 + pad * 2} height={floorY + pad} fill="url(#rx-bg-sky)" />
				{/* Floor: base, soft shadow band at the back edge, outline at the edge */}
				<rect x={-pad} y={floorY} width={1080 + pad * 2} height={1920 - floorY + pad} fill={SCENE.floor.base} />
				<rect x={-pad} y={floorY} width={1080 + pad * 2} height={140} fill="url(#rx-bg-floor-edge)" />
				<line x1={-pad} y1={floorY} x2={1080 + pad} y2={floorY} stroke={SCENE.floor.edge} strokeWidth={OUTLINE.width} />
				{/* Soft pool of shade under the character */}
				<ellipse cx={shadowX} cy={shadowY} rx={430} ry={90} fill="url(#rx-bg-pool)" />
			</svg>
		</AbsoluteFill>
	);
};
