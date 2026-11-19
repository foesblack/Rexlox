import { DayTitle, REXLOX, dayTitleText } from '../master';
import { useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { angry, panicHead, slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { SpeedLines } from '../props/SpeedLines';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 27–29 — "Hari keempat! Kamu sudah nggak tahan lagi! Matamu terus berkedip TANPA HENTI!"
 * (The wallet stays hidden from here until Rexlox looks at it in S19.)
 */
export const S14 = () => {
	const { len, c } = useShot();
	const c28 = c(28).s;
	const c29 = c(29).s;
	return (
		<>
			{/* Cut 1: exhausted in the living room, still blinking */}
			<CutShot
				from={0}
				to={c28}
				keys={cam(0.95, 1.04, 0, 20)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.0, 1150)} unit={1.0} seed={1} pose={slump} expr="sedih" blinks={blinkTimes(4, c28 - 2, 6)} blinkFrames={4} fx={['sweat']} />
					</HomeScene>
				}
			/>
			{/* Cut 2: "nggak tahan lagi!" — fed up */}
			<CutShot
				from={c28}
				to={c29}
				keys={cam(1.1, 1.2)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.8, 1050)} unit={1.8} seed={1} pose={angry} expr="marah" blinks={blinkTimes(3, c29 - c28 - 2, 5)} blinkFrames={4} fx={['steam']} />
					</HomeScene>
				}
			/>
			{/* Cut 3: TANPA HENTI — the fastest blinking yet */}
			<CutShot
				from={c29}
				to={len}
				keys={cam(1.25, 1.4)}
				shakes={[{ at: 10, amplitude: 6, durationInFrames: 30 }]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} pose={panicHead} expr="kaget" blinks={blinkTimes(2, len - c29 - 2, 4, 3)} blinkFrames={3} enter={0} />
					</HomeScene>
				}
				screen={<SpeedLines intensity={0.9} color="#FF4B5C" />}
			/>
			<DayTitle text={dayTitleText(4)} at={0} hold={8} />
		</>
	);
};
