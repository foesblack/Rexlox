import { useCurrentFrame } from 'remotion';
import { AYAH } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { sneak } from '../rig/poses';
import { HomeHallway } from '../sets/Ep8Sets';
import { AYAH_H2F, CutShot, feetFor } from './kit';

/**
 * Cue 51 — "Tapi sebelum Ayah sempat kabur..." REAL WORLD (record scratch on the cut):
 * Ayah tiptoes down the hallway toward the front door; the camera tracks him.
 */
export const S21 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={(l) => [
				{ frame: 0, zoom: 1.05, x: 160, y: 40 },
				{ frame: l, zoom: 1.12, x: -60, y: 40 },
			]}
			world={<Tiptoe span={len} />}
		/>
	);
};

const Tiptoe = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, Math.max(1, span));
	return (
		<>
			<HomeHallway floorY={1500} />
			<Actor spec={AYAH} x={120 + p * 380} y={feetFor(1.0, 1080, AYAH_H2F)} unit={1.0} seed={13} anim="walk" animSpeed={0.55} pose={sneak} expr="penasaran" fx={['sweat']} enter={0} />
		</>
	);
};
