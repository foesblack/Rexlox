import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointRight, shock } from '../rig/poses';
import { CitySite } from '../sets/Ep7Sets';
import { Skyscraper } from '../props/Buildings';
import { SpeedLines } from '../props/SpeedLines';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/** Cues 27–28 — Rexlox, panicking: "YAH! GEDUNGNYA MIRING!" */
export const S16 = () => {
	const { len, c } = useShot();
	const c28 = c(28).s;
	return (
		<>
			{/* Cut 1: extreme close-up panic */}
			<CutShot
				from={0}
				to={c28}
				keys={cam(1.2, 1.08)}
				shakes={[{ at: 0, amplitude: 16, durationInFrames: 12 }]}
				world={
					<>
						<CitySite />
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock', 'sweat']} />
					</>
				}
				screen={<SpeedLines intensity={0.9} />}
			/>
			{/* Cut 2: Rexlox points at the leaning tower */}
			<CutShot
				from={c28}
				to={len}
				keys={cam(0.92, 1.0, 0, -120)}
				world={
					<>
						<CitySite />
						<Overlay>
							<Skyscraper x={720} y={1400} s={0.62} floors={14} lean={12} crane={false} />
						</Overlay>
						<Actor spec={REXLOX} x={300} y={feetFor(1.15, 1120)} unit={1.15} seed={1} speaker="REXLOX" pose={pointRight} expr="kaget" fx={['sweat']} />
					</>
				}
			/>
		</>
	);
};
