import { useCurrentFrame } from 'remotion';
import { ramp, useShot } from '../engine';
import { celebrate, offer, proud, seq } from '../rig/poses';
import { ClassScene, GROUND } from '../sets/Ep14Sets';
import { GradeCard } from '../props/Ep14Props';
import { Confetti } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { SubscribeButton, Watermark } from '../props/Ui';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move } from './ep14';
import { CutShot } from './kit';

/** Cue 16 — CTA inside the class: "Yang subscribe dapat nilai SERATUS!" Ibu Guru hands out NILAI: 100. */
const CARD = 22;

export const S13 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={move(1.0, 1.06, 545, chin(GROUND))}
			meta={{ type: 'TWO-SHOT', target: 'IBU_GURU + REXLOX', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['REXLOX', 'IBU_GURU'] }}
			world={
				<ClassScene>
					<Guru x={300} y={GROUND} pose={seq([[0, proud], [CARD - 8, offer]], 10)} expr="senang" nametag={GURU_TAG} />
					<Rex x={790} y={GROUND} pose={seq([[0, proud], [CARD, celebrate(24, 24)]], 10)} expr="senang" nametag={REX_TAG} />
				</ClassScene>
			}
			screen={<Cta />}
		/>
	);
};

const Cta = () => {
	const f = useCurrentFrame();
	return (
		<>
			<GradeCard at={CARD} y={290} />
			<Overlay>
				<SubscribeButton x={540} y={1590} pressed={ramp(f, 40, 44)} scale={0.8} />
				<Confetti at={CARD} count={30} seed={14} />
			</Overlay>
			<Watermark />
		</>
	);
};
