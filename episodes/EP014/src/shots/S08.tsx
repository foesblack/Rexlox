import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { panicHead, protest, seq } from '../rig/poses';
import { GROUND, RunToClass, SchoolYard } from '../sets/Ep14Sets';
import { Overlay } from '../props/Overlay';
import { REX_TAG, Rex, chin, snap } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 10 — Rexlox: "BU! INI ROBLOX, BUKAN SEKOLAH!" Panic close-up, players still running to class behind him. */
export const S08 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={snap(1.15, 1.45, 540, chin(GROUND))}
			shakes={[{ at: 2, amplitude: 9, durationInFrames: 12 }]}
			meta={{ type: 'CLOSE', target: 'REXLOX', speaker: 'REXLOX', faces: ['REXLOX'] }}
			world={
				<SchoolYard>
					<RunToClass count={10} every={7} />
					<Rex x={540} y={GROUND} pose={seq([[0, protest], [40, panicHead]], 10)} expr={[[0, 'kaget'], [50, 'sedih']]} fx={['sweat']} nametag={REX_TAG} />
				</SchoolYard>
			}
			screen={
				<>
					<RobloxHud players={PLAYERS + 2} />
					<Overlay>
						<ComicText text="BU!" x={850} y={380} at={1} life={28} size={120} color="#FF4B5C" />
					</Overlay>
				</>
			}
		/>
	);
};
