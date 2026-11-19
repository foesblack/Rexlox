import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { gesture, laugh } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cues 8–9 — Rexlox: "HAHAHA! GAMPANG BANGET!" */
export const S05 = () => {
	const { len, c } = useShot();
	const c9 = c(9).s;
	return (
		<>
			<CutShot
				from={0}
				to={c9}
				keys={cam(1.15, 1.05)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} speaker="REXLOX" pose={laugh} expr="senang" />
					</HomeScene>
				}
				screen={<Wallet from={1000} scale={1.2} />}
			/>
			<CutShot
				from={c9}
				to={len}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1100)} unit={1.3} seed={1} speaker="REXLOX" pose={gesture} expr="senang" fx={['sparkle']} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={1000} scale={1.2} />
						<Overlay>
							<CoinRain at={0} count={10} seed={5} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
