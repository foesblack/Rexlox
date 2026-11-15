import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointUp, pressOnce, seq, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { CoinRain } from '../props/Effects';
import { Flash } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { ButtonBeside, Hud } from './ep8';
import { CutShot, cam, feetFor } from './kit';

/** Cues 4–6 — "Lalu kamu menekannya sekali! TING! Tiba-tiba kamu mendapat SERATUS ROBUX!" */
export const S03 = () => {
	const { len, c } = useShot();
	const c5 = c(5).s; // TING! = press contact
	const c6 = c(6).s;
	return (
		<>
			{/* Cut 1: one press, contact exactly on "TING!" (shake + flash) */}
			<CutShot
				from={0}
				to={c6}
				keys={cam(1.0, 1.12, 40, 60, 20, 0)}
				shakes={[{ at: c5, amplitude: 14, durationInFrames: 10 }]}
				world={
					<>
						<Field />
						<ButtonBeside x={300} y={feetFor(1.1, 1060)} unit={1.1} hits={[c5]} glow={0.9} />
						<Actor
							spec={REXLOX}
							x={300}
							y={feetFor(1.1, 1060)}
							unit={1.1}
							seed={1}
							pose={pressOnce(c5, 26)}
							expr={[
								[0, 'tekad'],
								[c5 + 2, 'kaget'],
							]}
						/>
					</>
				}
				screen={
					<>
						<Hud from={0} />
						<Flash at={c5} />
						<Overlay>
							<ComicText text="TING!" x={780} y={620} at={c5} life={20} size={130} color="#FFD43B" />
						</Overlay>
					</>
				}
			/>
			{/* Cut 2: the counter jumps to 100, Rexlox stunned */}
			<CutShot
				from={c6}
				to={len}
				keys={cam(1.1, 1.0, 0, 20)}
				world={
					<>
						<Field />
						<Actor spec={REXLOX} x={540} y={feetFor(1.55, 1060)} unit={1.55} seed={1} pose={seq([[0, shock], [30, pointUp]], 10)} expr="kaget" fx={['sparkle']} fxAt={22} />
					</>
				}
				screen={
					<>
						<Hud from={0} to={100} at={6} countFrames={20} scale={1.15} />
						<Overlay>
							<CoinRain at={26} count={8} seed={3} />
							<ComicText text="+100" x={800} y={520} at={26} life={22} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
