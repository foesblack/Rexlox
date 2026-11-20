import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { offer } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { TissueBox } from '../props/Ep11Props';
import { StickerTag } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { SubscribeButton, Watermark } from '../props/Ui';
import { CutShot, cam, feetFor } from './kit';

/** Cue 26 — CTA: "Yang subscribe dapat satu tisu gratis!" (a tissue box pops up next to Rexlox) */
export const S13 = () => {
	const { len } = useShot();
	return <CutShot from={0} to={len} keys={cam(1.0, 1.08, 0, 40)} world={<Scene />} screen={<Press />} />;
};

const Scene = () => {
	const f = useCurrentFrame();
	const pop = ramp(f, 4, 12);
	return (
		<HomeScene>
			<Actor spec={REXLOX} x={330} y={feetFor(1.15, 1100)} unit={1.15} seed={1} pose={offer} expr="senang" />
			<Overlay>
				<g transform={`translate(0 ${(1 - pop) * 300})`} opacity={pop}>
					<TissueBox x={800} y={1500} s={1.35} t={f} />
				</g>
				<StickerTag x={800} y={1020} at={10} text="1 TISU" sub="GRATIS" />
			</Overlay>
		</HomeScene>
	);
};

const Press = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Overlay>
				<SubscribeButton x={540} y={340} pressed={ramp(f, 34, 38)} scale={0.95 + Math.sin(f / 8) * 0.02} />
				<ComicText text="KLIK!" x={850} y={250} at={36} life={16} size={80} />
			</Overlay>
			<Watermark />
		</>
	);
};
