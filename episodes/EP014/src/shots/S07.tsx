import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { announce, command, seq } from '../rig/poses';
import { GROUND, RunToClass, SchoolYard } from '../sets/Ep14Sets';
import { Overlay } from '../props/Overlay';
import { GURU_TAG, Guru, chin, move } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 9 — Ibu Guru: "SEMUA PEMAIN! MASUK KELAS!" She commands in front of the school; players rush to the door behind her. */
export const S07 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={move(1.08, 1.2, 400, chin(GROUND, 0.95))}
			meta={{ type: 'MEDIUM', target: 'IBU_GURU', speaker: 'IBU_GURU', reacts: 'NPC', faces: ['IBU_GURU'] }}
			world={
				<SchoolYard>
					<RunToClass />
					<Guru x={330} y={GROUND} unit={0.95} pose={seq([[0, announce], [26, command]], 10)} expr="marah" nametag={GURU_TAG} />
				</SchoolYard>
			}
			screen={
				<>
					<RobloxHud players={PLAYERS + 2} />
					<Overlay>
						<ComicText text="TENG! TENG!" x={760} y={330} at={1} life={34} size={84} />
					</Overlay>
				</>
			}
		/>
	);
};
