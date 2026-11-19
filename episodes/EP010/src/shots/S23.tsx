import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { proud, slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { PlusOnes } from '../props/Ep10Props';
import { Overlay } from '../props/Overlay';
import { SoldStamp } from '../props/Ui';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 48–50 — "HAHAHA! NIATNYA MAU KAYA DARI KEDIPAN... MALAH PUNYA UTANG SEMBILAN JUTA ROBUX!"
 * Crying Rexlox → a quick callback to the happy blinking → the debt stamped on the balance.
 */
export const S23 = () => {
	const { len, c } = useShot();
	const c49 = c(49).s;
	const c50 = c(50).s;
	const back = blinkTimes(4, c50 - c49 - 2, 9);
	return (
		<>
			{/* Cut 1: "HAHAHA!" */}
			<CutShot
				from={0}
				to={c49}
				keys={cam(1.0, 1.06, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.2, 1120)} unit={1.2} seed={1} pose={slump} expr="sedih" fx={['tears']} />
						<Overlay>
							<ComicText text="HAHAHA!" x={540} y={560} at={2} life={20} size={110} />
						</Overlay>
					</HomeScene>
				}
				screen={<Wallet from={-9000000} />}
			/>
			{/* Cut 2: "Niatnya mau kaya dari kedipan..." — the happy blinking, in a sepia memory */}
			<CutShot
				from={c49}
				to={c50}
				keys={cam(1.05, 1.15)}
				world={
					<div style={{ position: 'absolute', inset: 0, filter: 'sepia(0.6) saturate(0.8)' }}>
						<HomeScene>
							<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1080)} unit={1.5} seed={1} pose={proud} expr="senang" blinks={back} blinkFrames={6} />
						</HomeScene>
					</div>
				}
				screen={<PlusOnes at={back} x={780} y={640} />}
			/>
			{/* Cut 3: "...MALAH PUNYA UTANG SEMBILAN JUTA ROBUX!" — UTANG! stamped */}
			<CutShot
				from={c50}
				to={len}
				keys={cam(1.0, 1.08, 0, 60)}
				shakes={[{ at: 20, amplitude: 12, durationInFrames: 8 }]}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.2, 1150)} unit={1.2} seed={1} pose={slump} expr="sedih" fx={['tears']} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={-9000000} scale={1.3} />
						<Overlay>
							<SoldStamp x={540} y={470} at={20} text="UTANG!" rotate={-10} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
