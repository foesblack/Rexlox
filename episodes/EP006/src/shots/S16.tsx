import { useCurrentFrame } from 'remotion';
import { AYAH, IBU_GURU } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { wave } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { DayBadge, JoinToast, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 27–28 — "Hari kelima! Ayah bergabung ke server kamu!" Join toast, Ayah walks in. */
export const S16 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c28 = c(28).s;
	const walk = ramp(f, c28, c28 + 36);
	const walking = f >= c28 && f < c28 + 36;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.1, x: 120, y: 40 },
				{ frame: c28, zoom: 1.0, x: 0, y: 60 },
				{ frame: len, zoom: 1.1, x: -60, y: 20 },
			]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'PEMBAGIAN' }, { text: 'RAPOR', color: '#E5384B' }]} size={120} />} />
					<Actor spec={IBU_GURU} x={820} y={1660} unit={0.85} seed={3} expr="senang" />
					{f >= c28 ? (
						<Actor
							spec={AYAH}
							x={-200 + walk * 480}
							y={1680}
							unit={0.85}
							seed={13}
							anim={walking ? 'walk' : 'idle'}
							pose={walking ? undefined : wave}
							expr="senang"
						/>
					) : null}
				</>
			}
			screen={
				<>
					<DayBadge day={5} at={0} />
					<JoinToast at={c28} text="Ayah bergabung ke server" />
				</>
			}
		/>
	);
};
