import { useCurrentFrame } from 'remotion';
import { AYAH, IBU_GURU, REXLOX } from '../master';
import { ramp, useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { laugh, pointRight } from '../rig/poses';
import { Classroom } from '../sets/Sets';
import { Overlay, PopText, SpeedLines, BoardWords } from '../props/Props';
import { ShotFrame } from './ShotFrame';

/**
 * Cues 34–35 — Narrator: "HAHAHA! AYAH DISURUH MANGGIL KAKEK!"
 * Cut 1: Rexlox laughing. Cut 2: Ayah sad, Ibu Guru pointing.
 */
export const S20 = () => {
	const f = useCurrentFrame();
	const { len, c } = useShot();
	const c35 = c(35).s;

	if (f < c35) {
		return (
			<ShotFrame
				keys={[
					{ frame: 0, zoom: 1.15, x: 0, y: -40 },
					{ frame: c35, zoom: 1.28, x: 0, y: -100 },
				]}
				shakes={[{ at: 0, amplitude: 10, durationInFrames: 10 }]}
				world={
					<>
						<Classroom board={<BoardWords lines={[{ text: 'PANGGIL' }, { text: 'ORANG TUA!', color: '#E5384B' }]} size={120} />} />
						<Actor spec={REXLOX} x={540} y={1760} unit={1.1} seed={1} pose={laugh} expr="senang" />
					</>
				}
				screen={
					<>
						<SpeedLines intensity={0.7} color="#FFD43B" />
						<Overlay>
							<PopText text="HA" x={230} y={520} size={130} fill="#FFD43B" at={2} rotate={-12} />
							<PopText text="HA" x={850} y={460} size={150} fill="#FFD43B" at={6} rotate={10} />
							<PopText text="HA" x={540} y={330} size={120} fill="#FFD43B" at={10} rotate={-4} />
						</Overlay>
					</>
				}
			/>
		);
	}

	const into = ramp(f, c35, c35 + 8);
	return (
		<ShotFrame
			keys={[
				{ frame: c35, zoom: 1.0, x: 0, y: 40 },
				{ frame: len, zoom: 1.12, x: 80, y: 0 },
			]}
			shakes={[{ at: c35 + 30, amplitude: 8, durationInFrames: 8 }]}
			world={
				<>
					<Classroom board={<BoardWords lines={[{ text: 'PANGGIL' }, { text: 'ORANG TUA!', color: '#E5384B' }]} size={120} />} />
					<Actor spec={IBU_GURU} x={280} y={1660} unit={0.85} seed={3} pose={pointRight} expr="tekad" />
					<Actor spec={AYAH} x={780 - (1 - into) * 40} y={1680} unit={0.9} seed={13} expr="sedih" />
				</>
			}
			screen={
				<Overlay>
					<PopText text="KAKEK?!" x={760} y={520} size={120} fill="#FF9F2E" at={c35 + 24} rotate={6} />
				</Overlay>
			}
		/>
	);
};
