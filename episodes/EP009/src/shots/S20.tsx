import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate } from '../rig/poses';
import { Confetti } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { BoardText, ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cue 36 — "Semua murid langsung bersorak!" */
export const S20 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.1, 0, 60, 0, -20)}
			shakes={[{ at: 2, amplitude: 6, durationInFrames: 8 }]}
			world={
				<ClassScene board={<BoardText strike lines={[{ text: 'UJIAN', size: 150, color: '#E63946' }, { text: 'BATAL!', size: 110, color: '#1F9E4A' }]} />} mood="cheer" moodAt={0}>
					<Actor spec={REXLOX} x={860} y={feetFor(1.0, 1140)} unit={1.0} seed={1} pose={celebrate(50, 18)} expr="senang" fx={['sparkle']} />
				</ClassScene>
			}
			screen={
				<Overlay>
					<Confetti at={0} count={44} seed={3} />
				</Overlay>
			}
		/>
	);
};
