import type { ReactNode } from 'react';
import { BUILDERMAN } from '../npc/temporary';
import { Actor, type ActorProps } from '../rig/Actor';
import type { PoseFn } from '../rig/poses';
import { DuckDisplay, HatShop, ShopCounter } from '../sets/Ep12Sets';
import { feetFor } from './kit';

/**
 * Day 2 shop staging: the hat shop, the duck hat on its stand (left of the
 * counter) and the shopkeeper NPC behind the counter (temporary NPC, not a
 * master). The bargain is a fictional comedy scene — not a real Roblox
 * Marketplace feature.
 */
export const SELLER = { x: 860, unit: 0.95 };

export const ShopScene = ({
	seller,
	children,
	display = true,
}: {
	seller?: { pose?: PoseFn; expr?: ActorProps['expr']; fx?: ActorProps['fx'] };
	children?: ReactNode;
	display?: boolean;
}) => (
	<>
		<HatShop counter={false} />
		<Actor spec={BUILDERMAN} x={SELLER.x} y={feetFor(SELLER.unit, 1000)} unit={SELLER.unit} seed={31} pose={seller?.pose} expr={seller?.expr ?? 'senang'} fx={seller?.fx} nametag="PenjualTopi" />
		<ShopCounter />
		{display ? <DuckDisplay x={520} y={1300} s={1.0} /> : null}
		{children}
	</>
);
