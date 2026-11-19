import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shrug, slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cues 46–47 — Rexlox, crying: "HUAAAA! BUKANNYA UNTUNG, MALAH RUGI!!!" */
export const S22 = () => {
	const { len, c } = useShot();
	const c47 = c(47).s;
	return (
		<>
			<CutShot
				from={0}
				to={c47}
				keys={cam(1.22, 1.12)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} speaker="REXLOX" pose={shrug} expr="sedih" fx={['tears']} enter={0} />
					</HomeScene>
				}
				screen={<Wallet from={-9000000} />}
			/>
			<CutShot
				from={c47}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.4, 1080)} unit={1.4} seed={1} speaker="REXLOX" pose={slump} expr="sedih" fx={['tears']} />
					</HomeScene>
				}
				screen={<Wallet from={-9000000} scale={1.15} />}
			/>
		</>
	);
};
