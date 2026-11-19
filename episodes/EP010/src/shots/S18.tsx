import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, celebrate, cheer } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Confetti } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/** Cues 37–39 — Rexlox: "HUAAAH! AKHIRNYA SEMBUH!" / "Kamu langsung senang!" */
export const S18 = () => {
	const { len, c } = useShot();
	const c38 = c(38).s;
	const c39 = c(39).s;
	return (
		<>
			<CutShot
				from={0}
				to={c38}
				keys={cam(1.2, 1.08)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.1, 1060)} unit={2.1} seed={1} speaker="REXLOX" pose={cheer} expr="senang" fx={['sparkle']} />
					</HomeScene>
				}
			/>
			<CutShot
				from={c38}
				to={c39}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.2, 1120)} unit={1.2} seed={1} speaker="REXLOX" pose={celebrate(56, 18)} expr="senang" fx={['sparkle']} />
					</HomeScene>
				}
				screen={
					<Overlay>
						<Confetti at={0} count={34} seed={4} />
					</Overlay>
				}
			/>
			<CutShot
				from={c39}
				to={len}
				keys={cam(1.05, 1.0, 0, 30)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1100)} unit={1.3} seed={1} pose={bounce(20, 10)} expr="senang" />
					</HomeScene>
				}
			/>
		</>
	);
};
