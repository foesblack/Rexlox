import type { ReactNode } from 'react';
import { MURID_BUDI, NOOB } from '../npc/temporary';
import { Actor, type ActorProps } from '../rig/Actor';
import type { PoseFn } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { feetFor } from './kit';

/**
 * Day 3 staging: two players (temporary NPCs) on the plaza arena, one on each
 * side of frame, the sword between their hands. Hands of a horizontal arm at
 * unit 0.9 reach ≈ 333 px from the body center, so bodies at x 150 / 930
 * meet around x 540, shoulder height y ≈ 1046.
 */
export const FIGHT = { leftX: 150, rightX: 930, unit: 0.9, handY: 1046 };
export const fightFeet = feetFor(FIGHT.unit, 1040);

export const Fighters = ({
	left,
	right,
	children,
	crowd = 6,
	mood = 'stare',
	dx = 0,
}: {
	left: { pose?: PoseFn; expr?: ActorProps['expr']; fx?: ActorProps['fx'] };
	right: { pose?: PoseFn; expr?: ActorProps['expr']; fx?: ActorProps['fx'] };
	children?: ReactNode;
	crowd?: number;
	mood?: 'walk' | 'party' | 'stare';
	/** Move both fighters toward the center (px). */
	dx?: number;
}) => (
	<RobloxWorld crowd={crowd} seed={9} mood={mood}>
		<Actor spec={NOOB} x={FIGHT.leftX + dx} y={fightFeet} unit={FIGHT.unit} seed={41} pose={left.pose} expr={left.expr} fx={left.fx} nametag="Noob123" />
		<Actor spec={MURID_BUDI} x={FIGHT.rightX - dx} y={fightFeet} unit={FIGHT.unit} seed={42} pose={right.pose} expr={right.expr} fx={right.fx} nametag="ProBuilder" />
		{children}
	</RobloxWorld>
);
