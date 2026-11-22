import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { useShot } from '../engine';
import { balance, panicHead, seq } from '../rig/poses';
import { LivingLava, PLATFORM } from '../sets/Ep13Sets';
import { Overlay } from '../props/Overlay';
import { Rex, camOn, jumpArc, jumpPose } from './ep13';
import { Sofas, sofaAt } from './sofas';
import { CutShot } from './kit';

/**
 * Cues 27–29 — "Kamu harus melompat dari satu sofa ke sofa lainnya!"
 * Step → MovingSofa 0 → MovingSofa 1. Each jump aims at where the sofa WILL be
 * at landing; after landing Rexlox rides the sofa (feet = seat top + bob), arms
 * out for balance. The camera follows the platforms.
 */
export const S09 = () => {
	const { len, c, from } = useShot();
	const J1 = { t0: c(27).s + 10, t1: c(27).s + 30 };
	const J2 = { t0: c(28).s + 14, t1: c(28).s + 36 };
	const s0 = sofaAt(0, from + J1.t1);
	const s1 = sofaAt(1, from + J2.t1);
	return (
		<CutShot
			from={0}
			to={len}
			keys={[camOn(0, 1.2, 160, 1120), camOn(J1.t1, 1.25, s0.x, 1080), camOn(J2.t1, 1.25, s1.x, 1080), camOn(len, 1.3, s1.x + 20, 1060)]}
			world={<Hops j1={J1} j2={J2} />}
			screen={
				<Overlay>
					<ComicText text="HUP!" x={420} y={600} at={J1.t0} life={18} size={100} />
					<ComicText text="HUP!" x={720} y={600} at={J2.t0} life={18} size={100} />
				</Overlay>
			}
		/>
	);
};

const Hops = ({ j1, j2 }: { j1: { t0: number; t1: number }; j2: { t0: number; t1: number } }) => {
	const f = useCurrentFrame();
	const { from } = useShot();
	const g = from + f;
	const land0 = sofaAt(0, from + j1.t1);
	const land1 = sofaAt(1, from + j2.t1);
	let pos: { x: number; y: number };
	if (f < j1.t1) pos = jumpArc(f, PLATFORM.livingStart, land0, j1.t0, j1.t1, 200);
	else if (f < j2.t0) pos = sofaAt(0, g);
	else if (f < j2.t1) pos = jumpArc(f, sofaAt(0, from + j2.t0), land1, j2.t0, j2.t1, 200);
	else pos = sofaAt(1, g);
	return (
		<LivingLava platforms={<Sofas g={g} />}>
			<Rex
				x={pos.x}
				y={pos.y}
				pose={seq(
					[
						[-9999, jumpPose(j1.t0, j1.t1, panicHead, balance)],
						[j2.t0 - 10, jumpPose(j2.t0, j2.t1, balance, balance)],
					],
					6,
				)}
				expr={[
					[0, 'tekad'],
					[j1.t1, 'kaget'],
					[j2.t0 - 8, 'tekad'],
					[j2.t1, 'kaget'],
				]}
				enter={0}
			/>
		</LivingLava>
	);
};
