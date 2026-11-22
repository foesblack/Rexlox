import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { offerHug } from '../rig/poses';
import { RobloxWorld } from '../sets/Ep12Sets';
import { Hearts } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { SubscribeButton, Watermark } from '../props/Ui';
import { IBU_TAG, Ibu, focus } from './ep12';
import { CutShot, feetFor } from './kit';

/**
 * Cue 27 — CTA: "Yang subscribe dapat pelukan dari Ibu!"
 * Ibu opens both arms (offerHug), hearts float up, the subscribe button gets
 * pressed. Short, no end screen. Watermark on.
 */
export const S17 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.15, 1.25, 540, 960)}
			world={
				<RobloxWorld crowd={6} seed={13} mood="party">
					<Ibu x={540} y={feetFor(1.0, 1040)} unit={1.0} pose={offerHug} expr="senang" nametag={IBU_TAG} />
					<Overlay>
						<Hearts x={540} y={900} at={4} count={10} spread={560} seed={5} />
					</Overlay>
				</RobloxWorld>
			}
			screen={<Cta />}
		/>
	);
};

const Cta = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Overlay>
				<SubscribeButton x={540} y={340} pressed={ramp(f, 40, 44)} scale={0.95 + Math.sin(f / 8) * 0.02} />
				<ComicText text="KLIK!" x={850} y={250} at={42} life={18} size={80} />
			</Overlay>
			<Watermark />
		</>
	);
};
