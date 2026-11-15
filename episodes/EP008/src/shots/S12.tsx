import { AYAH, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, cheer } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Hud } from './ep8';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 29–30 — Rexlox: "YAH! KITA JADI ORANG KAYA!" */
export const S12 = () => {
	const { len, c } = useShot();
	const c30 = c(30).s;
	return (
		<>
			{/* Cut 1: "YAH!" close-up */}
			<CutShot
				from={0}
				to={c30}
				keys={cam(1.16, 1.06)}
				world={
					<>
						<Field />
						<Actor spec={REXLOX} x={540} y={feetFor(2.1, 1060)} unit={2.1} seed={1} speaker="REXLOX" pose={cheer} expr="kaget" fx={['sparkle']} />
					</>
				}
			/>
			{/* Cut 2: father and son jump in the coin rain */}
			<CutShot
				from={c30}
				to={len}
				keys={cam(1.0, 1.08, 0, 60, 0, -20)}
				world={
					<>
						<Field mood="party" seed={9} />
						<Actor spec={AYAH} x={310} y={feetFor(1.05, 1120, AYAH_H2F)} unit={1.05} seed={13} pose={celebrate(40, 22)} expr="senang" />
						<Actor spec={REXLOX} x={780} y={feetFor(1.05, 1140)} unit={1.05} seed={1} speaker="REXLOX" pose={celebrate(56, 18)} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<Hud from={1000000} players={PLAYERS + 6} />
						<Overlay>
							<CoinRain at={0} count={24} seed={13} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
