import { ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cheer, pressOnce } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { CoinRain } from '../props/Effects';
import { Flash } from '../props/Ep8Props';
import { Overlay } from '../props/Overlay';
import { ButtonBeside, Hud } from './ep8';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 11–12 — "TING! Sekarang kamu mendapat SERIBU ROBUX!" */
export const S06 = () => {
	const { len, c } = useShot();
	const c12 = c(12).s;
	const HIT = 3; // press contact = "TING!"
	return (
		<>
			{/* Cut 1: closer — the press lands on TING! */}
			<CutShot
				from={0}
				to={c12}
				keys={cam(1.12, 1.2, 60, 80)}
				shakes={[{ at: HIT, amplitude: 14, durationInFrames: 10 }]}
				world={
					<>
						<Field />
						<ButtonBeside x={250} y={feetFor(1.35, 1060)} unit={1.35} hits={[HIT]} glow={1} rays />
						<Actor spec={REXLOX} x={250} y={feetFor(1.35, 1060)} unit={1.35} seed={1} pose={pressOnce(HIT, 26)} expr="tekad" enter={0} />
					</>
				}
				screen={
					<>
						<Hud from={100} players={PLAYERS + 2} />
						<Flash at={HIT} />
						<Overlay>
							<ComicText text="TING!" x={760} y={600} at={HIT} life={18} size={130} color="#FFD43B" />
						</Overlay>
					</>
				}
			/>
			{/* Cut 2: 100 → 1.000 Robux */}
			<CutShot
				from={c12}
				to={len}
				keys={cam(1.08, 1.0, 0, 30)}
				world={
					<>
						<Field />
						<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1060)} unit={1.5} seed={1} pose={cheer} expr="senang" fx={['sparkle']} fxAt={30} />
					</>
				}
				screen={
					<>
						<Hud from={100} to={1000} at={8} countFrames={22} players={PLAYERS + 2} scale={1.15} />
						<Overlay>
							<CoinRain at={30} count={14} seed={5} />
							<ComicText text="+1.000" x={800} y={520} at={30} life={22} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
