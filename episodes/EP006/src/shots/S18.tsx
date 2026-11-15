import { AYAH } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shrug } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { Overlay, ReportCard, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 30–31 — Ayah: "Lho?! Kok Ayah juga dapat rapor?!" (Penasaran with the question mark FX). */
export const S18 = () => {
	const { len, c } = useShot();
	const c31 = c(31).s;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.25, x: 0, y: -80 },
				{ frame: c31, zoom: 1.08, x: 0, y: -20 },
				{ frame: len, zoom: 1.0, x: -40, y: 20 },
			]}
			shakes={[{ at: 0, amplitude: 12, durationInFrames: 10 }]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'PEMBAGIAN' }, { text: 'RAPOR', color: '#E5384B' }]} size={120} />} />
					<Actor
						spec={AYAH}
						x={540}
						y={1960}
						unit={1.45}
						seed={13}
						speaker="AYAH"
						expr={[
							[0, 'kaget'],
							[c31, 'penasaran'],
						]}
						pose={shrug}
					/>
					<Overlay>
						<ReportCard x={860} y={1260} rotate={12} scale={0.6} />
					</Overlay>
				</>
			}
		/>
	);
};
