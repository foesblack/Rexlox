import { IBU_GURU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { command } from '../rig/poses';
import { BoardText, ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cue 22 — Ibu Guru, serious: "BESOK SEMUA WAJIB IKUT UJIAN!" */
export const S13 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.08, 1.18, 0, 0, 0, 20)}
			shakes={[{ at: 30, amplitude: 6, durationInFrames: 6 }]}
			world={
				<ClassScene students={false} board={<BoardText lines={[{ text: 'UJIAN', size: 150, color: '#E63946' }, { text: 'WAJIB!', size: 110, color: '#2B2238' }]} />}>
					<Actor spec={IBU_GURU} x={540} y={feetFor(1.6, 1050)} unit={1.6} seed={3} speaker="IBU_GURU" pose={command} expr="tekad" />
				</ClassScene>
			}
		/>
	);
};
