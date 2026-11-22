import { useCurrentFrame } from 'remotion';
import { ramp, useShot } from '../engine';
import { tiredBag } from '../rig/poses';
import { HomeHallway } from '../sets/HomeHallway';
import { NightTint } from '../sets/Ep12Sets';
import { BlockWipe } from '../sets/Ambient';
import { Ayah } from './ep12';
import { CutShot, cam } from './kit';

/**
 * Cue 37 — "Tapi malamnya..."
 * Back home, at night: the front door opens and Ayah comes home from work,
 * tired, carrying his briefcase (hold="briefcase").
 */
export const S23 = () => {
	const { len } = useShot();
	return <CutShot from={0} to={len} keys={cam(1.0, 1.1, 120, 0, 0, 30)} world={<Home span={len} />} screen={<BlockWipe color="#1B2350" />} />;
};

const Home = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const door = ramp(f, 22, 34);
	const walk = ramp(f, 32, span);
	const unit = 0.82 + walk * 0.2;
	return (
		<>
			<HomeHallway floorY={1500} doorOpen={door} />
			<NightTint glowX={420} glowY={700} />
			{f >= 30 ? (
				<Ayah x={790 - walk * 150} y={1500 + walk * 120} unit={unit} anim="walk" animSpeed={0.6} pose={tiredBag} hold="briefcase" holdArm="right" expr="sedih" enter={0} />
			) : null}
		</>
	);
};
