import { RobloxHud } from '../master';
import { useShot } from '../engine';
import { bow, proud } from '../rig/poses';
import { ChatBubble } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu } from './ep12';
import { CutShot, PLAYERS, cam, feetFor } from './kit';
import { Fighters } from './fight';

/**
 * Cue 23 — "Mereka langsung minta maaf!"
 * Both players bow their heads, "MAAF, BU..." bubbles; Ibu nods, satisfied.
 */
export const S14 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.05, 1.15, 0, 40)}
			world={
				<Fighters left={{ pose: bow, expr: 'sedih' }} right={{ pose: bow, expr: 'sedih' }} dx={10}>
					<Ibu x={540} y={feetFor(0.85, 960)} unit={0.85} pose={proud} expr="senang" nametag={IBU_TAG} />
					<Overlay>
						<ChatBubble x={200} y={640} text="MAAF, BU..." at={4} size={42} />
						<ChatBubble x={870} y={680} text="MAAF, BU..." at={14} size={42} />
					</Overlay>
				</Fighters>
			}
			screen={<RobloxHud players={PLAYERS + 3} />}
		/>
	);
};
