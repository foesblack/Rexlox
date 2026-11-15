import { IBU_GURU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { wave } from '../rig/poses';
import { SchoolExterior } from '../sets/Sets';
import { DayBadge } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 2–3 — "Hari pertama! Ibu membuka sekolah di Brookhaven!" Tilt down from the sky to the school. */
export const S02 = () => {
	const { len, c } = useShot();
	const c3 = c(3).s;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.05, x: 0, y: -520 },
				{ frame: c3, zoom: 1.0, x: 0, y: 0 },
				{ frame: len, zoom: 1.14, x: 0, y: 140 },
			]}
			world={
				<>
					<SchoolExterior sign="SEKOLAH IBU" />
					<Actor spec={IBU_GURU} x={540} y={1640} unit={0.72} seed={3} pose={wave} expr="senang" />
				</>
			}
			screen={<DayBadge day={1} at={0} />}
		/>
	);
};
