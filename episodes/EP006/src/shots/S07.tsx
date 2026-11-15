import { useCurrentFrame } from 'remotion';
import { IBU_GURU } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { scold, shock } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { SpeedLines, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 11–12 — Ibu Guru: "LIMA?! KAMU BELAJAR DI MANA?!" shocked, then scolding. */
export const S07 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c12 = c(12).s;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.3, x: 0, y: -120 },
				{ frame: 8, zoom: 1.12, x: 0, y: -60 },
				{ frame: c12, zoom: 1.0, x: 0, y: 0 },
				{ frame: len, zoom: 1.15, x: -30, y: -60 },
			]}
			shakes={[
				{ at: 0, amplitude: 16, durationInFrames: 12 },
				{ at: c12, amplitude: 10, durationInFrames: 10 },
			]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: '2+2=5', color: '#E5384B' }]} size={190} />} />
					<Actor
						spec={IBU_GURU}
						x={540}
						y={1960}
						unit={1.55}
						seed={3}
						speaker="IBU_GURU"
						expr={[
							[0, 'kaget'],
							[c12, 'marah'],
						]}
						pose={(fr, b) => (fr >= c12 ? scold(fr, b) : shock(fr, b))}
					/>
				</>
			}
			screen={<SpeedLines intensity={1 - ramp(f, 4, c12)} color="#FFD43B" />}
		/>
	);
};
