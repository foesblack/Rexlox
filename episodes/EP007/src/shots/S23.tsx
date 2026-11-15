import { useCurrentFrame } from 'remotion';
import { AYAH, ComicText, HomeForeground, IBU } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, playDevice, pointUp, shock } from '../rig/poses';
import { LeakyLivingRoom, SofaSeatFront } from '../sets/Ep7Sets';
import { Overlay } from '../props/Overlay';
import { Bucket } from '../props/Effects';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/**
 * Cues 37–38 — REAL WORLD. Ibu: "PAAAK! ATAP RUMAH MASIH BOCOR!"
 * Hard cut from Roblox (record scratch on the cut): Ayah in his normal clothes
 * sits on the sofa playing Roblox (no device close-up), the real roof leaks,
 * Ibu storms in.
 */
export const S23 = () => {
	const { len, c } = useShot();
	const c38 = c(38).s;
	return (
		<>
			{/* Cut 1: wide real living room — leak, rain, Ayah playing on the sofa, Ibu bursts in */}
			<CutShot
				from={0}
				to={c38}
				keys={cam(1.06, 1.0, 0, 40)}
				shakes={[{ at: 0, amplitude: 16, durationInFrames: 10 }]}
				world={<Wide />}
				screen={
					<Overlay>
						<ComicText text="PAAAK!" x={760} y={470} at={0} life={18} color="#FF4B5C" />
					</Overlay>
				}
			/>
			{/* Cut 2: Ibu close-up, pointing at the leaking ceiling */}
			<CutShot
				from={c38}
				to={len}
				keys={cam(1.1, 1.0, 0, -40)}
				world={
					<>
						<LeakyLivingRoom leakX={330} floorY={1560} />
						<Actor spec={IBU} x={600} y={feetFor(1.55, 1060)} unit={1.55} seed={17} speaker="IBU" pose={pointUp} expr="marah" fx={['steam']} />
					</>
				}
			/>
		</>
	);
};

const Wide = () => {
	const f = useCurrentFrame();
	const enter = ramp(f, 0, 8);
	return (
		<>
			<LeakyLivingRoom leakX={560} floorY={1540} />
			{/* Ayah sitting on the sofa: legs hidden inside the seat front, small device at the lap */}
			<Actor spec={AYAH} x={300} y={feetFor(0.95, 1120, AYAH_H2F)} unit={0.95} seed={13} pose={f < 6 ? playDevice : shock} expr={f < 6 ? 'senang' : 'kaget'} fx={f >= 6 ? ['shock'] : undefined} />
			<SofaSeatFront x0={-80} x1={700} y={1350} />
			<Overlay>
				<Device x={300} y={1330} glow={f < 6} />
				<Bucket x={560} y={1610} s={0.7} />
			</Overlay>
			<Actor spec={IBU} x={1180 - enter * 330} y={feetFor(1.05, 1120)} unit={1.05} seed={17} speaker="IBU" pose={angry} expr="marah" fx={['steam']} />
			<HomeForeground y={1700} mugText="#1" />
		</>
	);
};

/** Small handheld device at the lap (punchline only, never a close-up). */
const Device = ({ x, y, glow }: { x: number; y: number; glow: boolean }) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-70} y={-44} width={140} height={88} rx={14} fill="#2B2238" stroke="#0F121C" strokeWidth={6} />
		<rect x={-58} y={-34} width={116} height={68} rx={8} fill={glow ? '#7FDCD6' : '#3A4A66'} />
	</g>
);
