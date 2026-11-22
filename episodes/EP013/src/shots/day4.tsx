import type { ReactNode } from 'react';
import { MovingSofa } from '../props/Ep13Props';
import { LivingLava } from '../sets/Ep13Sets';
import { SEAT_Y } from './sofas';

/**
 * Day 4 staging: the LAST sofa, parked near the kitchen doorway (rocking
 * gently), and the safe kitchen floor across the lava (LivingLava kitchen).
 */
export const LAST_SOFA = { x: 420, y: SEAT_Y };

export const lastSofaFeet = (g: number) => ({ x: LAST_SOFA.x - 20, y: SEAT_Y + Math.sin((g / 40) * Math.PI * 2) * 6 * 0.5 });

export const Day4Room = ({ g, children }: { g: number; children?: ReactNode }) => (
	<LivingLava kitchen platforms={<MovingSofa x={LAST_SOFA.x} y={LAST_SOFA.y} t={g} rock={0.5} color="#3FB5A8" />}>
		{children}
	</LivingLava>
);
