import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, IBU } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, scold, seq, shock, sneak } from '../rig/poses';
import { HomeHallway } from '../sets/Ep8Sets';
import { Overlay } from '../props/Overlay';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cues 52–53 — Ibu: "PAAAK! MAU KE MANA?!" (she blocks the front door) */
export const S22 = () => {
	const { len, c } = useShot();
	const c53 = c(53).s;
	return (
		<>
			{/* Cut 1: the door swings open — Ibu, furious, close-up */}
			<CutShot
				from={0}
				to={c53}
				keys={cam(1.2, 1.08, -120, 0)}
				shakes={[{ at: 0, amplitude: 18, durationInFrames: 12 }]}
				world={<IbuBurst />}
				screen={
					<Overlay>
						<ComicText text="PAAAK!" x={300} y={460} at={0} life={18} color="#FF4B5C" />
					</Overlay>
				}
			/>
			{/* Cut 2: "MAU KE MANA?!" — Ayah frozen mid-sneak, Ibu scolding at the door */}
			<CutShot
				from={c53}
				to={len}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<>
						<HomeHallway floorY={1500} doorOpen={1} />
						<Actor spec={AYAH} x={330} y={feetFor(1.0, 1080, AYAH_H2F)} unit={1.0} seed={13} pose={seq([[0, sneak], [4, shock]], 6)} expr="kaget" fx={['shock', 'sweat']} />
						<Actor spec={IBU} x={790} y={feetFor(1.05, 1060)} unit={1.05} seed={17} speaker="IBU" pose={scold} expr="marah" fx={['steam']} />
					</>
				}
			/>
		</>
	);
};

const IbuBurst = () => {
	const f = useCurrentFrame();
	return (
		<>
			<HomeHallway floorY={1500} doorOpen={ramp(f, 0, 6)} />
			<Actor spec={IBU} x={790} y={feetFor(1.7, 1060)} unit={1.7} seed={17} speaker="IBU" pose={angry} expr="marah" fx={['steam']} />
		</>
	);
};
