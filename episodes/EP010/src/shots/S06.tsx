import { useCurrentFrame } from 'remotion';
import { DayTitle, REXLOX, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { cheer, seq, shock, slump } from '../rig/poses';
import { BlanketFront, Bedroom } from '../sets/Ep10Sets';
import { PlusOnes } from '../props/Ep10Props';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 10–12 — "Hari kedua! Kamu bangun tidur... Tapi tiba-tiba, matamu BERKEDIP SENDIRI!"
 * The bedroom: the alarm rings, Rexlox sits up and stretches, then his eyes start blinking on their own.
 */
export const S06 = () => {
	const { len, c } = useShot();
	const c11 = c(11).s;
	const c12 = c(12).s;
	const span = len - c12;
	const auto = blinkTimes(14, span - 2, 16, 9);
	return (
		<>
			{/* Cut 1: morning, alarm ringing, still asleep */}
			<CutShot from={0} to={c11} keys={cam(0.95, 1.04, 0, 40)} world={<InBed asleep />} />
			{/* Cut 2: "bangun tidur..." — sits up and stretches, eyes opening */}
			<CutShot from={c11} to={c12} keys={cam(1.0, 1.12, -60, 60)} world={<InBed />} />
			{/* Cut 3: the eyes start blinking BY THEMSELVES */}
			<CutShot
				from={c12}
				to={len}
				keys={cam(1.15, 1.3, -80, 40)}
				world={
					<>
						<Bedroom />
						<Actor spec={REXLOX} x={300} y={feetFor(1.5, 1100)} unit={1.5} seed={1} pose={seq([[0, slump], [auto[0], shock]], 8)} expr={[[0, 'senang'], [auto[0] + 2, 'kaget']]} blinks={auto} blinkFrames={6} fx={['shock']} fxAt={auto[0] + 2} />
						<BlanketFront y={1560} x0={-200} x1={800} />
					</>
				}
				screen={
					<>
						<Wallet from={1000} to={1000 + auto.length} at={auto[0]} countFrames={span - auto[0] - 2} />
						<PlusOnes at={auto} x={620} y={640} />
					</>
				}
			/>
			<DayTitle text={dayTitleText(2)} at={0} hold={8} />
		</>
	);
};

const InBed = ({ asleep = false }: { asleep?: boolean }) => {
	const f = useCurrentFrame();
	return (
		<>
			<Bedroom alarm={asleep} />
			<Actor
				spec={REXLOX}
				x={300}
				y={feetFor(1.0, 1180)}
				unit={1.0}
				seed={1}
				pose={asleep ? slump : seq([[0, slump], [6, cheer]], 12)}
				expr={asleep ? 'senang' : 'sedih'}
				blinks={[]}
				eyesClosed={asleep ? 1 : 1 - ramp(f, 4, 22)}
				enter={0}
			/>
			<BlanketFront y={1340} />
		</>
	);
};
