import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { panicRun, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { SpeedLines } from '../props/SpeedLines';
import { Hud } from './ep8';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 48–49 — Rexlox: "HAH?! SEPULUH JUTA?!" (balance 0, panic) */
export const S19 = () => {
	const { len, c } = useShot();
	const c49 = c(49).s;
	return (
		<>
			{/* Cut 1: "HAH?!" extreme close-up */}
			<CutShot
				from={0}
				to={c49}
				keys={cam(1.25, 1.1)}
				shakes={[{ at: 0, amplitude: 16, durationInFrames: 10 }]}
				world={
					<>
						<Field sky="gloom" />
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock', 'sweat']} />
					</>
				}
				screen={<SpeedLines intensity={0.9} color="#FF4B5C" />}
			/>
			{/* Cut 2: "SEPULUH JUTA?!" — panicking in place, the counter shows 0 */}
			<CutShot
				from={c49}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<>
						<Field sky="gloom" />
						<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1060)} unit={1.5} seed={1} speaker="REXLOX" pose={panicRun} expr="kaget" fx={['sweat']} />
					</>
				}
				screen={<Hud from={0} players={PLAYERS + 8} danger scale={1.2} />}
			/>
		</>
	);
};
