import { useCurrentFrame } from 'remotion';
import { IBU, IBU_GURU, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointLeft, shock } from '../rig/poses';
import { HomeSet } from '../sets/Sets';
import { Overlay, Poof, PopText } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cue 1 — Hook: at home, Ibu poofs into Ibu Guru ("…jadi GURU di ROBLOX?!"). */
export const S01 = () => {
	const f = useCurrentFrame();
	const { len } = useShot();
	const POOF = 57; // ≈1.9 s into the cue, on "GURU"
	const swapped = f >= POOF + 6;
	const poof = ramp(f, POOF, POOF + 20);
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.12, x: -40, y: 80 },
				{ frame: POOF - 6, zoom: 1.0, x: 0, y: 40 },
				{ frame: POOF + 4, zoom: 1.1, x: 70, y: 40 },
				{ frame: len, zoom: 1.04, x: 40, y: 30 },
			]}
			shakes={[{ at: POOF + 4, amplitude: 14, durationInFrames: 12 }]}
			world={
				<>
					<HomeSet />
					<Actor
						spec={REXLOX}
						x={300}
						y={1540}
						unit={0.95}
						seed={1}
						expr={[
							[0, 'senang'],
							[POOF + 6, 'kaget'],
						]}
						pose={(fr, b) => (fr >= POOF + 6 ? shock(fr, b) : {})}
						nametag="Rexlox"
					/>
					<Actor
						spec={swapped ? IBU_GURU : IBU}
						x={790}
						y={1540}
						unit={0.95}
						seed={3}
						expr={swapped ? 'tekad' : 'senang'}
						pose={swapped ? pointLeft : undefined}
					/>
					<Overlay>
						<Poof x={790} y={1150} progress={poof} size={1} />
					</Overlay>
				</>
			}
			screen={
				<Overlay>
					<PopText text="?!" x={300} y={560} size={190} fill="#FFD43B" at={POOF + 8} rotate={-8} />
				</Overlay>
			}
		/>
	);
};
