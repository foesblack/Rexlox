import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, shock } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { RobuxCounter } from '../props/Ui';
import { CutShot, cam, feetFor } from './kit';

/** Cues 14–15 — Rexlox: "WADUH! SEPULUH RIBU ROBUX?!" */
export const S08 = () => {
	const { len, c } = useShot();
	const c15 = c(15).s;
	return (
		<>
			{/* Cut 1: extreme close-up "WADUH!" */}
			<CutShot
				from={0}
				to={c15}
				keys={cam(1.2, 1.05)}
				shakes={[{ at: 0, amplitude: 14, durationInFrames: 10 }]}
				world={
					<>
						<BuildPlot />
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock']} />
					</>
				}
			/>
			{/* Cut 2: Rexlox bouncing under the 10.000 counter, coins falling */}
			<CutShot
				from={c15}
				to={len}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<>
						<BuildPlot />
						<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1060)} unit={1.5} seed={1} speaker="REXLOX" pose={bounce(24, 9)} expr="kaget" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<RobuxCounter from={10000} to={10000} at={0} y={330} scale={1.15} />
						<Overlay>
							<CoinRain at={0} count={14} seed={3} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
