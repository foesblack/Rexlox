import { useCurrentFrame } from 'remotion';
import { ComicText, DayTitle, REXLOX, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { gesture, proud, seq } from '../rig/poses';
import { Birds, Crowd } from '../sets/Ambient';
import { SchoolFront } from '../sets/Ep9Sets';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 31–33 — "Hari keempat! Kamu datang ke sekolah dengan penuh percaya diri!
 * Karena sekarang sekolah itu MILIKMU!"
 */
export const S18 = () => {
	const { len, c } = useShot();
	const c32 = c(32).s;
	const c33 = c(33).s;
	return (
		<>
			{/* Cut 1: the school, now with a "MILIK REXLOX!" banner */}
			<CutShot
				from={0}
				to={c32}
				keys={cam(0.92, 1.02, 0, -40, 0, 60)}
				world={
					<>
						<SchoolFront owned />
						<Birds y={240} />
					</>
				}
			/>
			{/* Cut 2: Rexlox struts in, chin up (camera tracks) */}
			<CutShot from={c32} to={c33} keys={cam(1.0, 1.06, -160, 140, 200, 0)} world={<Strut span={c33 - c32} />} />
			{/* Cut 3: "sekolah itu MILIKMU!" — presenting his school */}
			<CutShot
				from={c33}
				to={len}
				keys={cam(1.0, 1.1, 0, 80, 0, -30)}
				world={
					<>
						<SchoolFront owned />
						<Actor spec={REXLOX} x={300} y={feetFor(1.1, 1160)} unit={1.1} seed={1} pose={gesture} expr="senang" fx={['sparkle']} />
						<Overlay>
							<ComicText text="MILIKKU!" x={800} y={1180} at={14} life={26} size={100} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
			<DayTitle text={dayTitleText(4)} at={0} hold={8} />
		</>
	);
};

const Strut = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	return (
		<>
			<SchoolFront owned />
			<Crowd count={5} yMin={1150} yMax={1210} unit={0.42} seed={18} mood="stare" tags={0} />
			<Actor spec={REXLOX} x={-80 + ramp(f, 0, span) * 700} y={feetFor(1.0, 1200)} unit={1.0} seed={1} anim="walk" animSpeed={0.8} pose={seq([[0, proud]], 8)} expr="senang" enter={0} />
		</>
	);
};
