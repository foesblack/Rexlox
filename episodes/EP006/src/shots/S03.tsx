import { MURID_BUDI, MURID_SINTA, NOOB } from '../npc/temporary';
import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { cheer, jump } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { PunchText } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/** Cue 4 — "Tapi semua murid malah sibuk bermain!" Chaos in class, camera pans across. */
export const S03 = () => {
	const { len } = useShot();
	return (
		<ShotFrame
			keys={[
				{ frame: 0, zoom: 1.18, x: -160, y: 60 },
				{ frame: len, zoom: 1.08, x: 160, y: 40 },
			]}
			world={
				<>
					<Classroom
						board={<PunchText text="MAIN!!" x={540} y={600} size={150} fill="#5EEA6A" rotate={-6} />}
					/>
					<Actor spec={NOOB} x={170} y={1560} unit={0.62} seed={5} pose={jump(70, 14, 0)} expr="senang" />
					<Actor spec={MURID_BUDI} x={420} y={1600} unit={0.62} seed={7} pose={cheer} expr="tekad" />
					<Actor spec={MURID_SINTA} x={670} y={1560} unit={0.62} seed={9} pose={jump(55, 17, 1.3)} expr="senang" />
					<Actor spec={REXLOX} x={910} y={1600} unit={0.62} seed={1} pose={cheer} expr="senang" />
				</>
			}
		/>
	);
};
