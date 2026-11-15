import { useCurrentFrame } from 'remotion';
import { MURID_BUDI, NOOB } from '../npc/temporary';
import { REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { shock } from '../rig/poses';
import { SchoolExterior } from '../sets/Sets';
import { Fence, Overlay } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cue 24 — "Tapi Ibu sudah memasang PAGAR SETINGGI LANGIT!" The fence shoots up into the sky. */
export const S14 = () => {
	const f = useCurrentFrame();
	const { len } = useShot();
	const RISE = 18;
	const h = ramp(f, RISE, RISE + 48) * 3400;
	const scared = f > RISE;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.0, x: 0, y: 120 },
				{ frame: RISE, zoom: 1.0, x: 0, y: 120 },
				{ frame: RISE + 48, zoom: 0.9, x: 0, y: -900 },
				{ frame: len, zoom: 0.92, x: 0, y: -980 },
			]}
			shakes={[
				{ at: RISE, amplitude: 8, durationInFrames: 30 },
				{ at: RISE + 48, amplitude: 14, durationInFrames: 12 },
			]}
			world={
				<>
					<SchoolExterior />
					<Overlay>
						<Fence groundY={1560} height={h} />
					</Overlay>
					<Actor spec={NOOB} x={240} y={1820} unit={0.5} seed={5} expr={scared ? 'kaget' : 'senang'} pose={scared ? shock : undefined} />
					<Actor spec={REXLOX} x={540} y={1840} unit={0.5} seed={1} expr={scared ? 'kaget' : 'senang'} pose={scared ? shock : undefined} />
					<Actor spec={MURID_BUDI} x={840} y={1820} unit={0.5} seed={7} expr={scared ? 'kaget' : 'senang'} pose={scared ? shock : undefined} />
				</>
			}
		/>
	);
};
