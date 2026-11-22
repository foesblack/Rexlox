import type { ReactNode } from 'react';
import { RobloxHouse } from '../sets/Ep12Sets';
import { Carpet } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';

/**
 * Day 4 staging inside the Roblox house. The carpet lies in the middle of the
 * floor the whole time (Rexlox searched everywhere else) — the GoldenKey is
 * hidden underneath and only shown once Ibu lifts it.
 */
export const CARPET = { x: 600, y: 1420, w: 560 };

export const HouseScene = ({ lift = 0, keyGlow = 0, t = 0, children }: { lift?: number; keyGlow?: number; t?: number; children?: ReactNode }) => (
	<>
		<RobloxHouse floorY={1300} />
		<Overlay>
			<Carpet x={CARPET.x} y={CARPET.y} w={CARPET.w} lift={lift} keyGlow={keyGlow} t={t} />
		</Overlay>
		{children}
	</>
);
