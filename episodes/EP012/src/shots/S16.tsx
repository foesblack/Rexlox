import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { panicHead } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { Overlay } from '../props/Overlay';
import { REX_TAG, Rex, quickZoom } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';

/**
 * Cue 26 — Rexlox: "BU! INI ROBLOX, BUKAN SEKOLAH!"
 * Panic close-up: hands on head, sweat, the crowd in the back still cheering
 * for Ibu. Quick zoom + shake, red "!!".
 */
export const S16 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={quickZoom(1.25, 1.55, 540, 900)}
			shakes={[{ at: 2, amplitude: 10, durationInFrames: 12 }]}
			world={
				<RobloxWorld crowd={8} seed={12} mood="party">
					<Rex x={540} y={feetFor(1.0, 1040)} unit={1.0} pose={panicHead} expr="kaget" fx={['sweat']} nametag={REX_TAG} />
				</RobloxWorld>
			}
			screen={
				<>
					<RobloxHud players={PLAYERS + 9} />
					<Overlay>
						<ComicText text="!!" x={860} y={480} at={2} life={40} size={140} color="#FF4B5C" />
					</Overlay>
				</>
			}
		/>
	);
};
