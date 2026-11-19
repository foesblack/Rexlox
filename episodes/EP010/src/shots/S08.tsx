import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { panicHead, shock } from '../rig/poses';
import { BlanketFront, Bedroom } from '../sets/Ep10Sets';
import { PlusOnes } from '../props/Ep10Props';
import { SpeedLines } from '../props/SpeedLines';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cues 17–18 — Rexlox, panicking: "WOI! MATAKU NGGAK BISA BERHENTI!" */
export const S08 = () => {
	const { len, c } = useShot();
	const c18 = c(18).s;
	const b1 = blinkTimes(3, c18 - 2, 4);
	const b2 = blinkTimes(2, len - c18 - 2, 4, 3);
	return (
		<>
			<CutShot
				from={0}
				to={c18}
				keys={cam(1.25, 1.12)}
				shakes={[{ at: 0, amplitude: 14, durationInFrames: 10 }]}
				world={
					<>
						<Bedroom />
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="marah" blinks={b1} blinkFrames={4} enter={0} />
					</>
				}
				screen={
					<>
						<SpeedLines intensity={0.9} color="#FF4B5C" />
						<Wallet from={1100} to={1100 + b1.length} countFrames={c18} />
					</>
				}
			/>
			<CutShot
				from={c18}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<>
						<Bedroom />
						<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1080)} unit={1.5} seed={1} speaker="REXLOX" pose={panicHead} expr="kaget" blinks={b2} blinkFrames={4} fx={['sweat']} />
						<BlanketFront y={1620} x0={-200} x1={1300} />
					</>
				}
				screen={
					<>
						<Wallet from={1100 + b1.length} to={1300} countFrames={len - c18} />
						<PlusOnes at={b2} x={800} y={620} life={14} size={64} />
					</>
				}
			/>
		</>
	);
};
