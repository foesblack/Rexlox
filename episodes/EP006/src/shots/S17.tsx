import { useCurrentFrame } from 'remotion';
import { AYAH, IBU_GURU } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { give, shrug } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { Overlay, ReportCard, arc, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cue 29 — "Tapi Ibu malah memberinya RAPOR!" The report card flies from Ibu Guru to Ayah. */
export const S17 = () => {
	const f = useCurrentFrame();
	const { len } = useShot();
	const THROW = 26;
	const LAND = 44;
	const p = ramp(f, THROW, LAND);
	const pos = arc(p, 360, 1150, 760, 1180, 360);
	const landed = f >= LAND;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.12, x: -120, y: 40 },
				{ frame: THROW, zoom: 1.05, x: -60, y: 20 },
				{ frame: LAND, zoom: 1.15, x: 160, y: -20 },
				{ frame: len, zoom: 1.22, x: 180, y: -60 },
			]}
			shakes={[{ at: LAND, amplitude: 12, durationInFrames: 10 }]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'PEMBAGIAN' }, { text: 'RAPOR', color: '#E5384B' }]} size={120} />} />
					<Actor spec={IBU_GURU} x={290} y={1660} unit={0.85} seed={3} pose={f < LAND ? give : undefined} expr="tekad" />
					<Actor
						spec={AYAH}
						x={790}
						y={1680}
						unit={0.85}
						seed={13}
						expr={landed ? 'kaget' : 'senang'}
						pose={landed ? shrug : undefined}
					/>
					{f >= THROW - 10 ? (
						<Overlay>
							<ReportCard x={pos.x} y={pos.y} rotate={p * 380 - 20} scale={0.55} />
						</Overlay>
					) : null}
				</>
			}
		/>
	);
};
