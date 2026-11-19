import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cheer, proud, seq } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { PlusOnes } from '../props/Ep10Props';
import { Flash } from '../props/Fx';
import { Overlay } from '../props/Overlay';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cues 4–5 — "TING! SATU ROBUX!" The first blink lands exactly on TING. */
export const S03 = () => {
	const { len, c } = useShot();
	const c5 = c(5).s;
	const BLINK = 2;
	return (
		<>
			{/* Cut 1: the blink — TING! */}
			<CutShot
				from={0}
				to={c5}
				keys={cam(1.35, 1.32)}
				shakes={[{ at: BLINK, amplitude: 8, durationInFrames: 6 }]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} pose={proud} expr="tekad" blinks={[BLINK]} blinkFrames={4} enter={0} />
					</HomeScene>
				}
				screen={<Flash at={BLINK} life={6} />}
			/>
			{/* Cut 2: SATU ROBUX! the wallet shows 1 */}
			<CutShot
				from={c5}
				to={len}
				keys={cam(1.05, 1.12, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.4, 1080)} unit={1.4} seed={1} pose={seq([[0, proud], [10, cheer]], 8)} expr={[[0, 'kaget'], [10, 'senang']]} blinks={[]} fx={['sparkle']} fxAt={10} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={0} to={1} at={0} countFrames={2} scale={1.3} />
						<PlusOnes at={[0]} x={780} y={600} size={100} life={26} />
						<Overlay>
							<ComicText text="TING!" x={260} y={560} at={0} life={16} size={110} color="#FFD43B" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
