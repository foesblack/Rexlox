import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { celebrate, holdUp } from '../rig/poses';
import { ShopInterior, SchoolFront } from '../sets/Ep9Sets';
import { Confetti } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/** Cues 28–29 — Rexlox: "HAHAHA! SEKARANG NGGAK ADA UJIAN!" */
export const S16 = () => {
	const { len, c } = useShot();
	const c29 = c(29).s;
	return (
		<>
			{/* Cut 1: evil laugh, the deed held high */}
			<CutShot
				from={0}
				to={c29}
				keys={cam(1.15, 1.05)}
				world={
					<>
						<ShopInterior />
						<Actor spec={REXLOX} x={440} y={feetFor(1.6, 1060)} unit={1.6} seed={1} speaker="REXLOX" pose={holdUp} hold="deed" holdArm="left" expr="senang" fx={['sparkle']} />
					</>
				}
			/>
			{/* Cut 2: "SEKARANG NGGAK ADA UJIAN!" — celebrating in front of HIS school */}
			<CutShot
				from={c29}
				to={len}
				keys={cam(0.95, 1.06, 0, 120, 0, -30)}
				world={
					<>
						<SchoolFront time="sore" owned />
						<Actor spec={REXLOX} x={540} y={feetFor(1.15, 1150)} unit={1.15} seed={1} speaker="REXLOX" pose={celebrate(56, 18)} expr="senang" fx={['sparkle']} />
					</>
				}
				screen={
					<Overlay>
						<Confetti at={4} count={30} seed={2} />
					</Overlay>
				}
			/>
		</>
	);
};
