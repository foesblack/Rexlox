import { ClassroomForeground, REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { slump } from '../rig/poses';
import { SchoolFront } from '../sets/Ep9Sets';
import { ExamPaper } from '../props/Ep9Props';
import { Overlay } from '../props/Overlay';
import { ClassScene } from './ep9';
import { CutShot, cam, feetFor } from './kit';

/**
 * Cues 51–53 — "HAHAHA! KAMU SUDAH BELI SATU SEKOLAH... TAPI TETAP HARUS IKUT UJIAN!"
 * Rexlox at his desk with the exam → the school he "owns" → back to the exam.
 */
export const S28 = () => {
	const { len, c } = useShot();
	const c52 = c(52).s;
	const c53 = c(53).s;
	return (
		<>
			{/* Cut 1: "HAHAHA!" — Rexlox slumped over the exam */}
			<CutShot from={0} to={c52} keys={cam(1.05, 1.12, 0, 20)} world={<AtDesk />} />
			{/* Cut 2: "KAMU SUDAH BELI SATU SEKOLAH..." — his school, banner and all (pull out) */}
			<CutShot from={c52} to={c53} keys={cam(1.15, 0.95, 0, 0, 0, 40)} world={<SchoolFront owned />} />
			{/* Cut 3: "TAPI TETAP HARUS IKUT UJIAN!" — back at the desk, sweat */}
			<CutShot from={c53} to={len} keys={cam(1.12, 1.24)} world={<AtDesk />} />
		</>
	);
};

const AtDesk = () => (
	<ClassScene students={false}>
		<Actor spec={REXLOX} x={540} y={feetFor(1.5, 1060)} unit={1.5} seed={1} pose={slump} expr="sedih" fx={['sweat']} />
		<ClassroomForeground y={1480} />
		<Overlay>
			<g transform="translate(560 1400) rotate(-4)">
				<ExamPaper s={0.8} />
			</g>
		</Overlay>
	</ClassScene>
);
