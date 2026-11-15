import { useCurrentFrame } from 'remotion';
import { BUILDERMAN } from '../npc/temporary';
import { IBU_GURU, StatCard } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointRight, pushup, scold } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 19–20 — Ibu Guru: "MAU ADMIN KEK! TETAP PUSH-UP!" Builderman starts his 100 push-ups. */
export const S11 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c20 = c(20).s;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.35, x: -220, y: 220 },
				{ frame: c20 - 2, zoom: 1.25, x: -200, y: 200 },
				{ frame: c20 + 4, zoom: 1.0, x: 0, y: 40 },
				{ frame: len, zoom: 1.08, x: 40, y: 60 },
			]}
			shakes={[
				{ at: 0, amplitude: 10, durationInFrames: 10 },
				{ at: c20, amplitude: 8, durationInFrames: 8 },
			]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'TERLAMBAT =' }, { text: 'PUSH-UP 100x', color: '#E5384B' }]} size={100} />} />
					<Actor
						spec={IBU_GURU}
						x={300}
						y={1680}
						unit={0.95}
						seed={3}
						speaker="IBU_GURU"
						expr={[
							[0, 'tekad'],
							[c20, 'marah'],
						]}
						pose={(fr, b) => (fr >= c20 ? pointRight(fr, b) : scold(fr, b))}
					/>
					<Actor
						spec={BUILDERMAN}
						x={790}
						y={1640}
						unit={0.8}
						seed={11}
						expr={f >= c20 ? 'sedih' : 'kaget'}
						pose={(fr, b) => (fr >= c20 + 6 ? pushup(fr - c20, b) : {})}
						nametag="Builderman"
					/>
				</>
			}
			screen={
				f >= c20 + 6 ? (
					<StatCard
						icon="bolt"
						label="PUSH-UP"
						from={0}
						to={100}
						startFrame={c20 + 6}
						countFrames={Math.max(20, len - c20 - 12)}
						y={300}
						suffix="x"
					/>
				) : null
			}
		/>
	);
};
