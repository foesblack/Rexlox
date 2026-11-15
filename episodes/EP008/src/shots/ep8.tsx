import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { AYAH, REXLOX, RobloxHud } from '../master';
import { buttonPress, LightRays, RedButton } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { RobuxCounter } from '../props/Ui';
import { Actor, type ActorProps } from '../rig/Actor';
import { give, playDevice, press, pressHits, type PoseFn } from '../rig/poses';
import { HomeScene, Laptop, Newspaper, SofaSeatFront } from '../sets/Ambient';
import { AYAH_H2F, PLAYERS, feetFor } from './kit';

/**
 * EP008 shot helpers.
 *
 * Button placement: the master R6 hand at arm angle 30° (press contact) is
 * ≈205 units above the feet and ≈274 units right of the body center, so a
 * button of scale 0.85 × unit placed 300 × unit to the right of a character
 * standing on the same ground has its cap right under the hand (character's
 * left arm, image right). Ayah is bigger (head-to-feet 462): 340 / 0.98.
 */
export const BTN_REX = { dx: 300, dy: 6, s: 0.85 };
export const BTN_AYAH = { dx: 340, dy: 6, s: 0.98 };

/** The red button next to a character standing at (x, y) with `unit`, pressed on `hits` (cut-relative frames). */
export const ButtonBeside = ({
	x,
	y,
	unit,
	hits = [],
	glow = 0.6,
	ayah = false,
	rays = false,
}: {
	x: number;
	y: number;
	unit: number;
	hits?: number[];
	glow?: number;
	ayah?: boolean;
	rays?: boolean;
}) => {
	const f = useCurrentFrame();
	const d = ayah ? BTN_AYAH : BTN_REX;
	const bx = x + d.dx * unit;
	const by = y + d.dy * unit;
	return (
		<Overlay>
			{rays ? <LightRays x={bx} y={by - 140 * d.s * unit} r={480 * unit} t={f} /> : null}
			<RedButton x={bx} y={by} s={d.s * unit} pressed={buttonPress(f, hits)} glow={glow} t={f} />
		</Overlay>
	);
};

/**
 * Rexlox (left, character's left arm) and Ayah (right, character's right arm)
 * pressing ONE button between them, alternating every `period / 2` frames.
 * Returns the combined contact frames via `twoPressHits`.
 */
export const twoPressHits = (len: number, period = 20) => [...pressHits(len, period, 0), ...pressHits(len, period, period / 2)].sort((a, b) => a - b);

export const TwoPress = ({ unit = 0.9, period = 20, bx = 540 }: { unit?: number; period?: number; bx?: number }) => {
	const f = useCurrentFrame();
	const yR = feetFor(unit, 1120);
	const yA = feetFor(unit, 1100, AYAH_H2F);
	return (
		<>
			<Overlay>
				<RedButton x={bx} y={(yR + yA) / 2} s={0.82 * unit} pressed={buttonPress(f, twoPressHits(400, period))} glow={1} t={f} />
			</Overlay>
			<Actor spec={REXLOX} x={bx - BTN_REX.dx * unit} y={yR} unit={unit} seed={1} pose={press(period, 0, 'left')} expr="senang" />
			<Actor spec={AYAH} x={bx + BTN_AYAH.dx * unit} y={yA} unit={unit} seed={13} pose={press(period, period / 2, 'right')} expr="senang" />
		</>
	);
};

/* ---------- Real home: the family on the sofa (owner request: "suasana dalam rumah") ---------- */

/** Seated positions on the master sofa (sofaY 1080; the seat front hides the legs). */
export const SEAT = {
	rexX: 760,
	ayahX: 300,
	rexY: feetFor(0.95, 1150),
	ayahY: feetFor(0.95, 1120, AYAH_H2F),
	/** Laptop base on Rexlox's lap; its screen center is LAPTOP_SCREEN. */
	laptopY: 1352,
};
export const LAPTOP_SCREEN = { x: SEAT.rexX, y: SEAT.laptopY - 92 };

type Seated = {
	pose?: PoseFn;
	expr?: ActorProps['expr'];
	speaker?: string;
	fx?: ActorProps['fx'];
	fxAt?: number;
	x?: number;
};

/**
 * The living room with Ayah (left, newspaper) and Rexlox (right, laptop) on
 * the sofa, plus all ambient life (window, curtains, clock, mug steam).
 * Pass `ayah={null}` / `rex={null}` to leave someone out; `extra` is drawn
 * in front of the sofa (standing characters, props).
 */
export const SofaFamily = ({
	rex = {},
	ayah = {},
	laptop = 'rex',
	paper = true,
	extra,
}: {
	rex?: Seated | null;
	ayah?: Seated | null;
	laptop?: 'rex' | 'ayah' | 'none';
	paper?: boolean;
	extra?: ReactNode;
}) => (
	<HomeScene>
		{ayah ? <Actor spec={AYAH} x={ayah.x ?? SEAT.ayahX} y={SEAT.ayahY} unit={0.95} seed={13} pose={ayah.pose ?? give} expr={ayah.expr ?? 'senang'} speaker={ayah.speaker} fx={ayah.fx} fxAt={ayah.fxAt} /> : null}
		{rex ? <Actor spec={REXLOX} x={rex.x ?? SEAT.rexX} y={SEAT.rexY} unit={0.95} seed={1} pose={rex.pose ?? playDevice} expr={rex.expr ?? 'senang'} speaker={rex.speaker} fx={rex.fx} fxAt={rex.fxAt} /> : null}
		<SofaSeatFront y={1360} />
		{paper && ayah ? <Newspaper x={ayah.x ?? SEAT.ayahX} y={1235} s={0.85} /> : null}
		{laptop === 'rex' && rex ? <Laptop x={rex.x ?? SEAT.rexX} y={SEAT.laptopY} s={0.8} /> : null}
		{laptop === 'ayah' && ayah ? <Laptop x={ayah.x ?? SEAT.ayahX} y={SEAT.laptopY} s={0.8} /> : null}
		{extra}
	</HomeScene>
);

/** Standard game HUD with the Robux counter (screen layer). */
export const Hud = ({
	from,
	to = from,
	at = 0,
	countFrames = 20,
	players = PLAYERS,
	danger = false,
	scale = 1,
}: {
	from: number;
	to?: number;
	at?: number;
	countFrames?: number;
	players?: number;
	danger?: boolean;
	scale?: number;
}) => (
	<>
		<RobloxHud players={players} />
		<RobuxCounter from={from} to={to} at={at} countFrames={countFrames} y={330} scale={scale} danger={danger} />
	</>
);
