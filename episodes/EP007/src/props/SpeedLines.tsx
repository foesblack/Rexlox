import { random, useCurrentFrame } from 'remotion';
import { INK } from '../master';
import { Overlay } from './Overlay';

/** Comic speed lines around the frame edge (screen layer), re-randomized every 2 frames. */
export const SpeedLines = ({ intensity = 1, color = '#FFFFFF' }: { intensity?: number; color?: string }) => {
	const frame = useCurrentFrame();
	if (intensity <= 0) return null;
	const step = Math.floor(frame / 2);
	return (
		<Overlay>
			<g transform="translate(540 960)" opacity={0.75 * intensity}>
				{Array.from({ length: 40 }, (_, i) => {
					const a = (i / 40) * Math.PI * 2 + random(`sl-a-${i}-${step}`) * 0.08;
					const r0 = 620 + random(`sl-r-${i}-${step}`) * 220;
					return (
						<path
							key={i}
							d={`M${Math.cos(a) * r0} ${Math.sin(a) * r0 * 1.6} L${Math.cos(a + 0.025) * 1500} ${Math.sin(a + 0.025) * 2400} L${Math.cos(a - 0.025) * 1500} ${Math.sin(a - 0.025) * 2400} Z`}
							fill={color}
							stroke={INK}
							strokeWidth={3}
						/>
					);
				})}
			</g>
		</Overlay>
	);
};
