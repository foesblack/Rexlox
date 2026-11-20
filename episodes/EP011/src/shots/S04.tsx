import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, seq, shock } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/** Cue 8 — Rexlox: "HAH?! NANGIS BISA DAPAT ROBUX?!" (shock, then delight; still teary) */
export const S04 = () => {
	const { len } = useShot();
	return (
		<>
			<CutShot
				from={0}
				to={26}
				keys={cam(1.25, 1.14)}
				shakes={[{ at: 0, amplitude: 12, durationInFrames: 8 }]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock']} tears={{ mode: 'drip', at: -20, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} enter={0} />
					</HomeScene>
				}
				screen={<Wallet from={300} />}
			/>
			<CutShot
				from={26}
				to={len}
				keys={cam(1.0, 1.08, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1100)} unit={1.3} seed={1} speaker="REXLOX" pose={seq([[0, shock], [16, celebrate(40, 18)]], 10)} expr={[[0, 'kaget'], [16, 'senang']]} fx={['sparkle']} fxAt={16} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={300} />
						<Overlay>
							<CoinRain at={10} count={14} seed={4} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
