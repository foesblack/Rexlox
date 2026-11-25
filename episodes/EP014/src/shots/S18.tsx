import { useCurrentFrame } from 'remotion';
import { useShot } from '../engine';
import { chase, panicRun } from '../rig/poses';
import { GROUND, ScrollStreet } from '../sets/Ep14Sets';
import { CtaGuru } from '../props/Ep14Props';
import { Watermark } from '../props/Ui';
import { GURU_TAG, Guru, REX_TAG, Rex, chin, move } from './ep14';
import { CutShot } from './kit';

/** Cue 23 — "HAHAHA! Komentar GURU kalau kamu juga mau kabur!" The chase goes on under the GURU CTA. No end screen. */
export const S18 = () => {
	const { len, c } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={move(1.0, 1.06, 545, chin(GROUND))}
			meta={{ type: 'TRACK', target: 'REXLOX + IBU_GURU', speaker: 'NARATOR', faces: ['REXLOX', 'IBU_GURU'] }}
			world={<Run />}
			screen={
				<>
					<CtaGuru at={c(23).s + 22} />
					<Watermark />
				</>
			}
		/>
	);
};

const Run = () => {
	const f = useCurrentFrame();
	return (
		<ScrollStreet speed={17}>
			<Guru x={300 + Math.sin(f / 20) * 26} y={GROUND} anim="run" pose={chase} expr="senang" nametag={GURU_TAG} enter={0} />
			<Rex x={790 + Math.sin(f / 17 + 1) * 16} y={GROUND} anim="run" pose={panicRun} expr="kaget" fx={['sweat']} nametag={REX_TAG} enter={0} />
		</ScrollStreet>
	);
};
