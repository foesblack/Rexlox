import { useCurrentFrame } from 'remotion';
import { BUILDERMAN } from '../npc/temporary';
import { REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { Classroom } from '../sets/Sets';
import { Door, Overlay, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cue 16 — "Tiba-tiba... Builderman datang terlambat!" The door opens, Builderman walks in. */
export const S09 = () => {
	const f = useCurrentFrame();
	const { len } = useShot();
	const OPEN = 22; // after "Tiba-tiba..."
	const open = ramp(f, OPEN, OPEN + 10);
	const walk = ramp(f, OPEN + 8, len);
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.2, x: 200, y: 0 },
				{ frame: OPEN, zoom: 1.3, x: 240, y: -40 },
				{ frame: len, zoom: 1.05, x: 60, y: 40 },
			]}
			shakes={[{ at: OPEN + 4, amplitude: 8, durationInFrames: 8 }]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'TERLAMBAT =' }, { text: 'PUSH-UP 100x', color: '#E5384B' }]} size={100} />} />
					<Overlay>
						<Door x={820} y={1300} open={open} />
					</Overlay>
					<Actor spec={REXLOX} x={250} y={1640} unit={0.7} seed={1} expr={f > OPEN + 10 ? 'kaget' : 'senang'} />
					{f >= OPEN + 4 ? (
						<Actor
							spec={BUILDERMAN}
							x={820 - walk * 200}
							y={1320 + walk * 260}
							unit={0.6 + walk * 0.18}
							anim="walk"
							seed={11}
							expr="senang"
							nametag="Builderman"
						/>
					) : null}
				</>
			}
		/>
	);
};
