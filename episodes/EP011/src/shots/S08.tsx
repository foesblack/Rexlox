import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { laugh } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/** Cue 16 — Rexlox: "HAHAHA! AKHIRNYA KAYA!" */
export const S08 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.12, 1.0, 0, 0, 0, 30)}
			world={
				<HomeScene table={false}>
					<Actor spec={REXLOX} x={540} y={feetFor(1.9, 1060)} unit={1.9} seed={1} speaker="REXLOX" pose={laugh} expr="senang" fx={['sparkle']} />
				</HomeScene>
			}
			screen={
				<>
					<Wallet from={10000} scale={1.2} />
					<Overlay>
						<CoinRain at={0} count={16} seed={8} />
					</Overlay>
				</>
			}
		/>
	);
};
