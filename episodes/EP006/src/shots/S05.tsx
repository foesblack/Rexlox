import { IBU_GURU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointLeft } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { DayBadge } from '../props/Props';
import { BoardMath } from './Board';
import { ShotFrame } from './ShotFrame';

/** Cues 8–9 — "Hari kedua! Ibu memberikan soal matematika!" Ibu Guru points at 2+2=? */
export const S05 = () => {
	const { len, c } = useShot();
	const c9 = c(9).s;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.0, x: 120, y: 120 },
				{ frame: c9 + 6, zoom: 1.08, x: 60, y: 40 },
				{ frame: len, zoom: 1.22, x: -40, y: -80 },
			]}
			world={
				<>
					<Classroom board={<BoardMath at={c9 + 8} />} />
					<Actor spec={IBU_GURU} x={860} y={1640} unit={0.85} seed={3} pose={pointLeft} expr="senang" />
				</>
			}
			screen={<DayBadge day={2} at={0} />}
		/>
	);
};
