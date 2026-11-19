import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shock } from '../rig/poses';
import { ShopFront } from '../sets/Ep9Sets';
import { Overlay } from '../props/Overlay';
import { CutShot, cam } from './kit';

/** Cues 4–5 — "Di depannya tertulis... SEMUA BARANG SATU ROBUX!" */
export const S03 = () => {
	const { len, c } = useShot();
	const c5 = c(5).s;
	return (
		<>
			{/* Cut 1: suspense tilt up to the sign */}
			<CutShot from={0} to={c5} keys={cam(1.3, 1.4, 0, 260, 0, -360)} world={<ShopFront banner={0} />} />
			{/* Cut 2: the banner pops: SEMUA BARANG 1 ROBUX! */}
			<CutShot from={c5} to={len} keys={cam(1.05, 1.15, 0, -60, 0, 40)} shakes={[{ at: 2, amplitude: 12, durationInFrames: 10 }]} world={<Reveal />} />
		</>
	);
};

const Reveal = () => {
	const f = useCurrentFrame();
	return (
		<>
			<ShopFront banner={ramp(f, 0, 8)} />
			<Actor spec={REXLOX} x={300} y={1340} unit={0.95} seed={1} pose={shock} expr="kaget" fx={['shock', 'sweat']} enter={0} />
			<Overlay>
				<ComicText text="WOW!" x={820} y={1180} at={10} life={24} size={110} color="#FFD43B" />
			</Overlay>
		</>
	);
};
