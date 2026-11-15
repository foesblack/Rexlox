import { AYAH_TUKANG, GameBanner, RobloxHud } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, laugh } from '../rig/poses';
import { TownStreet } from '../sets/Ep7Sets';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { RobuxCounter } from '../props/Ui';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cue 19 — "Sekarang Ayah punya SATU JUTA ROBUX!" */
export const S11 = () => {
	const { len } = useShot();
	const A = 34;
	return (
		<>
			{/* Cut 1: counter rolls up to 1.000.000 over Ayah */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.0, 1.1, 0, 60)}
				world={
					<>
						<TownStreet />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(1.3, 1080, AYAH_H2F)} unit={1.3} seed={13} pose={bounce(20, 10)} expr="senang" />
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 3} />
						<RobuxCounter from={500000} to={1000000} at={2} countFrames={28} y={330} scale={1.1} />
					</>
				}
			/>
			{/* Cut 2: the big banner, coins raining, Ayah laughing */}
			<CutShot
				from={A}
				to={len}
				keys={cam(1.12, 1.0, 0, 20)}
				shakes={[{ at: 0, amplitude: 10, durationInFrames: 10 }]}
				world={
					<>
						<TownStreet />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(1.55, 1060, AYAH_H2F)} unit={1.55} seed={13} pose={laugh} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<GameBanner label="ROBUX AYAH" value="1.000.000" tone="good" icon="star" at={0} y={330} width={720} />
						<Overlay>
							<CoinRain at={0} count={30} seed={4} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
