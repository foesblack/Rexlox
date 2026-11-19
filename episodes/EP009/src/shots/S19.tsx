import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { announce, pointLeft } from '../rig/poses';
import { BoardText, ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 34–35 — Rexlox: "PERHATIAN SEMUA! UJIAN HARI INI DIBATALKAN!" */
export const S19 = () => {
	const { len, c } = useShot();
	const c35 = c(35).s;
	return (
		<>
			{/* Cut 1: "PERHATIAN SEMUA!" — at the front of the class */}
			<CutShot
				from={0}
				to={c35}
				keys={cam(1.1, 1.0, 0, 0, 0, 30)}
				shakes={[{ at: 2, amplitude: 8, durationInFrames: 8 }]}
				world={
					<ClassScene students={false} board={<BoardText lines={[{ text: 'UJIAN', size: 150, color: '#E63946' }, { text: 'HARI INI', size: 100, color: '#2B2238' }]} />}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.6, 1050)} unit={1.6} seed={1} speaker="REXLOX" pose={announce} expr="senang" />
					</ClassScene>
				}
			/>
			{/* Cut 2: "UJIAN HARI INI DIBATALKAN!" — the board gets crossed out, the class stares */}
			<CutShot
				from={c35}
				to={len}
				keys={cam(1.0, 1.08, 0, 60)}
				world={
					<ClassScene
						board={<BoardText strike lines={[{ text: 'UJIAN', size: 150, color: '#E63946' }, { text: 'BATAL!', size: 110, color: '#1F9E4A' }]} />}
						mood="shock"
						moodAt={20}
					>
						<Actor spec={REXLOX} x={860} y={feetFor(1.0, 1140)} unit={1.0} seed={1} speaker="REXLOX" pose={pointLeft} expr="senang" />
					</ClassScene>
				}
			/>
		</>
	);
};
