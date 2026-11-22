import { ComicText } from '../master';
import { useShot } from '../engine';
import { angry, protest, seq } from '../rig/poses';
import { Overlay } from '../props/Overlay';
import { focus } from './ep13';
import { KitchenScene } from './kitchen';
import { CutShot } from './kit';

/**
 * Cues 51–53 — Rexlox: "AKU TERJEBAK DI OBBY EMPAT HARI, YAH!"
 * Exhausted and frustrated close-up: pleading, then fists down, steam.
 */
export const S17 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.6, 1.75, 330, 980)}
			world={<KitchenScene rex={{ x: 330, pose: seq([[0, protest], [52, angry]], 10), expr: [[0, 'sedih'], [52, 'marah']], fx: ['steam'] }} paper={0} bite={0.9} />}
			screen={
				<Overlay>
					<ComicText text="4 HARI!" x={800} y={520} at={60} life={34} size={100} color="#FF4B5C" />
				</Overlay>
			}
		/>
	);
};
