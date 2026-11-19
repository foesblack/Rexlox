import { useCurrentFrame } from 'remotion';
import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { gesture, holdUp } from '../rig/poses';
import { SchoolFront } from '../sets/Ep9Sets';
import { SportsCar } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { CutShot, cam, feetFor } from './kit';

/** Cues 18–19 — Rexlox, proud: "BELI, BU! CUMA SATU ROBUX!" */
export const S11 = () => {
	const { len, c } = useShot();
	const c19 = c(19).s;
	return (
		<>
			{/* Cut 1: "BELI, BU!" — bragging next to the car */}
			<CutShot
				from={0}
				to={c19}
				keys={cam(1.05, 1.12, 0, 40)}
				world={
					<>
						<SchoolFront />
						<Car />
						<Actor spec={REXLOX} x={300} y={feetFor(1.3, 1060)} unit={1.3} seed={1} speaker="REXLOX" pose={gesture} expr="senang" fx={['sparkle']} />
					</>
				}
			/>
			{/* Cut 2: "CUMA SATU ROBUX!" — the 1 R$ tag on the car, key held high */}
			<CutShot
				from={c19}
				to={len}
				keys={cam(1.2, 1.3, 80, 160)}
				world={
					<>
						<SchoolFront />
						<Car tag />
						<Actor spec={REXLOX} x={260} y={feetFor(1.15, 1100)} unit={1.15} seed={1} speaker="REXLOX" pose={holdUp} hold="key" holdArm="left" expr="senang" />
					</>
				}
			/>
		</>
	);
};

const Car = ({ tag = false }: { tag?: boolean }) => {
	const f = useCurrentFrame();
	return (
		<Overlay>
			<SportsCar x={760} y={1820} s={0.8} t={f} moving={false} tag={tag} />
		</Overlay>
	);
};
