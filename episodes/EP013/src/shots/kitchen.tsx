import type { ReactNode } from 'react';
import { Newspaper } from '../sets/Ambient';
import { Kitchen } from '../sets/Ep13Sets';
import { DiningTable } from '../props/Ep13Props';
import { Overlay } from '../props/Overlay';
import type { ActorProps } from '../rig/Actor';
import { readPaper, type PoseFn } from '../rig/poses';
import { Ayah, Rex } from './ep13';

/**
 * Ending staging in the safe kitchen: Rexlox stands on the left (x ≈ 300),
 * Ayah sits at the dining table on the right (x 940), relaxed, eating
 * breakfast and reading the newspaper. Ayah = master preset in normal
 * clothes. The table front hides his legs (seated = body lowered).
 */
export const AYAH_SEAT = { x: 940, unit: 0.9 };
export const TABLE_Y = 1240;
export const REX_KITCHEN = { x: 300, y: 1450 };

/** Seated version of a pose (body lowered onto the chair). */
export const seated =
	(p: PoseFn): PoseFn =>
	(f, b) => ({ ...p(f, b), bodyY: 90 });

export const KitchenScene = ({
	rex,
	ayah,
	paper = 1,
	bite = 0,
	children,
}: {
	rex?: { pose?: PoseFn; expr?: ActorProps['expr']; fx?: ActorProps['fx']; x?: number };
	ayah?: { pose?: PoseFn; expr?: ActorProps['expr']; fx?: ActorProps['fx'] };
	/** Newspaper height: 1 = held up reading, 0 = lowered onto the table. */
	paper?: number;
	bite?: number;
	children?: ReactNode;
}) => (
	<Kitchen>
		{rex ? <Rex x={rex.x ?? REX_KITCHEN.x} y={REX_KITCHEN.y} pose={rex.pose} expr={rex.expr} fx={rex.fx} /> : null}
		<Ayah x={AYAH_SEAT.x} y={1450} unit={AYAH_SEAT.unit} pose={seated(ayah?.pose ?? readPaper)} expr={ayah?.expr ?? 'senang'} fx={ayah?.fx} />
		{/* Newspaper held in front of the chest (lowered when he talks) */}
		<Newspaper x={AYAH_SEAT.x} y={1230 + (1 - paper) * 90} s={0.82} />
		<Overlay>
			<DiningTable x={AYAH_SEAT.x} y={TABLE_Y} bite={bite} />
		</Overlay>
		{children}
	</Kitchen>
);
