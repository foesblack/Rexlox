import { IBU_GURU } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { command, proud } from '../rig/poses';
import { BoardText, ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 49–50 — Ibu Guru, commanding: "SEKARANG SEMUA DUDUK! UJIAN TETAP DIMULAI!" The students slump back down. */
export const S27 = () => {
	const { len, c } = useShot();
	const c50 = c(50).s;
	const board = <BoardText lines={[{ text: 'UJIAN', size: 150, color: '#E63946' }, { text: 'MATEMATIKA', size: 96, color: '#2F4FC0' }]} />;
	return (
		<>
			{/* Cut 1: "SEKARANG SEMUA DUDUK!" */}
			<CutShot
				from={0}
				to={c50}
				keys={cam(1.12, 1.2)}
				shakes={[{ at: 4, amplitude: 10, durationInFrames: 8 }]}
				world={
					<ClassScene students={false} board={board}>
						<Actor spec={IBU_GURU} x={540} y={feetFor(1.6, 1050)} unit={1.6} seed={3} speaker="IBU_GURU" pose={command} expr="marah" />
					</ClassScene>
				}
			/>
			{/* Cut 2: "UJIAN TETAP DIMULAI!" — everybody sits, disappointed */}
			<CutShot
				from={c50}
				to={len}
				keys={cam(1.0, 1.08, 0, 60)}
				world={
					<ClassScene board={board} mood="sad" moodAt={4}>
						<Actor spec={IBU_GURU} x={900} y={feetFor(0.95, 1150)} unit={0.95} seed={3} speaker="IBU_GURU" pose={proud} expr="tekad" />
					</ClassScene>
				}
			/>
		</>
	);
};
