import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cryHands, slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { Flash } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep11';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 6–7 — "TING! Air matamu berubah menjadi ROBUX! Semakin banyak kamu menangis,
 * semakin banyak Robux yang muncul!" The first tear turns into a coin exactly on TING.
 */
export const S03 = () => {
	const { len, c } = useShot();
	const c7 = c(7).s;
	const TING = 1; // a drop born at −8 transforms at frame 1 (tears turn after 9 frames)
	return (
		<>
			{/* Cut 1: TING! drop → coin pop */}
			<CutShot
				from={0}
				to={c7}
				keys={cam(1.35, 1.2, 0, 80)}
				shakes={[{ at: TING, amplitude: 8, durationInFrames: 6 }]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} pose={slump} expr={[[0, 'sedih'], [TING + 6, 'kaget']]} tears={{ mode: 'drip', at: -8, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} enter={0} />
					</HomeScene>
				}
				screen={
					<>
						<Flash at={TING} life={6} />
						<Wallet from={0} to={1} at={TING + 14} countFrames={2} scale={1.2} />
						<Overlay>
							<ComicText text="TING!" x={800} y={520} at={TING} life={18} size={110} color="#FFD43B" />
						</Overlay>
					</>
				}
			/>
			{/* Cut 2: more tears, more Robux */}
			<CutShot
				from={c7}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.4, 1080)} unit={1.4} seed={1} pose={cryHands} expr="sedih" tears={{ mode: 'stream', at: 0, robux: true, coin: 'fly', target: { x: 540, y: 160 } }} />
					</HomeScene>
				}
				screen={<Wallet from={1} to={300} at={8} countFrames={len - c7 - 10} />}
			/>
		</>
	);
};
