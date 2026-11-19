import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { panicHead, shock } from '../rig/poses';
import { SpeedLines } from '../props/SpeedLines';
import { ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 47–48 — Rexlox: "HAH?! IBU JUGA TAHU TOKO ITU?!" */
export const S26 = () => {
	const { len, c } = useShot();
	const c48 = c(48).s;
	return (
		<>
			<CutShot
				from={0}
				to={c48}
				keys={cam(1.25, 1.12)}
				shakes={[{ at: 0, amplitude: 16, durationInFrames: 10 }]}
				world={
					<ClassScene students={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.3, 1060)} unit={2.3} seed={1} speaker="REXLOX" pose={shock} expr="kaget" fx={['shock', 'sweat']} />
					</ClassScene>
				}
				screen={<SpeedLines intensity={0.9} color="#FF4B5C" />}
			/>
			<CutShot
				from={c48}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<ClassScene mood="shock" moodAt={0}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.3, 1080)} unit={1.3} seed={1} speaker="REXLOX" pose={panicHead} expr="kaget" fx={['sweat']} />
					</ClassScene>
				}
			/>
		</>
	);
};
