import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, pointUp, seq, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { SpeedLines } from '../props/SpeedLines';
import { Hud } from './ep8';
import { CutShot, cam, feetFor } from './kit';

/** Cues 7–8 — Rexlox: "HAH?! BENERAN DAPAT ROBUX?!" */
export const S04 = () => {
	const { len, c } = useShot();
	const c8 = c(8).s;
	return (
		<>
			{/* Cut 1: extreme close-up "HAH?!" */}
			<CutShot
				from={0}
				to={c8}
				keys={cam(1.2, 1.06)}
				shakes={[{ at: 0, amplitude: 14, durationInFrames: 10 }]}
				world={
					<>
						<Field />
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock']} />
					</>
				}
				screen={<SpeedLines intensity={0.7} />}
			/>
			{/* Cut 2: pointing at the counter, then a happy bounce */}
			<CutShot
				from={c8}
				to={len}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<>
						<Field />
						<Actor
							spec={REXLOX}
							x={540}
							y={feetFor(1.5, 1060)}
							unit={1.5}
							seed={1}
							speaker="REXLOX"
							pose={seq([[0, pointUp], [26, bounce(20, 10)]], 10)}
							expr={[
								[0, 'kaget'],
								[26, 'senang'],
							]}
							fx={['sparkle']}
							fxAt={26}
						/>
					</>
				}
				screen={<Hud from={100} scale={1.1} />}
			/>
		</>
	);
};
