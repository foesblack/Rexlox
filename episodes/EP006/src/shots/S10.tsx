import { useCurrentFrame } from 'remotion';
import { BUILDERMAN } from '../npc/temporary';
import { REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { pointRight } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { SpeedLines, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cues 17–18 — Rexlox: "BU! ITU BUILDERMAN!" pointing at him. */
export const S10 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c18 = c(18).s;
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.25, x: -60, y: -40 },
				{ frame: c18, zoom: 1.08, x: -40, y: 0 },
				{ frame: len, zoom: 1.0, x: 80, y: 20 },
			]}
			shakes={[{ at: 0, amplitude: 14, durationInFrames: 10 }]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'TERLAMBAT =' }, { text: 'PUSH-UP 100x', color: '#E5384B' }]} size={100} />} />
					<Actor spec={BUILDERMAN} x={930} y={1560} unit={0.7} seed={11} expr="senang" nametag="Builderman" />
					<Actor spec={REXLOX} x={400} y={1900} unit={1.4} seed={1} speaker="REXLOX" expr="kaget" pose={pointRight} />
				</>
			}
			screen={<SpeedLines intensity={1 - ramp(f, 4, c18 + 4)} />}
		/>
	);
};
