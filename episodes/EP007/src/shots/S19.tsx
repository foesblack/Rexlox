import { AYAH_TUKANG, ComicText, GameBanner, RobloxHud } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, laugh } from '../rig/poses';
import { CitySite } from '../sets/Ep7Sets';
import { Skyscraper } from '../props/Buildings';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { RobuxCounter } from '../props/Ui';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cue 32 — "Ayah justru mendapat tambahan DUA JUTA ROBUX!" */
export const S19 = () => {
	const { len } = useShot();
	const A = 40;
	return (
		<>
			{/* Cut 1: +2.000.000 banner, counter rolls 1 → 3 million */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.0, 1.08, 0, 60)}
				world={
					<>
						<CitySite />
						<Overlay>
							<Skyscraper x={720} y={1400} s={0.62} floors={14} lean={12} crane={false} />
						</Overlay>
						<Actor spec={AYAH_TUKANG} x={330} y={feetFor(1.15, 1120, AYAH_H2F)} unit={1.15} seed={13} pose={bounce(22, 10)} expr="senang" />
					</>
				}
				screen={
					<>
						<RobloxHud players={PLAYERS + 12} />
						<RobuxCounter from={1000000} to={3000000} at={6} countFrames={30} y={330} />
						<GameBanner label="BONUS" value="+2.000.000" tone="good" icon="star" at={2} y={540} />
						<Overlay>
							<ComicText text="KA-CHING!" x={760} y={740} at={6} life={20} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
			{/* Cut 2: Ayah laughing in the coin rain */}
			<CutShot
				from={A}
				to={len}
				keys={cam(1.12, 1.02)}
				world={
					<>
						<CitySite />
						<Actor spec={AYAH_TUKANG} x={540} y={feetFor(1.6, 1050, AYAH_H2F)} unit={1.6} seed={13} pose={laugh} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<RobuxCounter from={3000000} to={3000000} y={330} />
						<Overlay>
							<CoinRain at={0} count={26} seed={6} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
