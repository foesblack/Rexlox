import { useCurrentFrame } from 'remotion';
import { REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cheer } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { Overlay, PopText, SubscribeButton } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cue 21 — "Yang subscribe bebas PR satu hari!" The button gets pressed, Rexlox cheers. */
export const S12 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const PRESS = 22;
	const pressed = ramp(f, PRESS, PRESS + 4);
	const end = c(21).e;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.0, x: 0, y: -80 },
				{ frame: len, zoom: 1.12, x: 0, y: 0 },
			]}
			shakes={[{ at: PRESS + 2, amplitude: 8, durationInFrames: 8 }]}
			world={
				<>
					<Classroom />
					<Actor
						spec={REXLOX}
						x={540}
						y={1720}
						unit={1.0}
						seed={1}
						pose={f >= PRESS ? cheer : undefined}
						expr="senang"
						nametag="Rexlox"
					/>
				</>
			}
			screen={
				<Overlay>
					<SubscribeButton x={540} y={420} pressed={pressed} scale={1 + Math.sin(f / 5) * 0.02} />
					<PopText text="BEBAS PR!" x={540} y={650} size={130} fill="#5EEA6A" at={Math.min(end - 20, PRESS + 18)} rotate={-5} />
				</Overlay>
			}
		/>
	);
};
