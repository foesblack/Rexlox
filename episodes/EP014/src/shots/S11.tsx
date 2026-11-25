import { useCurrentFrame } from 'remotion';
import { ComicText, RobloxHud } from '../master';
import { ramp, useShot } from '../engine';
import { chase, panicRun } from '../rig/poses';
import { GROUND, ScrollStreet } from '../sets/Ep14Sets';
import { SpeedLines } from '../props/SpeedLines';
import { Overlay } from '../props/Overlay';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 14 — "Tapi Ibu Guru langsung mengejarmu!" Tracking chase: she closes in on him. */
export const S11 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={move(1.0, 1.08, 545, chin(GROUND), 570)}
			meta={{ type: 'TRACK', target: 'REXLOX + IBU_GURU', speaker: 'NARATOR', reacts: 'REXLOX', faces: ['REXLOX', 'IBU_GURU'] }}
			world={<Chase span={len} />}
			screen={
				<>
					<SpeedLines intensity={0.5} />
					<RobloxHud players={PLAYERS + 2} />
					<Overlay>
						<ComicText text="KABUR!" x={800} y={400} at={2} life={30} size={100} color="#FF4B5C" />
					</Overlay>
				</>
			}
		/>
	);
};

const Chase = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	return (
		<ScrollStreet speed={18}>
			<Guru x={280 + ramp(f, 0, span) * 90} y={GROUND} anim="run" pose={chase} expr="marah" fx={['steam']} nametag={GURU_TAG} enter={0} />
			<Rex x={790 + Math.sin(f / 16) * 14} y={GROUND} anim="run" pose={panicRun} expr="kaget" fx={['sweat']} nametag={REX_TAG} enter={0} />
		</ScrollStreet>
	);
};
