import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { proud } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { PlusOnes } from '../props/Ep10Props';
import { Watermark } from '../props/Ui';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cue 1 — Hook: "Bagaimana kalau setiap kali kamu BERKEDIP, kamu mendapatkan SATU ROBUX?!" Close-up blink → +1 R$. */
export const S01 = () => {
	const { len } = useShot();
	const A = 60;
	const B1 = [20, 42, 62];
	return (
		<>
			{/* Cut 1: extreme close-up, one slow blink → +1 R$ */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.25, 1.4)}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} pose={proud} expr="penasaran" blinks={[40]} blinkFrames={10} enter={0} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={0} to={1} at={40} countFrames={2} />
						<PlusOnes at={[40]} x={800} y={620} size={90} />
						<Watermark />
					</>
				}
			/>
			{/* Cut 2: blink, blink, blink — +1, +1, +1 */}
			<CutShot
				from={A}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<HomeScene>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1100)} unit={1.3} seed={1} pose={proud} expr="senang" blinks={B1} blinkFrames={6} fx={['sparkle']} />
					</HomeScene>
				}
				screen={
					<>
						<Wallet from={1} to={4} at={B1[0]} countFrames={B1[2] - B1[0]} />
						<PlusOnes at={B1} x={780} y={640} />
					</>
				}
			/>
		</>
	);
};
