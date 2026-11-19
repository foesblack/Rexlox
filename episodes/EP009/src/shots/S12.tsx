import { DayTitle, IBU_GURU, dayTitleText } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { gesture, pointLeft, seq } from '../rig/poses';
import { Birds } from '../sets/Ambient';
import { SchoolFront } from '../sets/Ep9Sets';
import { BoardText, ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 20–21 — "Hari ketiga! Ibu Guru mengumumkan bahwa besok ada UJIAN MATEMATIKA!" */
export const S12 = () => {
	const { len, c } = useShot();
	const c21 = c(21).s;
	return (
		<>
			{/* Cut 1: the school in the morning */}
			<CutShot
				from={0}
				to={c21}
				keys={cam(0.92, 1.02, 0, -60, 0, 60)}
				world={
					<>
						<SchoolFront />
						<Birds y={260} />
					</>
				}
			/>
			{/* Cut 2: in class, Ibu Guru points at the board; the students gasp */}
			<CutShot
				from={c21}
				to={len}
				keys={cam(1.0, 1.08, 0, 60, 0, -20)}
				world={
					<ClassScene
						board={
							<BoardText
								lines={[
									{ text: 'BESOK:', size: 70, color: '#2B2238' },
									{ text: 'UJIAN', size: 130, color: '#E63946' },
									{ text: 'MATEMATIKA!', size: 96, color: '#2F4FC0' },
								]}
							/>
						}
						mood="shock"
						moodAt={56}
					>
						<Actor spec={IBU_GURU} x={900} y={feetFor(0.95, 1150)} unit={0.95} seed={3} pose={seq([[0, pointLeft], [44, gesture]], 10)} expr="tekad" />
					</ClassScene>
				}
			/>
			<DayTitle text={dayTitleText(3)} at={0} hold={8} />
		</>
	);
};
