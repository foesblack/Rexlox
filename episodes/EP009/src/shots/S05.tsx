import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { holdUp, shock } from '../rig/poses';
import { ShopInterior } from '../sets/Ep9Sets';
import { SpeedLines } from '../props/SpeedLines';
import { Wallet } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 8–9 — Rexlox: "HAH?! INI BENERAN?!" */
export const S05 = () => {
	const { len, c } = useShot();
	const c9 = c(9).s;
	return (
		<>
			{/* Cut 1: extreme close-up "HAH?!" */}
			<CutShot
				from={0}
				to={c9}
				keys={cam(1.2, 1.12)}
				shakes={[{ at: 0, amplitude: 14, durationInFrames: 8 }]}
				world={
					<>
						<ShopInterior />
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock']} enter={0} />
					</>
				}
				screen={<SpeedLines intensity={0.8} />}
			/>
			{/* Cut 2: "INI BENERAN?!" — holding the sneakers up, glowing */}
			<CutShot
				from={c9}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<>
						<ShopInterior />
						<Actor spec={REXLOX} x={420} y={feetFor(1.4, 1060)} unit={1.4} seed={1} speaker="REXLOX" pose={holdUp} hold="sneakers" holdArm="left" expr="kaget" fx={['sparkle']} />
					</>
				}
				screen={<Wallet from={99} />}
			/>
		</>
	);
};
