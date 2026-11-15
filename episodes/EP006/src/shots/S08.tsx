import { useCurrentFrame } from 'remotion';
import { IBU_GURU } from '../master';
import { usePop, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointLeft } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { DayBadge, RulePoster } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 13–15 — "Hari ketiga! Peraturan baru: terlambat = push-up SERATUS KALI!" */
export const S08 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c14 = c(14).s;
	const c15 = c(15).s;
	const pop = usePop(c14, 10);
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.0, x: 80, y: 120 },
				{ frame: c15, zoom: 1.06, x: 40, y: 40 },
				{ frame: len, zoom: 1.3, x: -60, y: -260 },
			]}
			shakes={[{ at: c15 + 39, amplitude: 10, durationInFrames: 10 }]}
			world={
				<>
					<Classroom
						board={
							f >= c14 ? (
								<RulePoster
										x={480}
										y={560}
										scale={0.5 + 0.5 * pop}
										title="PERATURAN BARU"
										lines={[
											{ text: 'TERLAMBAT =' },
											...(f >= c15 ? [{ text: 'PUSH-UP 100x', color: '#E5384B' }] : []),
										]}
									/>
							) : null
						}
					/>
					<Actor spec={IBU_GURU} x={880} y={1660} unit={0.82} seed={3} pose={pointLeft} expr={f >= c15 ? 'tekad' : 'senang'} />
				</>
			}
			screen={<DayBadge day={3} at={0} />}
		/>
	);
};
