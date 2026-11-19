import { GameBanner, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { cheer, seq, shock } from '../rig/poses';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { ClassScene, Wallet } from './ep10';
import { CutShot, feetFor } from './kit';

/** Cue 25 — "Tapi Robux-mu sudah mencapai SATU JUTA!" (1.000.000 appears on "SATU JUTA") */
export const S12 = () => {
	const { len } = useShot();
	const JUTA = 44; // "SATU JUTA" is spoken at the end of the line
	const b = blinkTimes(3, len - 2, 5);
	return (
		<CutShot
			from={0}
			to={len}
			keys={(l) => [
				{ frame: 0, zoom: 1.0, x: 0, y: 40 },
				{ frame: JUTA - 2, zoom: 1.04, x: 0, y: 40 },
				{ frame: JUTA + 8, zoom: 1.22, x: 0, y: 20 },
				{ frame: l, zoom: 1.25, x: 0, y: 20 },
			]}
			shakes={[{ at: JUTA, amplitude: 12, durationInFrames: 10 }]}
			world={
				<ClassScene mood="shock" moodAt={JUTA}>
					<Actor spec={REXLOX} x={540} y={feetFor(1.2, 1150)} unit={1.2} seed={1} pose={seq([[0, shock], [JUTA, cheer]], 8)} expr={[[0, 'kaget'], [JUTA, 'senang']]} blinks={b} blinkFrames={4} fx={['sparkle']} fxAt={JUTA} />
				</ClassScene>
			}
			screen={
				<>
					<Wallet from={6000} to={1000000} at={JUTA} countFrames={8} scale={1.25} />
					<GameBanner label="ROBUX KAMU" value="1.000.000" tone="good" icon="star" at={JUTA + 4} y={540} width={760} />
					<Overlay>
						<CoinRain at={JUTA} count={22} seed={12} />
					</Overlay>
				</>
			}
		/>
	);
};
