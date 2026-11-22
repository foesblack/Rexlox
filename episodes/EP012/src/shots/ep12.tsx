import type { ReactNode } from 'react';
import { IBU, REXLOX, AYAH } from '../master';
import { Actor, type ActorProps } from '../rig/Actor';
import type { PoseFn } from '../rig/poses';
import { HomeScene, Laptop, SofaSeatFront } from '../sets/Ambient';
import { NightTint, NightWindow } from '../sets/Ep12Sets';
import { AYAH_H2F, feetFor } from './kit';

/**
 * EP012 shot helpers. Characters always come from the repository masters
 * (src/master.ts): Rexlox, Ibu and Ayah are never redrawn. In the Roblox
 * world they keep the same look and get a nametag (Ibu = "IbuRexlox").
 */

type Placed = Omit<ActorProps, 'spec' | 'speaker'>;

/** Ibu (master preset), lip-synced to the IBU lines. */
export const Ibu = (p: Placed) => <Actor spec={IBU} speaker="IBU" seed={5} {...p} />;
/** Rexlox (master preset), lip-synced to the REXLOX lines. */
export const Rex = (p: Placed) => <Actor spec={REXLOX} speaker="REXLOX" seed={1} {...p} />;
/** Ayah (master preset, normal clothes), lip-synced to the AYAH lines. */
export const Ayah = (p: Placed) => <Actor spec={AYAH} speaker="AYAH" seed={13} {...p} />;

export const IBU_TAG = 'IbuRexlox';
export const REX_TAG = 'Rexlox';

/** Player list in the HUD (top right). */
export const SERVER_PLAYERS = ['IbuRexlox', 'Rexlox', 'Noob123', 'ProBuilder', 'SintaXD'];

/**
 * Living room with Rexlox on the sofa (laptop on his lap) and Ibu standing
 * on the image left. `night` switches the room to evening (ending).
 */
export const LivingRoom = ({
	rex,
	ibu,
	laptop = true,
	night = false,
	extra,
	children,
}: {
	rex?: { pose?: PoseFn; expr?: ActorProps['expr']; fx?: ActorProps['fx']; x?: number };
	ibu?: { pose?: PoseFn; expr?: ActorProps['expr']; fx?: ActorProps['fx']; x?: number; sit?: boolean; laptop?: boolean };
	laptop?: boolean;
	night?: boolean;
	extra?: ReactNode;
	children?: ReactNode;
}) => {
	const rexX = rex?.x ?? 760;
	const ibuX = ibu?.x ?? 300;
	return (
		<HomeScene table={!ibu?.sit}>
			{night ? <NightWindow /> : null}
			{rex ? <Rex x={rexX} y={feetFor(0.95, 1150)} unit={0.95} pose={rex.pose} expr={rex.expr} fx={rex.fx} /> : null}
			{ibu?.sit ? <Ibu x={ibuX} y={feetFor(0.95, 1150)} unit={0.95} pose={ibu.pose} expr={ibu.expr} fx={ibu.fx} /> : null}
			<SofaSeatFront y={1360} />
			{rex && laptop ? <Laptop x={rexX} y={1352} s={0.8} /> : null}
			{ibu?.sit && ibu.laptop ? <Laptop x={ibuX} y={1352} s={0.8} /> : null}
			{ibu && !ibu.sit ? <Ibu x={ibuX} y={feetFor(1.05, 1000)} unit={1.05} pose={ibu.pose} expr={ibu.expr} fx={ibu.fx} /> : null}
			{children}
			{night ? <NightTint glowX={540} glowY={760} /> : null}
			{extra}
		</HomeScene>
	);
};

/** Ayah's feet for a given unit and head-bottom line. */
export const ayahFeet = (unit: number, headBottom: number) => feetFor(unit, headBottom, AYAH_H2F);

/**
 * Camera that keeps a world point centered on screen: zoom z0 → z1 while the
 * centered point moves (wx, wy) → (wx1, wy1). (Camera maps a world point w to
 * 540 + (w − 540)·zoom − pan, so pan = (w − 540)·zoom centers it.)
 */
export const focus =
	(z0: number, z1: number, wx: number, wy: number, wx1 = wx, wy1 = wy) =>
	(len: number) => [
		{ frame: 0, zoom: z0, x: (wx - 540) * z0, y: (wy - 960) * z0 },
		{ frame: Math.max(1, len), zoom: z1, x: (wx1 - 540) * z1, y: (wy1 - 960) * z1 },
	];

/** Quick comedy zoom: snaps in over `snap` frames (eased by the camera keys), then a slow drift. */
export const quickZoom =
	(z0: number, z1: number, wx: number, wy: number, snap = 6) =>
	(len: number) => [
		{ frame: 0, zoom: z0, x: (wx - 540) * z0, y: (wy - 960) * z0 },
		{ frame: Math.min(snap, Math.max(1, len - 1)), zoom: z1, x: (wx - 540) * z1, y: (wy - 960) * z1 },
		{ frame: Math.max(snap + 1, len), zoom: z1 * 1.04, x: (wx - 540) * z1 * 1.04, y: (wy - 960) * z1 * 1.04 },
	];
