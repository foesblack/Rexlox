import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { offer, wave } from '../rig/poses';
import { ShopFront, ShopItem } from '../sets/Ep9Sets';
import { Hearts } from '../props/Effects';
import { StickerTag } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { SubscribeButton, Watermark } from '../props/Ui';
import { CutShot, cam } from './kit';

/** Cue 30 — CTA: "Yang subscribe dapat satu barang gratis!" A gift from the magic shop; the story keeps going. */
export const S17 = () => {
	const { len } = useShot();
	const A = 30;
	return (
		<>
			{/* Cut 1: Rexlox offers a gift box from the shop: "1 BARANG GRATIS" */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.0, 1.08, 0, 60)}
				world={<Offer />}
				screen={<Watermark />}
			/>
			{/* Cut 2: the subscribe button is pressed, hearts */}
			<CutShot
				from={A}
				to={len}
				keys={cam(1.06, 1.0, 0, 40)}
				world={
					<>
						<ShopFront time="pagi" />
						<Actor spec={REXLOX} x={300} y={1340} unit={0.95} seed={1} pose={wave} expr="senang" />
						<Overlay>
							<Hearts x={700} y={1100} at={10} count={8} />
						</Overlay>
					</>
				}
				screen={<Press />}
			/>
		</>
	);
};

const Offer = () => {
	const f = useCurrentFrame();
	return (
		<>
			<ShopFront time="pagi" />
			<Actor spec={REXLOX} x={300} y={1340} unit={0.95} seed={1} pose={offer} expr="senang" />
			<Overlay>
				<g transform={`translate(720 ${1260 - ramp(f, 0, 10) * 60}) rotate(${Math.sin(f / 8) * 4})`}>
					<ShopItem kind="gift" x={0} y={0} s={1.6} />
				</g>
				<StickerTag x={720} y={980} at={6} text="1 BARANG" sub="GRATIS" />
			</Overlay>
		</>
	);
};

const Press = () => {
	const f = useCurrentFrame();
	return (
		<>
			<Overlay>
				<SubscribeButton x={540} y={340} pressed={ramp(f, 8, 12)} scale={0.95 + Math.sin(f / 8) * 0.02} />
				<ComicText text="KLIK!" x={850} y={250} at={10} life={16} size={80} />
			</Overlay>
			<Watermark />
		</>
	);
};
