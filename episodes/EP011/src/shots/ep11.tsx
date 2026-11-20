import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { Classroom, FONT, INK, REXLOX, UI, type CharacterSpec, type Expression } from '../master';
import { MURID_BUDI, MURID_DANI, MURID_SINTA, NOOB } from '../npc/temporary';
import { Actor, type ActorProps } from '../rig/Actor';
import type { TearOptions } from '../rig/Tears';
import { bounce, celebrate, cheer, drive, seq, shock, slump, type PoseFn } from '../rig/poses';
import { ClassroomLife, DeskRow } from '../sets/Ep9Sets';
import { HomeScene, Laptop, SofaSeatFront } from '../sets/Ambient';
import { Exhaust, SportsCar } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { RobuxCounter } from '../props/Ui';
import { feetFor } from './kit';

/** EP011 shot helpers (from EP009). Real world; the Robux balance is a floating "wallet" counter (red when negative). */

/** Rexlox's magic Robux wallet (screen layer). */
export const Wallet = ({ from, to = from, at = 0, countFrames = 14, scale = 1, danger, y = 300 }: { from: number; to?: number; at?: number; countFrames?: number; scale?: number; danger?: boolean; y?: number }) => (
	<RobuxCounter from={from} to={to} at={at} countFrames={Math.max(1, countFrames)} y={y} scale={scale} danger={danger ?? to < 0} />
);

/* ---------------- Classroom ---------------- */

export type ClassMood = 'calm' | 'shock' | 'cheer' | 'sad' | 'panic';

const STUDENTS: { spec: CharacterSpec; x: number; seed: number }[] = [
	{ spec: MURID_SINTA, x: 150, seed: 9 },
	{ spec: MURID_BUDI, x: 400, seed: 7 },
	{ spec: NOOB, x: 680, seed: 5 },
	{ spec: MURID_DANI, x: 930, seed: 11 },
];

const moodPose = (mood: ClassMood, i: number): PoseFn | undefined =>
	mood === 'cheer' ? (i % 2 ? cheer : celebrate(26, 18 + i * 2)) : mood === 'shock' || mood === 'panic' ? shock : mood === 'sad' ? slump : i % 2 ? bounce(4, 30 + i * 4) : undefined;
const moodExpr = (mood: ClassMood): Expression => (mood === 'cheer' ? 'senang' : mood === 'shock' || mood === 'panic' ? 'kaget' : mood === 'sad' ? 'sedih' : 'senang');

/**
 * The classroom with students seated behind a row of desks (support
 * characters stay small and behind the leads). `board` = plain SVG content
 * for the whiteboard (x 136..944, y 316..764). `children` = lead characters,
 * drawn in front of the desks.
 */
export const ClassScene = ({
	board,
	mood = 'calm',
	students = true,
	moodAt = 0,
	children,
}: {
	board?: ReactNode;
	mood?: ClassMood;
	students?: boolean;
	/** Frame the mood starts (before it: calm). */
	moodAt?: number;
	children?: ReactNode;
}) => {
	const calm: PoseFn = () => ({});
	return (
		<>
			<Classroom board={board} />
			<ClassroomLife />
			{students
				? STUDENTS.map((s, i) => (
						<Actor
							key={s.seed}
							spec={s.spec}
							x={s.x}
							y={feetFor(0.62, 1250)}
							unit={0.62}
							seed={s.seed}
							pose={seq([[0, moodPose('calm', i) ?? calm], [moodAt + i * 2, moodPose(mood, i) ?? calm]], 8)}
							expr={[
								[0, 'senang'],
								[moodAt + i * 2, moodExpr(mood)],
							]}
							fx={mood === 'shock' ? ['shock'] : mood === 'cheer' ? ['sparkle'] : mood === 'sad' ? ['sweat'] : undefined}
							fxAt={moodAt}
						/>
					))
				: null}
			{students ? <DeskRow y={1400} xs={[150, 400, 680, 930]} w={230} /> : null}
			{children}
		</>
	);
};

/** Big whiteboard text (plain SVG for the Classroom board slot). Lines are centered on the board. */
export const BoardText = ({ lines, strike = false }: { lines: { text: string; color?: string; size?: number }[]; strike?: boolean }) => {
	const total = lines.reduce((s, l) => s + (l.size ?? 80) * 1.2, 0);
	let y = 540 - total / 2;
	return (
		<g>
			{lines.map((l, i) => {
				const size = l.size ?? 80;
				y += size * 1.2;
				return (
					<text key={i} x={540} y={y - size * 0.2} textAnchor="middle" fontFamily='"Lilita One", "Fredoka", sans-serif' fontSize={size} fill={l.color ?? '#2F4FC0'}>
						{l.text}
					</text>
				);
			})}
			{strike ? <path d="M190 360 L890 720 M890 360 L190 720" stroke="#E63946" strokeWidth={22} strokeLinecap="round" opacity={0.9} /> : null}
		</g>
	);
};

/* ---------------- Driving ---------------- */

/**
 * Rexlox driving the sports car (side-view car, front-view driver): the car
 * covers his lower body. (x, y) = road point under the car center.
 */
export const DrivingRexlox = ({ x, y, s = 1, moving = true, tag = false, expr = 'senang' }: { x: number; y: number; s?: number; moving?: boolean; tag?: boolean; expr?: ActorProps['expr'] }) => {
	const f = useCurrentFrame();
	const u = 0.78 * s;
	return (
		<>
			{/* Clip the driver at the door line so his legs never show under the car */}
			<div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 ${Math.max(0, 1920 - (y - 190 * s))}px 0)` }}>
				<Actor spec={REXLOX} x={x + 40 * s} y={feetFor(u, y - 300 * s)} unit={u} seed={1} pose={drive} expr={expr} enter={0} />
			</div>
			<Overlay>
				{moving ? <Exhaust x={x - 430 * s} y={y - 110 * s} t={f} /> : null}
				<SportsCar x={x} y={y} s={s} t={f} moving={moving} tag={tag} />
			</Overlay>
		</>
	);
};

/** Speech-free sign/label in the world (e.g. a "1 R$" sticker on something). */
export const WorldLabel = ({ x, y, text, color = '#5EEA6A', size = 48, rot = -6 }: { x: number; y: number; text: string; color?: string; size?: number; rot?: number }) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		<rect x={-(text.length * size * 0.32 + 30)} y={-size * 0.8} width={text.length * size * 0.64 + 60} height={size * 1.6} rx={16} fill={color} stroke={INK} strokeWidth={6} />
		<text x={0} y={size * 0.34} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={size} fill={INK}>
			{text}
		</text>
	</g>
);

/* ---------------- Living room sofa (EP011 Day 4 search) ---------------- */

/** Rexlox alone on the living-room sofa with the laptop (all ambient life on). */
export const SofaRex = ({
	pose,
	expr = 'senang',
	blinks,
	tears,
	quiver,
	eyesClosed,
	fx,
	laptop = true,
	screen,
	extra,
	rexX = 760,
}: {
	pose?: PoseFn;
	expr?: ActorProps['expr'];
	blinks?: number[];
	tears?: TearOptions;
	quiver?: number;
	eyesClosed?: number;
	fx?: ActorProps['fx'];
	laptop?: boolean;
	/** Content drawn over the laptop screen (centered, 228×142 units). */
	screen?: ReactNode;
	extra?: ReactNode;
	/** Rexlox seat x (760 = right seat; the laptop follows). */
	rexX?: number;
}) => (
	<HomeScene>
		<Actor spec={REXLOX} x={rexX} y={feetFor(0.95, 1150)} unit={0.95} seed={1} pose={pose} expr={expr} blinks={blinks} blinkFrames={4} tears={tears} quiver={quiver} eyesClosed={eyesClosed} fx={fx} />
		<SofaSeatFront y={1360} />
		{laptop ? <Laptop x={rexX} y={1352} s={0.8} /> : null}
		{laptop && screen ? (
			<Overlay>
				<g transform={`translate(${rexX} 1260) scale(0.8)`}>{screen}</g>
			</Overlay>
		) : null}
		{extra}
	</HomeScene>
);

/** Laptop screen overlay on SofaRex's laptop (screen center (760, 1260), scale 0.8). */
export const LAPTOP_SCREEN_EP11 = { x: 760, y: 1260, s: 0.8 };
