import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { Classroom, FONT, INK, OW, PAD, SetSvg, Sky, UI, type CharacterSpec } from '../master';
import { MURID_BUDI, MURID_DANI, MURID_SINTA, NOOB } from '../npc/temporary';
import { Actor } from '../rig/Actor';
import { write } from '../rig/poses';
import { Overlay } from '../props/Overlay';
import { Platform, SchoolBuild } from '../props/Ep14Props';
import { LavaFloor } from '../props/Ep13Props';
import { DriftClouds, SwayTree } from './Ambient';
import { DeskRow } from './Ep9Sets';

/**
 * EP014 worlds (Roblox-inspired, own designs). Characters stand at GROUND in
 * every world. Every set moves: clouds, trees, lava, flags, NPCs. Frames are cut-relative.
 */
export const GROUND = 1400;
export const LAVA_Y = 1490;
const W = 1080;

/** Sky + hills backdrop shared by the Obby and the school yard. */
const Backdrop = ({ id }: { id: string }) => (
	<SetSvg>
		<Sky id={id} bottom={900} />
		<path d={`M${-PAD} 1000 Q120 820 420 940 Q700 800 960 930 Q1180 850 ${W + PAD} 960 V2400 H${-PAD} Z`} fill="#8FD07A" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
	</SetSvg>
);

/**
 * Obby over lava. `platforms` = [x0, x1, color?][] with tops at GROUND. The lava
 * is drawn AFTER the children, so whoever falls in is really submerged.
 */
export const ObbyWorld = ({ platforms, children, front }: { platforms: [number, number, string?][]; children?: ReactNode; front?: ReactNode }) => (
	<>
		<Backdrop id="ep14-obby-sky" />
		<DriftClouds y={420} count={3} speed={0.5} seed={4} scale={0.6} />
		<Overlay>
			{/* Far floating platforms */}
			{[
				[-60, 860, 150],
				[330, 780, 120],
				[760, 850, 170],
				[1120, 790, 140],
			].map(([x, y, w], i) => (
				<g key={i}>
					<rect x={x} y={y} width={w} height={50} rx={10} fill={['#9A8DF0', '#FF8A65', '#FFD43B', '#4C9BFF'][i]} stroke={INK} strokeWidth={6} />
				</g>
			))}
			{platforms.map(([x0, x1, c], i) => (
				<Platform key={i} x0={x0} x1={x1} y={GROUND} color={c} />
			))}
		</Overlay>
		{children}
		<Overlay>
			<LavaFloor y={LAVA_Y} glow={0.6} />
			{front}
		</Overlay>
	</>
);

/** School yard: grass, path, fence, swaying trees and the school at `progress`. */
export const SchoolYard = ({ progress = 1, children }: { progress?: number; children?: ReactNode }) => (
	<>
		<Backdrop id="ep14-yard-sky" />
		<DriftClouds y={360} count={3} speed={0.5} seed={9} scale={0.6} />
		<Overlay>
			<rect x={-PAD} y={1170} width={W + PAD * 2} height={1200} fill="#7ED36A" stroke={INK} strokeWidth={OW} />
			<path d="M440 1170 L640 1170 L900 2400 L180 2400 Z" fill="#F3E7CF" stroke={INK} strokeWidth={6} />
			<SwayTree x={-60} y={1190} s={1.1} />
			<SwayTree x={1150} y={1190} s={1.2} phase={2} />
			<SchoolBuild x={540} y={1190} progress={progress} />
		</Overlay>
		{children}
	</>
);

/** Endless school street for the chase: everything scrolls left at `speed` px/frame (the runners stay framed). */
export const ScrollStreet = ({ speed = 16, children }: { speed?: number; children?: ReactNode }) => {
	const f = useCurrentFrame();
	const wrap = (x: number, span: number) => ((((x - f * speed) % span) + span) % span) - 500;
	return (
		<>
			<Backdrop id="ep14-street-sky" />
			<DriftClouds y={380} count={3} speed={0.8} seed={12} scale={0.6} />
			<Overlay>
				<rect x={-PAD} y={1120} width={W + PAD * 2} height={1200} fill="#7ED36A" stroke={INK} strokeWidth={OW} />
				{[0, 420, 840, 1260, 1680].map((x, i) => (
					<SwayTree key={i} x={wrap(x * 0.5 + x * 0.5, 2100)} y={1150} s={0.9} phase={i} />
				))}
				{Array.from({ length: 16 }, (_, i) => (
					<g key={i} transform={`translate(${wrap(i * 130, 2080)} 1180)`}>
						<rect x={-60} y={-90} width={130} height={18} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
						<rect x={-14} y={-130} width={28} height={130} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
					</g>
				))}
				<rect x={-PAD} y={1310} width={W + PAD * 2} height={300} fill="#F3E7CF" stroke={INK} strokeWidth={OW} />
				{Array.from({ length: 10 }, (_, i) => (
					<rect key={i} x={wrap(i * 210, 2100)} y={1530} width={110} height={16} rx={8} fill="#E2D2B1" />
				))}
			</Overlay>
			{children}
		</>
	);
};

const PUPILS: { spec: CharacterSpec; seed: number }[] = [
	{ spec: MURID_BUDI, seed: 61 },
	{ spec: MURID_SINTA, seed: 62 },
	{ spec: NOOB, seed: 63 },
	{ spec: MURID_DANI, seed: 64 },
];

/** Desk row in the class: feet y, unit and desk top (all pupils, incl. Rexlox, sit here). */
export const DESK = { feet: 1700, unit: 0.55, top: 1535 };

/** Classroom with "PR HARI INI" on the board. `back` = characters behind the desks, `pupils` = NPC x positions at the desks. */
export const ClassScene = ({ back, children, pupils = [], desks = [] }: { back?: ReactNode; children?: ReactNode; pupils?: number[]; desks?: number[] }) => {
	const f = useCurrentFrame();
	return (
		<>
			<Classroom
				board={
					<g>
						<text x={470} y={420} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={72} fill="#D7343F">
							PR HARI INI
						</text>
						{[0, 1].map((i) => (
							<rect key={i} x={190} y={470 + i * 46} width={Math.min(520, 120 + f * 6)} height={14} rx={7} fill="#9AA6B8" />
						))}
					</g>
				}
			/>
			{back}
			{pupils.map((x, i) => (
				<Actor key={x} spec={PUPILS[i % PUPILS.length].spec} x={x} y={DESK.feet} unit={DESK.unit} seed={PUPILS[i % PUPILS.length].seed} pose={write} expr={i % 2 ? 'sedih' : 'tekad'} shadow={false} />
			))}
			{children}
			{desks.length ? <DeskRow y={DESK.top} xs={desks} w={300} /> : null}
		</>
	);
};

/** NPC players running to the school door, shrinking into it one after another (always behind the main cast). */
export const RunToClass = ({ count = 7, every = 6 }: { count?: number; every?: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			{Array.from({ length: count }, (_, i) => {
				const t = Math.min(1, Math.max(0, (f - i * every + 14) / 40));
				if (t >= 1) return null;
				const from = i % 2 ? -220 - i * 30 : 1300 + i * 30;
				const u = 0.42 - t * 0.12;
				return <Actor key={i} spec={PUPILS[i % PUPILS.length].spec} x={from + (540 - from) * t} y={1270 - t * 70} unit={u} seed={70 + i} anim="run" expr="kaget" enter={0} />;
			})}
		</>
	);
};
