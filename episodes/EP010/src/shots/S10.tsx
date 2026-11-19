import { IBU_GURU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { angry, command, seq } from '../rig/poses';
import { BoardText, ClassScene } from './ep10';
import { CutShot, cam, feetFor } from './kit';

/** Cue 22 — Ibu Guru, annoyed: "KENAPA KAMU KEDIP-KEDIP TERUS?!" */
export const S10 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={cam(1.12, 1.22)}
			shakes={[{ at: 6, amplitude: 8, durationInFrames: 8 }]}
			world={
				<ClassScene students={false} board={<BoardText lines={[{ text: 'PELAJARAN', size: 90, color: '#2F4FC0' }, { text: 'HARI INI', size: 90, color: '#E63946' }]} />}>
					<Actor spec={IBU_GURU} x={540} y={feetFor(1.6, 1050)} unit={1.6} seed={3} speaker="IBU_GURU" pose={seq([[0, angry], [20, command]], 10)} expr="marah" fx={['steam']} />
				</ClassScene>
			}
		/>
	);
};
