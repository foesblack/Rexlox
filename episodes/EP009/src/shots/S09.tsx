import { useCurrentFrame } from 'remotion';
import { Easing, interpolate } from 'remotion';
import { ComicText, type CharacterSpec } from '../master';
import { MURID_BUDI, MURID_DANI, MURID_SINTA, NOOB } from '../npc/temporary';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { seq, shock } from '../rig/poses';
import { SchoolFront } from '../sets/Ep9Sets';
import { Overlay } from '../props/Overlay';
import { DrivingRexlox } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cue 16 — "Semua murid langsung MELONGO!" The car pulls up at school, the students gape. */
export const S09 = () => {
	const { len } = useShot();
	return <CutShot from={0} to={len} keys={cam(0.95, 1.06, 0, 140, 0, -30)} shakes={[{ at: 20, amplitude: 6, durationInFrames: 6 }]} world={<Arrive />} />;
};

const KIDS: { spec: CharacterSpec; x: number; seed: number }[] = [
	{ spec: MURID_SINTA, x: 150, seed: 9 },
	{ spec: MURID_BUDI, x: 360, seed: 7 },
	{ spec: NOOB, x: 760, seed: 5 },
	{ spec: MURID_DANI, x: 960, seed: 11 },
];

const Arrive = () => {
	const f = useCurrentFrame();
	const x = interpolate(f, [0, 20], [-500, 520], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' });
	return (
		<>
			<SchoolFront />
			{KIDS.map((k, i) => (
				<Actor key={k.seed} spec={k.spec} x={k.x} y={feetFor(0.7, 1200)} unit={0.7} seed={k.seed} pose={seq([[0, () => ({})], [18 + i * 2, shock]], 8)} expr={[[0, 'senang'], [18 + i * 2, 'kaget']]} fx={['shock']} fxAt={18 + i * 2} />
			))}
			<DrivingRexlox x={x} y={1800} s={0.85} moving={f < 20} expr="senang" />
			<Overlay>
				<ComicText text="HAH?!" x={760} y={760} at={22} life={22} size={110} />
			</Overlay>
		</>
	);
};
