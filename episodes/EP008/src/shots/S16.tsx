import { AYAH, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, cheer } from '../rig/poses';
import { Field } from '../sets/Ep8Sets';
import { CoinRain } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { Hud } from './ep8';
import { AYAH_H2F, CutShot, PLAYERS, cam, feetFor } from './kit';

/** Cues 41–42 — Rexlox: "YAH! KITA KAYA RAYA!!!" */
export const S16 = () => {
	const { len, c } = useShot();
	const c42 = c(42).s;
	return (
		<>
			{/* Cut 1: "YAH!" close-up */}
			<CutShot
				from={0}
				to={c42}
				keys={cam(1.2, 1.08)}
				shakes={[{ at: 0, amplitude: 10, durationInFrames: 8 }]}
				world={
					<>
						<Field />
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} speaker="REXLOX" pose={cheer} expr="senang" fx={['sparkle']} />
					</>
				}
			/>
			{/* Cut 2: "KITA KAYA RAYA!!!" — both jump in a coin storm */}
			<CutShot
				from={c42}
				to={len}
				keys={cam(1.0, 1.1, 0, 60, 0, -20)}
				world={
					<>
						<Field mood="party" seed={10} />
						<Actor spec={AYAH} x={310} y={feetFor(1.05, 1120, AYAH_H2F)} unit={1.05} seed={13} pose={celebrate(44, 20)} expr="senang" />
						<Actor spec={REXLOX} x={780} y={feetFor(1.05, 1140)} unit={1.05} seed={1} speaker="REXLOX" pose={celebrate(60, 16)} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<>
						<Hud from={10000000} players={PLAYERS + 8} scale={1.1} />
						<Overlay>
							<CoinRain at={0} count={30} seed={17} />
						</Overlay>
					</>
				}
			/>
		</>
	);
};
