import { useCurrentFrame } from 'remotion';
import { NOOB } from '../npc/temporary';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cheer } from '../rig/poses';
import { Classroom, Desks } from '../sets/Sets';
import { BoardMath } from './Board';
import { ShotFrame } from './ShotFrame';

/** Cue 10 — "Tapi seorang Noob menjawab dua tambah dua... LIMA!" */
export const S06 = () => {
	const f = useCurrentFrame();
	const { c } = useShot();
	const end = c(10).e;
	const LIMA = end - 20; // "LIMA!" is the last word of the cue
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.05, x: 0, y: 240 },
				{ frame: LIMA - 2, zoom: 1.18, x: 0, y: 160 },
				{ frame: LIMA + 4, zoom: 1.0, x: 0, y: -40 },
				{ frame: end + 6, zoom: 1.04, x: 0, y: -40 },
			]}
			shakes={[{ at: LIMA, amplitude: 14, durationInFrames: 12 }]}
			world={
				<>
					<Classroom board={<BoardMath at={0} answer="5" answerAt={LIMA} />} />
					<Actor
						spec={NOOB}
						x={540}
						y={1720}
						unit={1.0}
						seed={5}
						expr={[
							[0, 'penasaran'],
							[LIMA, 'senang'],
						]}
						pose={(fr, b) => (fr >= LIMA ? cheer(fr, b) : { armLeft: -40, headRotate: Math.sin(fr / 8) * 5 })}
						nametag={f < LIMA + 20 ? 'Noob' : undefined}
					/>
					<Desks xs={[540]} y={1560} w={520} />
				</>
			}
		/>
	);
};
