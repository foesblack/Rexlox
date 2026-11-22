import { ComicText } from '../master';
import { useShot } from '../engine';
import { panicHead } from '../rig/poses';
import { LavaBedroom, PLATFORM } from '../sets/Ep13Sets';
import { Overlay } from '../props/Overlay';
import { Rex, quickZoom } from './ep13';
import { CutShot } from './kit';

/**
 * Cues 8–9 — Rexlox: "WOI! GIMANA CARA KELUAR?!"
 * Panic reaction close-up on the bed: hands on the head, sweat, quick zoom and
 * a light shake; the lava glows below the frame.
 */
export const S03 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={quickZoom(1.4, 1.9, PLATFORM.bed.x + 20, 900)}
			shakes={[{ at: 2, amplitude: 10, durationInFrames: 12 }]}
			world={
				<LavaBedroom blanket={false}>
					<Rex x={PLATFORM.bed.x} y={PLATFORM.bed.y} pose={panicHead} expr="kaget" fx={['sweat']} />
				</LavaBedroom>
			}
			screen={
				<Overlay>
					<ComicText text="WOI!" x={800} y={520} at={1} life={30} size={130} color="#FF4B5C" />
				</Overlay>
			}
		/>
	);
};
