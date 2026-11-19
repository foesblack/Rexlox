import { ClassroomForeground, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { protest, shrug } from '../rig/poses';
import { PlusOnes } from '../props/Ep10Props';
import { ClassScene, Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cues 23–24 — Rexlox, frustrated, voice breaking: "BU! INI BUKAN SENGAJA!" */
export const S11 = () => {
	const { len, c } = useShot();
	const c24 = c(24).s;
	const b1 = blinkTimes(2, c24 - 2, 5);
	const b2 = blinkTimes(3, len - c24 - 2, 5, 4);
	return (
		<>
			<CutShot
				from={0}
				to={c24}
				keys={cam(1.22, 1.14)}
				shakes={[{ at: 0, amplitude: 10, durationInFrames: 8 }]}
				world={
					<ClassScene students={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} speaker="REXLOX" pose={protest} expr="marah" blinks={b1} blinkFrames={4} />
					</ClassScene>
				}
				screen={<Wallet from={5000} to={5000 + b1.length} countFrames={c24} />}
			/>
			<CutShot
				from={c24}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<ClassScene students={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1060)} unit={1.5} seed={1} speaker="REXLOX" pose={shrug} expr="sedih" blinks={b2} blinkFrames={4} fx={['sweat']} />
						<ClassroomForeground y={1480} />
					</ClassScene>
				}
				screen={
					<>
						<Wallet from={5000 + b1.length} to={6000} countFrames={len - c24} />
						<PlusOnes at={b2} x={800} y={640} life={14} size={60} />
					</>
				}
			/>
		</>
	);
};
