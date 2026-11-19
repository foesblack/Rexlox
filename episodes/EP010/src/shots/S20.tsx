import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { protest, shock } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cues 42–43 — Rexlox, panicking: "HAH?! KOK MINUS?!" */
export const S20 = () => {
	const { len, c } = useShot();
	const c43 = c(43).s;
	return (
		<>
			<CutShot
				from={0}
				to={c43}
				keys={cam(1.25, 1.14)}
				shakes={[{ at: 0, amplitude: 14, durationInFrames: 10 }]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock']} enter={0} />
					</HomeScene>
				}
				screen={<Wallet from={-9000000} scale={1.2} />}
			/>
			<CutShot
				from={c43}
				to={len}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.4, 1080)} unit={1.4} seed={1} speaker="REXLOX" pose={protest} expr="marah" fx={['sweat']} />
					</HomeScene>
				}
				screen={<Wallet from={-9000000} scale={1.2} />}
			/>
		</>
	);
};
