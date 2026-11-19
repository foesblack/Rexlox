import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { IBU_GURU, INK, OW, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { headTurn, proud, seq, shock } from '../rig/poses';
import { LightRays } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { BoardText, ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 37–38 — "Tapi tiba-tiba... Ibu Guru datang sambil TERSENYUM!" (dramatic reveal at the door) */
export const S21 = () => {
	const { len, c } = useShot();
	const c38 = c(38).s;
	const board = <BoardText strike lines={[{ text: 'UJIAN', size: 150, color: '#E63946' }, { text: 'BATAL!', size: 110, color: '#1F9E4A' }]} />;
	return (
		<>
			{/* Cut 1: "Tapi tiba-tiba..." — the party freezes; everyone turns to the door */}
			<CutShot
				from={0}
				to={c38}
				keys={cam(1.0, 1.12, 0, 60)}
				world={
					<ClassScene board={board} mood="shock" moodAt={8}>
						<ClassDoor open={0} />
						<Actor spec={REXLOX} x={860} y={feetFor(1.0, 1140)} unit={1.0} seed={1} pose={seq([[0, proud], [8, headTurn(-1, 8)]], 8)} expr={[[0, 'senang'], [8, 'penasaran']]} />
					</ClassScene>
				}
			/>
			{/* Cut 2: the door swings open — Ibu Guru, smiling (dramatic light) */}
			<CutShot from={c38} to={len} keys={cam(1.05, 1.22, -260, 60, -40, 0)} world={<Reveal board={board} />} />
		</>
	);
};

/** Classroom door on the left wall (frame x 40..300), opening outward. */
export const ClassDoor = ({ open }: { open: number }) => (
	<Overlay>
		<rect x={30} y={640} width={280} height={620} fill="#FFF3A6" stroke={INK} strokeWidth={OW} />
		<g transform={`translate(40 0) scale(${1 - 0.8 * Math.max(0, Math.min(1, open))} 1) translate(-40 0)`}>
			<rect x={40} y={650} width={260} height={610} fill="#8A5A3A" stroke={INK} strokeWidth={OW} />
			<rect x={70} y={690} width={200} height={180} rx={10} fill="#BFE6F7" stroke={INK} strokeWidth={5} />
			<circle cx={270} cy={980} r={14} fill="#FFD43B" stroke={INK} strokeWidth={5} />
		</g>
	</Overlay>
);

const Reveal = ({ board }: { board: ReactNode }) => {
	const f = useCurrentFrame();
	return (
		<ClassScene board={board} mood="shock" moodAt={0}>
			<Overlay>
				<LightRays x={170} y={950} r={700} t={f} opacity={0.4 * ramp(f, 0, 10)} />
			</Overlay>
			<ClassDoor open={ramp(f, 0, 10)} />
			<Actor spec={IBU_GURU} x={170 + ramp(f, 8, 30) * 220} y={feetFor(1.05, 1120)} unit={1.05} seed={3} anim={(t) => (t < 30 ? 'walk' : 'idle')} pose={seq([[0, () => ({})], [30, proud]], 8)} expr="senang" fx={['sparkle']} fxAt={12} enter={0} />
			<Actor spec={REXLOX} x={880} y={feetFor(0.9, 1160)} unit={0.9} seed={1} pose={shock} expr="kaget" fx={['sweat']} />
		</ClassScene>
	);
};
