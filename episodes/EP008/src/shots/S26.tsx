import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, panicRun, run } from '../rig/poses';
import { HomeHallway } from '../sets/Ep8Sets';
import { DustCloud } from '../props/Effects';
import { Overlay } from '../props/Overlay';
import { SpeedLines } from '../props/SpeedLines';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cues 59–60 — Rexlox: "YAAAAH! BALIKIN ROBUX-KU!!!" — he chases Ayah. */
export const S26 = () => {
	const { len, c } = useShot();
	const c60 = c(60).s;
	return (
		<>
			{/* Cut 1: "YAAAAH!" — Rexlox furious close-up */}
			<CutShot
				from={0}
				to={c60}
				keys={cam(1.25, 1.1)}
				shakes={[{ at: 0, amplitude: 16, durationInFrames: 12 }]}
				world={
					<>
						<HomeHallway floorY={1500} doorOpen={1} />
						<Actor spec={REXLOX} x={540} y={feetFor(2.2, 1060)} unit={2.2} seed={1} speaker="REXLOX" pose={angry} expr="marah" fx={['steam']} />
					</>
				}
				screen={<SpeedLines intensity={0.8} color="#FF4B5C" />}
			/>
			{/* Cut 2: the chase — Ayah flails ahead, Rexlox runs after him (camera tracks) */}
			<CutShot
				from={c60}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 1.0, x: 120, y: 40 },
					{ frame: l, zoom: 1.04, x: -160, y: 40 },
				]}
				world={<Chase span={len - c60} />}
				screen={<SpeedLines intensity={0.5} />}
			/>
		</>
	);
};

const Chase = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const t = f / Math.max(1, span);
	const ax = 520 + t * 640;
	const rx = 60 + t * 700;
	const yA = feetFor(0.9, 1120, AYAH_H2F);
	const yR = feetFor(0.9, 1140);
	return (
		<>
			<HomeHallway floorY={1500} doorOpen={1} />
			<Overlay>
				<DustCloud x={ax - 150} y={yA} progress={(f % 20) / 20} size={0.45} />
				<DustCloud x={rx - 140} y={yR} progress={((f + 10) % 20) / 20} size={0.4} />
			</Overlay>
			<Actor spec={AYAH} x={ax} y={yA} unit={0.9} seed={13} anim="run" pose={panicRun} expr="kaget" fx={['sweat']} enter={0} />
			<Actor spec={REXLOX} x={rx} y={yR} unit={0.9} seed={1} speaker="REXLOX" anim="run" pose={run} expr="marah" fx={['steam']} enter={0} />
			<Overlay>
				<ComicText text="BALIKIN!" x={300} y={600} at={6} life={24} size={100} color="#FF4B5C" />
			</Overlay>
		</>
	);
};
