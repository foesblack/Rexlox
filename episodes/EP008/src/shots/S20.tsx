import { useCurrentFrame } from 'remotion';
import { AYAH } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shock, sneak, whisper } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { SofaFamily } from './ep8';
import { AYAH_H2F, CutShot, cam, feetFor } from './kit';

/**
 * Cue 50 — Ayah, whispering: "Nak... Ayah ke warung dulu, ya..."
 * Back in the real living room: Ayah whispers, then tiptoes away while Rexlox
 * stares at the zero on the laptop.
 */
export const S20 = () => {
	const { len } = useShot();
	const A = 34;
	return (
		<>
			{/* Cut 1: Ayah close-up, whispering, sweating */}
			<CutShot
				from={0}
				to={A}
				keys={cam(1.08, 1.16, -20, 0)}
				world={
					<HomeScene table={false}>
						<Actor spec={AYAH} x={540} y={feetFor(1.6, 1050, AYAH_H2F)} unit={1.6} seed={13} speaker="AYAH" pose={whisper} expr="penasaran" fx={['sweat']} />
					</HomeScene>
				}
			/>
			{/* Cut 2: he tiptoes away; Rexlox frozen on the sofa */}
			<CutShot from={A} to={len} keys={cam(1.0, 1.06, 0, 40, -30, 0)} world={<SneakOff span={len - A} />} />
		</>
	);
};

const SneakOff = ({ span }: { span: number }) => {
	const f = useCurrentFrame();
	const p = ramp(f, 0, Math.max(1, span));
	return (
		<SofaFamily
			ayah={null}
			rex={{ pose: shock, expr: 'kaget', fx: ['sweat'] }}
			extra={<Actor spec={AYAH} x={480 - p * 360} y={feetFor(1.0, 1180, AYAH_H2F)} unit={1.0} seed={13} speaker="AYAH" anim="walk" animSpeed={0.55} pose={sneak} expr="penasaran" fx={['sweat']} enter={0} />}
		/>
	);
};
