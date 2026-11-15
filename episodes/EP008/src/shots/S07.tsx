import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, cheer, pointRight, seq, shock } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { ButtonBeside, Hud } from './ep8';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 13–15 — "Kamu langsung lompat kegirangan!" / Rexlox: "WAAH! TOMBOL INI GOKIL!" */
export const S07 = () => {
	const { len, c } = useShot();
	const c14 = c(14).s;
	const c15 = c(15).s;
	return (
		<>
			{/* Cut 1: jumping for joy in a light coin shower */}
			<CutShot
				from={0}
				to={c14}
				keys={cam(1.0, 1.08, 0, 80, 0, -20)}
				world={
					<>
						<Field mood="party" seed={11} />
						<Actor spec={REXLOX} x={540} y={feetFor(1.25, 1120)} unit={1.25} seed={1} pose={celebrate(60, 20)} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<Hud from={1000} players={PLAYERS + 2} />
						<Overlay>
							<CoinRain at={0} count={12} seed={7} />
						</Overlay>
					</>
				}
			/>
			{/* Cut 2: "WAAH!" close-up */}
			<CutShot
				from={c14}
				to={c15}
				keys={cam(1.18, 1.06)}
				shakes={[{ at: 0, amplitude: 10, durationInFrames: 8 }]}
				world={
					<>
						<Field />
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} speaker="REXLOX" pose={seq([[0, shock], [10, cheer]], 8)} expr="senang" fx={['sparkle']} />
					</>
				}
			/>
			{/* Cut 3: "TOMBOL INI GOKIL!" — pointing at the glowing button */}
			<CutShot
				from={c15}
				to={len}
				keys={cam(1.0, 1.1, 40, 40, 20, 0)}
				world={
					<>
						<Field />
						<ButtonBeside x={300} y={feetFor(1.1, 1080)} unit={1.1} glow={1} rays />
						<Actor spec={REXLOX} x={300} y={feetFor(1.1, 1080)} unit={1.1} seed={1} speaker="REXLOX" pose={pointRight} expr="senang" />
					</>
				}
				screen={
					<>
						<Hud from={1000} players={PLAYERS + 2} />
						<Overlay>
							<ComicText text="GOKIL!" x={760} y={620} at={22} life={22} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
