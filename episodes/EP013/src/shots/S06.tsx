import { useCurrentFrame } from 'remotion';
import { ComicText } from '../master';
import { ramp, useShot } from '../engine';
import { laugh, proud, seq } from '../rig/poses';
import { PLATFORM, StudyCorridor } from '../sets/Ep13Sets';
import { StudyDesk } from '../props/Ep13Props';
import { Overlay } from '../props/Overlay';
import { Rex, focus } from './ep13';
import { CutShot } from './kit';

/**
 * Cues 17–18 — Rexlox: "HAHA!" / "GAMPANG BANGET!"
 * Showing off on the desk (laughing, then hands on hips), while a leg of the
 * desk already starts to tremble underneath — the audience sees it first.
 */
export const S06 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.45, 1.55, PLATFORM.desk.x, 1020, PLATFORM.desk.x, 1050)}
			world={<Brag />}
			screen={
				<Overlay>
					<ComicText text="EZ!" x={830} y={520} at={30} life={30} size={110} />
				</Overlay>
			}
		/>
	);
};

const Brag = () => {
	const f = useCurrentFrame();
	return (
		<StudyCorridor desk={<StudyDesk x={PLATFORM.desk.x} y={PLATFORM.desk.y} wobble={ramp(f, 30, 69) * 0.7} />}>
			<Rex x={PLATFORM.desk.x} y={PLATFORM.desk.y} pose={seq([[0, laugh], [28, proud]], 10)} expr="senang" />
		</StudyCorridor>
	);
};
