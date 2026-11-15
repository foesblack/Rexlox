import { useCurrentFrame } from 'remotion';
import { IBU_GURU } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { scold } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { Overlay, ReportCard, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 32–33 — Ibu Guru: "NILAI AYAH MERAH! BESOK PANGGIL ORANG TUA!" Red grade stamped on the report card. */
export const S19 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c33 = c(33).s;
	const stamp = ramp(f, 6, 12);
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.0, x: -40, y: 0 },
				{ frame: c33, zoom: 1.06, x: -20, y: -20 },
				{ frame: c33 + 6, zoom: 1.22, x: 100, y: -160 },
				{ frame: len, zoom: 1.3, x: 120, y: -200 },
			]}
			shakes={[
				{ at: 10, amplitude: 14, durationInFrames: 10 },
				{ at: c33, amplitude: 10, durationInFrames: 10 },
			]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'NILAI AYAH:' }, { text: 'MERAH!', color: '#E5384B' }]} size={120} />} />
					<Actor spec={IBU_GURU} x={700} y={1800} unit={1.2} seed={3} speaker="IBU_GURU" expr="marah" pose={scold} />
					<Overlay>
						<ReportCard x={260} y={1180} rotate={-8} scale={0.85} grade="45" stamp={stamp} />
					</Overlay>
				</>
			}
		/>
	);
};
