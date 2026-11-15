import { AYAH, ComicText } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shrug } from '../rig/poses';
import { HomeHallway } from '../sets/Ep8Sets';
import { Overlay } from '../props/Overlay';
import { SpeedLines } from '../props/SpeedLines';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cue 54 — Ayah, scared: "BELI GARAM, BUUU!" */
export const S23 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.2, 1.08)}
			shakes={[{ at: 0, amplitude: 12, durationInFrames: 10 }]}
			world={
				<>
					<HomeHallway floorY={1500} doorOpen={1} />
					<Actor spec={AYAH} x={540} y={feetFor(1.7, 1060, AYAH_H2F)} unit={1.7} seed={13} speaker="AYAH" pose={shrug} expr="kaget" fx={['sweat']} />
				</>
			}
			screen={
				<>
					<SpeedLines intensity={0.6} />
					<Overlay>
						<ComicText text="GARAM?!" x={800} y={420} at={10} life={22} size={110} />
					</Overlay>
				</>
			}
		/>
	);
};
