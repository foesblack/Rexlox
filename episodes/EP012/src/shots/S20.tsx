import { useCurrentFrame } from 'remotion';
import { ramp, useShot } from '../engine';
import { headTurn, liftCarpet, seq, slump } from '../rig/poses';
import { StepCounter } from '../props/Ep12Props';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, REX_TAG, Rex, focus } from './ep12';
import { CutShot, feetFor } from './kit';
import { CARPET, HouseScene } from './house';

/**
 * Cues 32–33 — "Ibu berjalan tiga langkah..." / "Mengangkat karpet..."
 * Hushed suspense: Ibu takes three slow steps (1 · 2 · 3 counter, camera
 * follows), looks down at the Carpet, crouches and lifts it — a glint of gold.
 */
export const STEPS = [12, 30, 48];
const STEP_X = [600, 700, 800, 900];

export const S20 = () => {
	const { len, c } = useShot();
	const c33 = c(33).s;
	return (
		<>
			<CutShot
				from={0}
				to={c33}
				keys={focus(1.15, 1.2, 620, 980, 820, 980)}
				world={<Steps />}
				screen={
					<Overlay>
						<StepCounter x={540} y={400} frames={STEPS} />
					</Overlay>
				}
			/>
			<CutShot from={c33} to={len} keys={focus(1.35, 1.6, 800, 1180, 760, 1260)} world={<Lift />} />
		</>
	);
};

/** x of Ibu at frame f: one eased step (14 frames) ending at each STEPS frame. */
const ibuX = (f: number) => {
	let x = STEP_X[0];
	STEPS.forEach((at, i) => {
		x += (STEP_X[i + 1] - STEP_X[i]) * ramp(f, at - 12, at);
	});
	return x;
};
const stepping = (f: number) => STEPS.some((at) => f >= at - 12 && f < at + 2);

const Steps = () => {
	const f = useCurrentFrame();
	return (
		<HouseScene>
			<Rex x={200} y={feetFor(0.95, 1000)} unit={0.95} pose={slump} expr="sedih" nametag={REX_TAG} />
			<Ibu
				x={ibuX(f)}
				y={feetFor(1.0, 1000)}
				unit={1.0}
				anim={(t) => (stepping(t) ? 'walk' : 'idle')}
				animSpeed={0.7}
				pose={seq([[0, () => ({})], [54, headTurn(-1, 54)]], 8)}
				expr={[[0, 'tekad'], [54, 'penasaran']]}
				nametag={IBU_TAG}
				enter={0}
			/>
		</HouseScene>
	);
};

const Lift = () => {
	const f = useCurrentFrame();
	const LIFT_AT = 20;
	return (
		<HouseScene lift={ramp(f, LIFT_AT, LIFT_AT + 12)} keyGlow={ramp(f, LIFT_AT + 8, LIFT_AT + 24) * 0.5} t={f}>
			<Ibu x={CARPET.x + CARPET.w / 2 + 40} y={feetFor(1.0, 1000)} unit={1.0} pose={liftCarpet(LIFT_AT)} expr={[[0, 'penasaran'], [LIFT_AT + 10, 'kaget']]} nametag={IBU_TAG} />
		</HouseScene>
	);
};
