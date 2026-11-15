import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, IBU } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { run, shock } from '../rig/poses';
import { HomeHallway } from '../sets/Ep8Sets';
import { DustCloud } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cue 58 — "AYAHNYA MALAH IKUT KABUR!" Ayah bolts out of the front door, Ibu stunned. */
export const S25 = () => {
	const { len } = useShot();
	return <CutShot from={0} to={len} keys={cam(1.0, 1.06, -40, 40, 60, 0)} world={<Bolt span={len} />} />;
};

const Bolt = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 4, Math.max(8, span - 6));
	const x = 260 + p * 1000;
	const y = feetFor(1.0, 1080, AYAH_H2F);
	return (
		<>
			<HomeHallway floorY={1500} doorOpen={1} />
			<Actor spec={IBU} x={150} y={feetFor(1.0, 1080)} unit={1.0} seed={17} pose={shock} expr="kaget" fx={['shock']} />
			<Overlay>
				<DustCloud x={x - 160} y={y} progress={ramp(f, 6, span)} size={0.6} />
			</Overlay>
			<Actor spec={AYAH} x={x} y={y} unit={1.0} seed={13} anim="run" pose={run} expr="kaget" fx={['sweat']} enter={0} />
			<Overlay>
				<ComicText text="WUSH!" x={540} y={560} at={8} life={18} size={110} />
			</Overlay>
		</>
	);
};
