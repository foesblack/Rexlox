import { ComicText, GameBanner, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, press, pressHits } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { ButtonBeside, Hud } from './ep8';
import { CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 19–21 — "Sepuluh ribu... Lima puluh ribu... Sampai SERATUS RIBU ROBUX!" */
export const S09 = () => {
	const { len, c } = useShot();
	const c20 = c(20).s;
	const c21 = c(21).s;
	return (
		<>
			{/* Cut 1: 10.000 */}
			<CutShot
				from={0}
				to={c20}
				keys={cam(1.0, 1.12, 0, 60)}
				world={<Pressing />}
				screen={
					<>
						<Hud from={5000} to={10000} at={2} countFrames={14} players={PLAYERS + 5} scale={1.2} />
						<Overlay>
							<ComicText text="10 RIBU" x={760} y={560} at={14} life={14} size={90} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
			{/* Cut 2: 50.000, tighter */}
			<CutShot
				from={c20}
				to={c21}
				keys={cam(1.12, 1.24, 60, 80)}
				world={<Pressing />}
				screen={
					<>
						<Hud from={10000} to={50000} at={2} countFrames={14} players={PLAYERS + 5} scale={1.3} />
						<Overlay>
							<ComicText text="50 RIBU" x={300} y={560} at={14} life={12} size={90} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
			{/* Cut 3: 100.000! banner + coins, Rexlox bouncing */}
			<CutShot
				from={c21}
				to={len}
				keys={cam(1.0, 1.06, 0, 40)}
				shakes={[{ at: 12, amplitude: 10, durationInFrames: 8 }]}
				world={
					<>
						<Field />
						<Actor spec={REXLOX} x={540} y={feetFor(1.45, 1080)} unit={1.45} seed={1} pose={bounce(26, 10)} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<Hud from={50000} to={100000} at={0} countFrames={12} players={PLAYERS + 5} scale={1.2} />
						<GameBanner label="ROBUX KAMU" value="100.000" tone="good" icon="star" at={12} y={560} width={720} />
						<Overlay>
							<CoinRain at={12} count={20} seed={9} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};

const Pressing = () => {
	const hits = pressHits(120, 10, 0);
	const y = feetFor(1.1, 1080);
	return (
		<>
			<Field />
			<ButtonBeside x={300} y={y} unit={1.1} hits={hits} glow={1} rays />
			<Actor spec={REXLOX} x={300} y={y} unit={1.1} seed={1} pose={press(10, 0, 'left')} expr="senang" />
		</>
	);
};
