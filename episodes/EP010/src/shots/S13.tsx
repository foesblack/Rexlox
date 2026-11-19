import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { offer } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { WinkBadge } from '../props/Ep10Props';
import { StickerTag } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { SubscribeButton, Watermark } from '../props/Ui';
import { CutShot, cam, feetFor } from './kit';

/** Cue 26 — CTA: "Yang subscribe dapat satu kedipan gratis!" (Rexlox winks; the story keeps going) */
export const S13 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.0, 1.08, 0, 40)}
			world={
				<HomeScene>
					<Actor spec={REXLOX} x={320} y={feetFor(1.15, 1100)} unit={1.15} seed={1} pose={offer} expr="senang" blinks={[22, 58]} blinkFrames={8} />
					<Overlay>
						<WinkBadge x={760} y={860} s={1.1} />
						<StickerTag x={760} y={1120} at={8} text="1 KEDIPAN" sub="GRATIS" />
					</Overlay>
				</HomeScene>
			}
			screen={<Press />}
		/>
	);
};

const Press = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Overlay>
				<SubscribeButton x={540} y={340} pressed={ramp(f, 36, 40)} scale={0.95 + Math.sin(f / 8) * 0.02} />
				<ComicText text="KLIK!" x={850} y={250} at={38} life={16} size={80} />
			</Overlay>
			<Watermark />
		</>
	);
};
