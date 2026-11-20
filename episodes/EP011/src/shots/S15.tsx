import { useCurrentFrame } from 'remotion';
import { AYAH } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { headTurn, seq, showCard, slump } from '../rig/poses';
import { SofaRex } from './ep11';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/** Cue 30 — "Sampai akhirnya Ayah datang membawa selembar kertas!" (master Ayah walks in with the exam paper) */
export const S15 = () => {
	const { len } = useShot();
	return <CutShot from={0} to={len} keys={cam(0.98, 1.08, 40, 40, -40, 0)} world={<Arrive span={len} />} />;
};

const Arrive = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, Math.min(40, span));
	return (
		<SofaRex
			laptop={false}
			rexX={330}
			pose={seq([[0, slump], [30, headTurn(1, 30)]], 8)}
			expr={[
				[0, 'sedih'],
				[30, 'kaget'],
			]}
			extra={<Actor spec={AYAH} x={1240 - p * 480} y={feetFor(1.0, 1180, AYAH_H2F)} unit={1.0} seed={13} anim={(t) => (t < 40 ? 'walk' : 'idle')} pose={showCard} hold="score" holdArm="left" expr="penasaran" enter={0} />}
		/>
	);
};
