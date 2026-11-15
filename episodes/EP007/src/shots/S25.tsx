import { ComicText, IBU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry } from '../rig/poses';
import { LeakyLivingRoom } from '../sets/Ep7Sets';
import { SpeedLines } from '../props/SpeedLines';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/** Cue 41 — Ibu, furious: "ITU DI ROBLOX, PAAAK!" */
export const S25 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.25, 1.05)}
			shakes={[
				{ at: 0, amplitude: 18, durationInFrames: 12 },
				{ at: 24, amplitude: 14, durationInFrames: 10 },
			]}
			world={
				<>
					<LeakyLivingRoom leakX={880} floorY={1990} />
					<Actor spec={IBU} x={540} y={feetFor(2.25, 1060)} unit={2.25} seed={17} speaker="IBU" pose={angry} expr="marah" fx={['steam']} />
				</>
			}
			screen={
				<>
					<SpeedLines intensity={0.8} color="#FF4B5C" />
					<Overlay>
						<ComicText text="ROBLOX?!" x={540} y={300} at={20} life={20} color="#FF4B5C" />
					</Overlay>
				</>
			}
		/>
	);
};
