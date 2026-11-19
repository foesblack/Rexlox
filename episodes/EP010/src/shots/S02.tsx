import { DayTitle, REXLOX, dayTitleText } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { proud, shrug } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cues 2–3 — "Hari pertama! Kamu mencoba berkedip sekali!" (the blink itself lands on S03's TING!) */
export const S02 = () => {
	const { len, c } = useShot();
	const c3 = c(3).s;
	return (
		<>
			{/* Cut 1: the living room, Rexlox curious */}
			<CutShot
				from={0}
				to={c3}
				keys={cam(0.95, 1.04, 0, 20, 0, 30)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.0, 1150)} unit={1.0} seed={1} pose={shrug} expr="penasaran" blinks={[]} />
					</HomeScene>
				}
				screen={<Wallet from={0} />}
			/>
			{/* Cut 2: close-up — concentrating, eyes wide open, getting ready */}
			<CutShot
				from={c3}
				to={len}
				keys={cam(1.1, 1.3)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1050)} unit={2.0} seed={1} pose={proud} expr="tekad" blinks={[]} />
					</HomeScene>
				}
				screen={<Wallet from={0} />}
			/>
			<DayTitle text={dayTitleText(1)} at={0} hold={8} />
		</>
	);
};
