import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { useShot } from '../engine';
import { balance, proud, shock, seq } from '../rig/poses';
import { LavaBedroom, PLATFORM } from '../sets/Ep13Sets';
import { DustCloud } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Rex, camOn, jumpArc, jumpPose } from './ep13';
import { CutShot } from './kit';

/**
 * Cues 10–13 — "Kamu melompat dari kasur ke kursi!" / "Dan berhasil mencapai pintu kamar!"
 * One tracking shot: feet set on the bed → jumpArc onto the chair (wobbly
 * landing, balance) → jumpArc onto the door step → relief. The camera follows
 * each jump; the lava keeps bubbling below.
 */
export const S04 = () => {
	const { len, c } = useShot();
	const J1 = { t0: c(10).s + 16, t1: c(10).s + 38 };
	const J2 = { t0: c(12).s + 10, t1: c(12).s + 34 };
	return (
		<CutShot
			from={0}
			to={len}
			keys={[
				camOn(0, 1.25, PLATFORM.bed.x + 80, 1000),
				camOn(J1.t0, 1.2, PLATFORM.bed.x + 120, 1000),
				camOn(J1.t1 + 6, 1.25, PLATFORM.chair.x, 1040),
				camOn(J2.t0, 1.2, PLATFORM.chair.x + 60, 1060),
				camOn(J2.t1 + 6, 1.3, PLATFORM.bedroomDoor.x - 80, 1130),
				camOn(len, 1.34, PLATFORM.bedroomDoor.x - 90, 1130),
			]}
			world={<Run j1={J1} j2={J2} />}
			screen={
				<Overlay>
					<ComicText text="HUP!" x={560} y={560} at={J1.t0} life={20} size={100} />
					<ComicText text="HUP!" x={760} y={560} at={J2.t0} life={20} size={100} />
				</Overlay>
			}
		/>
	);
};

const Run = ({ j1, j2 }: { j1: { t0: number; t1: number }; j2: { t0: number; t1: number } }) => {
	const f = useCurrentFrame();
	const a = jumpArc(f, PLATFORM.bed, PLATFORM.chair, j1.t0, j1.t1, 200);
	const b = jumpArc(f, PLATFORM.chair, PLATFORM.bedroomDoor, j2.t0, j2.t1, 170);
	const pos = f < j2.t0 ? a : b;
	const pose = seq(
		[
			[-9999, jumpPose(j1.t0, j1.t1, shock, balance)],
			[j2.t0 - 10, jumpPose(j2.t0, j2.t1, balance, proud)],
		],
		6,
	);
	return (
		<LavaBedroom blanket={false}>
			<Rex
				x={pos.x}
				y={pos.y}
				pose={pose}
				expr={[
					[0, 'kaget'],
					[j1.t0 - 8, 'tekad'],
					[j1.t1, 'kaget'],
					[j2.t0 - 8, 'tekad'],
					[j2.t1 + 4, 'senang'],
				]}
				enter={0}
			/>
			<Overlay>
				<DustCloud x={PLATFORM.chair.x} y={PLATFORM.chair.y} progress={Math.min(1, Math.max(0, (f - j1.t1) / 16))} size={0.32} />
				<DustCloud x={PLATFORM.bedroomDoor.x} y={PLATFORM.bedroomDoor.y} progress={Math.min(1, Math.max(0, (f - j2.t1) / 16))} size={0.32} />
			</Overlay>
		</LavaBedroom>
	);
};
