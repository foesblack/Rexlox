import { useCurrentFrame } from 'remotion';
import { DayTitle, REXLOX, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { Actor, blinkTimes } from '../rig/Actor';
import { Birds, Crowd } from '../sets/Ambient';
import { SchoolFront } from '../sets/Ep9Sets';
import { Blurred, EyelidPOV, PlusOnes } from '../props/Ep10Props';
import { BoardText, ClassScene, Wallet } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 19–21 — "Hari ketiga! Kamu pergi ke sekolah! Tapi karena terus berkedip,
 * kamu nggak bisa melihat papan tulis dengan jelas!"
 * The walk to school, then Rexlox's point of view: a blurry board and eyelids closing all the time.
 */
export const S09 = () => {
	const { len, c } = useShot();
	const c20 = c(20).s;
	const c21 = c(21).s;
	const walkBlinks = blinkTimes(4, c21 - c20 - 2, 5);
	const pov = blinkTimes(6, len - c21 - 4, 7, 5);
	return (
		<>
			{/* Cut 1: the school */}
			<CutShot
				from={0}
				to={c20}
				keys={cam(0.92, 1.02, 0, -60, 0, 60)}
				world={
					<>
						<SchoolFront />
						<Birds y={240} />
					</>
				}
				screen={<Wallet from={1300} to={1500} countFrames={c20} />}
			/>
			{/* Cut 2: walking to school, still blinking */}
			<CutShot from={c20} to={c21} keys={cam(1.0, 1.06, -120, 120, 160, 0)} world={<Walk span={c21 - c20} blinks={walkBlinks} />} screen={<><Wallet from={1500} to={2000} countFrames={c21 - c20} /><PlusOnes at={walkBlinks} x={700} y={760} life={14} size={60} /></>} />
			{/* Cut 3: POV — the board is a blur, the eyelids keep closing */}
			<CutShot
				from={c21}
				to={len}
				keys={cam(1.05, 1.15, 0, -60)}
				world={<BlurryBoard />}
				screen={
					<>
						<EyelidPOV at={pov} dur={5} />
						<Wallet from={2000} to={5000} countFrames={len - c21} />
					</>
				}
			/>
			<DayTitle text={dayTitleText(3)} at={0} hold={8} />
		</>
	);
};

const Walk = ({ span, blinks }: { span: number; blinks: number[] }) => {
	const f = useCurrentFrame();
	return (
		<>
			<SchoolFront />
			<Crowd count={5} yMin={1150} yMax={1210} unit={0.42} seed={9} tags={0} />
			<Actor spec={REXLOX} x={-80 + ramp(f, 0, span) * 700} y={feetFor(1.0, 1200)} unit={1.0} seed={1} anim="walk" expr="kaget" blinks={blinks} blinkFrames={4} fx={['sweat']} enter={0} />
		</>
	);
};

const BlurryBoard = () => {
	const f = useCurrentFrame();
	return (
		<Blurred px={5 + Math.sin(f / 9) * 2}>
			<ClassScene board={<BoardText lines={[{ text: 'PELAJARAN', size: 90, color: '#2F4FC0' }, { text: 'HARI INI', size: 90, color: '#E63946' }, { text: '12 + 7 × 3 = ?', size: 80, color: '#2B2238' }]} />} />
		</Blurred>
	);
};
