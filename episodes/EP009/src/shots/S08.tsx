import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { Birds, Crowd } from '../sets/Ambient';
import { Street } from '../sets/Ep9Sets';
import { Overlay } from '../props/Overlay';
import { SpeedLines } from '../props/SpeedLines';
import { DrivingRexlox } from './ep9';
import { CutShot } from './kit';

/** Cue 15 — "Kamu langsung mengendarainya ke sekolah!" The camera tracks the car down the street. */
export const S08 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={(l) => [
				{ frame: 0, zoom: 1.0, x: -240, y: 160 },
				{ frame: l, zoom: 1.06, x: 260, y: 160 },
			]}
			world={<Drive span={len} />}
			screen={<SpeedLines intensity={0.5} />}
		/>
	);
};

const Drive = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			<Street time="pagi" />
			<Birds y={240} />
			<Crowd count={5} yMin={1130} yMax={1170} unit={0.32} seed={8} tags={0} />
			<DrivingRexlox x={-80 + ramp(f, 0, span) * 1160} y={1720} s={0.9} />
			<Overlay>
				<ComicText text="BRUUUM!" x={540} y={700} at={6} life={26} size={110} color="#FFD43B" />
			</Overlay>
		</>
	);
};
