import { useCurrentFrame } from 'remotion';
import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, cryHands, seq } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CoinRain } from '../props/Effects';
import { SadTV } from '../props/Ep11Props';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/** Cues 14–15 — "Air matamu langsung mengalir! Dan kamu mendapat SEPULUH RIBU ROBUX!" */
export const S07 = () => {
	const { len, c } = useShot();
	const c15 = c(15).s;
	return (
		<>
			{/* Cut 1: crying in front of the TV — tears stream, coins fly */}
			<CutShot from={0} to={c15} keys={cam(1.0, 1.1, 0, 60)} world={<Watching />} screen={<Wallet from={2000} to={6000} countFrames={c15} />} />
			{/* Cut 2: 10.000 ROBUX! */}
			<CutShot
				from={c15}
				to={len}
				keys={cam(1.05, 1.18, 0, 40)}
				shakes={[{ at: 34, amplitude: 10, durationInFrames: 8 }]}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1100)} unit={1.3} seed={1} pose={seq([[0, cryHands], [34, celebrate(46, 18)]], 10)} expr={[[0, 'sedih'], [34, 'senang']]} tears={{ mode: 'stream', at: 0, until: 30, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} fx={['sparkle']} fxAt={34} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={6000} to={10000} at={6} countFrames={28} scale={1.25} />
						<Overlay>
							<ComicText text="10 RIBU!" x={780} y={560} at={34} life={24} size={100} color="#5EEA6A" />
							<CoinRain at={34} count={18} seed={7} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const Watching = () => {
	const f = useCurrentFrame();
	return (
		<HomeScene>
			<Actor spec={REXLOX} x={700} y={feetFor(1.0, 1150)} unit={1.0} seed={1} pose={cryHands} expr="sedih" tears={{ mode: 'stream', at: 0, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} />
			<Overlay>
				<SadTV x={250} y={1620} s={0.75} t={f} />
			</Overlay>
		</HomeScene>
	);
};
