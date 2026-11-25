import { useCurrentFrame } from 'remotion';
import { DayTitle, dayTitleText } from '../master';
import { ramp, useShot } from '../engine';
import { command, fingerWag, seq, write } from '../rig/poses';
import { ClassScene, DESK } from '../sets/Ep14Sets';
import { QuestPanel } from '../props/Ep14Props';
import { GURU_TAG, Guru, Rex, at, chin, move } from './ep14';
import { CutShot } from './kit';

/**
 * Cues 11–12 — "Hari ketiga!" / "Satu server malah disuruh mengerjakan PR!"
 * Wide: the whole server sits in class, Ibu Guru in front. Then Rexlox at his
 * desk with the QUEST: KERJAKAN PR panel.
 */
export const S09 = () => {
	const { len } = useShot();
	const B = 58;
	return (
		<>
			<CutShot
				from={0}
				to={B}
				keys={[at(0, 1.0, 540, 988, 988), at(B, 1.03, 540, 988, 985)]}
				meta={{ type: 'WIDE', target: 'KELAS', speaker: 'NARATOR', faces: ['IBU_GURU', 'REXLOX'] }}
				world={
					<ClassScene back={<Guru x={540} y={1275} unit={0.72} pose={seq([[0, command], [34, fingerWag]], 10)} expr="tekad" nametag={GURU_TAG} />} pupils={[190, 890]} desks={[190, 540, 890]}>
						<Rex x={540} y={DESK.feet} unit={DESK.unit} pose={write} expr="sedih" shadow={false} />
					</ClassScene>
				}
			/>
			<CutShot
				from={B}
				to={len}
				keys={move(1.45, 1.6, 540, chin(DESK.feet, DESK.unit))}
				meta={{ type: 'MEDIUM', target: 'REXLOX', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['REXLOX'] }}
				world={
					<ClassScene pupils={[190, 890]} desks={[190, 540, 890]}>
						<Rex x={540} y={DESK.feet} unit={DESK.unit} pose={write} expr="sedih" fx={['sweat']} shadow={false} />
					</ClassScene>
				}
				screen={<Quest />}
			/>
			<DayTitle text={dayTitleText(3)} at={0} hold={6} y={300} size={180} />
		</>
	);
};

const Quest = () => {
	const f = useCurrentFrame();
	return <QuestPanel at={4} y={300} done={ramp(f, 14, 56) * 0.12} />;
};
