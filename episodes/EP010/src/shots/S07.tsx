import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { panicHead, shock } from '../rig/poses';
import { BlanketFront, Bedroom } from '../sets/Ep10Sets';
import { PlusOnes } from '../props/Ep10Props';
import { Overlay } from '../props/Overlay';
import { SpeedLines } from '../props/SpeedLines';
import { Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cues 13–16 — "Semakin lama... SEMAKIN CEPAT! TING! TING! TING!" (each TING = a blink) */
export const S07 = () => {
	const { len, c } = useShot();
	const c14 = c(14).s;
	const c15 = c(15).s;
	const c16 = c(16).s;
	const fast = blinkTimes(4, c14 - 3, 8, 4);
	const tings = [0, c15 - c14, c16 - c14].map((t) => t + 1);
	const between = blinkTimes(tings[2] + 5, len - c14 - 2, 4, 3);
	return (
		<>
			{/* Cut 1: faster and faster */}
			<CutShot
				from={0}
				to={c14}
				keys={cam(1.2, 1.4)}
				world={
					<>
						<Bedroom />
						<Actor spec={REXLOX} x={540} y={feetFor(2.0, 1060)} unit={2.0} seed={1} pose={shock} expr="kaget" blinks={fast} blinkFrames={4} fx={['sweat']} />
						<BlanketFront y={1600} x0={-200} x1={1300} />
					</>
				}
				screen={
					<>
						<SpeedLines intensity={0.5} />
						<Wallet from={1006} to={1006 + fast.length} at={fast[0]} countFrames={c14 - fast[0]} />
						<PlusOnes at={fast} x={800} y={600} life={14} size={64} />
					</>
				}
			/>
			{/* Cut 2: TING! TING! TING! — a shake on every blink */}
			<CutShot
				from={c14}
				to={len}
				keys={cam(1.0, 1.1, -40, 40)}
				shakes={tings.map((t) => ({ at: t, amplitude: 10, durationInFrames: 5 }))}
				world={
					<>
						<Bedroom />
						<Actor spec={REXLOX} x={360} y={feetFor(1.4, 1100)} unit={1.4} seed={1} pose={panicHead} expr="kaget" blinks={[...tings, ...between]} blinkFrames={4} fx={['sweat']} />
						<BlanketFront y={1560} x0={-200} x1={800} />
					</>
				}
				screen={
					<>
						<Wallet from={1006 + fast.length} to={1100} at={0} countFrames={len - c14 - 2} />
						<PlusOnes at={[...tings, ...between]} x={700} y={620} life={14} size={64} />
						<Overlay>
							{tings.map((t, i) => (
								<ComicText key={t} text="TING!" x={[760, 300, 800][i]} y={[480, 560, 700][i]} at={t} life={10} size={96} color="#FFD43B" />
							))}
						</Overlay>
					</>
				}
			/>
		</>
	);
};
