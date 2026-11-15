import { AYAH_TUKANG, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { bounce, cheer, laugh } from '../rig/poses';
import { TownStreet } from '../sets/Ep7Sets';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { RobuxCounter } from '../props/Ui';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cues 20–21 — Rexlox: "YAH! KITA KAYA!" */
export const S12 = () => {
	const { len, c } = useShot();
	const c21 = c(21).s;
	return (
		<>
			{/* Cut 1: Rexlox close-up "YAH!" */}
			<CutShot
				from={0}
				to={c21}
				keys={cam(1.15, 1.05)}
				world={
					<>
						<TownStreet />
						<Actor spec={REXLOX} x={540} y={feetFor(2.1, 1060)} unit={2.1} seed={1} speaker="REXLOX" pose={cheer} expr="kaget" fx={['sparkle']} />
					</>
				}
			/>
			{/* Cut 2: Rexlox and Ayah celebrate in the coin rain */}
			<CutShot
				from={c21}
				to={len}
				keys={cam(1.0, 1.08, 0, 60, 0, -20)}
				world={
					<>
						<TownStreet />
						<Actor spec={AYAH_TUKANG} x={300} y={feetFor(1.05, 1140, AYAH_H2F)} unit={1.05} seed={13} pose={laugh} expr="senang" />
						<Actor spec={REXLOX} x={770} y={feetFor(1.05, 1150)} unit={1.05} seed={1} speaker="REXLOX" pose={bounce(30, 9)} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<RobuxCounter from={1000000} to={1000000} y={330} />
						<Overlay>
							<CoinRain at={0} count={22} seed={5} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
