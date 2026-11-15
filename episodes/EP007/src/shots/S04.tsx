import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointRight, shock } from '../rig/poses';
import { BuildPlot } from '../sets/Ep7Sets';
import { House } from '../props/Buildings';
import { DustCloud } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/** Cues 7–8 — Rexlox: "YAH! RUMAHNYA HANCUR!" */
export const S04 = () => {
	const { len, c } = useShot();
	const c8 = c(8).s;
	return (
		<>
			{/* Cut 1: extreme close-up "YAH!" */}
			<CutShot
				from={0}
				to={c8}
				keys={cam(1.15, 1.05)}
				shakes={[{ at: 0, amplitude: 14, durationInFrames: 10 }]}
				world={
					<>
						<BuildPlot />
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock', 'sweat']} />
					</>
				}
			/>
			{/* Cut 2: Rexlox points at the ruins */}
			<CutShot
				from={c8}
				to={len}
				keys={cam(1.0, 1.08, 40, 40, 20, 0)}
				world={
					<>
						<BuildPlot />
						<Overlay>
							<House x={780} y={1300} collapse={1} />
							<DustCloud x={780} y={1300} progress={0.75} size={0.6} />
						</Overlay>
						<Actor spec={REXLOX} x={330} y={feetFor(1.2, 1100)} unit={1.2} seed={1} speaker="REXLOX" pose={pointRight} expr="kaget" fx={['sweat']} />
					</>
				}
			/>
		</>
	);
};
