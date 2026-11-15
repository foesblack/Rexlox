import { useCurrentFrame } from 'remotion';
import { AYAH_TUKANG, ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { offer, wave } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { GiftHouse } from '../props/Buildings';
import { Hearts } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { SubscribeButton, Watermark } from '../props/Ui';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cue 22 — CTA: "Yang subscribe dapat satu rumah gratis dari Ayah!" Ayah offers a free house. */
export const S13 = () => {
	const { len } = useShot();
	const A = 40;
	return (
		<>
			{/* Cut 1: Ayah presents a gift-wrapped house with a GRATIS tag */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<>
						<BuildPlot />
						<Overlay>
							<GiftPop />
						</Overlay>
						<Actor spec={AYAH_TUKANG} x={300} y={feetFor(1.1, 1100, AYAH_H2F)} unit={1.1} seed={13} pose={offer} expr="senang" />
					</>
				}
				screen={<Watermark />}
			/>
			{/* Cut 2: the subscribe button gets pressed, the gift glows */}
			<CutShot
				from={A}
				to={len}
				keys={cam(1.06, 1.0, 0, 20)}
				world={
					<>
						<BuildPlot />
						<Overlay>
							<GiftHouse x={700} y={1400} s={1.25} />
							<Hearts x={700} y={1100} at={14} count={8} />
						</Overlay>
						<Actor spec={AYAH_TUKANG} x={260} y={feetFor(1.1, 1100, AYAH_H2F)} unit={1.1} seed={13} pose={wave} expr="senang" />
					</>
				}
				screen={<Press />}
			/>
		</>
	);
};

const GiftPop = () => {
	const f = useCurrentFrame();
	const p = ramp(f, 2, 12);
	return <GiftHouse x={720} y={1400 + (1 - p) * 300} s={1.25 * (0.6 + 0.4 * p)} />;
};

const Press = () => {
	const f = useCurrentFrame();
	const pressed = ramp(f, 12, 16);
	return (
		<>
			<Overlay>
				<SubscribeButton x={540} y={340} pressed={pressed} scale={0.9 + Math.sin(f / 5) * 0.02} />
				<ComicText text="KLIK!" x={850} y={250} at={12} life={16} size={80} />
			</Overlay>
			<Watermark />
		</>
	);
};
