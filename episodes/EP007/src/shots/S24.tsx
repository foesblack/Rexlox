import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, IBU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, shrug } from '../rig/poses';
import { LeakyLivingRoom, SofaSeatFront } from '../sets/Ep7Sets';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cues 39–40 — Ayah, confused: "Lho?! Kan Ayah udah bangun seratus rumah?!" A drop lands on his head. */
export const S24 = () => {
	const { len, c } = useShot();
	const c40 = c(40).s;
	return (
		<>
			{/* Cut 1: "Lho?!" — Ayah close-up, a drip hits his head */}
			<CutShot
				from={0}
				to={c40}
				keys={cam(1.15, 1.05)}
				shakes={[{ at: 8, amplitude: 8, durationInFrames: 6 }]}
				world={
					<>
						<LeakyLivingRoom leakX={540} floorY={1990} />
						<Actor spec={AYAH} x={540} y={feetFor(1.7, 1060, AYAH_H2F)} unit={1.7} seed={13} speaker="AYAH" pose={shrug} expr="kaget" fx={['shock']} />
					</>
				}
				screen={
					<Overlay>
						<ComicText text="TES!" x={760} y={330} at={8} life={14} size={90} color="#7FD3F7" />
					</Overlay>
				}
			/>
			{/* Cut 2: confused two-shot on the sofa, Ibu glaring */}
			<CutShot
				from={c40}
				to={len}
				keys={cam(1.0, 1.08, 0, 40, -20, 0)}
				world={<TwoShot />}
			/>
		</>
	);
};

const TwoShot = () => {
	const f = useCurrentFrame();
	return (
		<>
			<LeakyLivingRoom leakX={300} floorY={1540} />
			<Actor spec={AYAH} x={300} y={feetFor(1.05, 1080, AYAH_H2F)} unit={1.05} seed={13} speaker="AYAH" pose={shrug} expr="penasaran" fx={['sweat']} />
			<SofaSeatFront x0={-80} x1={720} y={1330} />
			<Actor spec={IBU} x={820} y={feetFor(1.1, 1080)} unit={1.1} seed={17} pose={angry} expr="marah" fx={f > 10 ? ['steam'] : undefined} />
		</>
	);
};
