import { IBU_GURU, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { fingerWag, gesture, shock } from '../rig/poses';
import { BoardText, ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/** Cues 39–40 — Ibu Guru, smug: "Eits! Siapa bilang ujiannya batal?" */
export const S22 = () => {
	const { len, c } = useShot();
	const c40 = c(40).s;
	const board = <BoardText strike lines={[{ text: 'UJIAN', size: 150, color: '#E63946' }, { text: 'BATAL!', size: 110, color: '#1F9E4A' }]} />;
	return (
		<>
			{/* Cut 1: "Eits!" — finger wag close-up */}
			<CutShot
				from={0}
				to={c40}
				keys={cam(1.18, 1.08)}
				world={
					<ClassScene students={false} board={board}>
						<Actor spec={IBU_GURU} x={540} y={feetFor(1.7, 1050)} unit={1.7} seed={3} speaker="IBU_GURU" pose={fingerWag} expr="senang" />
					</ClassScene>
				}
			/>
			{/* Cut 2: "Siapa bilang ujiannya batal?" — Rexlox frozen in the foreground */}
			<CutShot
				from={c40}
				to={len}
				keys={cam(1.0, 1.08, 0, 60, 20, 0)}
				world={
					<ClassScene students={false} board={board}>
						<Actor spec={IBU_GURU} x={700} y={feetFor(1.1, 1100)} unit={1.1} seed={3} speaker="IBU_GURU" pose={gesture} expr="senang" />
						<Actor spec={REXLOX} x={230} y={feetFor(1.25, 1120)} unit={1.25} seed={1} pose={shock} expr="kaget" fx={['sweat']} />
					</ClassScene>
				}
			/>
		</>
	);
};
