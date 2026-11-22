import { ComicText, DayTitle, dayTitleText } from '../master';
import { useShot } from '../engine';
import { cheer, headTurn, seq, shock } from '../rig/poses';
import { LavaBedroom, PLATFORM } from '../sets/Ep13Sets';
import { Overlay } from '../props/Overlay';
import { Rex, focus } from './ep13';
import { CutShot } from './kit';

/**
 * Cues 4–7 — "Hari pertama!" / "Kamu bangun tidur, tapi seluruh lantai berubah jadi LAVA!"
 * Rexlox stands on the bed and stretches (still sleepy), looks down — then a
 * wide shot of the whole bedroom: lava everywhere, the bed, the chair and the
 * door are the only safe spots.
 */
export const S02 = () => {
	const { len, c } = useShot();
	const c6 = c(6).s;
	const c7 = c(7).s;
	return (
		<>
			<CutShot
				from={0}
				to={c6}
				keys={focus(1.3, 1.4, 260, 980)}
				world={
					<LavaBedroom blanket={false}>
						<Rex x={PLATFORM.bed.x} y={PLATFORM.bed.y} pose={seq([[0, cheer], [36, headTurn(1, 36)]], 12)} expr={[[0, 'senang'], [40, 'penasaran']]} eyesClosed={0.4} />
					</LavaBedroom>
				}
			/>
			<CutShot
				from={c6}
				to={len}
				keys={focus(1.2, 1.0, 400, 1100, 540, 1060)}
				world={
					<LavaBedroom blanket={false}>
						<Rex x={PLATFORM.bed.x} y={PLATFORM.bed.y} pose={shock} expr="kaget" fx={['shock']} />
					</LavaBedroom>
				}
				screen={
					<Overlay>
						<ComicText text="LAVA!" x={560} y={1640} at={c7 - c6} life={40} size={130} color="#FF4B5C" />
					</Overlay>
				}
			/>
			<DayTitle text={dayTitleText(1)} at={0} hold={8} />
		</>
	);
};
