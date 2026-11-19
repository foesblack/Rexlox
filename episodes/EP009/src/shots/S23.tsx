import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { holdUp, protest, seq } from '../rig/poses';
import { SpeedLines } from '../props/SpeedLines';
import { ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 41–42 — Rexlox, protesting: "BU! KAN SEKOLAH INI SUDAH AKU BELI!" (he shows the proof of purchase) */
export const S23 = () => {
	const { len, c } = useShot();
	const c42 = c(42).s;
	return (
		<>
			{/* Cut 1: "BU!" */}
			<CutShot
				from={0}
				to={c42}
				keys={cam(1.22, 1.14)}
				shakes={[{ at: 0, amplitude: 10, durationInFrames: 8 }]}
				world={
					<ClassScene students={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} speaker="REXLOX" pose={protest} expr="marah" />
					</ClassScene>
				}
				screen={<SpeedLines intensity={0.6} />}
			/>
			{/* Cut 2: "KAN SEKOLAH INI SUDAH AKU BELI!" — the deed held up */}
			<CutShot
				from={c42}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<ClassScene students={false}>
						<Actor spec={REXLOX} x={420} y={feetFor(1.4, 1060)} unit={1.4} seed={1} speaker="REXLOX" pose={seq([[0, protest], [14, holdUp]], 8)} hold="deed" holdArm="left" expr="marah" />
					</ClassScene>
				}
			/>
		</>
	);
};
