import { useCurrentFrame } from 'remotion';
import { ramp, useShot } from '../engine';
import { command, headTurn, seq, sneak } from '../rig/poses';
import { ClassScene, GROUND } from '../sets/Ep14Sets';
import { ExitDoor } from '../props/Ep14Props';
import { Overlay } from '../props/Overlay';
import { Guru, Rex, at, chin } from './ep14';
import { CutShot } from './kit';

/** Cue 13 — "Kamu diam-diam mencoba KABUR!" Rexlox tiptoes to the exit; Ibu Guru, in the back, notices. */
export const S10 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={[at(0, 1.04, 480, chin(GROUND)), at(len, 1.12, 580, chin(GROUND))]}
			meta={{ type: 'TRACK', target: 'REXLOX', speaker: 'NARATOR', reacts: 'IBU_GURU', faces: ['REXLOX', 'IBU_GURU'] }}
			world={<Sneak span={len} />}
		/>
	);
};

const Sneak = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	return (
		<ClassScene
			back={
				<>
					<Overlay>
						<ExitDoor x={960} y={1262} open={0.6} />
					</Overlay>
					<Guru x={250} y={1275} unit={0.66} pose={seq([[0, headTurn(-1, 0)], [24, command]], 6)} expr={[[0, 'senang'], [24, 'marah']]} fx={f > 24 ? ['shock'] : undefined} fxAt={24} />
				</>
			}
		>
			<Rex x={530 + ramp(f, 0, span) * 220} y={GROUND} anim="walk" animSpeed={0.7} pose={sneak} expr={[[0, 'senang'], [30, 'kaget']]} enter={0} />
		</ClassScene>
	);
};
