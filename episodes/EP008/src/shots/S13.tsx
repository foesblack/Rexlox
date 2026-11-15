import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { offer, wave } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { Hearts } from '../props/Effects';
import { StickerTag } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { SubscribeButton, Watermark } from '../props/Ui';
import { ButtonBeside } from './ep8';
import { CutShot, cam, feetFor } from './kit';

/** Cue 31 — CTA: "Yang subscribe dapat satu kali pencet gratis!" Rexlox offers the button (story keeps going). */
export const S13 = () => {
	const { len } = useShot();
	const A = 36;
	return (
		<>
			{/* Cut 1: Rexlox offers the button to the viewer, "1x PENCET GRATIS" tag */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<>
						<Field />
						<ButtonBeside x={300} y={feetFor(1.15, 1080)} unit={1.15} glow={1} rays />
						<Actor spec={REXLOX} x={300} y={feetFor(1.15, 1080)} unit={1.15} seed={1} pose={offer} expr="senang" />
						<Overlay>
							<StickerTag x={680} y={760} at={6} text="1x PENCET" sub="GRATIS" />
						</Overlay>
					</>
				}
				screen={<Watermark />}
			/>
			{/* Cut 2: the subscribe button gets pressed */}
			<CutShot
				from={A}
				to={len}
				keys={cam(1.06, 1.0, 0, 20)}
				world={
					<>
						<Field />
						<ButtonBeside x={300} y={feetFor(1.1, 1100)} unit={1.1} glow={1} />
						<Actor spec={REXLOX} x={300} y={feetFor(1.1, 1100)} unit={1.1} seed={1} pose={wave} expr="senang" />
						<Overlay>
							<Hearts x={700} y={1100} at={16} count={8} />
						</Overlay>
					</>
				}
				screen={<Press />}
			/>
		</>
	);
};

const Press = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Overlay>
				<SubscribeButton x={540} y={340} pressed={ramp(f, 12, 16)} scale={0.95 + Math.sin(f / 8) * 0.02} />
				<ComicText text="KLIK!" x={850} y={250} at={14} life={16} size={80} />
			</Overlay>
			<Watermark />
		</>
	);
};
