import { useCurrentFrame } from 'remotion';
import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { lavaRage, seq, shock } from '../rig/poses';
import { ObbyWorld } from '../sets/Ep14Sets';
import { Overlay } from '../props/Overlay';
import { EDGE, SUNK } from './S02';
import { Guru, chin, snap } from './ep14';
import { CutShot, PLAYERS } from './kit';

/** Cue 4 — Ibu Guru: "ADUH! SIAPA YANG BIKIN LANTAI BEGINI?!" Chest-deep in the lava, shocked, then furious. */
export const S03 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={snap(1.25, 1.5, SUNK.x, chin(SUNK.feet), 1040)}
			shakes={[{ at: 2, amplitude: 8, durationInFrames: 10 }]}
			meta={{ type: 'CLOSE', target: 'IBU_GURU', speaker: 'IBU_GURU', faces: ['IBU_GURU'] }}
			world={<Rage />}
			screen={
				<>
					<RobloxHud players={PLAYERS + 1} />
					<Overlay>
						<ComicText text="ADUH!" x={230} y={420} at={1} life={30} size={110} color="#FF4B5C" />
					</Overlay>
				</>
			}
		/>
	);
};

const Rage = () => {
	const f = useCurrentFrame();
	return (
		<ObbyWorld platforms={[[-420, EDGE], [1040, 1500, '#FF8A65']]}>
			<Guru x={SUNK.x} y={SUNK.feet + Math.sin(f / 7) * 8} pose={seq([[0, shock], [22, lavaRage]], 10)} expr={[[0, 'kaget'], [20, 'marah']]} fx={f > 20 ? ['steam'] : undefined} fxAt={20} shadow={false} enter={0} />
		</ObbyWorld>
	);
};
