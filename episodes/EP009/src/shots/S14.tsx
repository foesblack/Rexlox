import { ClassroomForeground, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { panicHead, proud, seq, shock } from '../rig/poses';
import { ClassScene } from './ep9';
import { IdeaBulb } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { SpeedLines } from '../props/SpeedLines';
import { CutShot, cam, feetFor } from './kit';

/** Cues 23–24 — "Kamu langsung panik! Tapi tiba-tiba... kamu punya IDE GILA!" */
export const S14 = () => {
	const { len, c } = useShot();
	const c24 = c(24).s;
	return (
		<>
			{/* Cut 1: panic at his desk */}
			<CutShot
				from={0}
				to={c24}
				keys={cam(1.1, 1.2)}
				shakes={[{ at: 0, amplitude: 10, durationInFrames: 8 }]}
				world={
					<ClassScene students={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1060)} unit={1.5} seed={1} pose={panicHead} expr="kaget" fx={['sweat']} />
						<ClassroomForeground y={1480} />
					</ClassScene>
				}
				screen={<SpeedLines intensity={0.7} color="#FF4B5C" />}
			/>
			{/* Cut 2: ...an idea! light bulb, mischievous grin */}
			<CutShot
				from={c24}
				to={len}
				keys={cam(1.0, 1.1, 0, 40)}
				world={
					<ClassScene students={false}>
						<Actor
							spec={REXLOX}
							x={540}
							y={feetFor(1.5, 1060)}
							unit={1.5}
							seed={1}
							pose={seq([[0, shock], [30, proud]], 10)}
							expr={[
								[0, 'sedih'],
								[30, 'senang'],
							]}
							fx={['sparkle']}
							fxAt={30}
						/>
						<ClassroomForeground y={1480} />
						<Overlay>
							<IdeaBulb x={540} y={430} at={26} />
						</Overlay>
					</ClassScene>
				}
			/>
		</>
	);
};
