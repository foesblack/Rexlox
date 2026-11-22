import { useCurrentFrame } from 'remotion';
import { DayTitle, dayTitleText } from '../master';
import { useShot } from '../engine';
import { PLATFORM, StudyCorridor } from '../sets/Ep13Sets';
import { StudyDesk } from '../props/Ep13Props';
import { pointRight, proud } from '../rig/poses';
import { Rex, camOn, jumpArc, jumpPose } from './ep13';
import { CutShot } from './kit';

/**
 * Cues 14–16 — "Hari kedua!" / "Kamu harus melompati MEJA BELAJAR!"
 * The corridor: the study desk stands in the lava between the bedroom step
 * (left) and the living-room step (right). Rexlox sizes it up and jumps on.
 */
export const S05 = () => {
	const { len, c } = useShot();
	const J = { t0: c(16).s + 6, t1: c(16).s + 28 };
	return (
		<>
			<CutShot
				from={0}
				to={len}
				keys={[camOn(0, 1.0, 540, 1080), camOn(J.t0, 1.15, 330, 1060), camOn(len, 1.3, PLATFORM.desk.x, 1000)]}
				world={<Hop j={J} />}
			/>
			<DayTitle text={dayTitleText(2)} at={0} hold={8} />
		</>
	);
};

const Hop = ({ j }: { j: { t0: number; t1: number } }) => {
	const f = useCurrentFrame();
	const p = jumpArc(f, PLATFORM.corridorStart, PLATFORM.desk, j.t0, j.t1, 180);
	return (
		<StudyCorridor
			desk={<StudyDesk x={PLATFORM.desk.x} y={PLATFORM.desk.y} />}
		>
			<Rex x={p.x} y={p.y} pose={jumpPose(j.t0, j.t1, pointRight, proud)} expr={[[0, 'penasaran'], [j.t0 - 8, 'tekad'], [j.t1 + 2, 'senang']]} enter={0} />
		</StudyCorridor>
	);
};
