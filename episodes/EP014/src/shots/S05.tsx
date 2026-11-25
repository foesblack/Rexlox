import { useCurrentFrame } from 'remotion';
import { ComicText, DayTitle, RobloxHud, dayTitleText } from '../master';
import { useShot } from '../engine';
import { proud, run } from '../rig/poses';
import { GROUND, ObbyWorld } from '../sets/Ep14Sets';
import { Overlay } from '../props/Overlay';
import { GURU_TAG, Guru, at, chin, jumpArc, jumpPose, seqJumps } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cues 6–7 — "Hari kedua!" / "Ibu Guru sudah jago bermain!" She runs and jumps the platforms without a miss; the camera tracks her. */
const A = { x: 200, y: GROUND };
const B = { x: 560, y: GROUND };
const C = { x: 940, y: GROUND };
const J1 = { t0: 10, t1: 32 };
const J2 = { t0: 42, t1: 64 };

export const S05 = () => {
	const { len } = useShot();
	return (
		<>
			<CutShot
				from={0}
				to={len}
				keys={[at(0, 1.02, 300, chin(GROUND)), at(J1.t0, 1.02, 320, chin(GROUND)), at(J1.t1, 1.06, B.x, chin(GROUND)), at(J2.t0, 1.06, 580, chin(GROUND)), at(J2.t1, 1.12, C.x, chin(GROUND)), at(len, 1.18, C.x, chin(GROUND))]}
				meta={{ type: 'TRACK', target: 'IBU_GURU', speaker: 'NARATOR', faces: ['IBU_GURU'] }}
				world={<Hops />}
				screen={
					<>
						<RobloxHud players={PLAYERS + 2} />
						<Overlay>
							<ComicText text="JAGO!" x={800} y={440} at={J2.t1} life={20} size={110} color="#5EEA6A" />
						</Overlay>
					</>
				}
			/>
			<DayTitle text={dayTitleText(2)} at={0} hold={4} y={300} size={180} />
		</>
	);
};

const Hops = () => {
	const f = useCurrentFrame();
	const p = f < J2.t0 ? jumpArc(f, A, B, J1.t0, J1.t1) : jumpArc(f, B, C, J2.t0, J2.t1);
	return (
		<ObbyWorld platforms={[[-420, 330], [440, 690, '#FFD43B'], [820, 1070, '#9A8DF0'], [1200, 1500, '#FF8A65']]}>
			<Guru
				x={p.x}
				y={p.y}
				pose={seqJumps([
					[-9999, jumpPose(J1.t0, J1.t1, run, proud)],
					[J2.t0 - 9, jumpPose(J2.t0, J2.t1, proud, proud)],
				])}
				expr={[[0, 'tekad'], [J2.t1, 'senang']]}
				nametag={GURU_TAG}
				shadow={!p.air}
				enter={0}
			/>
		</ObbyWorld>
	);
};
